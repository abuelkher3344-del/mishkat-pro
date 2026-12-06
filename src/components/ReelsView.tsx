import React, { useEffect, useRef, useState } from 'react';
import { Film, Download, Share2, Play, Square, Image as ImageIcon, Sparkles } from 'lucide-react';
import { SURAHS, toArabicDigits } from '../data/surahs';
import { RECITERS, getAyahAudioUrl } from '../data/reciters';
import type { AyahData } from '../data/offlineQuran';
import { loadSurahAyahs } from '../services/quranApi';

type BgTheme = 'rain' | 'stars' | 'clouds' | 'geometric' | 'beach';

const BG_THEMES: { id: BgTheme; label: string; emoji: string }[] = [
  { id: 'rain', label: 'مطر ليلي', emoji: '🌧️' },
  { id: 'stars', label: 'سماء ونجوم', emoji: '✨' },
  { id: 'clouds', label: 'غيوم هادئة', emoji: '☁️' },
  { id: 'geometric', label: 'زخرفة ذهبية', emoji: '🕌' },
  { id: 'beach', label: 'شاطئ هادئ', emoji: '🌊' },
];

export const ReelsView: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [selectedSurah, setSelectedSurah] = useState(94);
  const [ayahs, setAyahs] = useState<AyahData[]>([]);
  const [fromAyah, setFromAyah] = useState(1);
  const [toAyah, setToAyah] = useState(6);
  const [reciterId, setReciterId] = useState('alafasy');
  const [bgTheme, setBgTheme] = useState<BgTheme>('stars');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    loadSurahAyahs(selectedSurah).then((data) => {
      setAyahs(data);
      setFromAyah(1);
      setToAyah(Math.min(5, data.length));
      setActiveIndex(0);
    });
  }, [selectedSurah]);

  const selectedSlice = ayahs.filter(
    (a) => a.numberInSurah >= fromAyah && a.numberInSurah <= toAyah
  );
  const currentAyah = selectedSlice[activeIndex] || selectedSlice[0];
  const surahMeta = SURAHS.find((s) => s.number === selectedSurah) || SURAHS[93];
  const reciter = RECITERS.find((r) => r.id === reciterId) || RECITERS[0];

  // 60fps Canvas Renderer (Zero shadowBlur for maximum speed)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 540;
    const H = 960;
    canvas.width = W;
    canvas.height = H;

    // Seeded particles
    const particles = Array.from({ length: 65 }, (_, i) => ({
      x: ((i * 97) % W),
      y: ((i * 173) % H),
      speed: 0.6 + (i % 5) * 0.45,
      size: 1.5 + (i % 3) * 1.1,
      alpha: 0.3 + (i % 6) * 0.1,
    }));

    let rafId = 0;
    let tick = 0;

    const drawWrappedText = (text: string, centerX: number, centerY: number, maxWidth: number, lineHeight: number) => {
      const words = text.split(' ');
      const lines: string[] = [];
      let line = '';
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);

      const startY = centerY - ((lines.length - 1) * lineHeight) / 2;
      lines.forEach((l, i) => {
        ctx.fillText(l, centerX, startY + i * lineHeight);
      });
    };

    const render = () => {
      tick += 0.016;
      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      if (bgTheme === 'rain') {
        grad.addColorStop(0, '#07101C');
        grad.addColorStop(1, '#102538');
      } else if (bgTheme === 'stars') {
        grad.addColorStop(0, '#050B14');
        grad.addColorStop(0.6, '#0D1B2A');
        grad.addColorStop(1, '#132A3E');
      } else if (bgTheme === 'clouds') {
        grad.addColorStop(0, '#0F1F33');
        grad.addColorStop(1, '#1E3A5F');
      } else if (bgTheme === 'geometric') {
        grad.addColorStop(0, '#09151C');
        grad.addColorStop(1, '#132A24');
      } else {
        grad.addColorStop(0, '#0A192F');
        grad.addColorStop(0.65, '#13314A');
        grad.addColorStop(1, '#0C2233');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Animated background elements
      if (bgTheme === 'rain') {
        ctx.strokeStyle = 'rgba(148, 210, 255, 0.32)';
        ctx.lineWidth = 1.5;
        for (const p of particles) {
          p.y = (p.y + p.speed * 6) % H;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 3, p.y + 18);
          ctx.stroke();
        }
      } else if (bgTheme === 'stars') {
        for (const p of particles) {
          const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(tick * p.speed + p.x));
          ctx.fillStyle = `rgba(253, 230, 138, ${twinkle * 0.85})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (bgTheme === 'clouds') {
        for (let i = 0; i < 6; i++) {
          const cx = ((i * 140 + tick * (12 + i * 3)) % (W + 160)) - 80;
          const cy = 140 + i * 130;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
          ctx.beginPath();
          ctx.ellipse(cx, cy, 110, 34, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (bgTheme === 'geometric') {
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.14)';
        ctx.lineWidth = 1.2;
        const step = 72;
        const offset = (tick * 8) % step;
        for (let x = -step; x < W + step; x += step) {
          for (let y = -step; y < H + step; y += step) {
            ctx.beginPath();
            ctx.moveTo(x + offset, y);
            ctx.lineTo(x + step / 2 + offset, y + step / 2);
            ctx.lineTo(x + offset, y + step);
            ctx.lineTo(x - step / 2 + offset, y + step / 2);
            ctx.closePath();
            ctx.stroke();
          }
        }
      } else if (bgTheme === 'beach') {
        for (let w = 0; w < 4; w++) {
          ctx.strokeStyle = `rgba(16, 185, 129, ${0.14 + w * 0.05})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let x = 0; x <= W; x += 20) {
            const y = 720 + w * 45 + Math.sin(x * 0.015 + tick * 1.6 + w) * 14;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      // Gold Ornamental Frame
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 24, W - 48, H - 48);
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(32, 32, W - 64, H - 64);

      // Header Badge
      ctx.fillStyle = '#D4AF37';
      ctx.font = 'bold 22px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.direction = 'rtl';
      ctx.fillText(`سُورَةُ ${surahMeta.name}`, W / 2, 110);

      ctx.fillStyle = 'rgba(16, 185, 129, 0.9)';
      ctx.font = '600 16px Cairo, sans-serif';
      ctx.fillText(`بصوت القارئ ${reciter.name}`, W / 2, 145);

      // Main Ayah Text
      if (currentAyah) {
        ctx.fillStyle = '#F8FAFC';
        ctx.font = '400 34px "Amiri Quran", "Scheherazade New", serif';
        drawWrappedText(
          `${currentAyah.text} ﴿${toArabicDigits(currentAyah.numberInSurah)}﴾`,
          W / 2,
          H / 2 - 20,
          W - 105,
          68
        );
      }

      // Footer Branding
      ctx.fillStyle = 'rgba(212, 175, 55, 0.85)';
      ctx.font = 'bold 17px Cairo, sans-serif';
      ctx.fillText('مِشكاة القرآن برو — Mishkat Pro', W / 2, H - 72);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [bgTheme, currentAyah, reciter.name, surahMeta.name]);

  const stopPreview = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlayingPreview(false);
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecordingVideo(false);
  };

  const playReelSequence = (recordVideo = false) => {
    if (selectedSlice.length === 0) return;
    stopPreview();
    setIsPlayingPreview(true);
    setActiveIndex(0);
    setStatusMsg(recordVideo ? 'جاري تسجيل فيديو الريلز بجودة عالية...' : 'جاري معاينة الريلز مع صوت القارئ...');

    if (recordVideo && canvasRef.current && typeof MediaRecorder !== 'undefined') {
      try {
        const stream = canvasRef.current.captureStream(30);
        const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
        chunksRef.current = [];
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `mishkat-reel-surah-${selectedSurah}.webm`;
          a.click();
          URL.revokeObjectURL(url);
          setStatusMsg('تم تصدير فيديو الريلز بنجاح!');
          setIsRecordingVideo(false);
        };
        recorder.start();
        recorderRef.current = recorder;
        setIsRecordingVideo(true);
      } catch {
        setStatusMsg('جاري المعاينة (التسجيل المباشر غير مدعوم على هذا المتصفح — يمكنك حفظ الصورة).');
      }
    }

    const playIdx = (idx: number) => {
      if (idx >= selectedSlice.length) {
        stopPreview();
        setStatusMsg('اكتمل تشغيل الريلز.');
        return;
      }
      setActiveIndex(idx);
      const ayah = selectedSlice[idx];
      if (!audioRef.current) audioRef.current = new Audio();
      const audio = audioRef.current;
      audio.src = getAyahAudioUrl(reciter, selectedSurah, ayah.numberInSurah);
      audio.onended = () => playIdx(idx + 1);
      audio.onerror = () => {
        setTimeout(() => playIdx(idx + 1), 3500);
      };
      audio.play().catch(() => {
        setTimeout(() => playIdx(idx + 1), 3500);
      });
    };

    playIdx(0);
  };

  useEffect(() => {
    return () => stopPreview();
  }, []);

  const exportImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `mishkat-ayah-${selectedSurah}-${currentAyah?.numberInSurah || 1}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setStatusMsg('تم حفظ بطاقة حالة واتساب عالية الدقة!');
  };

  const shareImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], `mishkat-ayah.png`, { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({
            title: `سورة ${surahMeta.cleanName} — مِشكاة القرآن برو`,
            text: currentAyah?.text || '',
            files: [file],
          });
          return;
        } catch {
          // cancelled
        }
      }
      exportImage();
    });
  };

  return (
    <div className="w-full h-full overflow-y-auto p-3 sm:p-6 islamic-pattern">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Controls Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 rounded-3xl bg-[var(--bg-card)] border border-[#D4AF37]/35">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] text-xs font-bold mb-2">
              <Film className="w-3.5 h-3.5" />
              <span>القسم الثاني • استوديو الريلز والبطاقات القرآنية (9:16)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold">آية ريلز — Ayah Reels</h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              أنشئ فيديوهات ريلز لتيك توك وإنستجرام وحالات واتساب بخلفيات متحركة هادئة وصوت القارئ المفضل.
            </p>
          </div>

          <div className="p-5 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4">
            {/* Surah & Range */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-3">
                <label className="text-xs font-bold text-[var(--text-secondary)] block mb-1.5">السورة</label>
                <select
                  value={selectedSurah}
                  onChange={(e) => setSelectedSurah(Number(e.target.value))}
                  className="w-full bg-[var(--bg-main)] border border-[var(--border-subtle)] rounded-xl px-3 py-2.5 text-sm font-bold"
                >
                  {SURAHS.map((s) => (
                    <option key={s.number} value={s.number}>
                      {s.number}. سورة {s.cleanName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[var(--text-secondary)] block mb-1.5">من الآية</label>
                <input
                  type="number"
                  min={1}
                  max={ayahs.length || 1}
                  value={fromAyah}
                  onChange={(e) => setFromAyah(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-[var(--bg-main)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-sm font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[var(--text-secondary)] block mb-1.5">إلى الآية</label>
                <input
                  type="number"
                  min={fromAyah}
                  max={ayahs.length || 1}
                  value={toAyah}
                  onChange={(e) => setToAyah(Math.min(ayahs.length || 1, Math.max(fromAyah, Number(e.target.value))))}
                  className="w-full bg-[var(--bg-main)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-sm font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[var(--text-secondary)] block mb-1.5">القارئ (20+)</label>
                <select
                  value={reciterId}
                  onChange={(e) => setReciterId(e.target.value)}
                  className="w-full bg-[var(--bg-main)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-sm font-bold"
                >
                  {RECITERS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Backgrounds */}
            <div>
              <label className="text-xs font-bold text-[var(--text-secondary)] block mb-2">
                خلفية متحركة هادئة (60fps أوفلاين)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {BG_THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setBgTheme(t.id)}
                    className={`btn-press p-2.5 rounded-xl border text-center text-xs font-bold flex flex-col items-center gap-1 ${
                      bgTheme === t.id
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#D4AF37]'
                        : 'bg-[var(--bg-main)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <span className="text-lg">{t.emoji}</span>
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              {isPlayingPreview ? (
                <button
                  onClick={stopPreview}
                  className="btn-press col-span-2 flex items-center justify-center gap-2 py-3 rounded-2xl bg-rose-500 text-white font-bold text-sm"
                >
                  <Square className="w-4 h-4" />
                  <span>إيقاف {isRecordingVideo ? 'التسجيل وحفظ الفيديو' : 'المعاينة'}</span>
                </button>
              ) : (
                <>
                  <button
                    onClick={() => playReelSequence(false)}
                    className="btn-press flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#10B981] text-[#0B131E] font-bold text-sm"
                  >
                    <Play className="w-4 h-4" />
                    <span>معاينة مع الصوت</span>
                  </button>
                  <button
                    onClick={() => playReelSequence(true)}
                    className="btn-press flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#D4AF37] text-[#0B131E] font-bold text-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>تصدير فيديو ريلز</span>
                  </button>
                </>
              )}

              <button
                onClick={exportImage}
                className="btn-press flex items-center justify-center gap-2 py-3 rounded-2xl bg-[var(--bg-card-alt)] border border-[var(--border-subtle)] font-bold text-xs sm:text-sm"
              >
                <ImageIcon className="w-4 h-4 text-[#D4AF37]" />
                <span>حفظ صورة حالة HD</span>
              </button>
              <button
                onClick={shareImage}
                className="btn-press flex items-center justify-center gap-2 py-3 rounded-2xl bg-[var(--bg-card-alt)] border border-[var(--border-subtle)] font-bold text-xs sm:text-sm"
              >
                <Share2 className="w-4 h-4 text-[#10B981]" />
                <span>مشاركة فورية</span>
              </button>
            </div>

            {statusMsg && (
              <div className="p-3 rounded-xl bg-[#10B981]/12 border border-[#10B981]/30 text-[#10B981] text-xs font-bold flex items-center gap-2">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}
          </div>
        </div>

        {/* Live 9:16 Preview Column */}
        <div className="lg:col-span-5 flex flex-col items-center justify-start">
          <div className="w-full max-w-[300px] aspect-[9/16] rounded-3xl overflow-hidden border-2 border-[#D4AF37]/50 bg-[#050B14]">
            <canvas ref={canvasRef} className="w-full h-full block" />
          </div>
          {selectedSlice.length > 1 && (
            <div className="flex items-center gap-1.5 mt-3">
              {selectedSlice.map((a, idx) => (
                <button
                  key={a.numberInSurah}
                  onClick={() => setActiveIndex(idx)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    idx === activeIndex
                      ? 'bg-[#D4AF37] text-[#0B131E]'
                      : 'bg-[var(--bg-card)] border border-[var(--border-subtle)]'
                  }`}
                >
                  آية {a.numberInSurah}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
