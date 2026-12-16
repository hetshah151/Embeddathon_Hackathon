import fs from 'fs';
import path from 'path';
import type {
  Scheme,
  SearchResultItem,
  SearchResponse,
  SimilarSchemesResponse,
  SemanticClustersResponse,
  SemanticCluster,
  SchemeClusterMember,
  SchemeOverlapPair,
  ExecutionMode,
  AuditApiCallLog
} from '../src/types/scheme.ts';

// In-memory rolling audit buffer
const auditLogs: AuditApiCallLog[] = [];
const MAX_AUDIT_LOGS = 100;

export function addAuditLog(log: AuditApiCallLog) {
  auditLogs.unshift(log);
  if (auditLogs.length > MAX_AUDIT_LOGS) {
    auditLogs.pop();
  }
}

export function getAuditLogs(): AuditApiCallLog[] {
  return auditLogs;
}

// Utility: sleep helper
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Language detection utility for 12 Indian languages + Hinglish + English
export function detectIndianLanguage(text: string): string {
  const gujaratiCount = (text.match(/[\u0A80-\u0AFF]/g) || []).length;
  const tamilCount = (text.match(/[\u0B80-\u0BFF]/g) || []).length;
  const teluguCount = (text.match(/[\u0C00-\u0C7F]/g) || []).length;
  const bengaliCount = (text.match(/[\u0980-\u09FF]/g) || []).length;
  const kannadaCount = (text.match(/[\u0C80-\u0CFF]/g) || []).length;
  const malayalamCount = (text.match(/[\u0D00-\u0D7F]/g) || []).length;
  const gurmukhiCount = (text.match(/[\u0A00-\u0A7F]/g) || []).length;
  const odiaCount = (text.match(/[\u0B00-\u0B7F]/g) || []).length;
  const urduArabicCount = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const devanagariCount = (text.match(/[\u0900-\u097F]/g) || []).length;

  if (gujaratiCount > 2) return 'Gujarati (ગુજરાતી)';
  if (tamilCount > 2) return 'Tamil (தமிழ்)';
  if (teluguCount > 2) return 'Telugu (తెలుగు)';
  if (bengaliCount > 2) return 'Bengali (বাংলা)';
  if (kannadaCount > 2) return 'Kannada (ಕನ್ನಡ)';
  if (malayalamCount > 2) return 'Malayalam (മലയാളം)';
  if (gurmukhiCount > 2) return 'Punjabi (ਪੰਜਾਬੀ)';
  if (odiaCount > 2) return 'Odia (ଓଡ଼ିଆ)';
  if (urduArabicCount > 2) return 'Urdu (اردو)';

  if (devanagariCount > 2) {
    const marathiWords = ['आहे', 'माझे', 'घरासाठी', 'मिळेल', 'कर्ज', 'अनुदान', 'पाहिजे', 'शेतीसाठी', 'करू', 'रूपांतर', 'शेतकरी', 'महिला', 'बचत', 'घराच्या'];
    const isMarathi = marathiWords.some((w) => text.includes(w));
    return isMarathi ? 'Marathi (मराठी)' : 'Hindi (हिंदी)';
  }

  // Hinglish detection in Roman script
  const hinglishMarkers = [
    'kheti', 'kisan', 'karz', 'rin', 'chahiye', 'yojana', 'sarkari', 'madad',
    'beti', 'padhai', 'shiksha', 'bachat', 'shaadi', 'bima', 'fasal', 'dukan',
    'thela', 'rozi', 'garib', 'paisa', 'muft', 'bijli', 'awas', 'ghar', 'chulha',
    'swasthya', 'aspatal', 'ilaj', 'dawa', 'mahila', 'subsidy', 'anudan', 'loan'
  ];
  const lower = text.toLowerCase();
  const matchedHinglish = hinglishMarkers.filter((m) => lower.includes(m));
  if (matchedHinglish.length >= 1) {
    return 'Hinglish (Hindi in Roman script)';
  }

  return 'English';
}

// Cosine Similarity Computation: (A · B) / (||A|| * ||B||)
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  const similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  return Math.max(0, Math.min(1, similarity));
}

