import React, { useEffect, useState, useMemo } from 'react';
import {
  Play,
  Pause,
  Search,
  Download,
  CheckCircle2,
  Mic2,
  BookOpen,
  ZoomIn,
  ZoomOut,
  Bookmark,
  ChevronRight,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { SURAHS, toArabicDigits, type SurahMeta } from '../data/surahs';
import { RECITERS } from '../data/reciters';
import type { AyahData } from '../data/offlineQuran';
import { loadSurahAyahs } from '../services/quranApi';
import { useAudio } from '../context/AudioContext';
import { getKV, setKV } from '../services/storage';
import { TafsirModal } from './TafsirModal';

interface MushafViewProps {
  fontSize: number;
  setFontSize: (n: number) => void;
}

export const MushafView: React.FC<MushafViewProps> = ({ fontSize, setFontSize }) => {
  const {
    reciter,
    setReciterById,
    isPlaying,
    currentSurah,
    currentAyah,
    playAyah,
    playSurah,
    togglePlay,
    downloadedSurahs,
    downloadSurahOffline,
    isDownloading,
  } = useAudio();

  const [selectedSurah, setSelectedSurah] = useState<number>(1);
  const [ayahs, setAyahs] = useState<AyahData[]>([]);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSurahDrawer, setShowSurahDrawer] = useState(false);
  const [showRecitersModal, setShowRecitersModal] = useState(false);
  const [reciterSearch, setReciterSearch] = useState('');
  const [selectedAyahForTafsir, setSelectedAyahForTafsir] = useState<AyahData | null>(null);
  const [bookmark, setBookmark] = useState<{ surah: number; ayah: number } | null>(null);

  useEffect(() => {
    getKV<{ surah: number; ayah: number } | null>('bookmark', null).then((bm) => {
      if (bm) setBookmark(bm);
    });
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingSurah(true);
    loadSurahAyahs(selectedSurah).then((data) => {
      if (active) {
        setAyahs(data);
        setLoadingSurah(false);
      }
    });
    return () => {
      active = false;
    };
  }, [selectedSurah]);

  const surahMeta: SurahMeta = useMemo(
    () => SURAHS.find((s) => s.number === selectedSurah) || SURAHS[0],
    [selectedSurah]
  );

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return SURAHS;
    return SURAHS.filter(
      (s) =>
        s.cleanName.includes(q) ||
        s.name.includes(q) ||
        s.englishName.toLowerCase().includes(q.toLowerCase()) ||
        String(s.number) === q
    );
  }, [searchQuery]);

  const filteredReciters = useMemo(() => {
    const q = reciterSearch.trim();
    if (!q) return RECITERS;
    return RECITERS.filter(
      (r) => r.name.includes(q) || r.country.includes(q) || r.style.includes(q)
    );
  }, [reciterSearch]);

  const isCurrentSurahDownloaded = downloadedSurahs.includes(`${reciter.id}:${selectedSurah}`);

  const saveBookmark = (ayahNum: number) => {
    const bm = { surah: selectedSurah, ayah: ayahNum };
    setBookmark(bm);
    setKV('bookmark', bm);
  };

  return (
    <div className="w-full h-full flex flex-col lg:flex-row overflow-hidden">
      {/* Desktop Surah List Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 shrink-0 border-l border-[var(--border-subtle)] bg-[var(--bg-card)] h-full">
        <div className="p-3 border-b border-[var(--border-subtle)]">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-secondary)] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن سورة (114)..."
              className="w-full bg-[var(--bg-main)] border border-[var(--border-subtle)] rounded-xl pr-9 pl-3 py-2 text-sm focus:outline-none focus:border-[#D4AF37]"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredSurahs.map((s) => {
            const active = s.number === selectedSurah;
            return (
              <button
                key={s.number}
                onClick={() => setSelectedSurah(s.number)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-right transition-colors ${
                  active
                    ? 'bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#D4AF37]'
                    : 'hover:bg-[var(--bg-card-alt)] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${
                      active
                        ? 'bg-[#D4AF37] text-[#0B131E]'
                        : 'bg-[var(--bg-main)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {s.number}
                  </span>
                  <div>
                    <div className="font-bold text-sm">{s.cleanName}</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      {s.revelation} • {s.ayahs} آية
                    </div>
                  </div>
                </div>
                <span className="text-[11px] text-[var(--text-secondary)]">ص {s.startPage}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Mushaf Reading Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Controls Bar */}
        <div className="px-3 sm:px-5 py-2.5 bg-[var(--bg-card)] border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            {/* Mobile Surah Picker Button */}
            <button
              onClick={() => setShowSurahDrawer(true)}
              className="lg:hidden btn-press flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold"
            >
              <BookOpen className="w-4 h-4" />
              <span>سورة {surahMeta.cleanName}</span>
            </button>

            {/* Reciter Selector */}
            <button
              onClick={() => setShowRecitersModal(true)}
              className="btn-press flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-card-alt)] border border-[var(--border-subtle)] hover:border-[#10B981]/50 text-xs sm:text-sm font-semibold max-w-[200px] sm:max-w-[260px]"
            >
              <Mic2 className="w-4 h-4 text-[#10B981] shrink-0" />
              <span className="truncate">{reciter.name}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Play Surah */}
            <button
              onClick={() => {
                if (isPlaying && currentSurah === selectedSurah) {
                  togglePlay();
                } else {
                  playSurah(selectedSurah);
                }
              }}
              className="btn-press flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#10B981] text-[#0B131E] font-bold text-xs sm:text-sm"
            >
              {isPlaying && currentSurah === selectedSurah ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>إيقاف</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>تلاوة</span>
                </>
              )}
            </button>

            {/* Offline Download */}
            <button
              onClick={() => downloadSurahOffline(selectedSurah)}
              disabled={isDownloading}
              className={`btn-press p-2 rounded-xl border text-xs flex items-center gap-1 ${
                isCurrentSurahDownloaded
                  ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]'
                  : 'bg-[var(--bg-card-alt)] border-[var(--border-subtle)]'
              }`}
              title="حفظ السورة للاستماع أوفلاين"
            >
              {isDownloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isCurrentSurahDownloaded ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Download className="w-4 h-4" />
              )}
            </button>

            {/* Font size */}
            <button
              onClick={() => setFontSize(Math.max(20, fontSize - 2))}
              className="btn-press p-2 rounded-xl bg-[var(--bg-card-alt)] border border-[var(--border-subtle)]"
              title="تصغير الخط"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => setFontSize(Math.min(44, fontSize + 2))}
              className="btn-press p-2 rounded-xl bg-[var(--bg-card-alt)] border border-[var(--border-subtle)]"
              title="تكبير الخط"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mushaf Content Scrollable */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 islamic-pattern">
          <div className="max-w-4xl mx-auto">
            {/* Bookmark Banner */}
            {bookmark && bookmark.surah !== selectedSurah && (
              <button
                onClick={() => setSelectedSurah(bookmark.surah)}
                className="w-full mb-4 px-4 py-2.5 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-between text-xs sm:text-sm"
              >
                <span className="flex items-center gap-2 text-[#D4AF37] font-bold">
                  <Bookmark className="w-4 h-4" />
                  متابعة القراءة من علامتك: سورة{' '}
                  {SURAHS.find((s) => s.number === bookmark.surah)?.cleanName} — آية {bookmark.ayah}
                </span>
                <ChevronRight className="w-4 h-4 text-[#D4AF37] rotate-180" />
              </button>
            )}

            {/* Surah Ornamental Header */}
            <div className="mb-5 p-4 sm:p-5 rounded-3xl bg-[var(--bg-card)] border-2 border-[#D4AF37]/40 text-center relative overflow-hidden">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] text-xs font-bold mb-2">
                <span>سورة رقم {toArabicDigits(surahMeta.number)}</span>
                <span>•</span>
                <span>{surahMeta.revelation}</span>
                <span>•</span>
                <span>{toArabicDigits(surahMeta.ayahs)} آية</span>
                <span>•</span>
                <span>الجزء {toArabicDigits(surahMeta.juz)}</span>
              </div>
              <h2 className="font-quran text-3xl sm:text-4xl text-[#D4AF37] leading-normal">
                سُورَةُ {surahMeta.name}
              </h2>
              {selectedSurah !== 1 && selectedSurah !== 9 && (
                <p className="font-quran text-2xl sm:text-3xl mt-2 text-[var(--text-primary)]">
                  بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِيمِ
                </p>
              )}
              <p className="text-[11px] text-[var(--text-secondary)] mt-2 flex items-center justify-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#10B981]" />
                اضغط على أي آية لعرض التفسير الميسر ومعاني الكلمات والمتشابهات، أو للاستماع إليها
              </p>
            </div>

            {/* Ayahs List */}
            {loadingSurah ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 text-[var(--text-secondary)]">
                <Loader2 className="w-8 h-8 animate-spin text-[#D4AF37]" />
                <span className="text-sm font-semibold">جاري تحميل الآيات بالرسم العثماني...</span>
              </div>
            ) : (
              <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-3xl p-4 sm:p-7 space-y-3">
                {ayahs.map((ayah) => {
                  const isReciting =
                    isPlaying && currentSurah === selectedSurah && currentAyah === ayah.numberInSurah;
                  const isBookmarked =
                    bookmark?.surah === selectedSurah && bookmark?.ayah === ayah.numberInSurah;

                  return (
                    <div
                      key={ayah.numberInSurah}
                      onClick={() => setSelectedAyahForTafsir(ayah)}
                      className={`group p-3.5 sm:p-4 rounded-2xl border transition-colors cursor-pointer ${
                        isReciting
                          ? 'bg-[#10B981]/12 border-[#10B981]/60'
                          : 'bg-[var(--bg-main)]/50 border-[var(--border-subtle)] hover:border-[#D4AF37]/50'
                      }`}
                    >
                      <p
                        className="font-quran text-right text-[var(--text-primary)]"
                        style={{ fontSize: `${fontSize}px`, lineHeight: 2.35 }}
                      >
                        {ayah.text}{' '}
                        <span className="inline-flex items-center justify-center text-[#D4AF37] mx-1 text-[0.75em]">
                          ﴿{toArabicDigits(ayah.numberInSurah)}﴾
                        </span>
                      </p>

                      <div className="mt-2 pt-2 border-t border-[var(--border-subtle)]/60 flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              playAyah(selectedSurah, ayah.numberInSurah, ayahs.length);
                            }}
                            className="btn-press flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#10B981]/15 text-[#10B981] font-semibold"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>استماع</span>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedAyahForTafsir(ayah);
                            }}
                            className="btn-press flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D4AF37]/15 text-[#D4AF37] font-semibold"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>التفسير</span>
                          </button>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            saveBookmark(ayah.numberInSurah);
                          }}
                          className={`btn-press p-1.5 rounded-lg ${
                            isBookmarked ? 'text-[#D4AF37]' : 'text-[var(--text-secondary)]'
                          }`}
                          title="حفظ علامة قراءة"
                        >
                          <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Surah Drawer */}
      {showSurahDrawer && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex justify-start"
          onClick={() => setShowSurahDrawer(false)}
        >
          <div
            className="w-80 max-w-[85vw] h-full bg-[var(--bg-card)] border-l border-[#D4AF37]/30 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <h3 className="font-bold text-base text-[#D4AF37]">فهرس السور (114)</h3>
              <button
                onClick={() => setShowSurahDrawer(false)}
                className="px-3 py-1 rounded-lg bg-[var(--bg-card-alt)] text-xs font-bold"
              >
                إغلاق
              </button>
            </div>
            <div className="p-3 border-b border-[var(--border-subtle)]">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم السورة أو رقمها..."
                className="w-full bg-[var(--bg-main)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {filteredSurahs.map((s) => (
                <button
                  key={s.number}
                  onClick={() => {
                    setSelectedSurah(s.number);
                    setShowSurahDrawer(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-right ${
                    s.number === selectedSurah
                      ? 'bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#D4AF37]'
                      : 'hover:bg-[var(--bg-card-alt)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-[var(--bg-main)] text-xs font-bold flex items-center justify-center">
                      {s.number}
                    </span>
                    <div>
                      <div className="font-bold text-sm">{s.cleanName}</div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        {s.revelation} • {s.ayahs} آية
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 20+ Reciters Modal */}
      {showRecitersModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowRecitersModal(false)}
        >
          <div
            className="w-full sm:max-w-2xl max-h-[85dvh] bg-[var(--bg-card)] border border-[#D4AF37]/40 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-card-alt)]">
              <div>
                <h3 className="font-bold text-base text-[#D4AF37]">
                  اختر القارئ ({RECITERS.length} قارئاً وتلاوة)
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  أشهر قراء العالم الإسلامي بجودة عالية ودعم التظليل التلقائي
                </p>
              </div>
              <button
                onClick={() => setShowRecitersModal(false)}
                className="px-3 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs font-bold"
              >
                إغلاق
              </button>
            </div>
            <div className="p-3 border-b border-[var(--border-subtle)]">
              <input
                type="text"
                value={reciterSearch}
                onChange={(e) => setReciterSearch(e.target.value)}
                placeholder="ابحث عن قارئ (العفاسي، المعيقلي، الدوسري، المنشاوي...)"
                className="w-full bg-[var(--bg-main)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="flex-1 overflow-y-auto p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredReciters.map((r) => {
                const active = r.id === reciter.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => {
                      setReciterById(r.id);
                      setShowRecitersModal(false);
                    }}
                    className={`btn-press p-3 rounded-2xl border text-right flex items-center justify-between ${
                      active
                        ? 'bg-[#10B981]/15 border-[#10B981] text-[#10B981]'
                        : 'bg-[var(--bg-main)] border-[var(--border-subtle)] hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm">{r.name}</div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        {r.style} • {r.country}
                      </div>
                    </div>
                    {active && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tafsir & Mutashabihat Modal */}
      <TafsirModal
        surahNumber={selectedSurah}
        ayah={selectedAyahForTafsir}
        onClose={() => setSelectedAyahForTafsir(null)}
        onPlayAyah={(s, a) => playAyah(s, a, ayahs.length)}
        onJumpToSurah={(s) => setSelectedSurah(s)}
      />
    </div>
  );
};
