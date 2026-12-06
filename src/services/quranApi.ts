import { OFFLINE_SURAHS, type AyahData } from '../data/offlineQuran';
import { EXTRA_TAFSIR_MAP } from '../data/tafsirExtras';
import { getCachedSurah, setCachedSurah } from './storage';

const memoryCache = new Map<number, AyahData[]>();

function stripBasmalah(surahNumber: number, ayahNum: number, text: string): string {
  if (surahNumber === 1 || surahNumber === 9 || ayahNum !== 1) return text;
  const basmalah = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِيمِ';
  const cleaned = text.replace(basmalah, '').trim();
  return cleaned.length > 0 ? cleaned : text;
}

export async function loadSurahAyahs(surahNumber: number): Promise<AyahData[]> {
  if (memoryCache.has(surahNumber)) {
    return memoryCache.get(surahNumber)!;
  }

  const cached = await getCachedSurah(surahNumber);
  if (cached && cached.length > 0) {
    memoryCache.set(surahNumber, cached);
    return cached;
  }

  try {
    const res = await fetch(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,ar.muyassar`
    );
    if (!res.ok) throw new Error('Network error');
    const json = await res.json();
    const uthmaniAyahs = json?.data?.[0]?.ayahs || [];
    const tafsirAyahs = json?.data?.[1]?.ayahs || [];

    if (uthmaniAyahs.length > 0) {
      const merged: AyahData[] = uthmaniAyahs.map((a: { numberInSurah: number; text: string }, idx: number) => {
        const key = `${surahNumber}:${a.numberInSurah}`;
        const extra = EXTRA_TAFSIR_MAP[key];
        const offlineAyah = OFFLINE_SURAHS[surahNumber]?.find((o) => o.numberInSurah === a.numberInSurah);
        return {
          numberInSurah: a.numberInSurah,
          text: stripBasmalah(surahNumber, a.numberInSurah, a.text),
          tafsir: tafsirAyahs[idx]?.text || offlineAyah?.tafsir || 'تفسير الآية متاح عند الاتصال بالإنترنت.',
          wordMeanings: extra?.wordMeanings || offlineAyah?.wordMeanings,
          asbabNuzul: extra?.asbabNuzul || offlineAyah?.asbabNuzul,
          mutashabihat: extra?.mutashabihat || offlineAyah?.mutashabihat,
        };
      });
      memoryCache.set(surahNumber, merged);
      await setCachedSurah(surahNumber, merged);
      return merged;
    }
  } catch {
    // Fallback to offline embedded surah if available
  }

  if (OFFLINE_SURAHS[surahNumber]) {
    memoryCache.set(surahNumber, OFFLINE_SURAHS[surahNumber]);
    return OFFLINE_SURAHS[surahNumber];
  }

  return [
    {
      numberInSurah: 1,
      text: 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِيمِ',
      tafsir: 'يرجى الاتصال بالإنترنت لمرة واحدة لتحميل هذه السورة وحفظها أوفلاين تلقائياً في جهازك.',
    },
  ];
}

export function normalizeArabicForMatch(text: string): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '') // remove harakat & Quranic marks
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\u0621-\u064A\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
