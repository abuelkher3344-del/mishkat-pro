import React, { useEffect, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  Circle,
  GitCompare,
  Sparkles,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import { getKV, setKV, type KhatmaState } from '../services/storage';
import { EXTRA_TAFSIR_MAP } from '../data/tafsirExtras';
import { SURAHS, toArabicDigits } from '../data/surahs';

const TOTAL_PAGES = 604;
const PRAYERS = [
  { id: 'fajr', label: 'بعد صلاة الفجر' },
  { id: 'dhuhr', label: 'بعد صلاة الظهر' },
  { id: 'asr', label: 'بعد صلاة العصر' },
  { id: 'maghrib', label: 'بعد صلاة المغرب' },
  { id: 'isha', label: 'بعد صلاة العشاء' },
];

const TODAY_KEY = () => new Date().toISOString().slice(0, 10);

const DEFAULT_KHATMA: KhatmaState = {
  targetDays: 30,
  completedPages: 0,
  startDate: TODAY_KEY(),
  dailyChecklist: {},
  lastChecklistDate: TODAY_KEY(),
};

export const KhatmaView: React.FC = () => {
  const [state, setState] = useState<KhatmaState>(DEFAULT_KHATMA);

  useEffect(() => {
    getKV<KhatmaState>('khatma_state', DEFAULT_KHATMA).then((saved) => {
      if (saved.lastChecklistDate !== TODAY_KEY()) {
        const resetDaily = { ...saved, dailyChecklist: {}, lastChecklistDate: TODAY_KEY() };
        setState(resetDaily);
        setKV('khatma_state', resetDaily);
      } else {
        setState(saved);
      }
    });
  }, []);

  const updateState = (next: KhatmaState) => {
    setState(next);
    setKV('khatma_state', next);
  };

  const pagesPerDay = Math.ceil(TOTAL_PAGES / state.targetDays);
  const pagesPerPrayer = Math.max(1, Math.round(pagesPerDay / 5));
  const overallPct = Math.min(100, Math.round((state.completedPages / TOTAL_PAGES) * 100));
  const checkedTodayCount = PRAYERS.filter((p) => state.dailyChecklist[p.id]).length;
  const dailyPct = Math.round((checkedTodayCount / 5) * 100);

  const togglePrayerWird = (prayerId: string) => {
    const currentlyChecked = Boolean(state.dailyChecklist[prayerId]);
    const nextChecklist = { ...state.dailyChecklist, [prayerId]: !currentlyChecked };
    const delta = currentlyChecked ? -pagesPerPrayer : pagesPerPrayer;
    const nextPages = Math.max(0, Math.min(TOTAL_PAGES, state.completedPages + delta));
    updateState({
      ...state,
      dailyChecklist: nextChecklist,
      completedPages: nextPages,
      lastChecklistDate: TODAY_KEY(),
    });
  };

  const featuredTadabbur = Object.entries(EXTRA_TAFSIR_MAP).slice(0, 6);

  return (
    <div className="w-full h-full overflow-y-auto p-3 sm:p-6 islamic-pattern">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <div className="p-5 rounded-3xl bg-[var(--bg-card)] border border-[#D4AF37]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] text-xs font-bold mb-2">
              <BookMarked className="w-3.5 h-3.5" />
              <span>القسم الرابع • مُنظّم الختمة والتدبر</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold">ختمتي والتدبر برو</h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              حدّد مدة الختمة ليقسّم التطبيق وردك تلقائياً بعد كل صلاة، وتدبّر معاني الكلمات والمتشابهات.
            </p>
          </div>

          <button
            onClick={() => updateState({ ...DEFAULT_KHATMA, targetDays: state.targetDays })}
            className="btn-press flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--bg-card-alt)] border border-[var(--border-subtle)] text-xs font-bold self-start sm:self-center"
          >
            <RotateCcw className="w-4 h-4" />
            <span>بدء ختمة جديدة</span>
          </button>
        </div>

        {/* Khatma Duration Selector */}
        <div className="p-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-5">
          <div>
            <h3 className="font-bold text-sm text-[var(--text-secondary)] mb-2.5">
              اختر مدة الختمة المطلوبة (604 صفحات)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[7, 15, 30, 60].map((days) => {
                const active = state.targetDays === days;
                const daily = Math.ceil(TOTAL_PAGES / days);
                return (
                  <button
                    key={days}
                    onClick={() => updateState({ ...state, targetDays: days })}
                    className={`btn-press p-3.5 rounded-2xl border text-center ${
                      active
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#D4AF37]'
                        : 'bg-[var(--bg-main)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="text-xl font-extrabold">{toArabicDigits(days)} يوماً</div>
                    <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {toArabicDigits(daily)} صفحة يومياً
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Overall Progress */}
          <div className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2.5">
            <div className="flex items-center justify-between text-sm font-bold">
              <span>تقدم الختمة الإجمالي</span>
              <span className="text-[#D4AF37]">
                {toArabicDigits(state.completedPages)} / {toArabicDigits(TOTAL_PAGES)} صفحة ({overallPct}%)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-[var(--bg-card)] overflow-hidden">
              <div
                className="h-full bg-[#D4AF37] transition-all duration-300"
                style={{ width: `${overallPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>الورد اليومي: {toArabicDigits(pagesPerDay)} صفحة</span>
              <span>معدل كل صلاة: {toArabicDigits(pagesPerPrayer)} صفحات</span>
            </div>
          </div>

          {/* 5 Prayers Daily Checklist */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm">ورد اليوم موزّعاً بعد الصلوات الخمس</h3>
              <span className="text-xs font-bold text-[#10B981]">إنجاز اليوم: {dailyPct}%</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              {PRAYERS.map((p) => {
                const done = Boolean(state.dailyChecklist[p.id]);
                return (
                  <button
                    key={p.id}
                    onClick={() => togglePrayerWird(p.id)}
                    className={`btn-press p-3.5 rounded-2xl border flex sm:flex-col items-center justify-between sm:justify-center gap-2 text-center ${
                      done
                        ? 'bg-[#10B981]/15 border-[#10B981] text-[#10B981]'
                        : 'bg-[var(--bg-main)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6 text-[var(--text-secondary)]" />}
                    <div>
                      <div className="font-bold text-xs sm:text-sm">{p.label}</div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        {toArabicDigits(pagesPerPrayer)} صفحات
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tadabbur, Word Meanings & Mutashabihat Highlights */}
        <div className="p-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#10B981]" />
            <h3 className="font-bold text-base">مختارات التدبر ومعاني الكلمات والمتشابهات</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {featuredTadabbur.map(([key, info]) => {
              const [sNum, aNum] = key.split(':').map(Number);
              const surah = SURAHS.find((s) => s.number === sNum);
              return (
                <div
                  key={key}
                  className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#D4AF37]/15 text-[#D4AF37]">
                      سورة {surah?.cleanName} — آية {toArabicDigits(aNum)}
                    </span>
                    <Sparkles className="w-4 h-4 text-[#10B981]" />
                  </div>

                  {info.wordMeanings && (
                    <div className="space-y-1">
                      {info.wordMeanings.map((w, i) => (
                        <div key={i} className="text-xs">
                          <span className="font-quran text-base text-[#D4AF37] ml-1.5">{w.word}:</span>
                          <span className="text-[var(--text-secondary)]">{w.meaning}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {info.asbabNuzul && (
                    <p className="text-xs text-amber-300/90 leading-relaxed">{info.asbabNuzul}</p>
                  )}

                  {info.mutashabihat && info.mutashabihat.length > 0 && (
                    <div className="pt-2 border-t border-[var(--border-subtle)] text-xs text-sky-400 flex items-center gap-1.5">
                      <GitCompare className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        تشابه مع سورة {info.mutashabihat[0].surah} (آية {info.mutashabihat[0].ayahNum})
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
