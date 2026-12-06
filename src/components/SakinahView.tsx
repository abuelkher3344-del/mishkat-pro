import React, { useEffect, useRef, useState } from 'react';
import { Heart, Volume2, Wind, Play, Square, Sparkles, CloudRain } from 'lucide-react';
import { SAKINAH_MOODS, type SakinahMood } from '../data/sakinahData';
import { useAudio } from '../context/AudioContext';

export const SakinahView: React.FC = () => {
  const { playAyah } = useAudio();
  const [selectedMood, setSelectedMood] = useState<SakinahMood>(SAKINAH_MOODS[0]);
  const [calmMode, setCalmMode] = useState(false);
  const [calmSeconds, setCalmSeconds] = useState(60);
  const [rainOn, setRainOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  // Offline procedural soft rain generator via Web Audio API
  const toggleRainSound = (forceOff = false) => {
    if (rainOn || forceOff) {
      try {
        noiseNodeRef.current?.disconnect();
        audioCtxRef.current?.close();
      } catch {
        // ignore
      }
      audioCtxRef.current = null;
      noiseNodeRef.current = null;
      setRainOn(false);
      return;
    }

    try {
      const ctx = new AudioContext();
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 1.8;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 650;

      const gain = ctx.createGain();
      gain.gain.value = 0.22;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      audioCtxRef.current = ctx;
      noiseNodeRef.current = source;
      setRainOn(true);
    } catch {
      // ignore audio context restrictions
    }
  };

  useEffect(() => {
    return () => toggleRainSound(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!calmMode) return;
    if (calmSeconds <= 0) {
      setCalmMode(false);
      toggleRainSound(true);
      return;
    }
    const timer = setInterval(() => {
      setCalmSeconds((s) => s - 1);
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calmMode, calmSeconds]);

  const startCalmMinute = () => {
    setCalmSeconds(60);
    setCalmMode(true);
    if (!rainOn) toggleRainSound();
  };

  const breathPhase =
    calmSeconds % 8 >= 4 ? 'شهيق عميق مع قول: سبحان الله' : 'زفير هادئ مع قول: الحمد لله';

  return (
    <div className="w-full h-full overflow-y-auto p-3 sm:p-6 islamic-pattern">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <div className="p-5 rounded-3xl bg-[var(--bg-card)] border border-[#10B981]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10B981]/15 text-[#10B981] text-xs font-bold mb-2">
              <Heart className="w-3.5 h-3.5" />
              <span>القسم الثالث • السكينة النفسية والقرآن</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold">بماذا تشعر الآن؟</h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              اختر حالتك النفسية لتجد آيات قرآنية تطبطب على قلبك وأدعية نبوية مأثورة.
            </p>
          </div>

          <button
            onClick={startCalmMinute}
            className="btn-press flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#10B981] text-[#0B131E] font-bold text-sm shrink-0"
          >
            <Wind className="w-4 h-4" />
            <span>دقيقة طمأنينة (تنفس وتسبيح)</span>
          </button>
        </div>

        {/* 1-Minute Calm Mode Overlay */}
        {calmMode && (
          <div className="p-6 sm:p-10 rounded-3xl bg-[#071420] border-2 border-[#10B981]/60 text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#10B981]/15 text-[#10B981] text-xs font-bold">
              <CloudRain className="w-4 h-4" />
              <span>وضع دقيقة طمأنينة • تنفّس بهدوء</span>
            </div>

            <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-[#10B981]/20 border-2 border-[#10B981] animate-breathe" />
              <div className="relative z-10 text-center">
                <div className="text-4xl font-extrabold text-[#D4AF37]">{calmSeconds}</div>
                <div className="text-xs text-[var(--text-secondary)]">ثانية</div>
              </div>
            </div>

            <div className="text-lg sm:text-xl font-bold text-[#10B981]">{breathPhase}</div>
            <p className="font-quran text-2xl text-[#D4AF37]">
              أَلَا بِذِكۡرِ ٱللَّهِ تَطۡمَئِنُّ ٱلۡقُلُوبُ
            </p>

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => toggleRainSound()}
                className="btn-press px-4 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs font-bold flex items-center gap-1.5"
              >
                <CloudRain className="w-4 h-4 text-sky-400" />
                <span>{rainOn ? 'إيقاف صوت المطر' : 'تشغيل صوت المطر'}</span>
              </button>
              <button
                onClick={() => {
                  setCalmMode(false);
                  toggleRainSound(true);
                }}
                className="btn-press px-4 py-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-1.5"
              >
                <Square className="w-3.5 h-3.5" />
                <span>إنهاء الجلسة</span>
              </button>
            </div>
          </div>
        )}

        {/* Mood Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {SAKINAH_MOODS.map((mood) => {
            const active = mood.id === selectedMood.id;
            return (
              <button
                key={mood.id}
                onClick={() => setSelectedMood(mood)}
                className={`btn-press p-4 rounded-2xl border text-right transition-colors ${
                  active
                    ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#D4AF37]'
                    : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[#10B981]/50'
                }`}
              >
                <div className="text-2xl mb-1.5">{mood.emoji}</div>
                <div className="font-bold text-sm">{mood.label}</div>
                <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">{mood.subtitle}</div>
              </button>
            );
          })}
        </div>

        {/* Selected Mood Verses & Prophetic Dua */}
        <div className="space-y-4">
          {selectedMood.ayahs.map((item, idx) => (
            <div
              key={idx}
              className="p-5 sm:p-6 rounded-3xl bg-[var(--bg-card)] border border-[#D4AF37]/30 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#D4AF37]">
                  سورة {item.surahName}
                </span>
                <button
                  onClick={() => playAyah(item.surahNumber, item.ayahNumber)}
                  className="btn-press flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#10B981] text-[#0B131E] font-bold text-xs"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>تلاوة هادئة</span>
                </button>
              </div>

              <p className="font-quran text-2xl sm:text-3xl leading-[2.3] text-center py-2">
                {item.text}
              </p>

              <div className="p-3.5 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)] flex items-start gap-2.5 text-xs sm:text-sm">
                <Sparkles className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                <p className="text-[var(--text-secondary)] leading-relaxed">{item.reflection}</p>
              </div>
            </div>
          ))}

          {/* Prophetic Dua Card */}
          <div className="p-5 sm:p-6 rounded-3xl bg-[#10B981]/10 border border-[#10B981]/40 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-[#10B981] flex items-center gap-2">
                <Volume2 className="w-4 h-4" />
                دعاء نبوي مأثور لهذه الحالة
              </span>
              <span className="text-xs text-[var(--text-secondary)]">{selectedMood.dua.source}</span>
            </div>
            <p className="text-base sm:text-lg font-semibold leading-loose">{selectedMood.dua.text}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