// Fallback Indic-semantic 2048-dimensional vector generator
// Captures semantic concepts across 10 Indian languages + Urdu + Hinglish
export function generateIndicSemanticVector(text: string, dimensions = 2048): number[] {
  const vec = new Float64Array(dimensions);
  const normalized = text.toLowerCase().normalize('NFD');

  const conceptClusters: Record<string, { weight: number; keywords: string[] }> = {
    agriculture: {
      weight: 3.6,
      keywords: [
        'kheti', 'kisan', 'farmer', 'agriculture', 'farming', 'crop', 'fasal', 'bima', 'seeds',
        'fertilizer', 'khad', 'tractor', 'irrigation', 'sinchai', 'cultivation', 'landholding', 'drip', 'sprinkler',
        'खेत', 'किसान', 'फसल', 'बीमा', 'खाद', 'सिंचाई', 'खेती', 'ડ્રિપ', 'સિંચાઈ',
        'ખેતી', 'ખેડૂત', 'પાક', 'ખાતર', 'સિંચાઈ',
        'விவசாயி', 'பயிர்', 'விவசாய', 'பாசனம்',
        'వ్యవసాయం', 'రైతు', 'రైతులు', 'పంట', 'బీమా', 'బిందు సేద్యం',
        'কৃষি', 'কৃষক', 'চাষী', 'ফসল', 'বীমা', 'সেচ',
        'ಕೃಷಿ', 'ರೈತರು', 'ಬೆಳೆ', 'ವಿಮೆ', 'ಹನಿ ನೀರಾವರಿ',
        'കൃഷി', 'കർഷകർ', 'വിള', 'ഇൻഷുറൻസ്',
        'ਕਿਸਾਨ', 'ਖੇਤੀ', 'ਫਸਲ', 'ਬੀਮਾ', 'ਮੁਆਵਜ਼ਾ', 'ਹੜ੍ਹ', 'ਸੋਕਾ',
        'ଚାଷୀ', 'ଚାଷ', 'ବିହନ', 'ସାର', 'ଫସଲ', 'ଜଳସେଚନ',
        'کسان', 'زراعت', 'فصل', 'پھل',
        'शेती', 'शेतकरी', 'धैर्य', 'पिक', 'ठिबक'
      ]
    },
    msme_loans: {
      weight: 3.6,
      keywords: [
        'mudra', 'loan', 'rin', 'karz', 'vyapar', 'business', 'shop', 'dukan', 'enterprise',
        'shishu', 'kishore', 'tarun', 'thela', 'vendor', 'hawker', 'svanidhi', 'pmegp', 'collateral',
        'working capital', 'handloom', 'weavers', 'उद्योग', 'व्यापार', 'दुकान', 'लोन', 'कर्ज', 'ऋण', 'मुद्रा', 'ठेला',
        'ફેરીવાળા', 'ધંધો', 'વેપાર', 'લોન', 'દુકાન', 'વગર ગેરંટી',
        'வணிகம்', 'கடன்', 'வியாபாரம்', 'தெருவோர வியாபாரி',
        'చిరు వ్యాపార', 'రుణం', 'బడ్జెట్', 'తోపుడు బండి', 'వ్యాపారం',
        'ঋণ', 'ব্যবসা', 'দোকানদার', 'হকার',
        'ಸಾಲ', 'ವ್ಯಾಪಾರ', 'ಅಂಗಡಿ', 'ಕಿರು ಉದ್ಯಮ',
        'വായ്പ', 'വ്യാപാരം', 'കട',
        'ਕਰਜ਼ਾ', 'ਦੁਕਾਨ', 'ਵਪਾਰ',
        'قرض', 'تجارت', 'دکان',
        'उद्योग', 'व्यवसाय', 'भांडवल', 'हातमाग', 'दुकानदार'
      ]
    },
    artisans_crafts: {
      weight: 3.8,
      keywords: [
        'vishwakarma', 'artisan', 'craft', 'carpenter', 'blacksmith', 'potter', 'toolkit', 'darzi',
        'tailor', 'sculptor', 'kumhar', 'badhai', 'lohar', 'sunar', 'osop', 'handicraft',
        'हस्तशिल्प', 'दस्तकार', 'बढ़ई', 'लोहार', 'सोनार', 'कारीगर', 'दर्जी', 'कुम्हार',
        'કારીગર', 'શિલ્પકાર', 'દરજી', 'કુંભાર', 'સુથાર', 'લુહાર',
        'கைவினைஞர்', 'தச்சர்', 'நெசவாளர்',
        'చేతివృత్తులు', 'వడ్రంగి', 'కమ్మరి', 'కుమ్మరి',
        'কারিগর', 'ছুতোর', 'কুমার',
        'ಕುಶಲಕರ್ಮಿ', 'ಬಡಗಿ', 'ಕಮ್ಮಾರ',
        'കരകൗശല',
        'دستکار', 'کاریگر'
      ]
    },
    women_girl_child: {
      weight: 3.7,
      keywords: [
        'sukanya', 'beti', 'girl', 'daughter', 'female', 'woman', 'mahila', 'lakhpati', 'shg',
        'samriddhi', 'bachat', 'kanya', 'stri', 'mssc', 'matru', 'vandana', 'pregnant', 'pregnancy',
        'maternal', 'chulha', 'ujjwala', 'lpg', 'gas', 'kgbv', 'hostel',
        'सिलेंडर', 'गैस', 'बेटी', 'महिला', 'कन्या', 'सुकन्या', 'गर्भवती', 'मातृत्व',
        'માતૃત્વ', 'દીકરી', 'મહિલા', 'સુકન્યા',
        'பெண்', 'மகள்', 'தாய்', 'கர்ப்பிணி',
        'మహిళ', 'కూతురు', 'అమ్మాయి', 'గర్భిణీ',
        'মহিলা', 'কন্যা', 'মা', 'গর্ভবতী',
        'ಮಹಿಳೆ', 'ಹೆಣ್ಣು ಮಗು', 'ತಾಯಿ',
        'സ്ത്രീ', 'പെൺകുട്ടി',
        'عورت', 'بیٹی',
        'मुलगी', 'स्त्री', 'माता'
      ]
    },
    healthcare: {
      weight: 3.7,
      keywords: [
        'ayushman', 'health', 'hospital', 'medical', 'card', 'cashless', 'treatment', 'surgery',
        'doctor', 'swasthya', 'arogya', 'aspatal', 'dawa', 'janaushadhi', 'bimar', 'rog', 'elderly',
        'wheelchair', 'hearing aid', 'spectacles', 'dentures', 'vayoshri',
        'स्वास्थ्य', 'अस्पताल', 'इलाज', 'दवा', 'बीमारी', 'आयुष्मान', 'जनऔषधि', 'चश्मा', 'व्हीलचेयर',
        'રોગ', 'હોસ્પિટલ', 'સારવાર', 'દવા', 'જન ઔષધિ',
        'மருத்துவமனை', 'சிகிச்சை', 'மருந்து', 'காப்பீடு',
        'ఆరోగ్య', 'వైద్య', 'చికిత్స', 'మందులు',
        'হাসপাতাল', 'চিকিৎসা', 'ঔষধ',
        'ಆಸ್ಪತ್ರೆ', 'ಚಿಕಿತ್ಸೆ', 'ಔಷಧ', 'ಆರೋಗ್ಯ',
        'ആശുപത്രി', 'ചികിത്സ', 'മരുന്ന്',
        'ہسپتال', 'علاج', 'دوا',
        'ଡାକ୍ତରଖାନା', 'ଚିକିତ୍ସା', 'ସ୍ୱାସ୍ଥ୍ୟ', 'ବୀମା', 'ଔଷଧ',
        'आरोग्य', 'दवाखाना', 'उपचार', 'औषधे'
      ]
    },
    education_scholarship: {
      weight: 3.7,
      keywords: [
        'scholarship', 'chhatravritti', 'education', 'student', 'college', 'school', 'matric', 'university',
        'tuition', 'degree', 'iti', 'diploma', 'padhai', 'shiksha', 'vidyarthi', 'marks', 'fees',
        'pmkvy', 'skill training', 'apprenticeship', 'naps',
        'छात्रवृत्ति', 'पढ़ाई', 'शिक्षा', 'विद्यार्थी', 'कॉलेज', 'स्कूल', 'फीस', 'कौशल',
        'સ્કોલરશીપ', 'ભણતર', 'વિદ્યાર્થી', 'કોલેજ',
        'உதவித்தொகை', 'படிப்பு', 'கல்வி', 'கல்லூரி',
        'స్కాలర్‌షిప్', 'చదువు', 'విద్యార్థి', 'కళాశాల',
        'বৃত্তি', 'স্কলারশিপ', 'পড়াশোনা', 'কলেজ', 'শিক্ষা', 'ছাত্রছাত্রী', 'টিউশন',
        'ವಿದ್ಯಾರ್ಥಿವೇತನ', 'ಶಿಕ್ಷಣ', 'ಕಾಲೇಜು',
        'വിദ്യാഭ്യാസം', 'സ്കോളർഷിപ്പ്',
        'وظیفہ', 'تعلیم', 'طالب علم',
        'शिक्षणावृत्ती', 'अभ्यास', 'महाविद्यालय'
      ]
    },
    housing_energy_pension: {
      weight: 3.6,
      keywords: [
        'solar', 'rooftop', 'surya', 'bijli', 'electricity', 'units', 'awas', 'house', 'pucca',
        'home', 'makan', 'chhat', 'pension', 'atal', 'apy', 'retirement', 'kusum', 'solar pump',
        'svamitva', 'property card', 'drone', 'maan-dhan', 'sym',
        'सोलर', 'सौर', 'छत', 'बिजली', 'आवास', 'मकान', 'घर', 'पेंशन', 'स्वामित्व', 'संपत्ति',
        'સોલાર', 'વીજળી', 'ઘર', 'પેન્શન', 'સૂર્ય ઘર',
        'சூரிய ஒளி', 'மின்சாரம்', 'வீடு', 'ஓய்வூதியம்',
        'సౌర విద్యుత్', 'ఇల్లు', 'సౌర పలకలు', 'పెన్షన్',
        'সৌর বিদ্যুৎ', 'বাড়ি', 'ঘর', 'পেনশন',
        'ಸೌರಶಕ್ತಿ', 'ವಿದ್ಯುತ್', 'ಮನೆ', 'ಪಿಂಚಣಿ',
        'സോളാർ', 'വീട്', 'പെൻഷൻ',
        'شمسی توانائی', 'مکان', 'پنشن',
        'घरकुल', 'सौरऊर्जा', 'निवृत्तीवेतन'
      ]
    }
  };

  let seed = 0;
  for (let i = 0; i < text.length; i++) {
    seed = (seed * 31 + text.charCodeAt(i)) & 0xffffffff;
  }

  for (let i = 0; i < dimensions; i++) {
    const x = Math.sin(seed + i * 1.6180339887) * 10000;
    vec[i] = (x - Math.floor(x)) - 0.5;
  }

  let clusterIndex = 0;
  for (const [, cluster] of Object.entries(conceptClusters)) {
    let matchScore = 0;
    for (const kw of cluster.keywords) {
      if (normalized.includes(kw.toLowerCase())) {
        matchScore += 1;
      }
    }

    if (matchScore > 0) {
      const boost = Math.min(3.5, 1.0 + matchScore * 0.45) * cluster.weight;
      const startSlot = (clusterIndex * 256) % dimensions;
      for (let j = 0; j < 256; j++) {
        const slot = (startSlot + j) % dimensions;
        vec[slot] += boost * Math.sin((clusterIndex + 1) * (j + 1) * 0.23);
      }
    }
    clusterIndex++;
  }

  const tokens = text.toLowerCase().split(/[\s,.\-_/()]+/);
  for (let t = 0; t < tokens.length; t++) {
    const tok = tokens[t];
    if (tok.length < 2) continue;
    let tokHash = 0;
    for (let c = 0; c < tok.length; c++) {
      tokHash = (tokHash * 37 + tok.charCodeAt(c)) & 0xffffffff;
    }
    const idx = Math.abs(tokHash) % dimensions;
    vec[idx] += 1.5;
    vec[(idx + 42) % dimensions] += 1.0;
  }

  let norm = 0;
  for (let i = 0; i < dimensions; i++) {
    norm += vec[i] * vec[i];
  }
  norm = Math.sqrt(norm);
  if (norm > 0) {
    for (let i = 0; i < dimensions; i++) {
      vec[i] /= norm;
    }
  }

  return Array.from(vec);
}

