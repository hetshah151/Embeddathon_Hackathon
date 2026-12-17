import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  FileText, 
  ExternalLink, 
  Copy, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  Building2, 
  Users, 
  Sparkles,
  Layers,
  ArrowRight,
  Plus,
  Tag
} from 'lucide-react';
import type { Scheme, SearchResultItem, SimilarSchemesResponse } from '../types/scheme.ts';
import { extractMatchedConceptTags } from '../utils/conceptTags.ts';
import {
  mapDetectedLanguageToCode,
  SCHEME_LOCALIZED_CONTENT,
  type LocalLangCode
} from '../utils/schemeTranslations.ts';

interface SchemeCardProps {
  item: SearchResultItem;
  detectedLanguage?: string;
  isTopResult?: boolean;
  onSelectSimilarScheme?: (schemeTitle: string) => void;
  isInPacket?: boolean;
  isPacketFull?: boolean;
  onTogglePacket?: (scheme: Scheme) => void;
}

const CARD_UI_LABELS: Partial<
  Record<
    'en' | LocalLangCode,
    { eligible: string; summaryHeading: string; eligibilityHeading: string }
  >
> = {
  en: {
    eligible: 'Eligible:',
    summaryHeading: 'Key Benefit Summary:',
    eligibilityHeading: 'Eligibility Criteria'
  },
  hi: {
    eligible: 'पात्र:',
    summaryHeading: 'मुख्य लाभ सारांश:',
    eligibilityHeading: 'पात्रता मानदंड'
  },
  gu: {
    eligible: 'પાત્ર:',
    summaryHeading: 'મુખ્ય લાભ સારાંશ:',
    eligibilityHeading: 'પાત્રતા માપદંડ'
  },
  ta: {
    eligible: 'தகுதியானவர்கள்:',
    summaryHeading: 'முக்கிய பயன் சுருக்கம்:',
    eligibilityHeading: 'தகுதி வரம்புகள்'
  }
};

