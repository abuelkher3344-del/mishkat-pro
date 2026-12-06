import React from 'react';
import { Play, Pause, SkipBack, SkipForward, X, Volume2, Loader2 } from 'lucide-react';
import { useAudio } from '../context/AudioContext';
import { SURAHS } from '../data/surahs';

function formatSec(sec: number): string {
  if (!sec || !isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const MiniPlayer: React.FC = () => {
  const {
    reciter,
    isPlaying,
    isLoading,
    currentSurah,
    currentAyah,
    playbackMode,
    currentTime,
    duration,
    togglePlay,
    stopAudio,
    nextAyah,
    prevAyah,
    seekTo,
  } = useAudio();

  const meta = SURAHS.find((s) => s.number === currentSurah);
  if (!isPlaying && !isLoading && currentTime === 0) return null;

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="w-full bg-[var(--bg-card)] border-t border-[#D4AF37]/30 px-3 py-2 shrink-0">
      <div className="max-w-5xl mx-auto flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center shrink-0">
              <Volume2 className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold truncate">
                سورة {meta?.cleanName}{' '}
                {playbackMode === 'ayah' && (
                  <span className="text-[#10B981] font-semibold">• آية {currentAyah}</span>
                )}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)] truncate">{reciter.name}</div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {playbackMode === 'ayah' && (
              <button
                onClick={prevAyah}
                className="btn-press p-2 rounded-lg bg-[var(--bg-card-alt)] hover:border-[#D4AF37]/50 border border-[var(--border-subtle)]"
                aria-label="الآية السابقة"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={togglePlay}
              className="btn-press w-9 h-9 rounded-xl bg-[#D4AF37] text-[#0B131E] flex items-center justify-center font-bold"
              aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
            </button>
            {playbackMode === 'ayah' && (
              <button
                onClick={nextAyah}
                className="btn-press p-2 rounded-lg bg-[var(--bg-card-alt)] hover:border-[#D4AF37]/50 border border-[var(--border-subtle)]"
                aria-label="الآية التالية"
              >
                <SkipBack className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={stopAudio}
              className="btn-press p-2 rounded-lg text-[var(--text-secondary)] hover:text-rose-400"
              aria-label="إغلاق المشغل"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-[var(--text-secondary)]">
          <span>{formatSec(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={(e) => seekTo(Number(e.target.value))}
            className="flex-1 h-1.5 accent-[#D4AF37] cursor-pointer"
            style={{ background: `linear-gradient(to left, #D4AF37 ${progress}%, #1F3248 ${progress}%)` }}
          />
          <span>{formatSec(duration)}</span>
        </div>
      </div>
    </div>
  );
};
