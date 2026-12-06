import { openDB, type IDBPDatabase } from 'idb';
import type { AyahData } from '../data/offlineQuran';

const DB_NAME = 'mishkat-pro-db';
const DB_VERSION = 1;

export interface MemorizationRecord {
  surahNumber: number;
  mastery: number; // 0-100
  lastReviewed: number; // timestamp
  nextReview: number; // timestamp
  intervalDays: number;
  reviewsCount: number;
}

export interface KhatmaState {
  targetDays: number; // 7, 15, 30, 60
  completedPages: number;
  startDate: string;
  dailyChecklist: Record<string, boolean>; // fajr, dhuhr, asr, maghrib, isha
  lastChecklistDate: string;
}

export interface KidsState {
  stars: number;
  completedSurahs: number[];
  badges: string[];
  quizScore: number;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  fontSize: number; // 20 - 44
  reciterId: string;
  adhanVoice: 'makkah' | 'madinah' | 'riyadh';
  adhanEnabled: Record<'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha', boolean>;
  cityId: string;
  customLat?: number;
  customLng?: number;
  customCityName?: string;
}

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('surahs')) {
          db.createObjectStore('surahs');
        }
        if (!db.objectStoreNames.contains('kv')) {
          db.createObjectStore('kv');
        }
      },
    });
  }
  return dbPromise;
}

export async function getCachedSurah(surahNumber: number): Promise<AyahData[] | undefined> {
  try {
    const db = await getDb();
    return await db.get('surahs', surahNumber);
  } catch {
    return undefined;
  }
}

export async function setCachedSurah(surahNumber: number, ayahs: AyahData[]): Promise<void> {
  try {
    const db = await getDb();
    await db.put('surahs', ayahs, surahNumber);
  } catch {
    // ignore quota errors
  }
}

export async function getKV<T>(key: string, fallback: T): Promise<T> {
  try {
    const db = await getDb();
    const val = await db.get('kv', key);
    if (val !== undefined) return val as T;
  } catch {
    // fallback to localStorage
  }
  try {
    const raw = localStorage.getItem(`mishkat_${key}`);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore
  }
  return fallback;
}

export async function setKV<T>(key: string, value: T): Promise<void> {
  try {
    localStorage.setItem(`mishkat_${key}`, JSON.stringify(value));
  } catch {
    // ignore
  }
  try {
    const db = await getDb();
    await db.put('kv', value, key);
  } catch {
    // ignore
  }
}

export async function cacheAudioUrl(url: string): Promise<boolean> {
  try {
    if (!('caches' in window)) return false;
    const cache = await caches.open('mishkat-pro-audio-v1');
    const resp = await fetch(url);
    if (!resp.ok) return false;
    await cache.put(url, resp);
    return true;
  } catch {
    return false;
  }
}

export async function isAudioUrlCached(url: string): Promise<boolean> {
  try {
    if (!('caches' in window)) return false;
    const cache = await caches.open('mishkat-pro-audio-v1');
    const match = await cache.match(url);
    return Boolean(match);
  } catch {
    return false;
  }
}