// Param 2 Service Singleton
export class Param2EmbeddingService {
  private schemes: Scheme[] = [];
  private schemeEmbeddings: Map<string, number[]> = new Map();
  private liveCacheEmbeddings: Map<string, number[]> = new Map();
  private fallbackSchemeEmbeddings: Map<string, number[]> = new Map();
  private queryCache: Map<string, number[]> = new Map();
  private schemeEmbeddingsSource: 'live_param2' | 'fallback_mode' = 'fallback_mode';
  private cacheMeta: {
    source?: string;
    dimensions?: number;
    model?: string;
    endpointUrl?: string;
    count?: number;
    timestamp?: string;
  } | null = null;
  private cacheFilePath: string;
  private queryCacheFilePath: string;
  private fallbackCacheFilePath: string;
  private apiKey: string;
  private endpointUrl: string;
  private modelName: string;
  private isInitialized = false;
  private initPromise: Promise<void> | null = null;
  private isIndexingInProgress = false;

  constructor() {
    const dataDir = path.join(process.cwd(), 'data');
    this.cacheFilePath = path.join(dataDir, 'embeddings_cache.json');
    this.queryCacheFilePath = path.join(dataDir, 'query_cache.json');
    this.fallbackCacheFilePath = path.join(dataDir, 'fallback_embeddings_cache.json');
    this.apiKey = process.env.PARAM2_API_KEY || '';
    // User requested live endpoint & model
    this.endpointUrl = process.env.PARAM2_ENDPOINT_URL || 'https://api-3cf4b59f.bharatgen.com/v1/embeddings';
    this.modelName = this.normalizeModelName(process.env.PARAM2_MODEL_NAME || 'param2-embedding');
  }

  private normalizeModelName(name: string): string {
    const trimmed = name.trim();
    if (!trimmed || trimmed.toLowerCase() === 'param2-embedded') {
      return 'param2-embedding';
    }
    return trimmed;
  }

  private normalizeQueryKey(q: string): string {
    return q.trim().replace(/\s+/g, ' ');
  }

  private loadQueryCacheFromDisk(): void {
    if (!fs.existsSync(this.queryCacheFilePath)) return;
    try {
      const raw = fs.readFileSync(this.queryCacheFilePath, 'utf-8');
      const parsed = JSON.parse(raw);
      const entries = parsed?.queries && typeof parsed.queries === 'object' ? parsed.queries : {};
      for (const [key, vec] of Object.entries(entries)) {
        if (Array.isArray(vec) && vec.length === 2048) {
          this.queryCache.set(this.normalizeQueryKey(key), vec as number[]);
        }
      }
    } catch (err) {
      console.warn('Could not read data/query_cache.json:', err);
    }
  }

  private saveQueryCacheToDisk(): void {
    try {
      const payload = {
        _meta: {
          source: 'live_param2_query_cache',
          dimensions: 2048,
          model: this.modelName,
          endpointUrl: this.endpointUrl,
          count: this.queryCache.size,
          updatedAt: new Date().toISOString()
        },
        queries: Object.fromEntries(this.queryCache)
      };
      fs.writeFileSync(this.queryCacheFilePath, JSON.stringify(payload), 'utf-8');
    } catch (err) {
      console.warn('Could not write data/query_cache.json:', err);
    }
  }

  private getCachedQueryVector(queryText: string): number[] | undefined {
    const exactKey = this.normalizeQueryKey(queryText);
    if (this.queryCache.has(exactKey)) {
      return this.queryCache.get(exactKey);
    }
    const lowerKey = exactKey.toLowerCase();
    for (const [k, vec] of this.queryCache.entries()) {
      if (k.toLowerCase() === lowerKey) {
        return vec;
      }
    }

    // Strip punctuation, symbols, and extra spaces for resilient Indic & English matching
    const stripPunct = (s: string) => s.toLowerCase().replace(/[\p{P}\p{S}]/gu, '').replace(/\s+/g, ' ').trim();
    const strippedTarget = stripPunct(queryText);
    for (const [k, vec] of this.queryCache.entries()) {
      if (stripPunct(k) === strippedTarget) {
        return vec;
      }
    }

    // Substring / partial match if query has minor variations or prefix
    if (strippedTarget.length >= 10) {
      for (const [k, vec] of this.queryCache.entries()) {
        const strippedK = stripPunct(k);
        if (strippedK.includes(strippedTarget) || strippedTarget.includes(strippedK)) {
          return vec;
        }
      }
    }

    return undefined;
  }

