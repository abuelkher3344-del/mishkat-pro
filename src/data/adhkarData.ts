export interface DhikrItem {
  id: string;
  text: string;
  count: number;
  virtue: string;
  category: 'morning' | 'evening' | 'sleep' | 'after_prayer';
}

export const ADHKAR_LIST: DhikrItem[] = [
  // أذكار الصباح
  {
    id: 'm1',
    category: 'morning',
    count: 1,
    text: 'أَصْبَحْنَا وَأَصْبَحَ المُلْكُ لِلَّهِ، وَالحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
    virtue: 'ذكر مبارك يُفتتح به الصباح بالتوحيد والحمد والتوكل.',
  },
  {
    id: 'm2',
    category: 'morning',
    count: 1,
    text: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.',
    virtue: 'سيد الاستغفار: من قالها موقناً بها حين يصبح فمات من يومه دخل الجنة.',
  },
  {
    id: 'm3',
    category: 'morning',
    count: 3,
    text: 'بِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ العَلِيمُ.',
    virtue: 'من قالها ثلاثاً لم يضره شيء بإذن الله.',
  },
  {
    id: 'm4',
    category: 'morning',
    count: 3,
    text: 'رَضِيتُ بِاللهِ رَبَّاً، وَبِالإِسْلَامِ دِينَاً، وَبِمُحَمَّدٍ ﷺ نَبِيَّاً.',
    virtue: 'كان حقاً على الله أن يرضيه يوم القيامة.',
  },
  {
    id: 'm5',
    category: 'morning',
    count: 100,
    text: 'سُبْحَانَ اللهِ وَبِحَمْدِهِ.',
    virtue: 'حُطّت خطاياه وإن كانت مثل زبد البحر.',
  },
  // أذكار المساء
  {
    id: 'e1',
    category: 'evening',
    count: 1,
    text: 'أَمْسَيْنَا وَأَمْسَى المُلْكُ لِلَّهِ، وَالحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
    virtue: 'ذكر التوحيد والحفظ عند حلول المساء.',
  },
  {
    id: 'e2',
    category: 'evening',
    count: 3,
    text: 'أَعُوذُ بِكَلِمَاتِ اللهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.',
    virtue: 'حصن عظيم من كل شر وأذى في الليل.',
  },
  {
    id: 'e3',
    category: 'evening',
    count: 3,
    text: 'بِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ العَلِيمُ.',
    virtue: 'من قالها ثلاثاً حين يمسي لم تصبه فجأة بلاء حتى يصبح.',
  },
  {
    id: 'e4',
    category: 'evening',
    count: 1,
    text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.',
    virtue: 'دعاء جامع لصلاح الأحوال كلها.',
  },
  // أذكار النوم
  {
    id: 's1',
    category: 'sleep',
    count: 1,
    text: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا.',
    virtue: 'من سنن النوم المباركة عن النبي ﷺ.',
  },
  {
    id: 's2',
    category: 'sleep',
    count: 1,
    text: 'ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلۡحَيُّ ٱلۡقَيُّومُ ۚ لَا تَأۡخُذُهُۥ سِنَةٌ وَلَا نَوۡمٌ ۚ لَّهُۥ مَا فِي ٱلسَّمَـٰوَٰتِ وَمَا فِي ٱلۡأَرۡضِ...',
    virtue: 'آية الكرسي: لا يزال عليك من الله حافظ ولا يقربك شيطان حتى تصبح.',
  },
  {
    id: 's3',
    category: 'sleep',
    count: 33,
    text: 'سُبْحَانَ اللهِ (33) — الحَمْدُ لِلَّهِ (33) — اللهُ أَكْبَرُ (34).',
    virtue: 'تسبيح فاطمة رضي الله عنها؛ خير للمسلم من خادم.',
  },
  // أذكار بعد الصلاة
  {
    id: 'p1',
    category: 'after_prayer',
    count: 3,
    text: 'أَسْتَغْفِرُ اللهَ، أَسْتَغْفِرُ اللهَ، أَسْتَغْفِرُ اللهَ. اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الجَلَالِ وَالإِكْرَامِ.',
    virtue: 'أول ما كان يقوله النبي ﷺ إذا انصرف من صلاته.',
  },
  {
    id: 'p2',
    category: 'after_prayer',
    count: 1,
    text: 'لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ وَلَا مُعْطِيَ لِمَا مَنَعْتَ.',
    virtue: 'ذكر التهليل والتفويض بعد كل صلاة مكتوبة.',
  },
  {
    id: 'p3',
    category: 'after_prayer',
    count: 33,
    text: 'سُبْحَانَ اللهِ، وَالحَمْدُ لِلَّهِ، وَاللهُ أَكْبَرُ (ثلاثاً وثلاثين لكل منها).',
    virtue: 'تُغفر خطاياه وإن كانت مثل زبد البحر.',
  },
];

