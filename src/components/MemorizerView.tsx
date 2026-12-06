import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  Mic,
  MicOff,
  Eye,
  EyeOff,
  Lightbulb,
  RotateCcw,
  CheckCircle2,
  CalendarClock,
  Award,
  AlertCircle,
} from 'lucide-react';
import { SURAHS, toArabicDigits } from '../data/surahs';
import type { AyahData } from '../data/offlineQuran';
import { loadSurahAyahs, normalizeArabicForMatch } from '../services/quranApi';
import { getKV, setKV, type MemorizationRecord } from '../services/storage';

interface SpeechRecognitionEventLike {
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const MemorizerView: React.FC = () => {
  const [selectedSurah, setSelectedSurah] = useState(112);
  const [ayahs, setAyahs] = useState<AyahData[]>([]);
  const [hideMode, setHideMode] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [revealedCount, setRevealedCount] = useState(0);
  const [hintLevel, setHintLevel] = useState<'none' | 'letter'>('none');
  const [mistakeIndex, setMistakeIndex] = useState<number | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [records, setRecords] = useState<MemorizationRecord[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    getKV<MemorizationRecord[]>('memorization_records', [
      {
        surahNumber: 1,
        mastery: 100,
        lastReviewed: Date.now() - 86400000 * 2,
        nextReview: Date.now() + 86400000,
        intervalDays: 3,
        reviewsCount: 3,
      },
      {
        surahNumber: 112,
        mastery: 85,
        lastReviewed: Date.now() - 86400000,
        nextReview: Date.now(),
        intervalDays: 1,
        reviewsCount: 1,
      },
    ]).then(setRecords);
  }, []);

  useEffect(() => {
    loadSurahAyahs(selectedSurah).then((data) => {
      setAyahs(data);
      setRevealedCount(0);
      setHintLevel('none');
      setMistakeIndex(null);
      setTranscript('');
    });
  }, [selectedSurah]);

  // Flatten all words of the selected surah (cap to first 12 ayahs for comfortable practice)
  const practiceWords = useMemo(() => {
    const slice = ayahs.slice(0, 12);
    const list: { raw: string; norm: string; ayahNum: number }[] = [];
    slice.forEach((a) => {
      a.text
        .split(/\s+/)
        .filter(Boolean)
        .forEach((w) => {
          list.push({ raw: w, norm: normalizeArabicForMatch(w), ayahNum: a.numberInSurah });
        });
    });
    return list;
  }, [ayahs]);