  public getModelConfig() {
    const hasKey = Boolean(this.apiKey && this.apiKey.trim().length > 0);
    const liveCount = this.schemeEmbeddingsSource === 'live_param2' ? this.schemeEmbeddings.size : 0;

    return {
      hasApiKey: hasKey,
      apiKeyMasked: hasKey ? `${this.apiKey.slice(0, 4)}••••${this.apiKey.slice(-4)}` : 'None (Offline Fallback)',
      endpointUrl: this.endpointUrl,
      modelName: this.modelName,
      dimensions: 2048,
      cachedSchemesCount: this.schemeEmbeddings.size,
      liveIndexedCount: liveCount,
      totalSchemes: this.schemes.length,
      embeddingsSource: this.schemeEmbeddingsSource,
      statusLabel: this.schemeEmbeddingsSource === 'live_param2'
        ? `${liveCount}/${this.schemes.length} Schemes Live-Indexed (2048d)`
        : `${this.schemeEmbeddings.size}/${this.schemes.length} Fallback Vectors (2048d)`,
      isIndexing: this.isIndexingInProgress,
      persistentCache: {
        exists: fs.existsSync(this.cacheFilePath),
        path: 'data/embeddings_cache.json',
        source: this.cacheMeta?.source ?? null,
        count: this.liveCacheEmbeddings.size || this.cacheMeta?.count || 0,
        dimensions: this.cacheMeta?.dimensions ?? 2048,
        timestamp: this.cacheMeta?.timestamp ?? null
      },
      queryCache: {
        exists: fs.existsSync(this.queryCacheFilePath),
        path: 'data/query_cache.json',
        count: this.queryCache.size
      }
    };
  }

  public setRuntimeConfig(config: { apiKey?: string; endpointUrl?: string; modelName?: string }) {
    if (config.apiKey !== undefined) this.apiKey = config.apiKey.trim();
    if (config.endpointUrl) this.endpointUrl = config.endpointUrl.trim();
    if (config.modelName) this.modelName = this.normalizeModelName(config.modelName);
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = this.runInitialize().catch((err) => {
      this.initPromise = null;
      throw err;
    });
    return this.initPromise;
  }

  private async runInitialize(): Promise<void> {
    if (this.isInitialized) return;

    // Load schemes
    const schemesPath = path.join(process.cwd(), 'data', 'schemes.json');
    if (!fs.existsSync(schemesPath)) {
      throw new Error(`Schemes file not found at ${schemesPath}`);
    }
    const schemesRaw = fs.readFileSync(schemesPath, 'utf-8');
    this.schemes = JSON.parse(schemesRaw);

    // Load persistent live query cache (data/query_cache.json) for post-deadline resilience
    this.loadQueryCacheFromDisk();

    const hasKey = Boolean(this.apiKey && this.apiKey.trim().length > 0);

    // Always inspect persistent live cache (data/embeddings_cache.json) without overwriting it
    let cacheValid = false;
    if (fs.existsSync(this.cacheFilePath)) {
      try {
        const cacheRaw = fs.readFileSync(this.cacheFilePath, 'utf-8');
        const parsed = JSON.parse(cacheRaw);

        if (parsed && parsed._meta && parsed.embeddings) {
          const meta = parsed._meta;
          this.cacheMeta = meta;

          if (meta.source === 'live_param2' && meta.count === this.schemes.length) {
            for (const [id, vec] of Object.entries(parsed.embeddings)) {
              if (Array.isArray(vec) && vec.length === 2048) {
                this.liveCacheEmbeddings.set(id, vec as number[]);
              }
            }

            if (hasKey && this.liveCacheEmbeddings.size === this.schemes.length) {
              this.schemeEmbeddings = new Map(this.liveCacheEmbeddings);
              this.schemeEmbeddingsSource = 'live_param2';
              cacheValid = true;
            }
          } else if (!hasKey && meta.source === 'fallback' && meta.count === this.schemes.length) {
            for (const [id, vec] of Object.entries(parsed.embeddings)) {
              if (Array.isArray(vec) && vec.length === 2048) {
                this.schemeEmbeddings.set(id, vec as number[]);
              }
            }
            if (this.schemeEmbeddings.size === this.schemes.length) {
              this.schemeEmbeddingsSource = 'fallback_mode';
              cacheValid = true;
            }
          }
        }
      } catch (err) {
        console.warn('Could not read existing cache file:', err);
      }
    }

    // Check fallback cache if no live key
    if (!cacheValid && !hasKey && fs.existsSync(this.fallbackCacheFilePath)) {
      try {
        const fbRaw = fs.readFileSync(this.fallbackCacheFilePath, 'utf-8');
        const parsed = JSON.parse(fbRaw);
        if (parsed && parsed._meta?.source === 'fallback' && parsed._meta?.count === this.schemes.length && parsed.embeddings) {
          for (const [id, vec] of Object.entries(parsed.embeddings)) {
            if (Array.isArray(vec) && vec.length === 2048) {
              this.schemeEmbeddings.set(id, vec as number[]);
              this.fallbackSchemeEmbeddings.set(id, vec as number[]);
            }
          }
          if (this.schemeEmbeddings.size === this.schemes.length) {
            this.schemeEmbeddingsSource = 'fallback_mode';
            cacheValid = true;
          }
        }
      } catch (err) {
        console.warn('Could not read fallback cache file:', err);
      }
    }

    // If cache invalid or empty, perform fresh indexing
    if (!cacheValid) {
      if (hasKey) {
        console.log('PARAM2_API_KEY present: Initiating STRICT live indexing for all schemes...');
        await this.reindexAllSchemes(true);
      } else {
        console.log('No PARAM2_API_KEY present: Generating consistent 2048d fallback vectors (preserving live embeddings_cache.json)...');
        await this.generateFallbackSchemeEmbeddings();
      }
    }

    // Pre-build in-memory fallback vectors so uncached queries remain resilient if live API quota expires
    if (this.fallbackSchemeEmbeddings.size !== this.schemes.length) {
      for (const scheme of this.schemes) {
        this.fallbackSchemeEmbeddings.set(scheme.id, generateIndicSemanticVector(this.formatSchemeDocument(scheme), 2048));
      }
    }

    this.isInitialized = true;
  }

  // Helper to format document text according to specification:
  // Title + Category + Target Beneficiaries + Everyday Citizen Need + Key Benefits + Eligibility
  private formatSchemeDocument(s: Scheme): string {
    const parts = [
      `Title: ${s.title}`,
      `Category: ${s.category}`,
      `Target Beneficiaries: ${s.target_group}`,
      s.citizen_need ? `Everyday Citizen Need: ${s.citizen_need}` : '',
      `Key Benefits: ${s.benefit_summary}`,
      `Eligibility: ${s.eligibility_criteria.join('. ')}`,
      `Indexing Keywords: ${s.indexing_text}`
    ].filter(Boolean);

    return parts.join(' | ');
  }

