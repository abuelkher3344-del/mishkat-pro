import React, { useEffect, useRef, useState } from 'react';
import { Star, Trophy, Play, Square, Repeat, BookOpenCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import { SURAHS, toArabicDigits } from '../data/surahs';
import { RECITERS, getAyahAudioUrl } from '../data/reciters';
import { PROPHET_STORIES, KIDS_BADGES } from '../data/kidsData';
import type { AyahData } from '../data/offlineQuran';
import { loadSurahAyahs } from '../services/quranApi';
import { getKV, setKV, type KidsState } from '../services/storage';

const DEFAULT_KIDS: KidsState = {
  stars: 15,
  completedSurahs: [112],
  badges: ['first_surah'],
  quizScore: 0,
};

export const KidsView: React.FC = () => {
  const [kidsState, setKidsState] = useState<KidsState>(DEFAULT_KIDS);
  const [activeTab, setActiveTab] = useState<'memorize' | 'stories'>('memorize');
  const [selectedSurah, setSelectedSurah] = useState(112);
  const [ayahs, setAyahs] = useState<AyahData[]>([]);
  const [repeatCount, setRepeatCount] = useState<3 | 5 | 7>(3);
  const [teacherId, setTeacherId] = useState<'minshawy_teacher' | 'husary'>('minshawy_teacher');
  const [currentAyahIdx, setCurrentAyahIdx] = useState(0);
  const [currentRepeat, setCurrentRepeat] = useState(0);
  const [isPausedForChild, setIsPausedForChild] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedStoryIdx, setSelectedStoryIdx] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const runningRef = useRef(false);

  const kidsSurahs = SURAHS.filter((s) => s.number >= 67); // جزء تبارك وعمّ

  useEffect(() => {
    getKV<KidsState>('kids_state', DEFAULT_KIDS).then(setKidsState);
  }, []);

  useEffect(() => {
    loadSurahAyahs(selectedSurah).then((data) => {
      setAyahs(data);
      setCurrentAyahIdx(0);
    });
  }, [selectedSurah]);

  const awardStars = (amount: number, completedSurahNum?: number) => {
    setKidsState((prev) => {
      const nextStars = prev.stars + amount;
      const nextCompleted =
        completedSurahNum && !prev.completedSurahs.includes(completedSurahNum)
          ? [...prev.completedSurahs, completedSurahNum]
          : prev.completedSurahs;
      const nextBadges = KIDS_BADGES.filter((b) => nextStars >= b.reqStars).map((b) => b.id);
      const next = {
        ...prev,
        stars: nextStars,
        completedSurahs: nextCompleted,
        badges: nextBadges,
      };
      setKV('kids_state', next);
      return next;
    });
  };

  const stopAutoRepeat = () => {
    runningRef.current = false;
    setIsRunning(false);
    setIsPausedForChild(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  useEffect(() => {
    return () => stopAutoRepeat();
  }, []);

  const startAutoRepeat = () => {
    if (ayahs.length === 0) return;
    stopAutoRepeat();
    runningRef.current = true;
    setIsRunning(true);

    const reciter = RECITERS.find((r) => r.id === teacherId) || RECITERS[10];

    const playStep = (ayahIdx: number, rep: number) => {
      if (!runningRef.current) return;
      if (ayahIdx >= ayahs.length) {
        stopAutoRepeat();
        awardStars(10, selectedSurah);
        return;
      }

      setCurrentAyahIdx(ayahIdx);
      setCurrentRepeat(rep + 1);
      setIsPausedForChild(false);

      if (!audioRef.current) audioRef.current = new Audio();
      const audio = audioRef.current;
      audio.src = getAyahAudioUrl(reciter, selectedSurah, ayahs[ayahIdx].numberInSurah);

      audio.onended = () => {
        if (!runningRef.current) return;
        setIsPausedForChild(true);
        // Pause 2.5s so child repeats after Sheikh
        timerRef.current = window.setTimeout(() => {
          if (!runningRef.current) return;
          if (rep + 1 < repeatCount) {
            playStep(ayahIdx, rep + 1);
          } else {
            playStep(ayahIdx + 1, 0);
          }
        }, 2500);
      };

      audio.onerror = () => {
        stopAutoRepeat();
      };

      audio.play().catch(() => stopAutoRepeat());
    };

    playStep(currentAyahIdx, 0);
  };

  const activeStory = PROPHET_STORIES[selectedStoryIdx];

  return (
    <div className="w-full h-full overflow-y-auto p-3 sm:p-6 islamic-pattern">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Cheerful Header & Stars */}
        <div className="p-5 rounded-3xl bg-gradient-to-l from-[#10B981]/20 via-[var(--bg-card)] to-[#D4AF37]/20 border border-[#10B981]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>القسم الخامس • أشبال القرآن (جزء عمّ وتبارك)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold">أشبال القرآن الكريم</h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              ردّد خلف الشيخ المنشاوي المعلم أو الحصري، اجمع النجوم والأوسمة، واستمتع بقصص الأنبياء!
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-[var(--bg-main)] border border-[#D4AF37]/50 flex items-center gap-2">
              <Star className="w-6 h-6 text-[#D4AF37]" fill="#D4AF37" />
              <div>
                <div className="text-lg font-extrabold text-[#D4AF37] leading-none">
                  {toArabicDigits(kidsState.stars)}
                </div>
                <div className="text-[10px] text-[var(--text-secondary)]">نجمة ذهبية</div>
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-[var(--bg-main)] border border-[#10B981]/50 flex items-center gap-2">
              <Trophy className="w-6 h-6 text-[#10B981]" />
              <div>
                <div className="text-lg font-extrabold text-[#10B981] leading-none">
                  {toArabicDigits(kidsState.badges.length)}/{toArabicDigits(KIDS_BADGES.length)}
                </div>
                <div className="text-[10px] text-[var(--text-secondary)]">أوسمة</div>
              </div>
            </div>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => setActiveTab('memorize')}
            className={`btn-press py-3 rounded-2xl font-bold text-sm border flex items-center justify-center gap-2 ${
              activeTab === 'memorize'
                ? 'bg-[#10B981] text-[#0B131E] border-[#10B981]'
                : 'bg-[var(--bg-card)] border-[var(--border-subtle)]'
            }`}
          >
            <Repeat className="w-4 h-4" />
            <span>المُعلّم والتكرار التلقائي</span>
          </button>
          <button
            onClick={() => setActiveTab('stories')}
            className={`btn-press py-3 rounded-2xl font-bold text-sm border flex items-center justify-center gap-2 ${
              activeTab === 'stories'
                ? 'bg-[#D4AF37] text-[#0B131E] border-[#D4AF37]'
                : 'bg-[var(--bg-card)] border-[var(--border-subtle)]'
            }`}
          >
            <BookOpenCheck className="w-4 h-4" />
            <span>قصص الأنبياء والمسابقات</span>
          </button>
        </div>

        {activeTab === 'memorize' ? (
          <div className="space-y-4">
            {/* Controls Card */}
            <div className="p-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-[var(--text-secondary)] block mb-1.5">
                    اختر السورة (عمّ وتبارك)
                  </label>
                  <select
                    value={selectedSurah}
                    onChange={(e) => {
                      stopAutoRepeat();
                      setSelectedSurah(Number(e.target.value));
                    }}
                    className="w-full bg-[var(--bg-main)] border border-[var(--border-subtle)] rounded-xl px-3 py-2.5 text-sm font-bold"
                  >
                    {kidsSurahs.map((s) => (
                      <option key={s.number} value={s.number}>
                        سورة {s.cleanName} ({s.ayahs} آية)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-[var(--text-secondary)] block mb-1.5">
                    الشيخ المُعلّم
                  </label>
                  <select
                    value={teacherId}
                    onChange={(e) => setTeacherId(e.target.value as 'minshawy_teacher' | 'husary')}
                    className="w-full bg-[var(--bg-main)] border border-[var(--border-subtle)] rounded-xl px-3 py-2.5 text-sm font-bold"
                  >
                    <option value="minshawy_teacher">المنشاوي (المصحف المعلم)</option>
                    <option value="husary">محمود خليل الحصري</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-[var(--text-secondary)] block mb-1.5">
                    عدد التكرارات لكل آية
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([3, 5, 7] as const).map((n) => (
                      <button
                        key={n}
                        onClick={() => setRepeatCount(n)}
                        className={`btn-press py-2.5 rounded-xl font-bold text-sm border ${
                          repeatCount === n
                            ? 'bg-[#D4AF37] text-[#0B131E] border-[#D4AF37]'
                            : 'bg-[var(--bg-main)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {n} مرات
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Ayah Display */}
              <div className="p-6 rounded-2xl bg-[var(--bg-main)] border-2 border-[#10B981]/40 text-center space-y-3">
                {isRunning && (
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#10B981]/15 text-[#10B981] text-xs font-bold">
                    <span>
                      التكرار {toArabicDigits(currentRepeat)} من {toArabicDigits(repeatCount)}
                    </span>
                    <span>•</span>
                    <span>{isPausedForChild ? '🎤 دورك يا بطل! ردّد الآن...' : '🎧 استمع للشيخ بتركيز'}</span>
                  </div>
                )}

                <p className="font-quran text-3xl sm:text-4xl leading-[2.3] text-[#D4AF37]">
                  {ayahs[currentAyahIdx]?.text || 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِيمِ'}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  {isRunning ? (
                    <button
                      onClick={stopAutoRepeat}
                      className="btn-press flex items-center gap-2 px-6 py-3 rounded-2xl bg-rose-500 text-white font-bold text-sm"
                    >
                      <Square className="w-4 h-4" />
                      <span>إيقاف التكرار</span>
                    </button>
                  ) : (
                    <button
                      onClick={startAutoRepeat}
                      className="btn-press flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#10B981] text-[#0B131E] font-bold text-sm"
                    >
                      <Play className="w-4 h-4" />
                      <span>ابدأ التكرار التلقائي الذكي</span>
                    </button>
                  )}

                  <button
                    onClick={() => awardStars(10, selectedSurah)}
                    className="btn-press flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#D4AF37] font-bold text-xs sm:text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>أتممت حفظ السورة (+10 ⭐)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Badges Shelf */}
            <div className="p-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
              <h3 className="font-bold text-base mb-3 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#D4AF37]" />
                <span>أوسمة الأبطال</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {KIDS_BADGES.map((b) => {
                  const unlocked = kidsState.stars >= b.reqStars;
                  return (
                    <div
                      key={b.id}
                      className={`p-3.5 rounded-2xl border text-center ${
                        unlocked
                          ? 'bg-[#D4AF37]/15 border-[#D4AF37]/60'
                          : 'bg-[var(--bg-main)] border-[var(--border-subtle)] opacity-55'
                      }`}
                    >
                      <div className="text-3xl mb-1">{b.icon}</div>
                      <div className="font-bold text-xs sm:text-sm">{b.name}</div>
                      <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                        {unlocked ? 'تم الفتح! 🎉' : `يتطلب ${b.reqStars} ⭐`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Prophet Stories & Quiz */
          <div className="space-y-4">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {PROPHET_STORIES.map((st, idx) => (
                <button
                  key={st.id}
                  onClick={() => {
                    setSelectedStoryIdx(idx);
                    setQuizAnswer(null);
                  }}
                  className={`btn-press shrink-0 px-4 py-2.5 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-2 ${
                    idx === selectedStoryIdx
                      ? 'bg-[#D4AF37] text-[#0B131E] border-[#D4AF37]'
                      : 'bg-[var(--bg-card)] border-[var(--border-subtle)]'
                  }`}
                >
                  <span>{st.emoji}</span>
                  <span>{st.prophet}</span>
                </button>
              ))}
            </div>

            <div className="p-5 sm:p-6 rounded-3xl bg-[var(--bg-card)] border border-[#D4AF37]/35 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{activeStory.emoji}</span>
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#D4AF37]">
                    {activeStory.title}
                  </h3>
                  <p className="text-xs text-[#10B981] font-bold">قصة مبسطة لأشبال القرآن</p>
                </div>
              </div>

              <p className="text-sm sm:text-base leading-loose">{activeStory.summary}</p>

              <div className="p-3.5 rounded-2xl bg-[#10B981]/12 border border-[#10B981]/30 text-xs sm:text-sm">
                <span className="font-bold text-[#10B981]">الدرس الجميل: </span>
                {activeStory.lesson}
              </div>

              {/* Interactive Quiz */}
              <div className="p-4 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-3">
                <div className="font-bold text-sm text-[#D4AF37]">
                  مسابقة سريعة (+5 نجوم ⭐): {activeStory.quiz.question}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {activeStory.quiz.options.map((opt, idx) => {
                    const isSelected = quizAnswer === idx;
                    const isCorrect = idx === activeStory.quiz.correctIndex;
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          if (quizAnswer === null && isCorrect) {
                            awardStars(5);
                          }
                          setQuizAnswer(idx);
                        }}
                        className={`btn-press p-3 rounded-xl border text-sm font-bold ${
                          isSelected
                            ? isCorrect
                              ? 'bg-[#10B981] text-[#0B131E] border-[#10B981]'
                              : 'bg-rose-500/20 text-rose-300 border-rose-500'
                            : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[#D4AF37]/50'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizAnswer !== null && (
                  <div
                    className={`text-xs font-bold ${
                      quizAnswer === activeStory.quiz.correctIndex
                        ? 'text-[#10B981]'
                        : 'text-rose-400'
                    }`}
                  >
                    {quizAnswer === activeStory.quiz.correctIndex
                      ? 'أحسنت يا بطل! إجابة صحيحة وحصلت على 5 نجوم ذهبية ⭐🎉'
                      : 'حاول مرة أخرى يا بطل، أنت قريب من الإجابة الصحيحة!'}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
