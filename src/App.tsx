import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Mic,
  Film,
  Heart,
  BookMarked,
  Star,
  Clock,
  Sun,
  Moon,
} from 'lucide-react';
import { AudioProvider } from './context/AudioContext';
import { MushafView } from './components/MushafView';
import { MemorizerView } from './components/MemorizerView';
import { ReelsView } from './components/ReelsView';
import { SakinahView } from './components/SakinahView';
import { KhatmaView } from './components/KhatmaView';
import { KidsView } from './components/KidsView';
import { PrayerQiblaAdhkarView } from './components/PrayerQiblaAdhkarView';
import { MiniPlayer } from './components/MiniPlayer';
import { getKV, setKV } from './services/storage';

type NavTab = 'mushaf' | 'memorizer' | 'reels' | 'sakinah' | 'khatma' | 'kids' | 'prayer';

const NAV_ITEMS: { id: NavTab; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'mushaf', label: 'المصحف الشامل', shortLabel: 'المصحف', icon: BookOpen },
  { id: 'memorizer', label: 'مُحفّظي الذكي', shortLabel: 'محفّظي', icon: Mic },
  { id: 'reels', label: 'آية ريلز', shortLabel: 'ريلز', icon: Film },
  { id: 'sakinah', label: 'سكينة القلب', shortLabel: 'سكينة', icon: Heart },
  { id: 'khatma', label: 'ختمتي والتدبر', shortLabel: 'ختمتي', icon: BookMarked },
  { id: 'kids', label: 'أشبال القرآن', shortLabel: 'أشبال', icon: Star },
  { id: 'prayer', label: 'الصلاة والأذكار', shortLabel: 'الصلاة', icon: Clock },
];

const MishkatLogoSvg: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="64" height="64" rx="16" fill="#0B131E" stroke="#D4AF37" strokeWidth="2" />
    <path d="M32 10L36 16H28L32 10Z" fill="#D4AF37" />
    <path d="M24 20C24 17 27.5 16 32 16C36.5 16 40 17 40 20L43 36C43 41 38 45 32 45C26 45 21 41 21 36L24 20Z" fill="#10B981" fillOpacity="0.25" stroke="#D4AF37" strokeWidth="2.2" />
    <path d="M32 23C34.5 27 36 30 36 33C36 35.5 34.2 37.5 32 37.5C29.8 37.5 28 35.5 28 33C28 30 29.5 27 32 23Z" fill="#D4AF37" />
    <path d="M16 48C22 46 28 48 32 51C36 48 42 46 48 48V54C42 52 36 54 32 56C28 54 22 52 16 54V48Z" fill="#10B981" stroke="#D4AF37" strokeWidth="1.5" />
  </svg>
);

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('mushaf');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [fontSize, setFontSize] = useState<number>(28);

  useEffect(() => {
    getKV<'dark' | 'light'>('theme', 'dark').then((t) => {
      setTheme(t);
      document.documentElement.classList.toggle('light', t === 'light');
      document.documentElement.classList.toggle('dark', t === 'dark');
    });
    getKV<number>('fontSize', 28).then(setFontSize);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    setKV('theme', next);
    document.documentElement.classList.toggle('light', next === 'light');
    document.documentElement.classList.toggle('dark', next === 'dark');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', next === 'dark' ? '#0B131E' : '#FAF6EE');
  };

  const handleFontSize = (n: number) => {
    setFontSize(n);
    setKV('fontSize', n);
  };

  return (
    <AudioProvider>
      <div className="w-full h-[100dvh] flex flex-col md:flex-row overflow-hidden bg-[var(--bg-main)] text-[var(--text-primary)]">
        {/* Desktop & Tablet Side Navigation (Right side in RTL) */}
        <aside className="hidden md:flex flex-col w-60 lg:w-64 shrink-0 bg-[var(--bg-card)] border-l border-[var(--border-subtle)] h-full">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <MishkatLogoSvg className="w-10 h-10 shrink-0" />
              <div>
                <h1 className="font-extrabold text-sm lg:text-base text-[#D4AF37] leading-tight">
                  مِشكاة القرآن برو
                </h1>
                <p className="text-[11px] text-[var(--text-secondary)]">Mishkat Pro</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`btn-press w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-bold transition-colors ${
                    active
                      ? 'bg-[#D4AF37] text-[#0B131E]'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-card-alt)]'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-3 border-t border-[var(--border-subtle)]">
            <button
              onClick={toggleTheme}
              className="btn-press w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-[var(--bg-card-alt)] border border-[var(--border-subtle)] text-xs font-bold"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-[#D4AF37]" />
                  <span>الوضع النهاري (ورق المصحف)</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#10B981]" />
                  <span>الوضع الليلي الزمردي</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          {/* Mobile Top Header */}
          <header className="md:hidden pt-safe px-3 py-2 bg-[var(--bg-card)] border-b border-[var(--border-subtle)] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <MishkatLogoSvg className="w-8 h-8" />
              <div>
                <h1 className="font-extrabold text-sm text-[#D4AF37] leading-none">
                  مِشكاة القرآن برو
                </h1>
                <p className="text-[10px] text-[var(--text-secondary)]">
                  {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
                </p>
              </div>
            </div>

            <button
              onClick={toggleTheme}
              className="btn-press flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--bg-card-alt)] border border-[var(--border-subtle)] text-xs font-bold"
              aria-label="تبديل المظهر"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-[#D4AF37]" />
                  <span>نهاري</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#10B981]" />
                  <span>ليلي</span>
                </>
              )}
            </button>
          </header>

          {/* Active Page View */}
          <main className="flex-1 min-h-0 overflow-hidden relative">
            {activeTab === 'mushaf' && (
              <MushafView fontSize={fontSize} setFontSize={handleFontSize} />
            )}
            {activeTab === 'memorizer' && <MemorizerView />}
            {activeTab === 'reels' && <ReelsView />}
            {activeTab === 'sakinah' && <SakinahView />}
            {activeTab === 'khatma' && <KhatmaView />}
            {activeTab === 'kids' && <KidsView />}
            {activeTab === 'prayer' && <PrayerQiblaAdhkarView />}
          </main>

          {/* Persistent Background Audio Mini Player */}
          <MiniPlayer />

          {/* Mobile Bottom Navigation Bar (All 7 sections cleanly accessible) */}
          <nav className="md:hidden pb-safe bg-[var(--bg-card)] border-t border-[var(--border-subtle)] px-1 pt-1 shrink-0">
            <div className="grid grid-cols-7 gap-0.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`btn-press flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
                      active ? 'text-[#D4AF37] bg-[#D4AF37]/12' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-0.5" />
                    <span className="text-[9px] font-bold leading-tight truncate max-w-full">
                      {item.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
    </AudioProvider>
  );
};

export default App;
