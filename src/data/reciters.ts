export interface Reciter {
  id: string;
  name: string;
  englishName: string;
  style: string;
  country: string;
  everyAyahFolder?: string; // e.g. Alafasy_128kbps -> https://everyayah.com/data/{folder}/{SSS}{AAA}.mp3
  surahBaseUrl: string; // e.g. https://server8.mp3quran.net/afs/ -> {SSS}.mp3
  featured?: boolean;
  kidsFriendly?: boolean;
}

export const RECITERS: Reciter[] = [
  {
    id: 'alafasy',
    name: 'مشاري راشد العفاسي',
    englishName: 'Mishary Rashid Alafasy',
    style: 'مرتل',
    country: 'الكويت',
    everyAyahFolder: 'Alafasy_128kbps',
    surahBaseUrl: 'https://server8.mp3quran.net/afs/',
    featured: true,
  },
  {
    id: 'maher',
    name: 'ماهر المعيقلي',
    englishName: 'Maher Al-Muaiqly',
    style: 'مرتل — الحرم المكي',
    country: 'السعودية',
    everyAyahFolder: 'MaherAlMuaiqly128kbps',
    surahBaseUrl: 'https://server12.mp3quran.net/maher/',
    featured: true,
  },
  {
    id: 'yasser',
    name: 'ياسر الدوسري',
    englishName: 'Yasser Al-Dosari',
    style: 'مرتل — الحرم المكي',
    country: 'السعودية',
    everyAyahFolder: 'Yasser_Ad-Dussary_128kbps',
    surahBaseUrl: 'https://server11.mp3quran.net/yasser/',
    featured: true,
  },
  {
    id: 'nasser',
    name: 'ناصر القطامي',
    englishName: 'Nasser Al-Qatami',
    style: 'مرتل — خاشع',
    country: 'السعودية',
    everyAyahFolder: 'Nasser_Alqatami_128kbps',
    surahBaseUrl: 'https://server6.mp3quran.net/qtm/',
    featured: true,
  },
  {
    id: 'sudais',
    name: 'عبدالرحمن السديس',
    englishName: 'Abdurrahman As-Sudais',
    style: 'مرتل — الحرم المكي',
    country: 'السعودية',
    everyAyahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    surahBaseUrl: 'https://server11.mp3quran.net/sds/',
    featured: true,
  },
  {
    id: 'shuraim',
    name: 'سعود الشريم',
    englishName: 'Saud Al-Shuraim',
    style: 'مرتل — الحرم المكي',
    country: 'السعودية',
    everyAyahFolder: 'Saood_ash-Shuraym_128kbps',
    surahBaseUrl: 'https://server7.mp3quran.net/shur/',
  },
  {
    id: 'abdulbasit_murattal',
    name: 'عبدالباسط عبدالصمد (مرتل)',
    englishName: 'Abdul Basit (Murattal)',
    style: 'مرتل',
    country: 'مصر',
    everyAyahFolder: 'Abdul_Basit_Murattal_192kbps',
    surahBaseUrl: 'https://server7.mp3quran.net/basit/',
  },
  {
    id: 'abdulbasit_mujawwad',
    name: 'عبدالباسط عبدالصمد (مجوّد)',
    englishName: 'Abdul Basit (Mujawwad)',
    style: 'مجوّد',
    country: 'مصر',
    everyAyahFolder: 'Abdul_Basit_Mujawwad_128kbps',
    surahBaseUrl: 'https://server7.mp3quran.net/basit/Almusshaf-Al-Mojawwad/',
  },
  {
    id: 'husary',
    name: 'محمود خليل الحصري',
    englishName: 'Mahmoud Khalil Al-Husary',
    style: 'مرتل — تعليمي متقن',
    country: 'مصر',
    everyAyahFolder: 'Husary_128kbps',
    surahBaseUrl: 'https://server13.mp3quran.net/husr/',
    kidsFriendly: true,
  },
  {
    id: 'minshawy',
    name: 'محمد صديق المنشاوي (مرتل)',
    englishName: 'Muhammad Siddiq Al-Minshawi',
    style: 'مرتل',
    country: 'مصر',
    everyAyahFolder: 'Minshawy_Murattal_128kbps',
    surahBaseUrl: 'https://server10.mp3quran.net/minsh/',
  },
  {
    id: 'minshawy_teacher',
    name: 'محمد صديق المنشاوي (المعلم)',
    englishName: 'Al-Minshawi (Teacher)',
    style: 'المصحف المعلم للأطفال',
    country: 'مصر',
    everyAyahFolder: 'Minshawy_Teacher_128kbps',
    surahBaseUrl: 'https://server10.mp3quran.net/minsh/Almusshaf-Al-Moallim/',
    kidsFriendly: true,
  },
  {
    id: 'ghamdi',
    name: 'سعد الغامدي',
    englishName: 'Saad Al-Ghamdi',
    style: 'مرتل',
    country: 'السعودية',
    everyAyahFolder: 'Ghamadi_40kbps',
    surahBaseUrl: 'https://server7.mp3quran.net/s_gmd/',
  },
  {
    id: 'fares',
    name: 'فارس عباد',
    englishName: 'Fares Abbad',
    style: 'مرتل — خاشع',
    country: 'اليمن',
    everyAyahFolder: 'Fares_Abbad_64kbps',
    surahBaseUrl: 'https://server8.mp3quran.net/frs_a/',
  },
  {
    id: 'ajamy',
    name: 'أحمد بن علي العجمي',
    englishName: 'Ahmed Al-Ajmy',
    style: 'مرتل',
    country: 'السعودية',
    everyAyahFolder: 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net',
    surahBaseUrl: 'https://server10.mp3quran.net/ajm/',
  },
  {
    id: 'ayyoub',
    name: 'محمد أيوب',
    englishName: 'Muhammad Ayyoub',
    style: 'مرتل — الحرم النبوي',
    country: 'السعودية',
    everyAyahFolder: 'Muhammad_Ayyoub_128kbps',
    surahBaseUrl: 'https://server8.mp3quran.net/ayyub/',
  },
  {
    id: 'hudhaify',
    name: 'علي الحذيفي',
    englishName: 'Ali Al-Hudhaify',
    style: 'مرتل — الحرم النبوي',
    country: 'السعودية',
    everyAyahFolder: 'Hudhaify_128kbps',
    surahBaseUrl: 'https://server9.mp3quran.net/hthfi/',
  },
  {
    id: 'idris',
    name: 'إدريس أبكر',
    englishName: 'Idris Abkar',
    style: 'مرتل — خاشع',
    country: 'السعودية',
    surahBaseUrl: 'https://server6.mp3quran.net/abkr/',
  },
  {
    id: 'baleela',
    name: 'بندر بليلة',
    englishName: 'Bandar Baleela',
    style: 'مرتل — الحرم المكي',
    country: 'السعودية',
    surahBaseUrl: 'https://server6.mp3quran.net/balilah/',
  },
  {
    id: 'jaleel',
    name: 'خالد الجليل',
    englishName: 'Khalid Al-Jaleel',
    style: 'مرتل — خاشع',
    country: 'السعودية',
    surahBaseUrl: 'https://server10.mp3quran.net/jleel/',
  },
  {
    id: 'basfar',
    name: 'عبدالله بصفر',
    englishName: 'Abdullah Basfar',
    style: 'مرتل',
    country: 'السعودية',
    everyAyahFolder: 'Abdullah_Basfar_192kbps',
    surahBaseUrl: 'https://server11.mp3quran.net/bsfr/',
  },
  {
    id: 'hazza',
    name: 'هزاع البلوشي',
    englishName: 'Hazza Al-Balushi',
    style: 'مرتل — عذب',
    country: 'عُمان',
    surahBaseUrl: 'https://server11.mp3quran.net/hazza/',
  },
  {
    id: 'islam_sobhi',
    name: 'إسلام صبحي',
    englishName: 'Islam Sobhi',
    style: 'مرتل — خاشع',
    country: 'مصر',
    surahBaseUrl: 'https://server14.mp3quran.net/islam/Rewayat-Hafs-A-n-Assem/',
  },
];

export function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

export function getAyahAudioUrl(reciter: Reciter, surahNumber: number, ayahNumber: number): string {
  if (reciter.everyAyahFolder) {
    return `https://everyayah.com/data/${reciter.everyAyahFolder}/${pad3(surahNumber)}${pad3(ayahNumber)}.mp3`;
  }
  return `${reciter.surahBaseUrl}${pad3(surahNumber)}.mp3`;
}

export function getSurahAudioUrl(reciter: Reciter, surahNumber: number): string {
  return `${reciter.surahBaseUrl}${pad3(surahNumber)}.mp3`;
}
