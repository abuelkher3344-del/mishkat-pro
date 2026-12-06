export interface ExtraTafsirInfo {
  wordMeanings?: { word: string; meaning: string }[];
  asbabNuzul?: string;
  mutashabihat?: { surah: string; surahNum: number; ayahNum: number; text: string }[];
}

export const EXTRA_TAFSIR_MAP: Record<string, ExtraTafsirInfo> = {
  '2:1': {
    wordMeanings: [{ word: 'الٓمٓ', meaning: 'حروف مقطعة في أوائل السور للإعجاز والتنبيه' }],
    mutashabihat: [
      { surah: 'آل عمران', surahNum: 3, ayahNum: 1, text: 'الٓمٓ' },
      { surah: 'العنكبوت', surahNum: 29, ayahNum: 1, text: 'الٓمٓ' },
      { surah: 'الروم', surahNum: 30, ayahNum: 1, text: 'الٓمٓ' },
      { surah: 'لقمان', surahNum: 31, ayahNum: 1, text: 'الٓمٓ' },
    ],
  },
  '2:2': {
    wordMeanings: [
      { word: 'لَا رَيۡبَ', meaning: 'لا شك فيه أنه من عند الله' },
      { word: 'لِّلۡمُتَّقِينَ', meaning: 'الذين يتقون عذاب الله بطاعته واجتناب معصيته' },
    ],
    mutashabihat: [
      { surah: 'السجدة', surahNum: 32, ayahNum: 2, text: 'تَنزِيلُ ٱلۡكِتَـٰبِ لَا رَيۡبَ فِيهِ مِن رَّبِّ ٱلۡعَـٰلَمِينَ' },
    ],
  },
  '2:255': {
    wordMeanings: [
      { word: 'ٱلۡقَيُّومُ', meaning: 'القائم بنفسه المقيم لغيره من المخلوقات' },
      { word: 'سِنَةٌ', meaning: 'نعاس وخفة نوم' },
      { word: 'يَـُٔودُهُۥ', meaning: 'يثقله ويعجزه' },
    ],
    asbabNuzul: 'آية الكرسي أعظم آية في كتاب الله كما أخبر النبي ﷺ أُبيَّ بن كعب، ومن قرأها عند نومه لم يزل عليه من الله حافظ.',
    mutashabihat: [
      { surah: 'آل عمران', surahNum: 3, ayahNum: 2, text: 'ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلۡحَيُّ ٱلۡقَيُّومُ' },
    ],
  },
  '2:286': {
    wordMeanings: [
      { word: 'وُسۡعَهَا', meaning: 'طاقتها وقدرتها' },
      { word: 'إِصۡرًا', meaning: 'عهداً ثقيلاً وعبئاً شاقاً' },
    ],
    asbabNuzul: 'لما نزلت الآية السابقة شقّت على الصحابة فأنزل الله التخفيف والرحمة في خواتيم البقرة.',
  },
  '13:28': {
    wordMeanings: [{ word: 'تَطۡمَئِنُّ', meaning: 'تسكن وتستقر وتأنس' }],
    mutashabihat: [
      { surah: 'الفجر', surahNum: 89, ayahNum: 27, text: 'يَـٰٓأَيَّتُهَا ٱلنَّفۡسُ ٱلۡمُطۡمَئِنَّةُ' },
    ],
  },
  '18:10': {
    wordMeanings: [{ word: 'رَشَدًا', meaning: 'توفيقاً وهدايةً وسداداً في الأمر' }],
    asbabNuzul: 'دعاء الفتية المؤمنين أصحاب الكهف حين فرّوا بدينهم إلى الكهف خوفاً من الفتنة.',
  },
  '36:1': {
    wordMeanings: [{ word: 'يسٓ', meaning: 'حروف مقطعة للتنبيه على إعجاز القرآن' }],
    mutashabihat: [
      { surah: 'طه', surahNum: 20, ayahNum: 1, text: 'طه' },
      { surah: 'ق', surahNum: 50, ayahNum: 1, text: 'قٓ ۚ وَٱلۡقُرۡءَانِ ٱلۡمَجِيدِ' },
    ],
  },
  '39:53': {
    wordMeanings: [{ word: 'لَا تَقۡنَطُواْ', meaning: 'لا تيأسوا من رحمة الله ومغفرته' }],
    asbabNuzul: 'نزلت في أناس من أهل الشرك قتلوا وأكثروا ثم سألوا النبي ﷺ هل لهم من توبة، فنزلت أرجى آية في كتاب الله.',
  },
  '65:2': {
    wordMeanings: [{ word: 'مَخۡرَجًا', meaning: 'فرجاً ومخلصاً من كل ضيق وكرب' }],
    asbabNuzul: 'نزلت في عوف بن مالك الأشجعي حين أُسر ابنه فأمره النبي ﷺ بالتقوى والإكثار من «لا حول ولا قوة إلا بالله» ففرّج الله عنه.',
  },
  '67:1': {
    wordMeanings: [{ word: 'تَبَـٰرَكَ', meaning: 'تعاظم وكثر خيره ودامت بركته' }],
    mutashabihat: [
      { surah: 'الفرقان', surahNum: 25, ayahNum: 1, text: 'تَبَارَكَ ٱلَّذِي نَزَّلَ ٱلۡفُرۡقَانَ عَلَىٰ عَبۡدِهِۦ' },
    ],
  },
  '87:1': {
    wordMeanings: [{ word: 'سَبِّحِ', meaning: 'نزّه الله عن كل نقص وعظّمه' }],
    mutashabihat: [
      { surah: 'الواقعة', surahNum: 56, ayahNum: 74, text: 'فَسَبِّحۡ بِٱسۡمِ رَبِّكَ ٱلۡعَظِيمِ' },
    ],
  },
};