  const progressPct =
    practiceWords.length > 0 ? Math.round((revealedCount / practiceWords.length) * 100) : 0;

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
      return;
    }
    setSpeechError(null);
    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    if (!SpeechRec) {
      setSpeechError('التعرف الصوتي غير مدعوم في هذا المتصفح — يمكنك استخدام أزرار التلميح أو الضغط على الكلمات للكشف اليدوي.');
      return;
    }

    const rec = new (SpeechRec as new () => SpeechRecognitionLike)();
    rec.lang = 'ar-SA';
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (event) => {
      let fullText = '';
      for (let i = 0; i < event.results.length; i++) {
        fullText += ' ' + event.results[i][0].transcript;
      }
      setTranscript(fullText.trim());
      const spokenWords = normalizeArabicForMatch(fullText).split(' ').filter(Boolean);

      setRevealedCount((prev) => {
        let idx = prev;
        let lastSpoken = spokenWords[spokenWords.length - 1] || '';
        for (const sw of spokenWords.slice(-6)) {
          if (idx < practiceWords.length) {
            const target = practiceWords[idx].norm;
            if (target && (sw === target || sw.includes(target) || target.includes(sw))) {
              idx++;
              setMistakeIndex(null);
              setHintLevel('none');
            }
          }
        }
        if (idx === prev && lastSpoken.length >= 2 && idx < practiceWords.length) {
          setMistakeIndex(idx);
        }
        return idx;
      });
    };

    rec.onerror = (e) => {
      setSpeechError(
        e.error === 'not-allowed'
          ? 'يرجى السماح بصلاحية المايكروفون للبدء في التسميع الصوتي.'
          : 'تعذّر التقاط الصوت، حاول مرة أخرى أو استخدم التسميع اليدوي.'
      );
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = rec;
    try {
      rec.start();
      setIsListening(true);
    } catch {
      setSpeechError('تعذّر تشغيل المايكروفون.');
    }
  };

  useEffect(() => {
    return () => stopListening();
  }, []);

  const handleHint = () => {
    if (revealedCount >= practiceWords.length) return;
    if (hintLevel === 'none') {
      setHintLevel('letter');
    } else {
      setRevealedCount((c) => Math.min(practiceWords.length, c + 1));
      setHintLevel('none');
      setMistakeIndex(null);
    }
  };

  const saveReviewProgress = () => {
    const mastery = Math.max(25, progressPct);
    const now = Date.now();
    setRecords((prev) => {
      const existing = prev.find((r) => r.surahNumber === selectedSurah);
      const nextInterval = existing ? Math.min(30, existing.intervalDays * 2) : 1;
      const updated: MemorizationRecord = {
        surahNumber: selectedSurah,
        mastery: existing ? Math.round((existing.mastery + mastery) / 2) : mastery,
        lastReviewed: now,
        nextReview: now + nextInterval * 86400000,
        intervalDays: nextInterval,
        reviewsCount: (existing?.reviewsCount || 0) + 1,
      };
      const nextList = existing
        ? prev.map((r) => (r.surahNumber === selectedSurah ? updated : r))
        : [updated, ...prev];
      setKV('memorization_records', nextList);
      return nextList;
    });
  };

  const surahMeta = SURAHS.find((s) => s.number === selectedSurah) || SURAHS[111];

  return (
    <div className="w-full h-full overflow-y-auto p-3 sm:p-6 islamic-pattern">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <div className="p-5 rounded-3xl bg-[var(--bg-card)] border border-[#D4AF37]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10B981]/15 text-[#10B981] text-xs font-bold mb-2">
              <Award className="w-3.5 h-3.5" />
              <span>القسم الأول • التحفيظ الذكي بالصوت</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold">مُحفّظي الذكي</h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              اخفِ الكلمات، اضغط على المايكروفون، وسمّع بصوتك ليكشف التطبيق الكلمات الصحيحة تلقائياً.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedSurah}
              onChange={(e) => setSelectedSurah(Number(e.target.value))}
              className="bg-[var(--bg-main)] border border-[var(--border-subtle)] rounded-xl px-3 py-2.5 text-sm font-bold"
            >
              {SURAHS.map((s) => (
                <option key={s.number} value={s.number}>
                  {s.number}. سورة {s.cleanName} ({s.ayahs} آية)
                </option>
              ))}
            </select>

            <button
              onClick={() => setHideMode((h) => !h)}
              className={`btn-press flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm border ${
                hideMode
                  ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#D4AF37]'
                  : 'bg-[var(--bg-card-alt)] border-[var(--border-subtle)]'
              }`}
            >
              {hideMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{hideMode ? 'وضع الإخفاء مفعّل' : 'إظهار الكل'}</span>
            </button>
          </div>
        </div>

        {/* Voice Controls & Progress */}
        <div className="p-4 sm:p-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={toggleListening}
                className={`btn-press flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm ${
                  isListening
                    ? 'bg-rose-500 text-white'
                    : 'bg-[#10B981] text-[#0B131E]'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isListening ? 'إيقاف التسميع الصوتي' : 'ابدأ التسميع بالصوت'}</span>
              </button>

              <button
                onClick={handleHint}
                className="btn-press flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] font-bold text-xs sm:text-sm"
              >
                <Lightbulb className="w-4 h-4" />
                <span>{hintLevel === 'letter' ? 'اكشف الكلمة كاملة' : 'تلميح بأول حرف'}</span>
              </button>

              <button
                onClick={() => {
                  setRevealedCount(0);
                  setMistakeIndex(null);
                  setHintLevel('none');
                  setTranscript('');
                }}
                className="btn-press p-3 rounded-2xl bg-[var(--bg-card-alt)] border border-[var(--border-subtle)]"
                title="إعادة من البداية"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-left">
                <div className="text-xs text-[var(--text-secondary)]">نسبة الإتقان</div>
                <div className="text-lg font-extrabold text-[#10B981]">{progressPct}%</div>
              </div>
              <button
                onClick={saveReviewProgress}
                className="btn-press flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#D4AF37] text-[#0B131E] font-bold text-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>تسجيل المراجعة</span>
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 rounded-full bg-[var(--bg-main)] overflow-hidden">
            <div
              className="h-full bg-[#10B981] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {speechError && (
            <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{speechError}</span>
            </div>
          )}

          {transcript && (
            <div className="p-2.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
              <span className="font-bold text-[#10B981]">ما التقطه المايك: </span>
              {transcript}
            </div>
          )}

          {/* Interactive Words Board */}
          <div className="p-4 sm:p-6 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)]">
            <div className="text-center font-quran text-2xl text-[#D4AF37] mb-4">
              سُورَةُ {surahMeta.name}
            </div>

            <div className="flex flex-wrap gap-2.5 leading-loose justify-start">
              {practiceWords.map((w, idx) => {
                const isRevealed = !hideMode || idx < revealedCount;
                const isCurrent = hideMode && idx === revealedCount;
                const isMistake = hideMode && idx === mistakeIndex;

                return (
                  <button
                    key={idx}
                    onClick={() => {
                      if (idx === revealedCount) {
                        setRevealedCount(idx + 1);
                        setHintLevel('none');
                        setMistakeIndex(null);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl font-quran text-2xl sm:text-3xl border transition-colors ${
                      isRevealed
                        ? 'bg-[#10B981]/12 border-[#10B981]/40 text-[var(--text-primary)]'
                        : isMistake
                        ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                        : isCurrent
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#D4AF37]'
                        : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-transparent select-none'
                    }`}
                    title={isRevealed ? w.raw : 'اضغط للكشف أو اقرأ بصوتك'}
                  >
                    {isRevealed
                      ? w.raw
                      : isCurrent && hintLevel === 'letter'
                      ? `${w.raw.slice(0, 2)}...`
                      : '•••••'}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] mt-4 text-center">
              تلميح: يمكنك أيضاً الضغط مباشرة على الكلمة الذهبية الحالية لكشفها عند التدريب الصامت.
            </p>
          </div>
        </div>

        {/* Spaced Repetition Review Schedule */}
        <div className="p-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 mb-4">
            <CalendarClock className="w-5 h-5 text-[#D4AF37]" />
            <h3 className="font-bold text-base">جدول المراجعة الذكية (Spaced Repetition)</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {records.map((rec) => {
              const s = SURAHS.find((x) => x.number === rec.surahNumber);
              const isDue = rec.nextReview <= Date.now();
              const daysLeft = Math.max(0, Math.ceil((rec.nextReview - Date.now()) / 86400000));
              return (
                <div
                  key={rec.surahNumber}
                  onClick={() => setSelectedSurah(rec.surahNumber)}
                  className="btn-press p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)] hover:border-[#D4AF37]/50 cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">سورة {s?.cleanName}</span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        isDue
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-[#10B981]/15 text-[#10B981]'
                      }`}
                    >
                      {isDue ? 'مستحقة اليوم' : `بعد ${toArabicDigits(daysLeft)} يوم`}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[var(--bg-card)] overflow-hidden">
                    <div
                      className="h-full bg-[#D4AF37]"
                      style={{ width: `${rec.mastery}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                    <span>الإتقان: {rec.mastery}%</span>
                    <span>عدد المراجعات: {rec.reviewsCount}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
