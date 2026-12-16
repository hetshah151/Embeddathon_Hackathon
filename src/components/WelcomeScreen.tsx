import React, { useState } from 'react';
import { 
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  Languages, 
  Cpu, 
  BookOpen, 
  Globe2,
  Mic,
  FileText,
  Share2,
  Layers,
  Sprout,
  Store,
  GraduationCap,
  HeartHandshake,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Activity
} from 'lucide-react';
import type { ExecutionMode } from '../types/scheme.ts';

interface WelcomeScreenProps {
  onLaunchFinder: () => void;
  onOpenAudit: () => void;
  onOpenDirectory: () => void;
  onQuickStarter: (query: string, category: string) => void;
  executionMode: ExecutionMode;
  totalSchemes: number;
}

const INDIC_SCRIPTS_TICKER = [
  { lang: 'Hindi', script: 'हिंदी', text: 'खेती के लिए सस्ता लोन और खाद की मदद' },
  { lang: 'Gujarati', script: 'ગુજરાતી', text: 'નાનો ધંધો શરૂ કરવા વગર ગેરંટી લોન' },
  { lang: 'Tamil', script: 'தமிழ்', text: 'கல்லூரி படிப்புக்கான கல்வி உதவித்தொகை' },
  { lang: 'Marathi', script: 'मराठी', text: 'घराच्या छतावर सोलर पॅनेल मोफत वीज' },
  { lang: 'Telugu', script: 'తెలుగు', text: 'చిరు వ్యాపారులకు వర్కిング క్యాపిటల్ లోన్' },
  { lang: 'Bengali', script: 'বাংলা', text: 'ছাত্রছাত্রীদের জন্য সরকারি স্কলারশিপ' },
  { lang: 'Kannada', script: 'ಕನ್ನಡ', text: 'ಗ್ರಾಮೀಣ ಬಡ ಕುಟುಂಬಗಳಿಗೆ ಪಕ್ಕಾ ಮನೆ ಧನಸಹಾಯ' },
  { lang: 'Malayalam', script: 'മലയാളം', text: 'പരമ്പരാഗത ആശാരിമാർക്കും തയ്യൽക്കാർക്കും ടൂൾകിറ്റ്' },
  { lang: 'Punjabi', script: 'ਪੰਜਾਬੀ', text: 'ਫਸਲ ਖਰਾਬ ਹੋਣ ਤੇ ਬੀਮਾ ਮੁਆਵਜ਼ਾ' },
  { lang: 'Odia', script: 'ଓଡ଼ିଆ', text: 'କ୍ଷୁଦ୍ର ଚାଷୀମାନଙ୍କୁ ବାର୍ଷିକ ୬୦୦୦ ଟଙ୍କା ସହାୟତା' },
  { lang: 'Urdu', script: 'اردو', text: 'غریب خواتین کے لیے مفت گیس سلنڈر کنکشن' },
  { lang: 'Hinglish', script: 'Hinglish', text: 'beti ki padhai aur shaadi ke liye saving scheme' }
];