  /**
   * Re-indexes all 35 schemes against Live Param 2 API or Fallback mode
   */
  public async reindexAllSchemes(forceLive = false): Promise<{
    success: boolean;
    count: number;
    source: 'live_param2' | 'fallback_mode';
    timeTakenMs: number;
    error?: string;
  }> {
    this.isIndexingInProgress = true;
    const startTime = Date.now();
    const hasKey = Boolean(this.apiKey && this.apiKey.trim().length > 0);

    // If forceLive or hasKey, try live indexing
    if (forceLive && !hasKey) {
      this.isIndexingInProgress = false;
      return {
        success: false,
        count: 0,
        source: this.schemeEmbeddingsSource,
        timeTakenMs: Date.now() - startTime,
        error: 'PARAM2_API_KEY is not configured on server. Please enter a valid API key in the Audit tab.'
      };
    }

    if (hasKey) {
      try {
        console.log(`Starting Live Param 2 Indexing of ${this.schemes.length} schemes at ${this.endpointUrl}...`);
        const newEmbeddings = new Map<string, number[]>();

        // We index schemes with a small batch or sequentially with 200ms pause to ensure 100% success
        // First try small batches of 5
        const batchSize = 5;
        let batchFailed = false;

        for (let i = 0; i < this.schemes.length; i += batchSize) {
          const slice = this.schemes.slice(i, i + batchSize);
          const texts = slice.map((s) => this.formatSchemeDocument(s));

          try {
            const vectors = await this.callParam2EmbeddingWithRetry(texts, 2, 500);
            if (vectors && vectors.length === slice.length) {
              for (let j = 0; j < slice.length; j++) {
                newEmbeddings.set(slice[j].id, vectors[j]);
              }
            } else {
              batchFailed = true;
              break;
            }
          } catch (batchErr) {
            const batchErrMsg = batchErr instanceof Error ? batchErr.message : String(batchErr);
            // Do not attempt sequential fallback on auth/model-access errors (401/403)
            if (
              batchErrMsg.includes('HTTP 401') ||
              batchErrMsg.includes('HTTP 403') ||
              batchErrMsg.includes('team_model_access_denied')
            ) {
              throw batchErr;
            }
            console.warn(`Batch ${i} failed, falling back to sequential indexing:`, batchErrMsg);
            batchFailed = true;
            break;
          }

          // 200ms throttle between batches
          await sleep(200);
        }

        // If batch indexing failed, do sequential indexing with 200ms delay per scheme
        if (batchFailed) {
          console.log('Batch indexing encountered issue, executing sequential embedding with 200ms pause...');
          newEmbeddings.clear();
          for (let i = 0; i < this.schemes.length; i++) {
            const scheme = this.schemes[i];
            const text = this.formatSchemeDocument(scheme);
            const vectors = await this.callParam2EmbeddingWithRetry(text, 2, 500);
            if (vectors && vectors[0] && vectors[0].length === 2048) {
              newEmbeddings.set(scheme.id, vectors[0]);
            } else {
              throw new Error(`Failed to obtain 2048d live vector for scheme ${scheme.id}`);
            }
            await sleep(200);
          }
        }

        if (newEmbeddings.size === this.schemes.length) {
          this.schemeEmbeddings = newEmbeddings;
          this.liveCacheEmbeddings = new Map(newEmbeddings);
          this.schemeEmbeddingsSource = 'live_param2';

          // Persist all 35 live-indexed 2048d vectors to data/embeddings_cache.json
          const liveTimestamp = new Date().toISOString();
          const metaObj = {
            source: 'live_param2',
            dimensions: 2048,
            model: this.modelName,
            endpointUrl: this.endpointUrl,
            count: this.schemes.length,
            timestamp: liveTimestamp
          };
          this.cacheMeta = metaObj;
          const cacheData = {
            _meta: metaObj,
            embeddings: Object.fromEntries(newEmbeddings)
          };
          try {
            fs.writeFileSync(this.cacheFilePath, JSON.stringify(cacheData, null, 2), 'utf-8');
          } catch (writeErr) {
            console.warn('Could not persist data/embeddings_cache.json to disk (read-only filesystem?):', writeErr);
          }

          const duration = Date.now() - startTime;
          addAuditLog({
            id: `audit-${Date.now()}`,
            timestamp: new Date().toISOString(),
            endpointUrl: this.endpointUrl,
            modelName: this.modelName,
            mode: 'live_param2',
            requestType: 'batch_indexing',
            queryText: `[Live Re-Indexing of ${this.schemes.length} Schemes]`,
            status: 'SUCCESS',
            statusCode: 200,
            latencyMs: duration,
            vectorDimensions: 2048,
            requestPayloadSnippet: JSON.stringify({ model: this.modelName, totalSchemes: this.schemes.length, method: batchFailed ? 'sequential' : 'batch5' }),
            responsePreviewSnippet: `Successfully live-indexed ${this.schemes.length}/35 schemes with genuine 2048d Param 2 vectors.`
          });

          this.isIndexingInProgress = false;
          return {
            success: true,
            count: this.schemes.length,
            source: 'live_param2',
            timeTakenMs: duration
          };
        }
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.warn('Live indexing halted:', errMsg);
        this.isIndexingInProgress = false;

        addAuditLog({
          id: `audit-${Date.now()}`,
          timestamp: new Date().toISOString(),
          endpointUrl: this.endpointUrl,
          modelName: this.modelName,
          mode: 'live_param2',
          requestType: 'batch_indexing',
          queryText: `[Live Indexing Failed: ${errMsg}]`,
          status: 'ERROR',
          statusCode: 500,
          latencyMs: Date.now() - startTime,
          vectorDimensions: 2048,
          requestPayloadSnippet: JSON.stringify({ endpoint: this.endpointUrl, model: this.modelName }),
          responsePreviewSnippet: `Error: ${errMsg}`
        });

        if (this.schemeEmbeddings.size === 0) {
          await this.generateFallbackSchemeEmbeddings();
        }

        return {
          success: false,
          count: this.schemeEmbeddings.size,
          source: this.schemeEmbeddingsSource,
          timeTakenMs: Date.now() - startTime,
          error: errMsg
        };
      }
    }

    // Otherwise fallback mode
    await this.generateFallbackSchemeEmbeddings();
    this.isIndexingInProgress = false;
    return {
      success: true,
      count: this.schemes.length,
      source: 'fallback_mode',
      timeTakenMs: Date.now() - startTime
    };
  }

  private async generateFallbackSchemeEmbeddings(): Promise<void> {
    const startTime = Date.now();
    const newEmbeddings = new Map<string, number[]>();

    for (const scheme of this.schemes) {
      const textToEmbed = this.formatSchemeDocument(scheme);
      const vec = generateIndicSemanticVector(textToEmbed, 2048);
      newEmbeddings.set(scheme.id, vec);
    }

    this.schemeEmbeddings = newEmbeddings;
    this.schemeEmbeddingsSource = 'fallback_mode';

    const cacheData = {
      _meta: {
        source: 'fallback',
        dimensions: 2048,
        model: this.modelName,
        endpointUrl: this.endpointUrl,
        count: this.schemes.length,
        timestamp: new Date().toISOString()
      },
      embeddings: Object.fromEntries(newEmbeddings)
    };

    try {
      // Write fallback vectors separately so data/embeddings_cache.json preserves live 2048d Param 2 vectors
      fs.writeFileSync(this.fallbackCacheFilePath, JSON.stringify(cacheData, null, 2), 'utf-8');
    } catch (e) {
      console.warn('Could not write fallback cache file:', e);
    }

    addAuditLog({
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      endpointUrl: this.endpointUrl,
      modelName: this.modelName,
      mode: 'fallback_mode',
      requestType: 'batch_indexing',
      queryText: `[Generated Consistent 2048d Fallback Vectors for ${this.schemes.length} Schemes]`,
      status: 'SUCCESS',
      statusCode: 200,
      latencyMs: Date.now() - startTime,
      vectorDimensions: 2048,
      requestPayloadSnippet: JSON.stringify({ mode: 'IndicSemanticEngine', totalSchemes: this.schemes.length }),
      responsePreviewSnippet: `Indexed all ${this.schemes.length} schemes in identical fallback vector space.`
    });
  }

