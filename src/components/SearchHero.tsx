import React from 'react';
import { Search, X, ArrowRight, Languages, Sparkles, Filter, ChevronRight } from 'lucide-react';

interface SearchHeroProps {
  query: string;
  setQuery: (q: string) => void;
  onSearch: (q?: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  isLoading: boolean;
}

const SAMPLE_MULTILINGUAL_QUERIES = [
  {
    language: 'Hindi',
    nativeQuery: 'मुझे अपनी खेती के लिए खाद और बीज की आर्थिक मदद और सालाना सहायता चाहिए',
    englishContext: 'Farming fertilizer & seed support',
    targetCategory: 'Agriculture'
  },
  {
    language: 'Gujarati',
    nativeQuery: 'મારે નાની દુકાન કે વેપાર શરૂ કરવા માટે વગર ગેરંટી 10 લાખ સુધીની મુદ્રા લોન જોઈએ છે',
    englishContext: 'Collateral-free shop business loan',
    targetCategory: 'Business & Loans'
  },
  {
    language: 'Tamil',
    nativeQuery: 'ஏழை குடும்பத்திற்கு அரசு மற்றும் தனியார் மருத்துவமனையில் 5 லட்சம் இலவச சிகிச்சை',
    englishContext: '5 lakh cashless hospital treatment',
    targetCategory: 'Healthcare'
  },
  {
    language: 'Hinglish',
    nativeQuery: 'meri beti ki higher education aur shaadi ke liye government small saving scheme with high interest',
    englishContext: 'Daughter education & savings fund',
    targetCategory: 'Housing & Women'
  },
  {
    language: 'Marathi',
    nativeQuery: 'घराच्या छतावर सोलर पॅनेल बसवून दरमहा 300 युनिट मोफत वीज मिळवण्यासाठी सरकारी अनुदान',
    englishContext: 'Rooftop solar 300 units free power',
    targetCategory: 'Social Security & Energy'
  },
  {
    language: 'Bengali',
    nativeQuery: 'কলেজে পড়াশোনা করা ছাত্রছাত্রীদের জন্য সরকারি স্কলারশিপ ও টিউশন ফি মকুব',
    englishContext: 'College scholarship & tuition fees',
    targetCategory: 'Education'
  },
  {
    language: 'Telugu',
    nativeQuery: 'రోడ్డు పక్కన తోపుడు బండి పెట్టుకునే చిరు వ్యాపారులకు వడ్డీ రాయితీతో వర్కింగ్ క్యాపిటల్ లోన్',
    englishContext: 'Street vendor working capital loan',
    targetCategory: 'Business & Loans'
  },
  {
    language: 'Kannada',
    nativeQuery: 'ಗ್ರಾಮೀಣ ಭಾಗದ ವಸತಿರಹಿತ ಬಡ ಕುಟುಂಬಗಳಿಗೆ ಪಕ್ಕಾ ಮನೆ ನಿರ್ಮಿಸಲು ನೇರ ಸರಕಾರಿ ಧನಸಹಾಯ',
    englishContext: 'Rural village pucca house grant',
    targetCategory: 'Housing & Women'
  },
  {
    language: 'Malayalam',
    nativeQuery: 'പരമ്പരാഗത ആശാരിമാർക്കും കമ്മാരന്മാർക്കും 15000 രൂപയുടെ ടൂൾകിറ്റും കുറഞ്ഞ പലിശ വായ്പയും',
    englishContext: 'Artisan toolkit voucher & credit',
    targetCategory: 'Business & Loans'
  },
  {
    language: 'Punjabi',
    nativeQuery: 'ਕਿਸਾਨਾਂ ਲਈ ਹੜ੍ਹ, ਸੋਕਾ ਜਾਂ ਬੇਮੌਸਮੀ ਮੀਂਹ ਨਾਲ ਫਸਲ ਖਰਾਬ ਹੋਣ ਤੇ ਬੀਮਾ ਮੁਆਵਜ਼ਾ',
    englishContext: 'Crop insurance for flood & drought',
    targetCategory: 'Agriculture'
  },
  {
    language: 'Odia',
    nativeQuery: 'କ୍ଷୁଦ୍ର ଚାଷୀମାନଙ୍କୁ ବିହନ ଓ ସାର କିଣିବା ପାଇଁ ବାର୍ଷିକ ୬୦୦୦ ଟଙ୍କା ଆର୍ଥିକ ସହାୟତା',
    englishContext: 'Annual 6000 financial support for farmers',
    targetCategory: 'Agriculture'
  },
  {
    language: 'Urdu',
    nativeQuery: 'غریب خواتین کے لیے دھوئیں سے نجات اور مفت گیس چولہا اور ایل پی جی سلنڈر کنکشن',
    englishContext: 'Free smoke-free LPG cylinder connection',
    targetCategory: 'Housing & Women'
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
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  const handleSelectSample = (sample: typeof SAMPLE_MULTILINGUAL_QUERIES[0]) => {
    setQuery(sample.nativeQuery);
    setSelectedCategory(sample.targetCategory);
    onSearch(sample.nativeQuery);
  };

  return (
    <div className="pt-2 sm:pt-4 pb-2">
      {/* Search Header */}
      <div className="text-center max-w-2xl mx-auto mb-4 sm:mb-6 px-2">
        <h1 className="text-xl sm:text-3xl font-extrabold text-[#18181B] dark:text-[#F4F4F5] tracking-tight leading-tight mb-2">
          Find Any Indian Welfare Scheme in Your Language
        </h1>
        <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
          Describe your real-world struggle or need. BharatGen's Param 2 embedding engine maps your everyday words directly to verified central &amp; state benefits.
        </p>
      </div>

      {/* Search Input Box */}
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
        <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] rounded-xl sm:rounded-2xl border border-[#D4D0C8] dark:border-[#2A2D34] p-1.5 sm:p-2 shadow-[0_2px_12px_rgba(0,0,0,0.04)] focus-within:border-[#D95D24] dark:focus-within:border-[#E86A33] focus-within:ring-2 focus-within:ring-[#D95D24]/10 transition-all flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-0">
          {/* Text Input Area */}
          <div className="flex-1 flex items-center px-3 py-1.5 sm:py-0">
            <Search className="w-5 h-5 text-[#71717A] dark:text-[#A1A1AA] flex-shrink-0 mr-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. 'મને નાનો ધંધો શરૂ કરવા લોન જોઈએ' or 'मेरी बेटी की पढ़ाई के लिए स्कीम'..."
              className="w-full min-h-[44px] bg-transparent text-sm sm:text-base text-[#18181B] dark:text-[#F4F4F5] placeholder-[#A1A1AA] dark:placeholder-[#71717A] focus:outline-none"
              aria-label="Search welfare schemes in any Indian language"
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

        {/* Language Helper Note */}
        <p className="mt-2 text-[11px] sm:text-xs text-center text-[#71717A] dark:text-[#A1A1AA] italic px-2">
          Type your need in Hindi, Gujarati, Marathi, Tamil, Telugu, Bengali, Hinglish, or English.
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

        <div className="flex items-center space-x-2 overflow-x-auto pb-2 pt-0.5 no-scrollbar snap-x">
          {SAMPLE_MULTILINGUAL_QUERIES.map((sample, idx) => {
            const isCurrent = query === sample.nativeQuery;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectSample(sample)}
                className={`snap-start flex-shrink-0 min-h-[44px] flex items-center space-x-2 px-3.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-[#FFF7ED] dark:bg-[#2A1D15] border-[#D95D24] dark:border-[#E86A33] text-[#D95D24] dark:text-[#E86A33] ring-1 ring-[#D95D24]/20 shadow-xs'
                    : 'bg-[#FFFFFF] dark:bg-[#1A1C20] border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D4D0C8] dark:hover:border-[#3F434C] text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#FAF9F6] dark:hover:bg-[#202228]'
                }`}
                title={`Search in ${sample.language}: "${sample.nativeQuery}"`}
              >
                <div className="flex flex-col">
                  <div className="flex items-center space-x-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#D95D24] dark:text-[#E86A33]">
                      {sample.language}
                    </span>
                    <span className="text-[10px] text-[#A1A1AA]">·</span>
                    <span className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] font-medium truncate max-w-[150px]">
                      {sample.englishContext}
                    </span>
                  </div>
                  <span className="text-xs font-semibold truncate max-w-[240px] sm:max-w-xs mt-0.5">
                    "{sample.nativeQuery}"
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Pills Filter Bar */}
      <div className="max-w-4xl mx-auto mt-4 sm:mt-5 pt-3 border-t border-[#EDEAE3] dark:border-[#2A2D34]">
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 no-scrollbar snap-x">
          <span className="text-xs font-bold text-[#71717A] dark:text-[#A1A1AA] flex items-center space-x-1 mr-1 flex-shrink-0">
            <Filter className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Category:</span>
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`snap-start min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#18181B] dark:bg-[#E86A33] text-white shadow-xs'
                  : 'bg-[#FFFFFF] dark:bg-[#1A1C20] text-[#52525B] dark:text-[#A1A1AA] border border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D4D0C8] dark:hover:border-[#3F434C] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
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