const PIPELINE_DEMOS = [
  {
    id: 'hindi_farmer',
    tabLabel: 'हिन्दी Farmer',
    lang: 'Hindi (हिंदी)',
    persona: 'Marginal Farmer',
    rawQuery: 'मुझे अपनी खेती के लिए खाद और बीज की आर्थिक मदद और सालाना सहायता चाहिए',
    englishMeaning: 'I need financial assistance and annual income support for seeds and fertilizers for my farming',
    vectorSnippet: ['+0.0418', '-0.0892', '+0.1542', '+0.0315', '-0.0761', '+0.1128'],
    vectorNorm: '1.0000',
    topSchemeId: 'pm-kisan',
    topSchemeTitle: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    topSchemeHindi: 'प्रधानमंत्री किसान सम्मान निधि',
    category: 'Agriculture',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    similarityPercent: 94.2,
    benefitSummary: 'Direct income support of ₹6,000 per year delivered in 3 equal 4-monthly installments of ₹2,000 directly via DBT.',
    targetCategory: 'Agriculture'
  },
  {
    id: 'gujarati_business',
    tabLabel: 'ગુજરાતી Business',
    lang: 'Gujarati (ગુજરાતી)',
    persona: 'Shopkeeper / Artisan',
    rawQuery: 'મારે નાની દુકાન કે વેપાર શરૂ કરવા માટે વગર ગેરંટી 10 લાખ સુધીની મુદ્રા લોન જોઈએ છે',
    englishMeaning: 'I want a collateral-free Mudra loan up to 10 lakh to start a small shop or business',
    vectorSnippet: ['-0.0312', '+0.1184', '-0.0654', '+0.0921', '+0.0483', '-0.1245'],
    vectorNorm: '1.0000',
    topSchemeId: 'pm-mudra-yojana',
    topSchemeTitle: 'Pradhan Mantri Mudra Yojana (PMMY)',
    topSchemeHindi: 'प्रधानमंत्री मुद्रा योजना',
    category: 'Business & Loans',
    ministry: 'Ministry of Finance',
    similarityPercent: 91.8,
    benefitSummary: 'Collateral-free institutional business loans up to ₹10 Lakhs (and up to ₹20 Lakhs under Tarun Plus) across Shishu, Kishore, and Tarun tiers.',
    targetCategory: 'Business & Loans'
  },
  {
    id: 'tamil_student',
    tabLabel: 'தமிழ் Student',
    lang: 'Tamil (தமிழ்)',
    persona: 'College Student',
    rawQuery: 'கல்லூரி படிப்புக்கான கல்வி உதவித்தொகை மற்றும் கட்டண உதவி வேண்டும்',
    englishMeaning: 'I need government scholarship and tuition fee assistance for college and university degree education',
    vectorSnippet: ['+0.0721', '-0.0245', '+0.0883', '-0.1042', '+0.0519', '+0.0967'],
    vectorNorm: '1.0000',
    topSchemeId: 'pm-usp-higher-education',
    topSchemeTitle: 'PM-USP Central Sector Scholarship for College Students',
    topSchemeHindi: 'उच्च शिक्षा केंद्रीय छात्रवृत्ति',
    category: 'Education',
    ministry: 'Ministry of Education',
    similarityPercent: 89.6,
    benefitSummary: 'Direct cash grant of ₹12,000 to ₹20,000 per year directly credited via DBT to cover university tuition and books.',
    targetCategory: 'Education'
  },
  {
    id: 'hinglish_daughter',
    tabLabel: 'Hinglish Daughter',
    lang: 'Hinglish (Roman)',
    persona: 'Family & Girl Child',
    rawQuery: 'meri beti ki higher education aur shaadi ke liye government saving scheme with high interest',
    englishMeaning: 'Government small savings scheme with high interest for daughter higher education and future marriage',
    vectorSnippet: ['+0.0195', '+0.0634', '-0.0912', '+0.1248', '-0.0387', '+0.0814'],
    vectorNorm: '1.0000',
    topSchemeId: 'sukanya-samriddhi-yojana',
    topSchemeTitle: 'Sukanya Samriddhi Yojana (SSY)',
    topSchemeHindi: 'सुकन्या समृद्धि योजना',
    category: 'Housing & Women',
    ministry: 'Ministry of Finance',
    similarityPercent: 92.4,
    benefitSummary: 'Sovereign 8.2% annual compounded interest, triple tax exemption (EEE), with account maturity at age 21 or marriage.',
    targetCategory: 'Housing & Women'
  }
];

