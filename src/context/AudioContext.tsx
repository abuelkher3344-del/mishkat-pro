import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { RECITERS, getAyahAudioUrl, getSurahAudioUrl, type Reciter } from '../data/reciters';
import { SURAHS } from '../data/surahs';
import { cacheAudioUrl, getKV, setKV } from '../services/storage';

interface AudioContextValue {
  reciter: Reciter;
  setReciterById: (id: string) => void;
  isPlaying: boolean;
  isLoading: boolean;
  currentSurah: number;
  currentAyah: number;
  playbackMode: 'ayah' | 'surah';
  currentTime: number;
  duration: number;
  playAyah: (surahNum: number, ayahNum: number, totalAyahs?: number) => void;
  playSurah: (surahNum: number) => void;
  togglePlay: () => void;
  stopAudio: () => void;
  nextAyah: () => void;
  prevAyah: () => void;
  seekTo: (time: number) => void;
  downloadedSurahs: string[];
  downloadSurahOffline: (surahNum: number) => Promise<boolean>;
  isDownloading: boolean;
}

const AudioContext = createContext<AudioContextValue | null>(null);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [reciterId, setReciterId] = useState<string>('alafasy');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentSurah, setCurrentSurah] = useState(1);
  const [currentAyah, setCurrentAyah] = useState(1);
  const [totalAyahsInSurah, setTotalAyahsInSurah] = useState(7);
  const [playbackMode, setPlaybackMode] = useState<'ayah' | 'surah'>('ayah');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [downloadedSurahs, setDownloadedSurahs] = useState<string[]>([]);
  const [isDownloading, setIsDownloading] = useState(false);

  const reciter = RECITERS.find((r) => r.id === reciterId) || RECITERS[0];

  const stateRef = useRef({ currentSurah, currentAyah, totalAyahsInSurah, playbackMode, reciter });
  stateRef.current = { currentSurah, currentAyah, totalAyahsInSurah, playbackMode, reciter };

  useEffect(() => {
    getKV<string>('reciterId', 'alafasy').then(setReciterId);
    getKV<string[]>('downloadedSurahs', []).then(setDownloadedSurahs);
  }, []);

  const setReciterById = useCallback((id: string) => {
    setReciterId(id);
    setKV('reciterId', id);
  }, []);

  const updateMediaSession = useCallback((surahNum: number, ayahNum: number, rec: Reciter) => {
    if ('mediaSession' in navigator) {
      const meta = SURAHS.find((s) => s.number === surahNum);
      navigator.mediaSession.metadata = new MediaMetadata({
        title: meta ? `سورة ${meta.cleanName} — آية ${ayahNum}` : `سورة ${surahNum}`,
        artist: rec.name,
        album: 'مِشكاة القرآن برو',
        artwork: [{ src: './icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      });
    }
  }, []);

  const startPlayback = useCallback(
    (surahNum: number, ayahNum: number, mode: 'ayah' | 'surah', rec: Reciter, total?: number) => {
      if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.preload = 'auto';
      }
      const audio = audioRef.current;
      const meta = SURAHS.find((s) => s.number === surahNum);
      const count = total || meta?.ayahs || 7;
      const effectiveMode = mode === 'ayah' && rec.everyAyahFolder ? 'ayah' : 'surah';

      setCurrentSurah(surahNum);
      setCurrentAyah(ayahNum);
      setTotalAyahsInSurah(count);
      setPlaybackMode(effectiveMode);
      setIsLoading(true);

      const url =
        effectiveMode === 'ayah'
          ? getAyahAudioUrl(rec, surahNum, ayahNum)
          : getSurahAudioUrl(rec, surahNum);

      audio.src = url;
      audio.load();
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsLoading(false);
          updateMediaSession(surahNum, ayahNum, rec);
        })
        .catch(() => {
          // If ayah URL failed, fallback to full surah URL
          if (effectiveMode === 'ayah') {
            setPlaybackMode('surah');
            audio.src = getSurahAudioUrl(rec, surahNum);
            audio
              .play()
              .then(() => {
                setIsPlaying(true);
                setIsLoading(false);
              })
              .catch(() => {
                setIsPlaying(false);
                setIsLoading(false);
              });
          } else {
            setIsPlaying(false);
            setIsLoading(false);
          }
        });
    },
    [updateMediaSession]
  );

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    const audio = audioRef.current;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMeta = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      const { currentSurah: s, currentAyah: a, totalAyahsInSurah: tot, playbackMode: mode, reciter: rec } =
        stateRef.current;
      if (mode === 'ayah' && a < tot) {
        startPlayback(s, a + 1, 'ayah', rec, tot);
      } else {
        setIsPlaying(false);
      }
    };
    const onPause = () => setIsPlaying(false);
    const onPlay = () => setIsPlaying(true);

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMeta);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('play', onPlay);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMeta);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('play', onPlay);
    };
  }, [startPlayback]);

  const playAyah = useCallback(
    (surahNum: number, ayahNum: number, totalAyahs?: number) => {
      startPlayback(surahNum, ayahNum, 'ayah', reciter, totalAyahs);
    },
    [reciter, startPlayback]
  );

  const playSurah = useCallback(
    (surahNum: number) => {
      startPlayback(surahNum, 1, 'ayah', reciter);
    },
    [reciter, startPlayback]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.src) {
      playSurah(currentSurah);
      return;
    }
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [currentSurah, playSurah]);

  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
  }, []);

  const nextAyah = useCallback(() => {
    if (currentAyah < totalAyahsInSurah) {
      startPlayback(currentSurah, currentAyah + 1, 'ayah', reciter, totalAyahsInSurah);
    }
  }, [currentAyah, currentSurah, reciter, startPlayback, totalAyahsInSurah]);

  const prevAyah = useCallback(() => {
    if (currentAyah > 1) {
      startPlayback(currentSurah, currentAyah - 1, 'ayah', reciter, totalAyahsInSurah);
    }
  }, [currentAyah, currentSurah, reciter, startPlayback, totalAyahsInSurah]);

  const seekTo = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const downloadSurahOffline = useCallback(
    async (surahNum: number) => {
      setIsDownloading(true);
      const url = getSurahAudioUrl(reciter, surahNum);
      const ok = await cacheAudioUrl(url);
      if (ok) {
        const key = `${reciter.id}:${surahNum}`;
        setDownloadedSurahs((prev) => {
          const next = prev.includes(key) ? prev : [...prev, key];
          setKV('downloadedSurahs', next);
          return next;
        });
      }
      setIsDownloading(false);
      return ok;
    },
    [reciter]
  );

  return (
    <AudioContext.Provider
      value={{
        reciter,
        setReciterById,
        isPlaying,
        isLoading,
        currentSurah,
        currentAyah,
        playbackMode,
        currentTime,
        duration,
        playAyah,
        playSurah,
        togglePlay,
        stopAudio,
        nextAyah,
        prevAyah,
        seekTo,
        downloadedSurahs,
        downloadSurahOffline,
        isDownloading,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error('useAudio must be used within AudioProvider');
  return ctx;
}