  private async discoverAuthorizedEmbeddingModel(authHeader: string): Promise<string | null> {
    try {
      const modelsUrl = this.endpointUrl.replace(/\/embeddings\/?$/, '/models');
      if (modelsUrl === this.endpointUrl) return null;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      try {
        const res = await fetch(modelsUrl, {
          method: 'GET',
          headers: { 'Authorization': authHeader },
          signal: controller.signal
        });
        if (!res.ok) return null;
        const json = (await res.json()) as { data?: Array<{ id: string }> };
        const ids = (json.data || []).map((m) => m.id).filter(Boolean);
        if (ids.length === 0) return null;
        const preferred =
          ids.find((id) => id === 'param2-embedding') ||
          ids.find((id) => id.toLowerCase().includes('param2') && id.toLowerCase().includes('embed')) ||
          ids.find((id) => id.toLowerCase().includes('embed')) ||
          ids[0];
        return preferred || null;
      } finally {
        clearTimeout(timeoutId);
      }
    } catch {
      return null;
    }
  }

  /**
   * Calls Param 2 Embedding API with automatic retry
   */
  private async callParam2EmbeddingWithRetry(
    input: string | string[],
    maxRetries = 2,
    delayMs = 500
  ): Promise<number[][]> {
    let lastError: Error | null = null;
    let triedModelRecovery = false;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const payload = {
          model: this.modelName,
          input: input
        };

        const cleanKey = this.apiKey.trim().replace(/^["']|["']$/g, '');
        const authHeader = cleanKey.startsWith('Bearer ') ? cleanKey : `Bearer ${cleanKey}`;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 12000);

        let res: globalThis.Response;
        try {
          res = await fetch(this.endpointUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': authHeader
            },
            body: JSON.stringify(payload),
            signal: controller.signal
          });
        } finally {
          clearTimeout(timeoutId);
        }

        if (!res.ok) {
          const errText = await res.text();
          if (
            res.status === 403 &&
            !triedModelRecovery &&
            (errText.includes('team_model_access_denied') || errText.includes('model name is invalid'))
          ) {
            triedModelRecovery = true;
            const discovered = await this.discoverAuthorizedEmbeddingModel(authHeader);
            const nextModel = discovered || (this.modelName !== 'param2-embedding' ? 'param2-embedding' : null);
            if (nextModel && nextModel !== this.modelName) {
              console.warn(`Model '${this.modelName}' rejected (403); switching to authorized model '${nextModel}' and retrying.`);
              this.modelName = nextModel;
              continue;
            }
          }
          throw new Error(`HTTP ${res.status}: ${errText}`);
        }

        const data = (await res.json()) as {
          data?: Array<{ embedding: number[]; index?: number }>;
          embeddings?: number[][];
        };