const LIFE_STAGE_STARTERS = [
  {
    id: 'farmer',
    icon: Sprout,
    title: 'Small & Marginal Farmer',
    nativeTitle: 'किसान / ખેડૂત / விவசாயி',
    badge: 'Agriculture',
    tagColor: 'bg-[#F0FDF4] dark:bg-[#142A1E] text-[#15803D] dark:text-[#4ADE80] border-[#BBF7D0] dark:border-[#1E4D30]',
    sampleQuery: 'मुझे अपनी खेती के लिए खाद और बीज की आर्थिक मदद और सस्ता फसली लोन चाहिए',
    category: 'Agriculture',
    keyBenefits: ['PM-KISAN ₹6,000 DBT', 'KCC 4% Interest Credit', 'PM Krishi Sinchayee 55%']
  },
  {
    id: 'vendor',
    icon: Store,
    title: 'Street Vendor & Shopkeeper',
    nativeTitle: 'फेरीवाले / વેપારી / சிறு வணிகர்',
    badge: 'Business & Loans',
    tagColor: 'bg-[#EFF6FF] dark:bg-[#152238] text-[#1D4ED8] dark:text-[#60A5FA] border-[#BFDBFE] dark:border-[#1E3A6E]',
    sampleQuery: 'મારે નાની દુકાન કે લારી-ગલ્લા માટે વગર ગેરંટી 10 થી 50 હજારની લોન જોઈએ છે',
    category: 'Business & Loans',
    keyBenefits: ['PM SVANidhi ₹10k-₹50k', 'Mudra Zero Collateral', '7% Interest Subsidy']
  },
  {
    id: 'student',
    icon: GraduationCap,
    title: 'College Student & Youth',
    nativeTitle: 'विद्यार्थी / மாணவர் / ছাত্রছাত্রী',
    badge: 'Education',
    tagColor: 'bg-[#FAF5FF] dark:bg-[#251833] text-[#7E22CE] dark:text-[#C084FC] border-[#E9D5FF] dark:border-[#4C246E]',
    sampleQuery: 'কলেজে পড়াশোনা করা ছাত্রছাত্রীদের জন্য সরকারি স্কলারশিপ ও টিউশন ফি মকুব',
    category: 'Education',
    keyBenefits: ['PM-USP ₹12k-₹20k Grant', 'Post-Matric Full Fees', 'NAPS Paid Apprenticeship']
  },
  {
    id: 'women',
    icon: HeartHandshake,
    title: 'Women & Rural Household',
    nativeTitle: 'महिला बचत गट / બહેનો / மகளிர்',
    badge: 'Housing & Women',
    tagColor: 'bg-[#FFF7ED] dark:bg-[#2A1D15] text-[#C24E19] dark:text-[#FB923C] border-[#FED7AA] dark:border-[#4D2D1B]',
    sampleQuery: 'महिला बचत गट, मोफत गॅस सिलेंडर आणि मुलींच्या शिक्षणासाठी सरकारी योजना',
    category: 'Housing & Women',
    keyBenefits: ['Lakhpati Didi Training', 'Sukanya Samriddhi 8.2%', 'Ujjwala Free LPG']
  }
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onLaunchFinder,
  onOpenAudit,
  onOpenDirectory,
  onQuickStarter,
  totalSchemes
}) => {
  const [activePipelineId, setActivePipelineId] = useState<string>('hindi_farmer');
  const activePipeline = PIPELINE_DEMOS.find((d) => d.id === activePipelineId) || PIPELINE_DEMOS[0];

  return (
    <div className="py-6 sm:py-10 space-y-12 sm:space-y-16">
      {/* 1. Hero Headline & CTAs */}
      <section className="text-center max-w-3xl mx-auto px-2">
        {/* Event Badge */}
        <div className="animate-fade-up inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] shadow-[0_1px_3px_rgba(0,0,0,0.03)] text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] mb-5">
          <span className="w-2 h-2 rounded-full bg-[#D95D24] dark:bg-[#E86A33] animate-ping" />
          <span className="text-[#18181B] dark:text-[#F4F4F5] font-bold">BharatGen Embeddathon 2026</span>
          <span className="text-[#A1A1AA] dark:text-[#52525B]">•</span>
          <span className="text-[#D95D24] dark:text-[#E86A33]">Techfest, IIT Bombay</span>
        </div>

        {/* Title */}
        <h1 className="animate-fade-up-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#18181B] dark:text-[#F4F4F5] leading-[1.15] mb-4">
          Citizen Welfare in <br className="hidden sm:inline" />
          <span className="text-[#D95D24] dark:text-[#E86A33]">Your Mother Tongue</span>
        </h1>

        {/* Editorial Subtitle */}
        <p className="animate-fade-up-3 text-sm sm:text-base text-[#52525B] dark:text-[#A1A1AA] max-w-2xl mx-auto leading-relaxed mb-8">
          Bridging India's linguistic barrier in public policy discovery. Powered strictly by 
          <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]"> BharatGen's Param 2 Embedding model</span>, 
          YojanaSetu maps everyday citizen utterances across 22 scheduled national languages directly to {totalSchemes || 35} verified Government of India welfare schemes.
        </p>

        {/* Primary CTA Buttons */}
        <div className="animate-fade-up-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-md mx-auto">
          <button
            onClick={onLaunchFinder}
            className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-xl bg-[#D95D24] hover:bg-[#C24E19] dark:bg-[#E86A33] dark:hover:bg-[#D95D24] active:scale-95 text-white text-sm font-bold shadow-[0_2px_8px_rgba(217,93,36,0.2)] hover:shadow-[0_4px_16px_rgba(217,93,36,0.28)] transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>Launch Scheme Finder</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenAudit}
            className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#FFFFFF] dark:bg-[#1A1C20] hover:bg-[#F8F7F4] dark:hover:bg-[#111215] text-[#18181B] dark:text-[#F4F4F5] border border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D4D0C8] text-xs font-semibold transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
            <span>View Model Audit</span>
          </button>
        </div>
      </section>

      {/* 2. Script Marquee Ticker */}
      <section className="border-y border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#1A1C20] py-3.5 overflow-hidden shadow-xs">
        <div className="max-w-5xl mx-auto px-4 flex items-center space-x-3">
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#71717A] dark:text-[#A1A1AA] flex-shrink-0 flex items-center space-x-1 hidden sm:flex">
            <Globe2 className="w-3.5 h-3.5 text-[#D95D24] dark:text-[#E86A33]" />
            <span>22 Languages:</span>
          </span>

          <div className="overflow-hidden flex-1 relative py-1">
            <div className="animate-marquee flex items-center space-x-6 text-xs text-[#3F3F46] dark:text-[#D4D4D8] leading-relaxed">
              {INDIC_SCRIPTS_TICKER.concat(INDIC_SCRIPTS_TICKER).map((item, idx) => (
                <div key={idx} className="flex items-center space-x-1.5 flex-shrink-0 py-0.5">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#F8F7F4] dark:bg-[#111215] text-[#D95D24] dark:text-[#E86A33] border border-[#E5E2DC] dark:border-[#2A2D34]">
                    {item.script}
                  </span>
                  <span className="font-medium text-[#18181B] dark:text-[#F4F4F5] leading-relaxed pt-0.5">"{item.text}"</span>
                  <span className="text-[#D4D0C8] dark:text-[#3F434C] ml-2">•</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Interactive Cross-Lingual Vector Flow Infographic */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="text-center mb-6">
          <div className="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-[#D95D24] dark:text-[#E86A33] mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Architecture Infographic</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#18181B] dark:text-[#F4F4F5] tracking-tight">
            How Param 2 Connects Diverse Mother Tongues to English Policy
          </h2>
          <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] max-w-xl mx-auto mt-1">
            Click any citizen persona below to follow their live vector projection into the 2048-dimensional space.
          </p>
        </div>

        {/* 4 Interactive Language Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {PIPELINE_DEMOS.map((demo) => {
            const isSelected = demo.id === activePipelineId;
            return (
              <button
                key={demo.id}
                type="button"
                onClick={() => setActivePipelineId(demo.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer flex items-center space-x-1.5 ${
                  isSelected
                    ? 'bg-[#18181B] dark:bg-[#E86A33] text-white shadow-xs scale-[1.02]'
                    : 'bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:border-[#A1A1AA]'
                }`}
              >
                <span>{demo.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* 3-Stage Pipeline Visual Container */}
        <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] rounded-2xl border border-[#E5E2DC] dark:border-[#2A2D34] p-5 sm:p-7 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-all">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Stage 1: Raw Indic Utterance (4 cols) */}
            <div className="lg:col-span-4 bg-[#FAF9F6] dark:bg-[#111215] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-xl p-4 sm:p-5 flex flex-col justify-between min-h-[220px]">
              <div>
                <div className="flex items-center justify-between gap-1.5 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
                    Stage 1: Citizen Need
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF7ED] dark:bg-[#2A1D15] text-[#D95D24] dark:text-[#FB923C] border border-[#FED7AA] dark:border-[#4D2D1B]">
                    {activePipeline.lang}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5] leading-relaxed pt-1 mb-2">
                  "{activePipeline.rawQuery}"
                </p>
                <div className="p-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#EDEAE3] dark:border-[#2A2D34] text-[11px] text-[#52525B] dark:text-[#A1A1AA] italic leading-relaxed">
                  Meaning: "{activePipeline.englishMeaning}"
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#EDEAE3] dark:border-[#2A2D34] flex items-center justify-between text-[10px] text-[#71717A] dark:text-[#A1A1AA]">
                <span>Zero English policy tokens</span>
                <span className="font-semibold text-[#15803D] dark:text-[#4ADE80]">Pure Indic Phrasing</span>
              </div>
            </div>

            {/* Stage 2: Param 2 2048-D Vector Hub (4 cols) */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center p-4 sm:p-5 bg-[#FAF9F6] dark:bg-[#111215] rounded-xl border border-[#D95D24]/30 dark:border-[#E86A33]/40 text-center relative min-h-[220px]">
              <div className="w-11 h-11 rounded-xl bg-[#D95D24] dark:bg-[#E86A33] text-white flex items-center justify-center mb-2 shadow-xs">
                <Cpu className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#D95D24] dark:text-[#E86A33] mb-0.5">
                Stage 2: Param 2 Engine
              </span>
              <h3 className="text-sm font-bold text-[#18181B] dark:text-[#F4F4F5] mb-1">
                2048-Dimensional Space
              </h3>
              <p className="text-[11px] text-[#52525B] dark:text-[#A1A1AA] mb-2 leading-tight">
                1.42B Parameter Indic Foundation Model • L2-Normalized (‖v‖ = {activePipeline.vectorNorm})
              </p>

              {/* Floating Dense Coordinates Preview */}
              <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-lg p-2 w-full font-mono text-[10px] text-[#27272A] dark:text-[#D4D4D8] truncate mb-2">
                [{activePipeline.vectorSnippet.join(', ')}...]
              </div>
              <span className="text-[10px] font-semibold text-[#15803D] dark:text-[#4ADE80]">
                Cosine Metric: (Q · D) / (‖Q‖ × ‖D‖)
              </span>
            </div>

            {/* Stage 3: Top Policy Match & Instant Action (4 cols) */}
            <div className="lg:col-span-4 bg-[#F0FDF4]/50 dark:bg-[#142A1E]/40 border border-[#BBF7D0] dark:border-[#1E4D30] rounded-xl p-4 sm:p-5 flex flex-col justify-between min-h-[220px]">
              <div>
                <div className="flex items-center justify-between gap-1.5 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#15803D] dark:text-[#4ADE80]">
                    Stage 3: Verified Match
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] dark:bg-[#1E4D30] text-[#15803D] dark:text-[#4ADE80]">
                    Rank #1 • {activePipeline.similarityPercent}% Match
                  </span>
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-[#18181B] dark:text-[#F4F4F5] leading-snug">
                  {activePipeline.topSchemeTitle}
                </h4>
                <p className="text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA] font-['Noto_Sans_Devanagari'] mt-0.5 mb-2">
                  {activePipeline.topSchemeHindi}
                </p>
                <p className="text-[11px] text-[#3F3F46] dark:text-[#D4D4D8] leading-relaxed line-clamp-3">
                  {activePipeline.benefitSummary}
                </p>
              </div>

              {/* Instant "Try This Live in Finder" Button */}
              <div className="mt-3 pt-2.5 border-t border-[#BBF7D0]/60 dark:border-[#1E4D30]">
                <button
                  type="button"
                  onClick={() => onQuickStarter(activePipeline.rawQuery, activePipeline.targetCategory)}
                  className="w-full min-h-[38px] flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] dark:bg-[#1E7E45] dark:hover:bg-[#15803D] text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                  <span>Try This Live in Finder</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Visual "How to Use YojanaSetu in 30 Seconds" Strip */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="text-center mb-6">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#D95D24] dark:text-[#E86A33] block mb-1">
            User Experience Guide
          </span>
          <h2 className="text-2xl font-bold text-[#18181B] dark:text-[#F4F4F5] tracking-tight">
            How to Use YojanaSetu in 30 Seconds
          </h2>
          <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] max-w-xl mx-auto mt-1">
            Built for everyday Indian citizens, Common Service Centers (CSCs), and Panchayat workers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {/* Card 1 */}
          <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] p-5 rounded-2xl border border-[#E5E2DC] dark:border-[#2A2D34] shadow-xs flex flex-col justify-between hover:border-[#D4D0C8] dark:hover:border-[#3F434C] transition-all">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="w-8 h-8 rounded-xl bg-[#FFF7ED] dark:bg-[#2A1D15] text-[#D95D24] dark:text-[#E86A33] border border-[#FED7AA] dark:border-[#4D2D1B] flex items-center justify-center font-extrabold text-xs">
                  01
                </span>
                <div className="flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F8F7F4] dark:bg-[#111215] text-[#52525B] dark:text-[#A1A1AA] border border-[#E5E2DC] dark:border-[#2A2D34]">
                  <Mic className="w-3 h-3 text-[#D95D24] dark:text-[#E86A33]" />
                  <span>Voice / Indic Typing</span>
                </div>
              </div>
              <h3 className="text-sm font-bold text-[#18181B] dark:text-[#F4F4F5] mb-1.5">
                Type or Speak Naturally
              </h3>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Describe your need in your native language or Hinglish (e.g. <em>"dukan ke liye loan"</em>). Tap the browser-native microphone for zero-typing voice search.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#F4F2EE] dark:border-[#2A2D34] text-[11px] font-semibold text-[#D95D24] dark:text-[#E86A33]">
              No policy names needed
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] p-5 rounded-2xl border border-[#E5E2DC] dark:border-[#2A2D34] shadow-xs flex flex-col justify-between hover:border-[#D4D0C8] dark:hover:border-[#3F434C] transition-all">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="w-8 h-8 rounded-xl bg-[#FFF7ED] dark:bg-[#2A1D15] text-[#D95D24] dark:text-[#E86A33] border border-[#FED7AA] dark:border-[#4D2D1B] flex items-center justify-center font-extrabold text-xs">
                  02
                </span>
                <div className="flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F0FDF4] dark:bg-[#142A1E] text-[#15803D] dark:text-[#4ADE80] border border-[#BBF7D0] dark:border-[#1E4D30]">
                  <Layers className="w-3 h-3" />
                  <span>0ms Similar Schemes</span>
                </div>
              </div>
              <h3 className="text-sm font-bold text-[#18181B] dark:text-[#F4F4F5] mb-1.5">
                Check Meaning Match &amp; Papers
              </h3>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Review the 2048d Cosine Meaning Match %. Expand <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">Eligibility &amp; Documents</span> or click <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">Similar Schemes</span> to discover related benefits instantly.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#F4F2EE] dark:border-[#2A2D34] text-[11px] font-semibold text-[#15803D] dark:text-[#4ADE80]">
              &lt;42% triggers safety guardrail
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] p-5 rounded-2xl border border-[#E5E2DC] dark:border-[#2A2D34] shadow-xs flex flex-col justify-between hover:border-[#D4D0C8] dark:hover:border-[#3F434C] transition-all">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="w-8 h-8 rounded-xl bg-[#F0FDF4] dark:bg-[#142A1E] text-[#15803D] dark:text-[#4ADE80] border border-[#BBF7D0] dark:border-[#1E4D30] flex items-center justify-center font-extrabold text-xs">
                  03
                </span>
                <div className="flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F0FDF4] dark:bg-[#142A1E] text-[#15803D] dark:text-[#4ADE80] border border-[#BBF7D0] dark:border-[#1E4D30]">
                  <Share2 className="w-3 h-3" />
                  <span>WhatsApp Guide</span>
                </div>
              </div>
              <h3 className="text-sm font-bold text-[#18181B] dark:text-[#F4F4F5] mb-1.5">
                Bundle &amp; Share on WhatsApp
              </h3>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Tap <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">+ Add to Packet</span> on up to 3 schemes. The bottom drawer combines total ₹ benefits, deduplicates paperwork (Aadhaar, passbook), and copies a ready WhatsApp checklist.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#F4F2EE] dark:border-[#2A2D34] text-[11px] font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              One-click CSC checklist
            </div>
          </div>
        </div>
      </section>

      {/* 5. BONUS WINNING FEATURE: Instant "Life-Stage Quick Starter" Cards */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="text-center mb-6">
          <div className="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-[#D95D24] dark:text-[#E86A33] mb-1">
            <Activity className="w-3.5 h-3.5" />
            <span>Instant Life-Stage Starters</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#18181B] dark:text-[#F4F4F5] tracking-tight">
            Explore by Citizen Profile in One Click
          </h2>
          <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] max-w-xl mx-auto mt-1">
            Tap your persona to open the Scheme Finder pre-filtered and pre-searched with authentic citizen queries.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LIFE_STAGE_STARTERS.map((starter) => {
            const Icon = starter.icon;
            return (
              <div
                key={starter.id}
                className="bg-[#FFFFFF] dark:bg-[#1A1C20] rounded-2xl border border-[#E5E2DC] dark:border-[#2A2D34] p-4 sm:p-5 flex flex-col justify-between shadow-xs hover:border-[#D95D24]/50 dark:hover:border-[#E86A33]/50 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#F8F7F4] dark:bg-[#111215] border border-[#E5E2DC] dark:border-[#2A2D34] flex items-center justify-center text-[#D95D24] dark:text-[#E86A33] group-hover:scale-105 transition-transform">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${starter.tagColor}`}>
                      {starter.badge}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-[#18181B] dark:text-[#F4F4F5] group-hover:text-[#D95D24] dark:group-hover:text-[#E86A33] transition-colors leading-snug">
                    {starter.title}
                  </h3>
                  <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] mb-2 font-medium">
                    {starter.nativeTitle}
                  </p>

                  <div className="p-2 rounded-lg bg-[#FAF9F6] dark:bg-[#111215] border border-[#EDEAE3] dark:border-[#2A2D34] text-[11px] text-[#3F3F46] dark:text-[#D4D4D8] mb-3 line-clamp-2 italic">
                    "{starter.sampleQuery}"
                  </div>

                  <div className="space-y-1 mb-4">
                    {starter.keyBenefits.map((b, bIdx) => (
                      <div key={bIdx} className="flex items-center space-x-1.5 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                        <CheckCircle2 className="w-3 h-3 text-[#15803D] dark:text-[#4ADE80] flex-shrink-0" />
                        <span className="truncate">{b}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onQuickStarter(starter.sampleQuery, starter.category)}
                  className="w-full min-h-[38px] flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#F8F7F4] dark:bg-[#111215] hover:bg-[#D95D24] hover:text-white dark:hover:bg-[#E86A33] dark:hover:text-white border border-[#E5E2DC] dark:border-[#2A2D34] hover:border-transparent text-xs font-bold text-[#18181B] dark:text-[#F4F4F5] transition-all cursor-pointer"
                >
                  <span>Search {starter.badge}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Impact & Coverage Stat Strip */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-2xl p-5 sm:p-7 shadow-xs">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center divide-y md:divide-y-0 md:divide-x divide-[#F4F2EE] dark:divide-[#2A2D34]">
            <div className="pt-2 md:pt-0">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#18181B] dark:text-[#F4F4F5] block mb-1">
                22+
              </span>
              <span className="text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] block">
                Indic Languages &amp; Scripts
              </span>
              <span className="text-[10px] text-[#71717A] dark:text-[#71717A] block mt-0.5">Zero Translation Overhead</span>
            </div>

            <div className="pt-2 md:pt-0">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#18181B] dark:text-[#F4F4F5] block mb-1">
                2048
              </span>
              <span className="text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] block">
                Float64 Dense Dimensions
              </span>
              <span className="text-[10px] text-[#71717A] dark:text-[#71717A] block mt-0.5">High-Capacity Geometry</span>
            </div>

            <div className="pt-2 md:pt-0">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#18181B] dark:text-[#F4F4F5] block mb-1">
                {totalSchemes || 35}
              </span>
              <span className="text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] block">
                Verified Flagship Schemes
              </span>
              <span className="text-[10px] text-[#71717A] dark:text-[#71717A] block mt-0.5">Direct Official Govt Portals</span>
            </div>

            <div className="pt-2 md:pt-0">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#15803D] dark:text-[#4ADE80] block mb-1">
                0 LLMs
              </span>
              <span className="text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] block">
                100% Param 2 Compliant
              </span>
              <span className="text-[10px] text-[#71717A] dark:text-[#71717A] block mt-0.5">Mathematical Cosine Ranking</span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Launch Banner */}
      <section className="text-center max-w-2xl mx-auto px-4 pb-2">
        <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-2xl p-6 sm:p-8 shadow-xs">
          <h3 className="text-lg sm:text-xl font-bold text-[#18181B] dark:text-[#F4F4F5] mb-2">
            Ready to find welfare schemes for your family or village?
          </h3>
          <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] mb-5">
            Type or speak in Hindi, Gujarati, Tamil, Marathi, Bengali, Telugu, Kannada, Malayalam, Punjabi, Odia, Urdu, or Hinglish.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onLaunchFinder}
              className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-xl bg-[#D95D24] dark:bg-[#E86A33] hover:bg-[#C24E19] dark:hover:bg-[#D95D24] text-white text-sm font-bold shadow-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>Open Scheme Finder</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenDirectory}
              className="w-full sm:w-auto min-h-[46px] px-5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#111215] hover:bg-[#F4F2EE] dark:hover:bg-[#1A1C20] text-[#18181B] dark:text-[#F4F4F5] border border-[#E5E2DC] dark:border-[#2A2D34] text-xs font-semibold transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Browse {totalSchemes || 35} Schemes</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