export const SchemeCard: React.FC<SchemeCardProps> = ({
  item,
  detectedLanguage,
  isTopResult = false,
  onSelectSimilarScheme,
  isInPacket = false,
  isPacketFull = false,
  onTogglePacket
}) => {
  const detectedLangInfo = mapDetectedLanguageToCode(detectedLanguage);
  const [isExpanded, setIsExpanded] = useState(false);
  const [cardLang, setCardLang] = useState<'en' | LocalLangCode>(
    detectedLangInfo ? detectedLangInfo.code : 'en'
  );
  const [hasCopied, setHasCopied] = useState(false);
  const [isSimilarOpen, setIsSimilarOpen] = useState(false);
  const [isLoadingSimilar, setIsLoadingSimilar] = useState(false);
  const [similarData, setSimilarData] = useState<SimilarSchemesResponse | null>(null);
  const [similarError, setSimilarError] = useState<string | null>(null);

  useEffect(() => {
    setCardLang(detectedLangInfo ? detectedLangInfo.code : 'en');
  }, [item.id, detectedLanguage, detectedLangInfo?.code]);

  const localSummaryText = cardLang !== 'en' ? item.summaries?.[cardLang] : undefined;
  const hasTranslationForActiveLang = cardLang !== 'en' && Boolean(localSummaryText);
  const isMissingSelectedTranslation = cardLang !== 'en' && !localSummaryText;

  const activeLocalized = hasTranslationForActiveLang
    ? SCHEME_LOCALIZED_CONTENT[item.id]?.[cardLang]
    : undefined;
  const activeSummary = localSummaryText || item.benefit_summary;
  const displayTitle = hasTranslationForActiveLang
    ? activeLocalized?.title ||
      (cardLang === 'hi' && item.hindi_title ? item.hindi_title : item.title)
    : item.title;
  const displayTargetGroup = activeLocalized?.target_group || item.target_group;
  const displayEligibility = activeLocalized?.eligibility_criteria || item.eligibility_criteria;
  const uiLabels =
    (hasTranslationForActiveLang ? CARD_UI_LABELS[cardLang] : undefined) ||
    CARD_UI_LABELS.en!;

  const handleToggleSimilar = async () => {
    const nextOpen = !isSimilarOpen;
    setIsSimilarOpen(nextOpen);

    if (nextOpen && !similarData && !isLoadingSimilar) {
      setIsLoadingSimilar(true);
      setSimilarError(null);
      try {
        const res = await fetch(`/api/schemes/${encodeURIComponent(item.id)}/similar`);
        if (res.ok) {
          const data: SimilarSchemesResponse = await res.json();
          setSimilarData(data);
        } else {
          setSimilarError('Could not load similar schemes.');
        }
      } catch {
        setSimilarError('Network error while computing vector similarity.');
      } finally {
        setIsLoadingSimilar(false);
      }
    }
  };

  const handleCopySummary = async () => {
    const summaryText = `[${displayTitle}]\nMinistry: ${item.ministry}\nCategory: ${item.category}\nTarget Group: ${displayTargetGroup}\n\nBenefits:\n${activeSummary}\n\nKey Eligibility:\n${displayEligibility.map(e => `• ${e}`).join('\n')}\n\nDocuments Needed:\n${item.documents_required.map(d => `• ${d}`).join('\n')}\n\nOfficial Portal: ${item.official_portal}`;

    try {
      await navigator.clipboard.writeText(summaryText);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const isHighMatch = item.similarityPercent >= 75;
  const isModerateMatch = item.similarityPercent >= 60 && item.similarityPercent < 75;

  return (
    <div
      className={`bg-[#FFFFFF] dark:bg-[#1A1C20] rounded-xl sm:rounded-2xl border transition-all ${
        isTopResult
          ? 'border-[#D95D24]/40 dark:border-[#E86A33]/50 shadow-[0_2px_12px_rgba(217,93,36,0.06)] ring-1 ring-[#D95D24]/10 dark:ring-[#E86A33]/20'
          : 'border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D4D0C8] dark:hover:border-[#3F434C] shadow-[0_1px_3px_rgba(0,0,0,0.02)]'
      }`}
    >
      {/* Top Meta Bar */}
      <div className="p-3.5 sm:p-5 pb-3 border-b border-[#F4F2EE] dark:border-[#2A2D34] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Rank Badge */}
          <span
            className={`inline-flex items-center justify-center font-bold text-xs px-2.5 py-0.5 rounded-full ${
              item.rank === 1
                ? 'bg-[#D95D24] dark:bg-[#E86A33] text-white shadow-xs'
                : 'bg-[#F8F7F4] dark:bg-[#111215] text-[#52525B] dark:text-[#A1A1AA] border border-[#E5E2DC] dark:border-[#2A2D34]'
            }`}
          >
            Rank #{item.rank}
          </span>

          {/* Ministry Tag */}
          <span className="inline-flex items-center space-x-1 text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA] bg-[#F8F7F4] dark:bg-[#111215] px-2 py-0.5 rounded-md border border-[#E5E2DC] dark:border-[#2A2D34] max-w-[180px] sm:max-w-none truncate">
            <Building2 className="w-3 h-3 text-[#71717A] dark:text-[#A1A1AA] flex-shrink-0" />
            <span className="truncate">{item.ministry}</span>
          </span>

          {/* Category Chip */}
          <span className="text-[11px] font-semibold text-[#D95D24] dark:text-[#FB923C] bg-[#FFF7ED] dark:bg-[#2A1D15] px-2 py-0.5 rounded border border-[#FFEDD5] dark:border-[#4D2D1B]">
            {item.category}
          </span>

          {/* Status Badge (e.g. Closed scheme) */}
          {item.status && (
            <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-[#B91C1C] dark:text-[#F87171] bg-[#FEF2F2] dark:bg-[#2C1A1A] px-2.5 py-0.5 rounded-full border border-[#FECACA] dark:border-[#522525]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626] animate-pulse" />
              <span>{item.status}</span>
            </span>
          )}
        </div>

        {/* Right Cluster: Language Toggle Pill (on ALL ranked cards for non-English queries) + Match Score */}
        <div className="flex flex-wrap items-center gap-2 ml-auto">
          {detectedLangInfo && (
            <div
              role="group"
              aria-label={`Toggle card language between English and ${detectedLangInfo.label}`}
              className="inline-flex items-center bg-[#F8F7F4] dark:bg-[#111215] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-full p-0.5 shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setCardLang('en')}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  cardLang === 'en'
                    ? 'bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] shadow-2xs'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setCardLang(detectedLangInfo.code)}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  cardLang === detectedLangInfo.code
                    ? 'bg-[#D95D24] dark:bg-[#E86A33] text-white shadow-2xs'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                }`}
              >
                {detectedLangInfo.label}
              </button>
            </div>
          )}

          <div
            title={`Exact Cosine Similarity: ${item.similarity.toFixed(4)} in 2048-dimensional Param 2 space`}
            className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
              isHighMatch
                ? 'bg-[#F0FDF4] dark:bg-[#142A1E] text-[#15803D] dark:text-[#4ADE80] border-[#BBF7D0] dark:border-[#1E4D30]'
                : isModerateMatch
                ? 'bg-[#FEFCE8] dark:bg-[#2A2315] text-[#854D0E] dark:text-[#FBBF24] border-[#FEF08A] dark:border-[#4D3F1B]'
                : 'bg-[#F8F7F4] dark:bg-[#111215] text-[#52525B] dark:text-[#A1A1AA] border-[#E5E2DC] dark:border-[#2A2D34]'
            }`}
          >
            <Sparkles className={`w-3 h-3 ${isHighMatch ? 'text-[#15803D] dark:text-[#4ADE80]' : 'text-[#854D0E] dark:text-[#FBBF24]'}`} />
            <span>{item.similarityPercent}% Meaning Match</span>
          </div>
        </div>
      </div>

      {/* Body: Title, Target Group, Benefit Summary */}
      <div className="p-3.5 sm:p-5 pt-3.5">
        {/* Title */}
        <div className="mb-2">
          <h2 className="text-base sm:text-xl font-bold text-[#18181B] dark:text-[#F4F4F5] tracking-tight hover:text-[#D95D24] dark:hover:text-[#E86A33] transition-colors leading-snug">
            {displayTitle}
          </h2>
          {!hasTranslationForActiveLang ? (
            item.hindi_title && (
              <p className="text-xs font-medium text-[#71717A] dark:text-[#A1A1AA] font-['Noto_Sans_Devanagari'] mt-0.5">
                {item.hindi_title}
              </p>
            )
          ) : (
            displayTitle !== item.title && (
              <p className="text-xs font-medium text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                {item.title}
              </p>
            )
          )}
        </div>

        {/* Target Group */}
        <div className="flex items-start sm:items-center space-x-1.5 text-xs text-[#52525B] dark:text-[#A1A1AA] mb-2.5">
          <Users className="w-3.5 h-3.5 text-[#D95D24] dark:text-[#E86A33] flex-shrink-0 mt-0.5 sm:mt-0" />
          <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5] flex-shrink-0">{uiLabels.eligible}</span>
          <span className="line-clamp-2 sm:line-clamp-none">{displayTargetGroup}</span>
        </div>

        {/* Deterministic Matched Concept Tags (Zero-LLM Rule-Based Policy Highlights) */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] flex items-center space-x-1 mr-0.5">
            <Tag className="w-3 h-3 text-[#D95D24] dark:text-[#E86A33]" />
            <span>Highlights:</span>
          </span>
          {extractMatchedConceptTags(item).map((tag, tIdx) => (
            <span
              key={tIdx}
              className="inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FAF9F6] dark:bg-[#111215] text-[#27272A] dark:text-[#D4D4D8] border border-[#E5E2DC] dark:border-[#2A2D34]"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Plain Benefit Summary */}
        <div className="bg-[#FAF9F6] dark:bg-[#111215] border border-[#EDEAE3] dark:border-[#2A2D34] rounded-xl p-3 sm:p-4 mb-4 text-xs sm:text-sm text-[#27272A] dark:text-[#D4D4D8] leading-relaxed">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-1.5 border-b border-[#E5E2DC]/60 dark:border-[#2A2D34]">
            <span className="font-bold text-[#18181B] dark:text-[#F4F4F5]">{uiLabels.summaryHeading}</span>
            {isMissingSelectedTranslation && (
              <span className="text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA] italic">
                Translation coming soon — showing English
              </span>
            )}
          </div>
          <p
            dir={hasTranslationForActiveLang && cardLang === 'ur' ? 'rtl' : 'ltr'}
            className="leading-relaxed"
          >
            {activeSummary}
          </p>
          {item.last_verified && (
            <p className="mt-2 text-[10px] text-[#A1A1AA] dark:text-[#71717A]">
              Official data verified: {item.last_verified}
            </p>
          )}
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="min-h-[44px] flex items-center justify-center sm:justify-start space-x-1.5 text-xs font-bold text-[#18181B] dark:text-[#F4F4F5] hover:text-[#D95D24] dark:hover:text-[#E86A33] px-3 py-2 rounded-lg bg-[#F8F7F4] dark:bg-[#111215] sm:bg-transparent hover:bg-[#EAE7E0] dark:hover:bg-[#22252B] transition-colors cursor-pointer"
            >
              <span>{isExpanded ? 'Hide Eligibility & Documents' : 'View Eligibility & Documents'}</span>
              {isExpanded ? <ChevronUp className="w-4 h-4 text-[#D95D24] dark:text-[#E86A33]" /> : <ChevronDown className="w-4 h-4 text-[#71717A] dark:text-[#A1A1AA]" />}
            </button>

            <button
              type="button"
              onClick={handleToggleSimilar}
              aria-expanded={isSimilarOpen}
              className={`min-h-[44px] flex items-center justify-center space-x-1.5 px-3 py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                isSimilarOpen
                  ? 'bg-[#FFF7ED] dark:bg-[#2A1D15] border-[#D95D24]/40 dark:border-[#E86A33]/50 text-[#D95D24] dark:text-[#E86A33]'
                  : 'bg-[#FFFFFF] dark:bg-[#111215] border-[#E5E2DC] dark:border-[#2A2D34] text-[#3F3F46] dark:text-[#D4D4D8] hover:border-[#D95D24] dark:hover:border-[#E86A33] hover:text-[#D95D24] dark:hover:text-[#E86A33]'
              }`}
              title="Surface top 3 semantically related schemes using cached 2048d Param 2 vectors (0ms API latency)"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Similar Schemes</span>
              {isSimilarOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5 opacity-60" />}
            </button>

            {onTogglePacket && (
              <button
                type="button"
                onClick={() => onTogglePacket(item)}
                disabled={!isInPacket && isPacketFull}
                className={`min-h-[44px] flex items-center justify-center space-x-1.5 px-3 py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isInPacket
                    ? 'bg-[#F0FDF4] dark:bg-[#142A1E] border-[#BBF7D0] dark:border-[#1E4D30] text-[#15803D] dark:text-[#4ADE80]'
                    : 'bg-[#FFFFFF] dark:bg-[#111215] border-[#E5E2DC] dark:border-[#2A2D34] text-[#18181B] dark:text-[#F4F4F5] hover:border-[#D95D24] dark:hover:border-[#E86A33] hover:text-[#D95D24] dark:hover:text-[#E86A33]'
                }`}
                title={
                  isInPacket
                    ? 'Remove scheme from your Citizen Benefit Packet'
                    : isPacketFull
                    ? 'Packet limit reached (max 3 schemes)'
                    : 'Bundle up to 3 schemes into a Citizen Benefit Packet'
                }
              >
                {isInPacket ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80]" />
                    <span>In Packet</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5 text-[#D95D24] dark:text-[#E86A33]" />
                    <span>{isPacketFull ? 'Packet Full (3/3)' : 'Add to Packet'}</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
            {/* Copy Button */}
            <button
              onClick={handleCopySummary}
              className="min-h-[44px] flex items-center justify-center space-x-1.5 px-3 py-2 rounded-lg border border-[#E5E2DC] text-xs font-semibold text-[#52525B] hover:text-[#18181B] hover:bg-[#F8F7F4] active:bg-[#EAE7E0] transition-all cursor-pointer"
              title="Copy complete scheme summary"
            >
              {hasCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803D]" />
                  <span className="text-[#15803D] font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#71717A]" />
                  <span>Copy Summary</span>
                </>
              )}
            </button>

            {/* Official Portal Link */}
            <a
              href={item.official_portal}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] flex items-center justify-center space-x-1 px-3.5 py-2 rounded-lg bg-[#18181B] hover:bg-[#27272A] text-white text-xs font-semibold transition-all shadow-xs cursor-pointer"
            >
              <span>Portal</span>
              <ExternalLink className="w-3 h-3 ml-0.5" />
            </a>
          </div>
        </div>

        {/* Expandable Drawer: Eligibility & Documents */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-[#F4F2EE] grid grid-cols-1 md:grid-cols-2 gap-3.5 animate-in fade-in duration-150">
            {/* Eligibility Criteria */}
            <div className="bg-[#FFFFFF] p-3.5 rounded-xl border border-[#E5E2DC]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#18181B] mb-2.5 flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                <span>{uiLabels.eligibilityHeading}</span>
              </h3>
              <ul className="space-y-2 text-xs text-[#3F3F46]">
                {displayEligibility.map((criteria, cIdx) => (
                  <li key={cIdx} className="flex items-start space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] mt-1.5 flex-shrink-0" />
                    <span>{criteria}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Documents Required */}
            <div className="bg-[#FFFFFF] p-3.5 rounded-xl border border-[#E5E2DC]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#18181B] mb-2.5 flex items-center space-x-1.5">
                <FileText className="w-4 h-4 text-[#D95D24]" />
                <span>Documents Required</span>
              </h3>
              <ul className="space-y-2 text-xs text-[#3F3F46]">
                {item.documents_required.map((doc, dIdx) => (
                  <li key={dIdx} className="flex items-start space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D95D24] mt-1.5 flex-shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
        {/* Expandable Drawer: Similar Schemes (Vector-to-Vector 0ms API Latency) */}
        {isSimilarOpen && (
          <div className="mt-4 pt-4 border-t border-[#F4F2EE] animate-in fade-in duration-150">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center space-x-1.5">
                <Layers className="w-4 h-4 text-[#D95D24]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#18181B]">
                  Top 3 Semantically Related Schemes
                </h3>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]">
                {similarData
                  ? `2048d Vector-to-Vector • ${similarData.apiLatencyMs}ms API Latency`
                  : '2048d Param 2 Vector Match'}
              </span>
            </div>

            {isLoadingSimilar ? (
              <div className="py-4 text-center text-xs text-[#71717A]">
                Computing 2048d cosine similarity across cached vectors...
              </div>
            ) : similarError ? (
              <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
                {similarError}
              </div>
            ) : similarData ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {similarData.similarSchemes.map((sim) => (
                  <div
                    key={sim.id}
                    className="bg-[#FAF9F6] border border-[#E5E2DC] rounded-xl p-3 flex flex-col justify-between hover:border-[#D95D24]/40 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5 mb-1.5">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FFFFFF] border border-[#E5E2DC] text-[#52525B]">
                          #{sim.rank} Related
                        </span>
                        <span className="text-[11px] font-bold text-[#15803D]">
                          {sim.similarityPercent}% Match
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-[#18181B] leading-snug mb-0.5">
                        {sim.title}
                      </h4>
                      {sim.hindi_title && (
                        <p className="text-[11px] text-[#71717A] font-['Noto_Sans_Devanagari'] mb-1">
                          {sim.hindi_title}
                        </p>
                      )}
                      <span className="inline-block text-[10px] font-semibold text-[#D95D24] bg-[#FFF7ED] px-1.5 py-0.5 rounded border border-[#FFEDD5] mb-1.5">
                        {sim.category}
                      </span>
                      <p className="text-[11px] text-[#52525B] line-clamp-2 leading-relaxed">
                        {sim.benefit_summary}
                      </p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-[#EDEAE3] flex items-center justify-between gap-2">
                      {onSelectSimilarScheme && (
                        <button
                          type="button"
                          onClick={() => onSelectSimilarScheme(sim.title)}
                          className="inline-flex items-center space-x-1 text-[11px] font-bold text-[#D95D24] hover:underline cursor-pointer"
                        >
                          <span>Search</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                      <a
                        href={sim.official_portal}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-[11px] font-semibold text-[#52525B] hover:text-[#18181B]"
                      >
                        <span>Portal</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};
