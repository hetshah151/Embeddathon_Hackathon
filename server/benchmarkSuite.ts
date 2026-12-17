import type { BenchmarkQueryTest, BenchmarkEvaluationResult, ExecutionMode } from '../src/types/scheme.ts';
import { param2Service } from './param2Service.ts';

export const BENCHMARK_TEST_CASES: BenchmarkQueryTest[] = [
  {
    id: 'bm-1',
    language: 'Hindi (हिंदी)',
    query: 'मुझे अपनी खेती के लिए खाद और बीज की आर्थिक मदद और सालाना सहायता चाहिए',
    translatedMeaning: 'I need financial assistance and annual income support for seeds and fertilizers for my farming',
    expectedSchemeId: 'pm-kisan',
    expectedSchemeTitle: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)'
  },
  {
    id: 'bm-2',
    language: 'Gujarati (ગુજરાતી)',
    query: 'મારે નાની દુકાન કે વેપાર શરૂ કરવા માટે વગર ગેરંટી 10 લાખ સુધીની મુદ્રા લોન જોઈએ છે',
    translatedMeaning: 'I want a collateral-free Mudra loan up to 10 lakh to start a small shop or business',
    expectedSchemeId: 'pm-mudra-yojana',
    expectedSchemeTitle: 'Pradhan Mantri Mudra Yojana (PMMY)'
  },
  {
    id: 'bm-3',
    language: 'Tamil (தமிழ்)',
    query: 'ஏழை குடும்பத்திற்கு அரசு மற்றும் தனியார் மருத்துவமனையில் 5 லட்சம் இலவச சிகிச்சை',
    translatedMeaning: '5 lakh free cashless hospital treatment for poor family in government and private hospitals',
    expectedSchemeId: 'ayushman-bharat-pmjay',
    expectedSchemeTitle: 'Ayushman Bharat - PM-JAY'
  },
  {
    id: 'bm-4',
    language: 'Hinglish (Hindi in Roman)',
    query: 'meri beti ki higher education aur shaadi ke liye government small saving scheme with high interest',
    translatedMeaning: "Government small savings scheme with high interest for my daughter's higher education and marriage",
    expectedSchemeId: 'sukanya-samriddhi-yojana',
    expectedSchemeTitle: 'Sukanya Samriddhi Yojana (SSY)'
  },
  {
    id: 'bm-5',
    language: 'Marathi (मराठी)',
    query: 'घराच्या छतावर सोलर पॅनेल बसवून दरमहा 300 युनिट मोफत वीज मिळवण्यासाठी सरकारी अनुदान',
    translatedMeaning: 'Government rooftop solar subsidy to get 300 units free electricity per month',
    expectedSchemeId: 'pm-surya-ghar',
    expectedSchemeTitle: 'PM Surya Ghar: Muft Bijli Yojana'
  },
  {
    id: 'bm-6',
    language: 'Bengali (বাংলা)',
    query: 'কলেজে পড়াশোনা করা ছাত্রছাত্রীদের জন্য সরকারি স্কলারশিপ ও টিউশন ফি মকুব',
    translatedMeaning: 'Government scholarship and tuition fee assistance for college and university students',
    expectedSchemeId: 'pm-usp-higher-education',
    expectedSchemeTitle: 'PM-USP Central Sector Scholarship for College Students'
  },
  {
    id: 'bm-7',
    language: 'Telugu (తెలుగు)',
    query: 'రోడ్డు పక్కన తోపుడు బండి పెట్టుకునే చిరు వ్యాపారులకు వడ్డీ రాయితీతో వర్కింగ్ క్యాపిటల్ లోన్',
    translatedMeaning: 'Working capital loan with interest subsidy for roadside street vendors and cart sellers',
    expectedSchemeId: 'pm-svanidhi',
    expectedSchemeTitle: 'PM SVANidhi'
  },
  {
    id: 'bm-8',
    language: 'Kannada (ಕನ್ನಡ)',
    query: 'ಗ್ರಾಮೀಣ ಭಾಗದ ವಸತಿರಹಿತ ಬಡ ಕುಟುಂಬಗಳಿಗೆ ಪಕ್ಕಾ ಮನೆ ನಿರ್ಮಿಸಲು ನೇರ ಸರಕಾರಿ ಧನಸಹಾಯ',
    translatedMeaning: 'Direct financial assistance to build pucca brick house in villages for rural homeless poor',
    expectedSchemeId: 'pmay-gramin',
    expectedSchemeTitle: 'Pradhan Mantri Awas Yojana - Gramin (PMAY-G)'
  },
  {
    id: 'bm-9',
    language: 'Malayalam (മലയാളം)',
    query: 'പരമ്പരാഗത ആശാരിമാർക്കും കമ്മാരന്മാർക്കും 15000 രൂപയുടെ ടൂൾകിറ്റും കുറഞ്ഞ പലിശ വായ്പയും',
    translatedMeaning: '15000 toolkit voucher and concessional loan for traditional carpenters, blacksmiths, artisans',
    expectedSchemeId: 'pm-vishwakarma',
    expectedSchemeTitle: 'PM Vishwakarma Kaushal Samman'
  },
  {
    id: 'bm-10',
    language: 'Punjabi (ਪੰਜਾਬੀ)',
    query: 'ਕਿਸਾਨਾਂ ਲਈ ਹੜ੍ਹ, ਸੋਕਾ ਜਾਂ ਬੇਮੌਸਮੀ ਮੀਂਹ ਨਾਲ ਫਸਲ ਖਰਾਬ ਹੋਣ ਤੇ ਬੀਮਾ ਮੁਆਵਜ਼ਾ',
    translatedMeaning: 'Crop insurance compensation for farmers against flood, drought, or unseasonal rain damage',
    expectedSchemeId: 'pmfby-crop-insurance',
    expectedSchemeTitle: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)'
  },
  {
    id: 'bm-11',
    language: 'Odia (ଓଡ଼ିଆ)',
    query: 'କ୍ଷୁଦ୍ର ଚାଷୀମାନଙ୍କୁ ବିହନ ଓ ସାର କିଣିବା ପାଇଁ ବାର୍ଷିକ ୬୦୦୦ ଟଙ୍କା ଆର୍ଥିକ ସହାୟତା',
    translatedMeaning: '6000 rupees annual financial assistance for small farmers to purchase seeds and fertilizers',
    expectedSchemeId: 'pm-kisan',
    expectedSchemeTitle: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)'
  },
  {
    id: 'bm-12',
    language: 'Urdu (اردو)',
    query: 'غریب خواتین کے لیے دھوئیں سے نجات اور مفت گیس چولہا اور ایل پی جی سلنڈر کنکشن',
    translatedMeaning: 'Free smoke-free LPG gas cylinder and stove connection for poor women',
    expectedSchemeId: 'pm-ujjwala-yojana',
    expectedSchemeTitle: 'Pradhan Mantri Ujjwala Yojana (PMUY 2.0)'
  },
  {
    id: 'bm-13',
    language: 'Hindi (हिंदी)',
    query: 'पारंपरिक बढ़ई, लोहार, दर्जी और कारीगरों के लिए 15000 का टूलकिट और 3 लाख का सस्ता लोन',
    translatedMeaning: '15000 toolkit incentive and 3 lakh concessional loan for traditional carpenters, blacksmiths, artisans',
    expectedSchemeId: 'pm-vishwakarma',
    expectedSchemeTitle: 'PM Vishwakarma Kaushal Samman'
  },
  {
    id: 'bm-14',
    language: 'Gujarati (ગુજરાતી)',
    query: 'ખેડૂતો માટે ખેતરમાં ટપક પદ્ધતિ અને ફુવારા સિંચાઈ માટે 55 ટકા સરકારી સબસિડી',
    translatedMeaning: '55% government subsidy for farmers to install drip and sprinkler micro-irrigation systems',
    expectedSchemeId: 'pm-krishi-sinchayee',
    expectedSchemeTitle: 'Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)'
  },
  {
    id: 'bm-15',
    language: 'Hindi (हिंदी)',
    query: 'असंगठित क्षेत्र के मजदूरों, ड्राइवरों और रेहड़ी-पटरी वालों के लिए 60 साल बाद 3000 मासिक पेंशन',
    translatedMeaning: '3000 rupees monthly pension after age 60 for unorganized workers and drivers',
    expectedSchemeId: 'pm-sym-pension',
    expectedSchemeTitle: 'Pradhan Mantri Shram Yogi Maan-dhan (PM-SYM)'
  },
  {
    id: 'bm-16',
    language: 'Odia (ଓଡ଼ିଆ)',
    query: 'ଗରିବ ପରିବାର ପାଇଁ ଡାକ୍ତରଖାନାରେ ୫ ଲକ୍ଷ ଟଙ୍କା ପର୍ଯ୍ୟন্ত ମାଗଣା ଚିକିତ୍ସା ଓ ସ୍ୱାସ୍ଥ୍ୟ ବୀମା',
    translatedMeaning: 'Up to 5 lakh rupees free hospital treatment and health insurance for poor families',
    expectedSchemeId: 'ayushman-bharat-pmjay',
    expectedSchemeTitle: 'Ayushman Bharat - PM-JAY'
  },
  {
    id: 'bm-17',
    language: 'Marathi (मराठी)',
    query: 'ग्रामीण महिला बचत गटातील महिलांना स्वतःचा उद्योग सुरू करून वार्षिक एक लाख रुपये उत्पन्न मिळवण्यासाठी प्रशिक्षण',
    translatedMeaning: 'Livelihood training and SHG credit for rural women to earn 1 lakh annually',
    expectedSchemeId: 'lakhpati-didi',
    expectedSchemeTitle: 'Lakhpati Didi Initiative'
  },
  {
    id: 'bm-18',
    language: 'Tamil (தமிழ்)',
    query: 'சர்க்கரை நோய் மற்றும் ரத்த அழுத்தத்திற்கு 50 முதல் 90 சதவீதம் குறைந்த விலையில் ஜெனரிக் மருந்துகள்',
    translatedMeaning: '50% to 90% cheaper generic medicines for diabetes and blood pressure patients',
    expectedSchemeId: 'pm-bjp-janaushadhi',
    expectedSchemeTitle: 'Pradhan Mantri Bhartiya Janaushadhi Pariyojana (PMBJP)'
  },
  {
    id: 'bm-19',
    language: 'Telugu (తెలుగు)',
    query: 'గర్భిణీ స్త్రీలకు మరియు పాలిచ్చే తల్లులకు పోషకాహారం కోసం నేరుగా 5000 రూపాయల ఆర్థిక సహాయం',
    translatedMeaning: '5000 rupees direct cash maternity nutrition support for pregnant women and lactating mothers',
    expectedSchemeId: 'pm-matru-vandana',
    expectedSchemeTitle: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)'
  },
  {
    id: 'bm-20',
    language: 'Bengali (বাংলা)',
    query: 'মাছ চাষ এবং পুকুর খননের জন্য মৎস্যজীবীদের সরকারি ভর্তুকি ও হিমাগার সাহায্য',
    translatedMeaning: 'Government capital subsidy for fish farmers, pond construction, and aquaculture cold storage',
    expectedSchemeId: 'pm-matsya-sampada',
    expectedSchemeTitle: 'Pradhan Mantri Matsya Sampada Yojana (PMMSY)'
  },
  {
    id: 'bm-21',
    language: 'Kannada (ಕನ್ನಡ)',
    query: 'ನಿರುದ್ಯೋಗಿ ಯುವಕರಿಗೆ ಉಚಿತ ವೃತ್ತಿಪರ ಕೌಶಲ್ಯ ತರಬೇತಿ ಮತ್ತು ಸರ್ಕಾರಿ ಪ್ರಮಾಣಪತ್ರದೊಂದಿಗೆ ಉದ್ಯೋಗ ನೆರವು',
    translatedMeaning: 'Free vocational skill training, certification, and job placement for unemployed youth',
    expectedSchemeId: 'pmkvy-skill-training',
    expectedSchemeTitle: 'Pradhan Mantri Kaushal Vikas Yojana (PMKVY 4.0)'
  },
  {
    id: 'bm-22',
    language: 'Malayalam (മലയാളം)',
    query: 'സാമ്പത്തികമായി പിന്നാക്കം നിൽക്കുന്ന മുതിർന്ന പൗരന്മാർക്ക് സൗജന്യ വീൽചെയറും ശ്രവണസഹായിയും കണ്ണടയും',
    translatedMeaning: 'Free wheelchairs, hearing aids, and spectacles for poor senior citizens',
    expectedSchemeId: 'rashtriya-vayoshri-yojana',
    expectedSchemeTitle: 'Rashtriya Vayoshri Yojana (RVY)'
  },
  {
    id: 'bm-23',
    language: 'Punjabi (ਪੰਜਾਬੀ)',
    query: 'ਕਿਸਾਨਾਂ ਨੂੰ ਖੇਤੀਬਾੜੀ ਅਤੇ ਡੇਅਰੀ ਲਈ ਸਿਰਫ 4 ਪ੍ਰਤੀਸ਼ਤ ਸਸਤੇ ਵਿਆਜ ਤੇ 3 ਲੱਖ ਤੱਕ ਦਾ ਕਰਜ਼ਾ',
    translatedMeaning: 'Cheap agricultural and dairy loan up to 3 lakh at 4 percent interest for farmers',
    expectedSchemeId: 'kisan-credit-card',
    expectedSchemeTitle: 'Kisan Credit Card (KCC) Scheme'
  },
  {
    id: 'bm-24',
    language: 'Urdu (اردو)',
    query: 'پسماندہ طبقات کے کالج طلباء کے لیے ٹیوشن فیس معافی اور تعلیمی وظیفہ اسکالرشپ',
    translatedMeaning: 'College tuition fee reimbursement and scholarship for SC/ST/OBC backward class students',
    expectedSchemeId: 'nsp-post-matric-scholarship',
    expectedSchemeTitle: 'NSP Post-Matric Scholarship for SC/ST/OBC Students'
  },
  {
    id: 'bm-25',
    language: 'Hinglish (Hindi in Roman)',
    query: 'zero balance bank account kholna hai jisme rupay debit card aur 2 lakh accident insurance mile',
    translatedMeaning: 'Open zero-balance bank account with RuPay debit card and 2 lakh accidental insurance',
    expectedSchemeId: 'pm-jan-dhan-yojana',
    expectedSchemeTitle: 'Pradhan Mantri Jan Dhan Yojana (PMJDY)'
  }
];