        if (data.data && Array.isArray(data.data)) {
          return data.data.map((item) => item.embedding);
        } else if (data.embeddings && Array.isArray(data.embeddings)) {
          return data.embeddings;
        } else {
          throw new Error('Unexpected JSON structure from Param 2 endpoint');
        }
      } catch (err: unknown) {
        lastError = err instanceof Error ? err : new Error(String(err));
        // On 401 (Unauthorized) or 403 (Forbidden) after key expiry, stop retrying immediately to serve cached vector fast
        if (lastError.message.includes('HTTP 401') || lastError.message.includes('HTTP 403')) {
          console.warn(`Param 2 API authentication failed (${lastError.message}). Switching to cached vector lookup without delay.`);
          break;
        }
        if (attempt < maxRetries) {
          console.warn(`Param 2 API attempt ${attempt + 1} failed (${lastError.message}), retrying in ${delayMs}ms...`);
          await sleep(delayMs);
        }
      }
    }

    throw lastError || new Error('Param 2 embedding call failed after retries');
  }

  /**
   * Searches schemes given a user query.
   * STRICT RULE: Never compare vectors from mismatched spaces!
   * Post-deadline resilience: automatically caches live Param 2 query vectors into data/query_cache.json
   * and serves them seamlessly if the live API later returns an auth/quota error or key is absent.
   */
  public async search(queryText: string, categoryFilter?: string): Promise<SearchResponse> {
    await this.initialize();
    const startTime = Date.now();
    const detectedLang = detectIndianLanguage(queryText);

    let queryVector: number[] | null = null;
    let activeSchemePool: Map<string, number[]> = this.schemeEmbeddings;
    let executionMode: ExecutionMode = this.schemeEmbeddingsSource;
    let vectorSourceLabel =
      this.schemeEmbeddingsSource === 'live_param2'
        ? 'Live Param 2 API (2048d)'
        : 'Indic Fallback Vector (2048d)';
    let apiStatus: 'SUCCESS' | 'ERROR' | 'FALLBACK' | 'CACHED' = 'SUCCESS';
    let statusCode = 200;
    let payloadSnippet = '';
    let responseSnippet = '';

    const normalizedKey = this.normalizeQueryKey(queryText);
    const hasLiveSchemeCache = this.liveCacheEmbeddings.size === this.schemes.length;

    // 1. If schemes are live-indexed, try Live Param 2 API first; fall back to data/query_cache.json on auth/quota error
    if (this.schemeEmbeddingsSource === 'live_param2') {
      try {
        payloadSnippet = JSON.stringify({ model: this.modelName, input: queryText });
        const vectors = await this.callParam2EmbeddingWithRetry(queryText, 2, 500);
        if (vectors && vectors.length > 0 && vectors[0].length === 2048) {
          queryVector = vectors[0];
          executionMode = 'live_param2';
          vectorSourceLabel = 'Live Param 2 API (2048d)';
          responseSnippet = `Live 2048d embedding: [${queryVector.slice(0, 3).map((n) => n.toFixed(4)).join(', ')}...]`;

          // Persist every live query vector to data/query_cache.json
          this.queryCache.set(normalizedKey, queryVector);
          this.saveQueryCacheToDisk();
        } else {
          throw new Error('Did not receive 2048d vector from live endpoint');
        }
      } catch (err: unknown) {
        const errMessage = err instanceof Error ? err.message : String(err);
        console.warn('Live Param 2 query embedding failed, checking data/query_cache.json:', errMessage);

        const cachedVec = this.getCachedQueryVector(queryText);
        if (cachedVec) {
          queryVector = cachedVec;
          activeSchemePool = this.liveCacheEmbeddings.size === this.schemes.length
            ? this.liveCacheEmbeddings
            : this.schemeEmbeddings;
          executionMode = 'cached_live_param2';
          vectorSourceLabel = 'Cached Live Param 2 Vector (2048d)';
          apiStatus = 'CACHED';
          statusCode = 200;
          payloadSnippet = JSON.stringify({ source: 'data/query_cache.json', query: queryText, reason: errMessage });
          responseSnippet = `Served Cached Live Param 2 Vector (2048d) from data/query_cache.json after live API error (${errMessage}).`;
        } else {
          // Graceful fallback in identical fallback vector space so app remains functional for unseen queries
          queryVector = generateIndicSemanticVector(queryText, 2048);
          activeSchemePool = this.fallbackSchemeEmbeddings;
          executionMode = 'fallback_mode';
          vectorSourceLabel = 'Indic Fallback Vector (2048d)';
          apiStatus = 'FALLBACK';
          statusCode = 200;
          payloadSnippet = JSON.stringify({ mode: 'IndicSemanticFallback', text: queryText, reason: errMessage });
          responseSnippet = `Live API error (${errMessage}); uncached query evaluated in consistent 2048d fallback space.`;
        }
      }
    } else {
      // No active API key: if both live scheme cache AND live query cache exist, serve genuine Cached Live Param 2 Vector!
      const cachedVec = hasLiveSchemeCache ? this.getCachedQueryVector(queryText) : undefined;
      if (cachedVec && hasLiveSchemeCache) {
        queryVector = cachedVec;
        activeSchemePool = this.liveCacheEmbeddings;
        executionMode = 'cached_live_param2';
        vectorSourceLabel = 'Cached Live Param 2 Vector (2048d)';
        apiStatus = 'CACHED';
        statusCode = 200;
        payloadSnippet = JSON.stringify({ source: 'data/query_cache.json + data/embeddings_cache.json', query: queryText });
        responseSnippet = `Served Cached Live Param 2 Vector (2048d) matched against 35 live-indexed scheme vectors.`;
      } else {
        // Consistent fallback vector space
        executionMode = 'fallback_mode';
        vectorSourceLabel = 'Indic Fallback Vector (2048d)';
        activeSchemePool = this.schemeEmbeddings;
        payloadSnippet = JSON.stringify({ mode: 'IndicSemanticFallback', text: queryText });
        queryVector = generateIndicSemanticVector(queryText, 2048);
        responseSnippet = `Consistent fallback 2048d vector computed (matched with fallback scheme space).`;
      }
    }

    // Compute exact Cosine Similarity across all cached schemes in the synchronized space
    const scoredSchemes: SearchResultItem[] = [];

    for (const scheme of this.schemes) {
      if (categoryFilter && categoryFilter !== 'All' && scheme.category !== categoryFilter) {
        continue;
      }

      const schemeVec = activeSchemePool.get(scheme.id);
      if (!schemeVec) continue;

      const sim = cosineSimilarity(queryVector, schemeVec);
      const percent = Math.round(sim * 1000) / 10;

      scoredSchemes.push({
        ...scheme,
        similarity: sim,
        similarityPercent: percent,
        rank: 0
      });
    }

    scoredSchemes.sort((a, b) => b.similarity - a.similarity);
    scoredSchemes.forEach((s, idx) => {
      s.rank = idx + 1;
    });

    const topResults = scoredSchemes.slice(0, 5);
    const latencyMs = Date.now() - startTime;
    const CONFIDENCE_THRESHOLD = 0.42;
    const topSimilarity = topResults[0]?.similarity ?? 0;
    const lowConfidence = topResults.length === 0 || topSimilarity < CONFIDENCE_THRESHOLD;

    addAuditLog({
      id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      endpointUrl: this.endpointUrl,
      modelName: this.modelName,
      mode: executionMode,
      requestType: 'search_query',
      queryText,
      status: apiStatus,
      statusCode,
      latencyMs,
      vectorDimensions: queryVector.length,
      cosineScoreTopMatch: topResults[0]?.similarityPercent || 0,
      topMatchedScheme: lowConfidence ? 'No Match (<42% Guardrail)' : (topResults[0]?.title || 'None'),
      requestPayloadSnippet: payloadSnippet,
      responsePreviewSnippet: responseSnippet
    });

    return {
      query: queryText,
      detectedLanguage: detectedLang,
      executionMode,
      vectorSourceLabel,
      latencyMs,
      lowConfidence,
      confidenceThreshold: CONFIDENCE_THRESHOLD,
      results: topResults,
      modelInfo: {
        modelName: this.modelName,
        endpointUrl: this.endpointUrl,
        embeddingDimensions: queryVector.length
      }
    };
  }

  /**
   * Vector-to-Vector Recommendation:
   * Uses the scheme's already-indexed 2048d vector to find top-K semantically related schemes (0ms API latency).
   */
  public async findSimilarSchemes(schemeId: string, topK = 3): Promise<SimilarSchemesResponse> {
    await this.initialize();
    const startTime = Date.now();

    const sourceScheme = this.schemes.find((s) => s.id === schemeId);
    if (!sourceScheme) {
      throw new Error(`Scheme not found: ${schemeId}`);
    }

    // Prefer live 2048d Param 2 vectors if available (both source & candidates are in the exact same live 2048d space)
    const hasLiveCache = this.liveCacheEmbeddings.size === this.schemes.length;
    const vectorPool = this.schemeEmbeddingsSource === 'live_param2'
      ? this.schemeEmbeddings
      : hasLiveCache
      ? this.liveCacheEmbeddings
      : this.schemeEmbeddings;
    const vectorSource: 'live_param2' | 'fallback_mode' =
      this.schemeEmbeddingsSource === 'live_param2' || hasLiveCache ? 'live_param2' : 'fallback_mode';

    const sourceVec = vectorPool.get(schemeId);
    if (!sourceVec) {
      throw new Error(`Embedding vector not found for scheme: ${schemeId}`);
    }

    const scored: SearchResultItem[] = [];
    for (const candidate of this.schemes) {
      if (candidate.id === schemeId) continue;
      const candidateVec = vectorPool.get(candidate.id);
      if (!candidateVec) continue;

      const sim = cosineSimilarity(sourceVec, candidateVec);
      const percent = Math.round(sim * 1000) / 10;

      scored.push({
        ...candidate,
        similarity: sim,
        similarityPercent: percent,
        rank: 0
      });
    }

    scored.sort((a, b) => b.similarity - a.similarity);
    const topSimilar = scored.slice(0, topK).map((item, idx) => ({
      ...item,
      rank: idx + 1
    }));

    return {
      sourceSchemeId: sourceScheme.id,
      sourceSchemeTitle: sourceScheme.title,
      executionMode: this.schemeEmbeddingsSource,
      vectorSource,
      apiLatencyMs: 0,
      computeTimeMs: Date.now() - startTime,
      similarSchemes: topSimilar
    };
  }

  /**
   * Semantic Scheme Clustering & Overlap Map (Zero Extra API Calls)
   * Computes full 35x35 pairwise cosine similarity across cached 2048d scheme vectors
   * and runs agglomerative average-linkage clustering to reveal natural clusters & closest counterparts.
   */
  public async getSemanticClustersAndOverlap(): Promise<SemanticClustersResponse> {
    await this.initialize();
    const startTime = Date.now();

    const hasLiveCache = this.liveCacheEmbeddings.size === this.schemes.length;
    const vectorPool = this.schemeEmbeddingsSource === 'live_param2'
      ? this.schemeEmbeddings
      : hasLiveCache
      ? this.liveCacheEmbeddings
      : this.schemeEmbeddings;
    const vectorSource: 'live_param2' | 'fallback_mode' =
      this.schemeEmbeddingsSource === 'live_param2' || hasLiveCache ? 'live_param2' : 'fallback_mode';
    const vectorSourceLabel =
      vectorSource === 'live_param2'
        ? 'Live Param 2 Vectors (2048d • data/embeddings_cache.json)'
        : 'Consistent Indic Fallback Vectors (2048d)';

    const n = this.schemes.length;
    const simMatrix: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
    const allPairs: SchemeOverlapPair[] = [];

    for (let i = 0; i < n; i++) {
      simMatrix[i][i] = 1;
      const vecI = vectorPool.get(this.schemes[i].id) || [];
      for (let j = i + 1; j < n; j++) {
        const vecJ = vectorPool.get(this.schemes[j].id) || [];
        const sim = cosineSimilarity(vecI, vecJ);
        simMatrix[i][j] = sim;
        simMatrix[j][i] = sim;

        allPairs.push({
          schemeA: {
            id: this.schemes[i].id,
            title: this.schemes[i].title,
            category: this.schemes[i].category
          },
          schemeB: {
            id: this.schemes[j].id,
            title: this.schemes[j].title,
            category: this.schemes[j].category
          },
          similarity: sim,
          similarityPercent: Math.round(sim * 1000) / 10,
          crossCategory: this.schemes[i].category !== this.schemes[j].category
        });
      }
    }

    // Closest counterpart for each scheme index
    const closestIndex = new Array<number>(n).fill(0);
    for (let i = 0; i < n; i++) {
      let bestJ = i === 0 ? 1 : 0;
      let bestSim = -1;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        if (simMatrix[i][j] > bestSim) {
          bestSim = simMatrix[i][j];
          bestJ = j;
        }
      }
      closestIndex[i] = bestJ;
    }

    // Agglomerative average-linkage clustering into K=6 semantic clusters (with max cluster cap of 9 to keep clusters balanced)
    const TARGET_CLUSTERS = Math.min(6, n);
    let clustersIdx: number[][] = Array.from({ length: n }, (_, idx) => [idx]);

    while (clustersIdx.length > TARGET_CLUSTERS) {
      let bestA = -1;
      let bestB = -1;
      let bestAvgSim = -1;

      for (let a = 0; a < clustersIdx.length; a++) {
        for (let b = a + 1; b < clustersIdx.length; b++) {
          if (clustersIdx[a].length + clustersIdx[b].length > 9) continue;
          let sum = 0;
          for (const i of clustersIdx[a]) {
            for (const j of clustersIdx[b]) {
              sum += simMatrix[i][j];
            }
          }
          const avgSim = sum / (clustersIdx[a].length * clustersIdx[b].length);
          if (avgSim > bestAvgSim) {
            bestAvgSim = avgSim;
            bestA = a;
            bestB = b;
          }
        }
      }

      if (bestA === -1 || bestB === -1) break;
      const merged = [...clustersIdx[bestA], ...clustersIdx[bestB]];
      clustersIdx = clustersIdx.filter((_, idx) => idx !== bestA && idx !== bestB);
      clustersIdx.push(merged);
    }

    const clusters: SemanticCluster[] = clustersIdx.map((memberIndices, cIdx) => {
      // Find centroid (medoid) scheme inside cluster
      let centroidIdx = memberIndices[0];
      let bestAvgToCluster = -1;

      for (const i of memberIndices) {
        if (memberIndices.length === 1) {
          centroidIdx = i;
          bestAvgToCluster = 1;
          break;
        }
        let sum = 0;
        for (const j of memberIndices) {
          if (i !== j) sum += simMatrix[i][j];
        }
        const avg = sum / (memberIndices.length - 1);
        if (avg > bestAvgToCluster) {
          bestAvgToCluster = avg;
          centroidIdx = i;
        }
      }

      // Compute average intra-cluster pairwise similarity
      let pairSum = 0;
      let pairCount = 0;
      for (let a = 0; a < memberIndices.length; a++) {
        for (let b = a + 1; b < memberIndices.length; b++) {
          pairSum += simMatrix[memberIndices[a]][memberIndices[b]];
          pairCount++;
        }
      }
      const avgIntra = pairCount > 0 ? Math.round((pairSum / pairCount) * 1000) / 10 : 100;

      // Dominant category & descriptive semantic label
      const catCounts = new Map<string, number>();
      for (const i of memberIndices) {
        const cat = this.schemes[i].category;
        catCounts.set(cat, (catCounts.get(cat) || 0) + 1);
      }
      const sortedCats = Array.from(catCounts.entries()).sort((a, b) => b[1] - a[1]);
      const dominantCategory = sortedCats[0]?.[0] || 'General Welfare';
      const secondaryCategory = sortedCats[1]?.[0];
      const label =
        secondaryCategory && sortedCats[1][1] >= 2
          ? `${dominantCategory} & ${secondaryCategory}`
          : `${dominantCategory} Semantic Cluster`;

      const members: SchemeClusterMember[] = memberIndices
        .map((i) => {
          const scheme = this.schemes[i];
          const counterpart = this.schemes[closestIndex[i]];
          const simToCounterpart = simMatrix[i][closestIndex[i]];
          const simToCentroid = simMatrix[i][centroidIdx];
          return {
            scheme,
            closestCounterpart: {
              id: counterpart.id,
              title: counterpart.title,
              hindi_title: counterpart.hindi_title,
              category: counterpart.category,
              ministry: counterpart.ministry,
              similarity: simToCounterpart,
              similarityPercent: Math.round(simToCounterpart * 1000) / 10
            },
            centroidSimilarityPercent: Math.round(simToCentroid * 1000) / 10,
            isCentroid: i === centroidIdx
          };
        })
        .sort((a, b) => b.centroidSimilarityPercent - a.centroidSimilarityPercent);

      return {
        clusterId: `cluster-${cIdx + 1}`,
        label,
        dominantCategory,
        avgIntraClusterSimilarity: avgIntra,
        centroidSchemeId: this.schemes[centroidIdx].id,
        members
      };
    });

    clusters.sort((a, b) => b.members.length - a.members.length);
    allPairs.sort((a, b) => b.similarity - a.similarity);

    return {
      totalSchemes: n,
      totalClusters: clusters.length,
      pairwiseComparisons: allPairs.length,
      vectorSource,
      vectorSourceLabel,
      computeTimeMs: Date.now() - startTime,
      clusters,
      topOverlapPairs: allPairs.slice(0, 8)
    };
  }

  public getSchemes(): Scheme[] {
    return this.schemes;
  }
}

export const param2Service = new Param2EmbeddingService();
