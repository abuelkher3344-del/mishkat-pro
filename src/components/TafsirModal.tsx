import React from 'react';
import { X, BookOpen, Sparkles, GitCompare, Volume2, Copy, Check } from 'lucide-react';
import type { AyahData } from '../data/offlineQuran';
import { SURAHS, toArabicDigits } from '../data/surahs';

interface TafsirModalProps {
  surahNumber: number;
  ayah: AyahData | null;
  onClose: () => void;
  onPlayAyah: (surahNum: number, ayahNum: number) => void;
  onJumpToSurah?: (surahNum: number) => void;
}

export const TafsirModal: React.FC<TafsirModalProps> = ({
  surahNumber,
  ayah,
  onClose,
  onPlayAyah,
  onJumpToSurah,
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!ayah) return null;
  const surah = SURAHS.find((s) => s.number === surahNumber);

  const handleCopy = () => {
    const text = `${ayah.text} ﴿${surah?.cleanName}: ${ayah.numberInSurah}﴾\n\nالتفسير الميسر:\n${ayah.tafsir}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[88dvh] bg-[var(--bg-card)] border border-[#D4AF37]/40 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-card-alt)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base">
                التفسير والتدبر — سورة {surah?.cleanName}
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                الآية {toArabicDigits(ayah.numberInSurah)} • التفسير الميسر والمتشابهات
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onPlayAyah(surahNumber, ayah.numberInSurah)}
              className="btn-press p-2 rounded-xl bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30"
              title="استماع للآية"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleCopy}
              className="btn-press p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]"
              title="نسخ الآية والتفسير"
            >
              {copied ? <Check className="w-4 h-4 text-[#10B981]" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="btn-press p-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 space-y-4">
          {/* Ayah box */}
          <div className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[#D4AF37]/30 text-center">
            <p className="font-quran text-2xl sm:text-3xl leading-[2.3] text-[#D4AF37]">
              {ayah.text}{' '}
              <span className="text-base text-[#10B981]">﴿{toArabicDigits(ayah.numberInSurah)}﴾</span>
            </p>
          </div>

          {/* Tafsir Al-Muyassar */}
          <div className="p-4 rounded-2xl bg-[var(--bg-card-alt)] border border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-[#10B981] font-bold text-sm mb-2">
              <BookOpen className="w-4 h-4" />
              <span>التفسير الميسر</span>
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-primary)]">
              {ayah.tafsir}
            </p>
          </div>

          {/* Word Meanings */}
          {ayah.wordMeanings && ayah.wordMeanings.length > 0 && (
            <div className="p-4 rounded-2xl bg-[var(--bg-card-alt)] border border-[var(--border-subtle)]">
              <div className="flex items-center gap-2 text-[#D4AF37] font-bold text-sm mb-2.5">
                <Sparkles className="w-4 h-4" />
                <span>معاني الكلمات</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ayah.wordMeanings.map((wm, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] flex flex-col gap-0.5"
                  >
                    <span className="font-quran text-lg text-[#D4AF37] leading-snug">{wm.word}</span>
                    <span className="text-xs text-[var(--text-secondary)]">{wm.meaning}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Asbab Al-Nuzul */}
          {ayah.asbabNuzul && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30">
              <div className="font-bold text-sm text-amber-400 mb-1.5">أسباب النزول وفضل الآية</div>
              <p className="text-sm leading-relaxed">{ayah.asbabNuzul}</p>
            </div>
          )}

          {/* Mutashabihat */}
          {ayah.mutashabihat && ayah.mutashabihat.length > 0 && (
            <div className="p-4 rounded-2xl bg-[var(--bg-card-alt)] border border-[var(--border-subtle)]">
              <div className="flex items-center gap-2 text-sky-400 font-bold text-sm mb-2.5">
                <GitCompare className="w-4 h-4" />
                <span>متشابهات الآية في سور أخرى (لترسيخ الحفظ)</span>
              </div>
              <div className="space-y-2">
                {ayah.mutashabihat.map((m, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      onJumpToSurah?.(m.surahNum);
                      onClose();
                    }}
                    className="w-full text-right p-3 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] hover:border-sky-400/50 transition-colors"
                  >
                    <div className="text-xs font-bold text-sky-400 mb-1">
                      سورة {m.surah} — آية {toArabicDigits(m.ayahNum)}
                    </div>
                    <div className="font-quran text-lg leading-relaxed">{m.text}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
