import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Compass,
  Volume2,
  VolumeX,
  MapPin,
  Play,
  Square,
  RotateCcw,
  Sparkles,
  Bell,
  Hand,
} from 'lucide-react';
import { Coordinates, CalculationMethod, PrayerTimes, Qibla } from 'adhan';
import { ADHAN_VOICES, ADHKAR_LIST, CITIES, type AdhanVoice } from '../data/adhkarData';
import { toArabicDigits } from '../data/surahs';
import { getKV, setKV } from '../services/storage';

type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

const PRAYER_LABELS: { key: PrayerKey; name: string }[] = [
  { key: 'fajr', name: 'الفجر' },
  { key: 'dhuhr', name: 'الظهر' },
  { key: 'asr', name: 'العصر' },
  { key: 'maghrib', name: 'المغرب' },
  { key: 'isha', name: 'العشاء' },
];

export const PrayerQiblaAdhkarView: React.FC = () => {
  const [subTab, setSubTab] = useState<'prayer' | 'qibla' | 'adhkar' | 'tasbih'>('prayer');

  // Prayer & Adhan State
  const [cityId, setCityId] = useState('riyadh');
  const [customCoords, setCustomCoords] = useState<{ lat: number; lng: number; name: string } | null>(null);
  const [adhanVoice, setAdhanVoice] = useState<AdhanVoice['id']>('makkah');
  const [adhanEnabled, setAdhanEnabled] = useState<Record<PrayerKey, boolean>>({
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  });
  const [now, setNow] = useState(new Date());
  const [playingAdhanId, setPlayingAdhanId] = useState<string | null>(null);
  const adhanAudioRef = useRef<HTMLAudioElement | null>(null);

  // Qibla compass
  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [compassActive, setCompassActive] = useState(false);

  // Adhkar state
  const [dhikrCategory, setDhikrCategory] = useState<'morning' | 'evening' | 'sleep' | 'after_prayer'>('morning');
  const [dhikrCounts, setDhikrCounts] = useState<Record<string, number>>({});

  // Tasbih state
  const [tasbihCount, setTasbihCount] = useState(0);
  const [tasbihTarget, setTasbihTarget] = useState<33 | 100 | 1000>(33);
  const [tasbihDailyTotal, setTasbihDailyTotal] = useState(0);
  const [tasbihPhrase, setTasbihPhrase] = useState('سبحان الله وبحمده');

  useEffect(() => {
    getKV<string>('cityId', 'riyadh').then(setCityId);
    getKV<AdhanVoice['id']>('adhanVoice', 'makkah').then(setAdhanVoice);
    getKV<Record<PrayerKey, boolean>>('adhanEnabled', {
      fajr: true,
      dhuhr: true,
      asr: true,
      maghrib: true,
      isha: true,
    }).then(setAdhanEnabled);
    getKV<number>('tasbihDailyTotal', 0).then(setTasbihDailyTotal);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      adhanAudioRef.current?.pause();
    };
  }, []);

  const activeCoords = useMemo(() => {
    if (customCoords) return customCoords;
    const city = CITIES.find((c) => c.id === cityId) || CITIES[2];
    return { lat: city.lat, lng: city.lng, name: `${city.name}، ${city.country}` };
  }, [cityId, customCoords]);

  const prayerData = useMemo(() => {
    const coords = new Coordinates(activeCoords.lat, activeCoords.lng);
    const params = CalculationMethod.UmmAlQura();
    const pt = new PrayerTimes(coords, now, params);
    const qiblaAngle = Qibla(coords);

    const list: { key: PrayerKey; name: string; time: Date }[] = [
      { key: 'fajr', name: 'الفجر', time: pt.fajr },
      { key: 'dhuhr', name: 'الظهر', time: pt.dhuhr },
      { key: 'asr', name: 'العصر', time: pt.asr },
      { key: 'maghrib', name: 'المغرب', time: pt.maghrib },
      { key: 'isha', name: 'العشاء', time: pt.isha },
    ];

    let nextPrayer = list.find((p) => p.time.getTime() > now.getTime());
    if (!nextPrayer) {
      const tomorrow = new Date(now.getTime() + 86400000);
      const ptTomorrow = new PrayerTimes(coords, tomorrow, params);
      nextPrayer = { key: 'fajr', name: 'الفجر', time: ptTomorrow.fajr };
    }

    const diffMs = Math.max(0, nextPrayer.time.getTime() - now.getTime());
    const hrs = Math.floor(diffMs / 3600000);
    const mins = Math.floor((diffMs % 3600000) / 60000);
    const secs = Math.floor((diffMs % 60000) / 1000);

    return {
      list,
      nextPrayer,
      countdown: `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
      qiblaAngle: Math.round(qiblaAngle * 10) / 10,
    };
  }, [activeCoords, now]);

  const formatTimeAr = (date: Date) =>
    date.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit', hour12: true });

  const detectLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCustomCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          name: 'موقعك الحالي (GPS)',
        });
      },
      () => {}
    );
  };

  const toggleAdhanPreview = (voice: AdhanVoice) => {
    if (playingAdhanId === voice.id) {
      adhanAudioRef.current?.pause();
      setPlayingAdhanId(null);
      return;
    }
    if (!adhanAudioRef.current) adhanAudioRef.current = new Audio();
    const audio = adhanAudioRef.current;
    audio.src = voice.url;
    setPlayingAdhanId(voice.id);
    audio.onended = () => setPlayingAdhanId(null);
    audio.onerror = () => {
      audio.src = voice.fallbackUrl;
      audio.play().catch(() => setPlayingAdhanId(null));
    };
    audio.play().catch(() => {
      audio.src = voice.fallbackUrl;
      audio.play().catch(() => setPlayingAdhanId(null));
    });
  };

  const enableCompass = async () => {
    const devOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };
    if (devOrient && typeof devOrient.requestPermission === 'function') {
      try {
        await devOrient.requestPermission();
      } catch {
        // ignore
      }
    }
    const handler = (e: DeviceOrientationEvent) => {
      const ev = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
      const heading =
        typeof ev.webkitCompassHeading === 'number'
          ? ev.webkitCompassHeading
          : e.alpha !== null
          ? 360 - e.alpha
          : 0;
      setDeviceHeading(heading);
    };
    window.addEventListener('deviceorientation', handler, true);
    setCompassActive(true);
  };

  const handleTasbihTap = () => {
    if (navigator.vibrate) navigator.vibrate(18);
    setTasbihCount((c) => c + 1);
    setTasbihDailyTotal((tot) => {
      const next = tot + 1;
      setKV('tasbihDailyTotal', next);
      return next;
    });
  };

  const filteredAdhkar = ADHKAR_LIST.filter((d) => d.category === dhikrCategory);

  return (
    <div className="w-full h-full overflow-y-auto p-3 sm:p-6 islamic-pattern">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Top Sub-Navigation */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'prayer', label: 'المواقيت والأذان', icon: Clock },
            { id: 'qibla', label: 'اتجاه القبلة', icon: Compass },
            { id: 'adhkar', label: 'أذكار المسلم', icon: Sparkles },
            { id: 'tasbih', label: 'السبحة الذكية', icon: Hand },
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id as typeof subTab)}
                className={`btn-press py-3 px-3 rounded-2xl border font-bold text-xs sm:text-sm flex items-center justify-center gap-2 ${
                  active
                    ? 'bg-[#D4AF37] text-[#0B131E] border-[#D4AF37]'
                    : 'bg-[var(--bg-card)] border-[var(--border-subtle)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. PRAYER TIMES & ADHAN */}
        {subTab === 'prayer' && (
          <div className="space-y-4">
            {/* Next Prayer Live Countdown */}
            <div className="p-5 sm:p-6 rounded-3xl bg-[var(--bg-card)] border-2 border-[#D4AF37]/40 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-right">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#10B981] mb-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{activeCoords.name} • تقويم أم القرى</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold">
                  الصلاة القادمة: <span className="text-[#D4AF37]">{prayerData.nextPrayer.name}</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  موعدها: {formatTimeAr(prayerData.nextPrayer.time)}
                </p>
              </div>

              <div className="px-6 py-4 rounded-2xl bg-[var(--bg-main)] border border-[#10B981]/40 text-center">
                <div className="text-[11px] text-[var(--text-secondary)]">الوقت المتبقي</div>
                <div className="text-3xl sm:text-4xl font-extrabold text-[#10B981] tracking-wider font-mono">
                  {prayerData.countdown}
                </div>
              </div>
            </div>

            {/* City Selector & GPS */}
            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <select
                value={cityId}
                onChange={(e) => {
                  setCustomCoords(null);
                  setCityId(e.target.value);
                  setKV('cityId', e.target.value);
                }}
                className="flex-1 min-w-[200px] bg-[var(--bg-main)] border border-[var(--border-subtle)] rounded-xl px-3 py-2.5 text-sm font-bold"
              >
                {CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.country}
                  </option>
                ))}
              </select>

              <button
                onClick={detectLocation}
                className="btn-press flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] font-bold text-xs sm:text-sm"
              >
                <MapPin className="w-4 h-4" />
                <span>تحديد موقعي تلقائياً</span>
              </button>
            </div>

            {/* 5 Prayers List with Per-Prayer Adhan Toggle */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              {prayerData.list.map((p) => {
                const isNext = p.key === prayerData.nextPrayer.key;
                const enabled = adhanEnabled[p.key];
                return (
                  <div
                    key={p.key}
                    className={`p-4 rounded-2xl border flex sm:flex-col items-center justify-between gap-2 ${
                      isNext
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37]'
                        : 'bg-[var(--bg-card)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="text-right sm:text-center">
                      <div className="font-bold text-base">{p.name}</div>
                      <div className="text-sm font-extrabold text-[#10B981] mt-0.5">
                        {formatTimeAr(p.time)}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        const next = { ...adhanEnabled, [p.key]: !enabled };
                        setAdhanEnabled(next);
                        setKV('adhanEnabled', next);
                      }}
                      className={`btn-press px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 border ${
                        enabled
                          ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]'
                          : 'bg-[var(--bg-main)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {enabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                      <span>{enabled ? 'الأذان مفعّل' : 'صامت'}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Adhan Voices (Makkah, Madinah, Riyadh) */}
            <div className="p-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="font-bold text-base">أصوات الأذان الحقيقية (الحرمين والرياض)</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {ADHAN_VOICES.map((voice) => {
                  const selected = adhanVoice === voice.id;
                  const playing = playingAdhanId === voice.id;
                  return (
                    <div
                      key={voice.id}
                      onClick={() => {
                        setAdhanVoice(voice.id);
                        setKV('adhanVoice', voice.id);
                      }}
                      className={`p-4 rounded-2xl border cursor-pointer space-y-2.5 transition-colors ${
                        selected
                          ? 'bg-[#D4AF37]/15 border-[#D4AF37]'
                          : 'bg-[var(--bg-main)] border-[var(--border-subtle)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm text-[#D4AF37]">{voice.name}</div>
                          <div className="text-xs font-semibold mt-0.5">{voice.muezzin}</div>
                          <div className="text-[11px] text-[var(--text-secondary)]">{voice.location}</div>
                        </div>
                        {selected && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#10B981] text-[#0B131E]">
                            مختار
                          </span>
                        )}
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleAdhanPreview(voice);
                        }}
                        className={`btn-press w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
                          playing
                            ? 'bg-rose-500 text-white'
                            : 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                        }`}
                      >
                        {playing ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{playing ? 'إيقاف التجربة' : 'تجربة صوت الأذان الآن'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 2. QIBLA COMPASS */}
        {subTab === 'qibla' && (
          <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[#D4AF37]/40 text-center space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#D4AF37]">بوصلة اتجاه القبلة</h2>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                {activeCoords.name} • زاوية الكعبة المشرفة: {prayerData.qiblaAngle}° من الشمال
              </p>
            </div>

            <div className="relative w-64 h-64 mx-auto rounded-full bg-[var(--bg-main)] border-4 border-[#D4AF37]/50 flex items-center justify-center">
              <span className="absolute top-2.5 text-xs font-bold text-[#D4AF37]">ش</span>
              <span className="absolute bottom-2.5 text-xs font-bold text-[var(--text-secondary)]">ج</span>
              <span className="absolute right-3 text-xs font-bold text-[var(--text-secondary)]">ق</span>
              <span className="absolute left-3 text-xs font-bold text-[var(--text-secondary)]">غ</span>

              <div
                className="w-full h-full flex items-center justify-center transition-transform duration-150"
                style={{ transform: `rotate(${prayerData.qiblaAngle - deviceHeading}deg)` }}
              >
                <div className="flex flex-col items-center -mt-14">
                  <span className="text-2xl mb-1">🕋</span>
                  <div className="w-1.5 h-20 rounded-full bg-[#10B981]" />
                </div>
              </div>
              <div className="w-4 h-4 rounded-full bg-[#D4AF37] absolute" />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={enableCompass}
                className="btn-press px-5 py-2.5 rounded-2xl bg-[#10B981] text-[#0B131E] font-bold text-sm"
              >
                {compassActive ? 'حساس البوصلة نشط ✓' : 'تفعيل حساس البوصلة في الموبايل'}
              </button>
              <button
                onClick={detectLocation}
                className="btn-press px-4 py-2.5 rounded-2xl bg-[var(--bg-card-alt)] border border-[var(--border-subtle)] font-bold text-xs"
              >
                تحديث إحداثيات GPS
              </button>
            </div>
          </div>
        )}

        {/* 3. ADHKAR */}
        {subTab === 'adhkar' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'morning', label: 'أذكار الصباح' },
                { id: 'evening', label: 'أذكار المساء' },
                { id: 'sleep', label: 'أذكار النوم' },
                { id: 'after_prayer', label: 'بعد الصلاة' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setDhikrCategory(cat.id as typeof dhikrCategory)}
                  className={`btn-press py-2.5 rounded-xl font-bold text-xs sm:text-sm border ${
                    dhikrCategory === cat.id
                      ? 'bg-[#10B981] text-[#0B131E] border-[#10B981]'
                      : 'bg-[var(--bg-card)] border-[var(--border-subtle)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredAdhkar.map((item) => {
                const current = dhikrCounts[item.id] || 0;
                const done = current >= item.count;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (done) return;
                      if (navigator.vibrate) navigator.vibrate(12);
                      setDhikrCounts((prev) => ({ ...prev, [item.id]: current + 1 }));
                    }}
                    className={`btn-press p-5 rounded-3xl border cursor-pointer space-y-3 ${
                      done
                        ? 'bg-[#10B981]/12 border-[#10B981]'
                        : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <p className="font-quran text-xl sm:text-2xl leading-[2.2]">{item.text}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{item.virtue}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                      <span className="text-xs font-bold text-[#D4AF37]">
                        التكرار: {toArabicDigits(current)} / {toArabicDigits(item.count)}
                      </span>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          done ? 'bg-[#10B981] text-[#0B131E]' : 'bg-[var(--bg-main)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {done ? 'تم الذكر ✓' : 'اضغط للعدّ'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. SMART TASBIH */}
        {subTab === 'tasbih' && (
          <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[#D4AF37]/40 text-center space-y-6">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {[
                'سبحان الله وبحمده',
                'الحمد لله رب العالمين',
                'الله أكبر كبيراً',
                'أستغفر الله العظيم',
                'اللهم صلّ على نبينا محمد',
              ].map((phrase) => (
                <button
                  key={phrase}
                  onClick={() => {
                    setTasbihPhrase(phrase);
                    setTasbihCount(0);
                  }}
                  className={`btn-press px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    tasbihPhrase === phrase
                      ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#D4AF37]'
                      : 'bg-[var(--bg-main)] border-[var(--border-subtle)]'
                  }`}
                >
                  {phrase}
                </button>
              ))}
            </div>

            <div className="text-xl sm:text-2xl font-extrabold text-[#D4AF37]">{tasbihPhrase}</div>

            {/* Big Haptic Tap Circle */}
            <button
              onClick={handleTasbihTap}
              className="btn-press w-52 h-52 mx-auto rounded-full bg-[#0B131E] border-4 border-[#10B981] flex flex-col items-center justify-center gap-1 select-none"
            >
              <span className="text-5xl font-extrabold text-[#10B981]">
                {toArabicDigits(tasbihCount)}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                الهدف: {toArabicDigits(tasbihTarget)}
              </span>
              <span className="text-[11px] font-bold text-[#D4AF37] mt-1">اضغط للتسبيح</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {([33, 100, 1000] as const).map((target) => (
                <button
                  key={target}
                  onClick={() => setTasbihTarget(target)}
                  className={`btn-press px-4 py-2 rounded-xl text-xs font-bold border ${
                    tasbihTarget === target
                      ? 'bg-[#D4AF37] text-[#0B131E] border-[#D4AF37]'
                      : 'bg-[var(--bg-main)] border-[var(--border-subtle)]'
                  }`}
                >
                  هدف {target}
                </button>
              ))}
              <button
                onClick={() => setTasbihCount(0)}
                className="btn-press px-4 py-2 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs font-bold flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>تصفير</span>
              </button>
            </div>

            <div className="text-xs font-bold text-[#10B981]">
              إجمالي تسبيحاتك اليومية المحفوظة: {toArabicDigits(tasbihDailyTotal)} تسبيحة
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
