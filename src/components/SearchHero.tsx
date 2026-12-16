import React, { useState, useRef, useEffect } from 'react';
import { Search, X, ArrowRight, Languages, Sparkles, Filter, ChevronRight, Mic, MicOff } from 'lucide-react';

interface SearchHeroProps {
  query: string;
  setQuery: (q: string) => void;
  onSearch: (q?: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  isLoading: boolean;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

const VOICE_LANGUAGES = [
  { code: 'hi-IN', label: 'हिन्दी' },
  { code: 'gu-IN', label: 'ગુજરાતી' },
  { code: 'mr-IN', label: 'मराठी' },
  { code: 'ta-IN', label: 'தமிழ்' },
  { code: 'te-IN', label: 'తెలుగు' },
  { code: 'bn-IN', label: 'বাংলা' },
  { code: 'en-IN', label: 'English' }
];

const SAMPLE_QUERIES = [
  {
    lang: 'Hindi',
    label: 'हिंदी',
    text: 'मुझे खेती के लिए सस्ता लोन और खाद की मदद चाहिए',
    category: 'Agriculture'
  },
  {
    lang: 'Gujarati',
    label: 'ગુજરાતી',
    text: 'મારે ગામમાં નાની દુકાન કે ધંધો શરૂ કરવા માટે લોન જોઈએ છે',
    category: 'Business & Loans'
  },
  {
    lang: 'Marathi',
    label: 'मराठी',
    text: 'घराच्या छतावर सोलर पॅनेल बसवून मोफत वीज मिळवण्यासाठी सरकारी अनुदान',
    category: 'Housing & Women'
  },
  {
    lang: 'Tamil',
    label: 'தமிழ்',
    text: 'ஏழை குடும்பத்திற்கு அரசு மருத்துவமனையில் இலவச சிகிச்சை மற்றும் காப்பீடு',
    category: 'Healthcare'
  },
  {
    lang: 'Telugu',
    label: 'తెలుగు',
    text: 'రోడ్డు పక్కన తోపుడు బండి పెట్టుకునే చిరు వ్యాపారులకు వర్కిング క్యాపిటல் లోన్',
    category: 'Business & Loans'
  },
  {
    lang: 'Bengali',
    label: 'বাংলা',
    text: 'কলেজে পড়াশোনা করা ছাত্রছাত্রীদের জন্য সরকারি স্কলারশিপ ও টিউশন ফি মকুব',
    category: 'Education'
  },
  {
    lang: 'Kannada',
    label: 'ಕನ್ನಡ',
    text: 'ಗ್ರಾಮೀಣ ಭಾಗದ ಬಡ ಕುಟುಂಬಗಳಿಗೆ ಶಾಶ್ವತ ಪಕ್ಕಾ ಮನೆ ನಿರ್ಮಿಸಲು ಸರಕಾರಿ ಧನಸಹಾಯ',
    category: 'Housing & Women'
  },
  {
    lang: 'Malayalam',
    label: 'മലയാളം',
    text: 'പരമ്പരാഗത ആശാരിമാർക്കും തയ്യൽക്കാർക്കും ടൂൾകിറ്റും കുറഞ്ഞ പലിശ വായ്പയും',
    category: 'Business & Loans'
  },
  {
    lang: 'Punjabi',
    label: 'ਪੰਜਾਬੀ',
    text: 'ਕਿਸਾਨਾਂ ਲਈ ਹੜ੍ਹ ਜਾਂ ਸੋਕੇ ਨਾਲ ਫਸਲ ਖਰਾਬ ਹੋਣ ਤੇ ਬੀਮਾ ਮੁਆਵਜ਼ਾ',
    category: 'Agriculture'
  },
  {
    lang: 'Odia',
    label: 'ଓଡ଼ିଆ',
    text: 'କ୍ଷୁଦ୍ର ଚାଷୀମାନଙ୍କୁ ବିହନ ଓ ସାର କିଣିବା ପାଇଁ ବାର୍ଷିକ ୬୦୦୦ ଟଙ୍କା ଆର୍ଥିକ ସହାୟତା',
    category: 'Agriculture'
  },
  {
    lang: 'Urdu',
    label: 'اردو',
    text: 'کم آمدنی والے غریب گھرانوں کے لیے مفت ایل پی جی گیس سلنڈر کنکشن',
    category: 'Housing & Women'
  },
  {
    lang: 'Hinglish',
    label: 'Hinglish',
    text: 'meri beti ki padhai aur shaadi ke liye government saving scheme',
    category: 'Housing & Women'
  }
];

const CATEGORIES = [
  'All',
  'Agriculture',
  'Business & Loans',
  'Education',
  'Healthcare',
  'Housing & Women',
  'Social Security & Energy'
];

export const SearchHero: React.FC<SearchHeroProps> = ({
  query,
  setQuery,
  onSearch,
  selectedCategory,
  setSelectedCategory,
  isLoading
}) => {
  const [voiceLang, setVoiceLang] = useState<string>('hi-IN');
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    if (!win.SpeechRecognition && !win.webkitSpeechRecognition) {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, []);

  const handleToggleVoice = () => {
    setVoiceError(null);

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        setIsListening(false);
      }
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setSpeechSupported(false);
      setVoiceError('Browser-native SpeechRecognition is not supported in this browser. Try Chrome, Edge, or Safari.');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = voiceLang;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceError(null);
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let combined = '';
        let hasFinal = false;

        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          if (result && result[0]) {
            combined += result[0].transcript;
            if (result.isFinal) {
              hasFinal = true;
            }
          }
        }

        const cleaned = combined.trim();
        if (cleaned) {
          setQuery(cleaned);
          if (hasFinal) {
            onSearch(cleaned);
          }
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError('Microphone access was denied. Please allow microphone permission in your browser.');
        } else if (event.error === 'no-speech') {
          setVoiceError('No speech detected. Tap the microphone and speak clearly.');
        } else if (event.error !== 'aborted') {
          setVoiceError(`Voice input error (${event.error}). Please try again.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError('Could not start microphone recognition on this device.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  const handlePillClick = (text: string) => {
    setQuery(text);
    onSearch(text);
  };

  const activeVoiceLabel = VOICE_LANGUAGES.find((l) => l.code === voiceLang)?.label || 'हिन्दी';

  return (
    <div className="py-3 sm:py-6 border-b border-[#E5E2DC] dark:border-[#2A2D34] transition-colors">
      {/* Editorial Headline */}
      <div className="text-center max-w-3xl mx-auto mb-4 sm:mb-6 px-1">
        <div className="inline-flex items-center space-x-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] text-[10px] sm:text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] mb-2.5">
          <Languages className="w-3.5 h-3.5 text-[#D95D24] dark:text-[#E86A33] flex-shrink-0" />
          <span>Cross-Lingual Param 2 Search · 22 Indic Languages</span>
        </div>
        <h1 className="text-xl sm:text-4xl font-extrabold tracking-tight text-[#18181B] dark:text-[#F4F4F5] leading-tight mb-1.5 sm:mb-2">
          Find Citizen Welfare in <span className="text-[#D95D24] dark:text-[#E86A33]">Any Indian Language</span>
        </h1>
        <p className="text-xs sm:text-base text-[#52525B] dark:text-[#A1A1AA] max-w-2xl mx-auto px-1">
          Type or speak naturally in your mother tongue. Param 2 extracts dense semantic vectors to match official English policy benefits with high confidence.
        </p>
      </div>

      {/* Main Search Input Form - Mobile Optimized */}
      <form onSubmit={handleSubmit} className="relative max-w-3xl mx-auto mb-3">
        <div className={`relative flex flex-col sm:flex-row items-stretch sm:items-center bg-[#FFFFFF] dark:bg-[#1A1C20] rounded-xl sm:rounded-2xl border shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all p-1.5 sm:p-2 ${
          isListening
            ? 'border-[#D95D24] dark:border-[#E86A33] ring-2 ring-[#D95D24]/20 dark:ring-[#E86A33]/20'
            : 'border-[#D4D0C8] dark:border-[#2A2D34] focus-within:border-[#D95D24] dark:focus-within:border-[#E86A33] focus-within:ring-2 focus-within:ring-[#D95D24]/10 dark:focus-within:ring-[#E86A33]/15'
        }`}>
          {/* Input field with 16px font to prevent mobile zoom */}
          <div className="flex items-center flex-1 min-h-[48px] px-2.5 gap-1.5">
            <Search className="w-5 h-5 text-[#D95D24] dark:text-[#E86A33] flex-shrink-0 mr-1" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isListening
                  ? `Listening in ${activeVoiceLabel}... speak now`
                  : "e.g. 'खेती के लिए खाद और बीज' or 'small business loan'..."
              }
              className="w-full text-base sm:text-base bg-transparent text-[#18181B] dark:text-[#F4F4F5] placeholder-[#A1A1AA] dark:placeholder-[#71717A] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="min-h-[44px] min-w-[40px] flex items-center justify-center p-1 text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] transition-colors cursor-pointer"
                title="Clear search"
                aria-label="Clear search input"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Compact Voice Language Selector + Browser-Native Microphone Button */}
            <div className="flex items-center space-x-1 pl-1.5 border-l border-[#E5E2DC] dark:border-[#2A2D34] flex-shrink-0">
              <label htmlFor="voice-lang-select" className="sr-only">
                Voice input language
              </label>
              <select
                id="voice-lang-select"
                value={voiceLang}
                onChange={(e) => setVoiceLang(e.target.value)}
                disabled={isListening}
                title="Select spoken language for browser microphone"
                className="min-h-[36px] max-w-[84px] sm:max-w-none px-2 py-1 rounded-lg bg-[#F8F7F4] dark:bg-[#111215] border border-[#E5E2DC] dark:border-[#2A2D34] text-[11px] font-semibold text-[#3F3F46] dark:text-[#D4D4D8] focus:outline-none focus:border-[#D95D24] dark:focus:border-[#E86A33] cursor-pointer disabled:opacity-60"
              >
                {VOICE_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleToggleVoice}
                aria-pressed={isListening}
                aria-label={isListening ? 'Stop voice input' : `Speak query in ${activeVoiceLabel}`}
                title={
                  !speechSupported
                    ? 'Browser SpeechRecognition not available'
                    : isListening
                    ? 'Listening... tap to stop'
                    : `Speak in ${activeVoiceLabel} (Browser-Native Speech API)`
                }
                className={`min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border transition-all cursor-pointer ${
                  isListening
                    ? 'bg-[#D95D24] dark:bg-[#E86A33] border-[#D95D24] dark:border-[#E86A33] text-white shadow-sm animate-pulse'
                    : speechSupported
                    ? 'bg-[#F8F7F4] dark:bg-[#111215] border-[#E5E2DC] dark:border-[#2A2D34] text-[#52525B] dark:text-[#A1A1AA] hover:border-[#D95D24] dark:hover:border-[#E86A33] hover:text-[#D95D24] dark:hover:text-[#E86A33]'
                    : 'bg-[#F8F7F4] dark:bg-[#111215] border-[#E5E2DC] dark:border-[#2A2D34] text-[#A1A1AA]'
                }`}
              >
                {isListening ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Search Button */}
          <div className="mt-1 sm:mt-0 sm:pl-2">
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="w-full sm:w-auto min-h-[48px] px-6 py-2.5 rounded-lg sm:rounded-xl bg-[#D95D24] hover:bg-[#C24E19] dark:bg-[#E86A33] dark:hover:bg-[#D95D24] active:bg-[#AA4213] text-white text-sm font-bold shadow-xs transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <span className="flex items-center space-x-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Searching...</span>
                </span>
              ) : (
                <span className="flex items-center space-x-1.5">
                  <span>Find Schemes</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Listening status or Voice Error Notice */}
        {isListening && (
          <div className="mt-2 flex items-center justify-center space-x-2 text-xs font-semibold text-[#D95D24] dark:text-[#E86A33]">
            <span className="w-2 h-2 rounded-full bg-[#D95D24] dark:bg-[#E86A33] animate-ping" />
            <span>Listening in {activeVoiceLabel} via browser Web Speech API... Speak your need.</span>
          </div>
        )}

        {voiceError && (
          <p className="mt-2 text-[11px] sm:text-xs text-center text-[#B45309] dark:text-[#FBBF24] font-medium px-2">
            {voiceError}
          </p>
        )}

        {/* Language Helper Note */}
        <p className="mt-2 text-[11px] sm:text-xs text-center text-[#71717A] dark:text-[#A1A1AA] italic px-2">
          Type or tap the mic to speak in Hindi, Gujarati, Marathi, Tamil, Telugu, Bengali, or English (zero external speech AI).
        </p>
      </form>

      {/* 12 Indian Language One-Click Pills */}
      <div className="max-w-4xl mx-auto mt-4 sm:mt-5">
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-[10px] sm:text-[11px] font-bold tracking-wider uppercase text-[#71717A] dark:text-[#A1A1AA] flex items-center space-x-1.5">
            <Sparkles className="w-3 h-3 text-[#D95D24] dark:text-[#E86A33]" />
            <span>Try sample citizen queries across 12 languages:</span>
          </span>
          <span className="text-[10px] text-[#A1A1AA] sm:hidden flex items-center">
            <span>Swipe</span>
            <ChevronRight className="w-3 h-3 ml-0.5" />
          </span>
        </div>

        {/* Swipeable Snap Strip */}
        <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1 px-0.5">
          {SAMPLE_QUERIES.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handlePillClick(sample.text)}
              className="snap-start flex-shrink-0 group flex items-center space-x-1.5 sm:space-x-2 min-h-[36px] sm:min-h-[42px] px-3 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D95D24] dark:hover:border-[#E86A33] active:bg-[#FDF8F5] dark:active:bg-[#111215] text-left text-xs transition-all shadow-[0_1px_2px_rgba(0,0,0,0.02)] cursor-pointer"
            >
              <span className="font-bold text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#F8F7F4] dark:bg-[#111215] text-[#D95D24] dark:text-[#E86A33] border border-[#E5E2DC] dark:border-[#2A2D34] group-hover:bg-[#D95D24] group-hover:text-white dark:group-hover:bg-[#E86A33] transition-colors">
                {sample.label}
              </span>
              <span className="text-[#3F3F46] dark:text-[#D4D4D8] group-hover:text-[#18181B] dark:group-hover:text-[#F4F4F5] whitespace-nowrap font-medium">
                {sample.text}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="max-w-4xl mx-auto mt-3 pt-3 border-t border-[#E5E2DC]/70 dark:border-[#2A2D34]">
        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar snap-x py-1">
          <span className="text-xs font-bold text-[#52525B] dark:text-[#A1A1AA] flex items-center space-x-1 flex-shrink-0 pr-1.5">
            <Filter className="w-3.5 h-3.5 text-[#71717A] dark:text-[#A1A1AA]" />
            <span className="hidden sm:inline">Category:</span>
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[36px] sm:min-h-[38px] px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#18181B] dark:bg-[#E86A33] text-white shadow-xs'
                  : 'bg-[#FFFFFF] dark:bg-[#1A1C20] text-[#52525B] dark:text-[#A1A1AA] border border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