export async function runBenchmarkEvaluation(): Promise<{
  summary: {
    totalQueries: number;
    languagesCount: number;
    precisionAt1: number;
    precisionAt3: number;
    meanReciprocalRank: number;
    averageLatencyMs: number;
    executionMode: ExecutionMode;
    timestamp: string;
  };
  results: BenchmarkEvaluationResult[];
}> {
  const results: BenchmarkEvaluationResult[] = [];
  let totalLatency = 0;
  let hitsAt1 = 0;
  let hitsAt3 = 0;
  let reciprocalRankSum = 0;
  let primaryMode: ExecutionMode = 'cached_live_param2';

  for (const test of BENCHMARK_TEST_CASES) {
    let searchRes;
    try {
      searchRes = await param2Service.search(test.query);
    } catch (e) {
      console.warn(`Query ${test.id} failed, retrying once after pause:`, e);
      await new Promise(r => setTimeout(r, 800));
      searchRes = await param2Service.search(test.query);
    }
    totalLatency += searchRes.latencyMs;
    primaryMode = searchRes.executionMode;

    const top3 = searchRes.results.slice(0, 3);
    const top3Ids = top3.map((r) => r.id);
    const matchedIndex = top3Ids.indexOf(test.expectedSchemeId);

    const isP1 = top3Ids[0] === test.expectedSchemeId;
    const isP3 = matchedIndex !== -1;
    const rank = matchedIndex !== -1 ? matchedIndex + 1 : 99;
    const reciprocalRank = matchedIndex !== -1 ? 1 / (matchedIndex + 1) : 0;

    if (isP1) hitsAt1++;
    if (isP3) hitsAt3++;
    reciprocalRankSum += reciprocalRank;

    results.push({
      testId: test.id,
      language: test.language,
      query: test.query,
      translatedMeaning: test.translatedMeaning,
      expectedSchemeId: test.expectedSchemeId,
      expectedSchemeTitle: test.expectedSchemeTitle,
      topMatchSchemeId: top3[0]?.id || 'none',
      topMatchSchemeTitle: top3[0]?.title || 'None',
      similarityScore: top3[0]?.similarityPercent || 0,
      top3MatchIds: top3Ids,
      isPrecision1Hit: isP1,
      isPrecision3Hit: isP3,
      rank,
      reciprocalRank,
      latencyMs: searchRes.latencyMs,
      vectorSourceLabel: searchRes.vectorSourceLabel
    });
    await new Promise(r => setTimeout(r, 200));
  }

  const total = BENCHMARK_TEST_CASES.length;
  const p1 = Math.round((hitsAt1 / total) * 100);
  const p3 = Math.round((hitsAt3 / total) * 100);
  const mrr = Math.round((reciprocalRankSum / total) * 100) / 100;
  const avgLatency = Math.round(totalLatency / total);
  const uniqueLangs = new Set(BENCHMARK_TEST_CASES.map((t) => t.language)).size;

  return {
    summary: {
      totalQueries: total,
      languagesCount: uniqueLangs,
      precisionAt1: p1,
      precisionAt3: p3,
      meanReciprocalRank: mrr,
      averageLatencyMs: avgLatency,
      executionMode: primaryMode,
      timestamp: new Date().toISOString()
    },
    results
  };
}