export interface AdhanVoice {
  id: 'makkah' | 'madinah' | 'riyadh';
  name: string;
  muezzin: string;
  location: string;
  url: string;
  fallbackUrl: string;
}

export const ADHAN_VOICES: AdhanVoice[] = [
  {
    id: 'makkah',
    name: 'أذان الحرم المكي',
    muezzin: 'الشيخ علي أحمد ملا',
    location: 'المسجد الحرام — مكة المكرمة',
    url: 'https://www.islamcan.com/audio/adhan/azan2.mp3',
    fallbackUrl: 'https://cdn.aladhan.com/audio/adhans/a1.mp3',
  },
  {
    id: 'madinah',
    name: 'أذان المسجد النبوي',
    muezzin: 'أذان المدينة المنورة العذب',
    location: 'المسجد النبوي الشريف — المدينة المنورة',
    url: 'https://www.islamcan.com/audio/adhan/azan1.mp3',
    fallbackUrl: 'https://cdn.aladhan.com/audio/adhans/a2.mp3',
  },
  {
    id: 'riyadh',
    name: 'أذان الرياض',
    muezzin: 'الشيخ ناصر القطامي — أذان الرياض',
    location: 'الرياض — المملكة العربية السعودية',
    url: 'https://www.islamcan.com/audio/adhan/azan16.mp3',
    fallbackUrl: 'https://cdn.aladhan.com/audio/adhans/a4.mp3',
  },
];

export interface CityPreset {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
}

export const CITIES: CityPreset[] = [
  { id: 'makkah', name: 'مكة المكرمة', country: 'السعودية', lat: 21.4225, lng: 39.8262 },
  { id: 'madinah', name: 'المدينة المنورة', country: 'السعودية', lat: 24.4672, lng: 39.6112 },
  { id: 'riyadh', name: 'الرياض', country: 'السعودية', lat: 24.7136, lng: 46.6753 },
  { id: 'jeddah', name: 'جدة', country: 'السعودية', lat: 21.4858, lng: 39.1925 },
  { id: 'dammam', name: 'الدمام', country: 'السعودية', lat: 26.4207, lng: 50.0888 },
  { id: 'cairo', name: 'القاهرة', country: 'مصر', lat: 30.0444, lng: 31.2357 },
  { id: 'alexandria', name: 'الإسكندرية', country: 'مصر', lat: 31.2001, lng: 29.9187 },
  { id: 'dubai', name: 'دبي', country: 'الإمارات', lat: 25.2048, lng: 55.2708 },
  { id: 'kuwait', name: 'الكويت', country: 'الكويت', lat: 29.3759, lng: 47.9774 },
  { id: 'doha', name: 'الدوحة', country: 'قطر', lat: 25.2854, lng: 51.531 },
  { id: 'amman', name: 'عمّان', country: 'الأردن', lat: 31.9454, lng: 35.9284 },
  { id: 'casablanca', name: 'الدار البيضاء', country: 'المغرب', lat: 33.5731, lng: -7.5898 },
  { id: 'istanbul', name: 'إسطنبول', country: 'تركيا', lat: 41.0082, lng: 28.9784 },
];
