import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  FileText,
  IndianRupee,
  Share2,
  Trash2,
  X
} from 'lucide-react';
import type { Scheme } from '../types/scheme.ts';

interface BenefitPacketDrawerProps {
  schemes: Scheme[];
  onRemoveScheme: (schemeId: string) => void;
  onClearPacket: () => void;
}

interface DeduplicatedDocument {
  key: string;
  label: string;
  requiredBy: string[];
  notes: string[];
}

function normalizeDocumentEntry(rawDoc: string): { key: string; label: string; note?: string } {
  const trimmed = rawDoc.trim();
  const lower = trimmed.toLowerCase();

  if (lower.includes('aadhaar') || lower.includes('aadhar')) {
    return {
      key: 'aadhaar',
      label: 'Aadhaar Card (Keep mobile number linked)',
      note: trimmed !== 'Aadhaar Card' ? trimmed : undefined
    };
  }
  if (lower.includes('bank') || lower.includes('passbook') || lower.includes('ifsc')) {
    return {
      key: 'bank_passbook',
      label: 'Bank Account Passbook (DBT / Aadhaar-linked)',
      note: trimmed !== 'Bank Account details' ? trimmed : undefined
    };
  }
  if (lower.includes('ration card')) {
    return {
      key: 'ration_card',
      label: 'Ration Card / Family ID',
      note: trimmed !== 'Ration Card' ? trimmed : undefined
    };
  }
  if (lower.includes('income certificate')) {
    return {
      key: 'income_certificate',
      label: 'Income Certificate',
      note: trimmed !== 'Income Certificate' ? trimmed : undefined
    };
  }
  if (lower.includes('caste certificate')) {
    return {
      key: 'caste_certificate',
      label: 'Caste / Category Certificate',
      note: trimmed !== 'Caste Certificate' ? trimmed : undefined
    };
  }
  if (lower.includes('mobile number') || lower === 'mobile') {
    return {
      key: 'mobile_number',
      label: 'Active Mobile Number',
      note: trimmed !== 'Mobile number' ? trimmed : undefined
    };
  }
  if (lower.includes('photo')) {
    return {
      key: 'photograph',
      label: 'Passport-Size Photographs',
      note: trimmed !== 'Passport size photograph' ? trimmed : undefined
    };
  }
  if (lower.includes('land') || lower.includes('khasra') || lower.includes('khatauni')) {
    return {
      key: 'land_record',
      label: 'Land Ownership Record / Khasra-Khatauni',
      note: trimmed
    };
  }
  if (lower.includes('domicile') || lower.includes('residence') || lower.includes('address proof')) {
    return {
      key: 'address_proof',
      label: 'Domicile / Residence / Address Proof',
      note: trimmed
    };
  }
  if (lower.includes('pan card') || /\bpan\b/.test(lower)) {
    return {
      key: 'pan_card',
      label: 'PAN Card',
      note: trimmed !== 'PAN Card' ? trimmed : undefined
    };
  }
  if (lower.includes('birth certificate') || lower.includes('age proof')) {
    return {
      key: 'age_proof',
      label: 'Birth Certificate / Age Proof',
      note: trimmed
    };
  }

  return {
    key: lower.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''),
    label: trimmed
  };
}

function extractBenefitHighlights(text: string): string[] {
  const matches = text.match(/(?:₹\s?[\d,]+(?:\s*(?:lakh|crore|thousand|per\s+year|per\s+month|annually|\/year|\/month))?|\d+(?:\.\d+)?%\s*(?:subsidy|interest|interest\s+subvention)?)/gi);
  if (!matches) return [];
  return Array.from(new Set(matches.map((m) => m.trim()))).slice(0, 3);
}

export const BenefitPacketDrawer: React.FC<BenefitPacketDrawerProps> = ({
  schemes,
  onRemoveScheme,
  onClearPacket
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  const { uniqueDocuments, rawDocumentCount, deduplicatedSavedCount } = useMemo(() => {
    const docMap = new Map<string, DeduplicatedDocument>();
    let rawCount = 0;

    for (const scheme of schemes) {
      for (const rawDoc of scheme.documents_required) {
        rawCount += 1;
        const normalized = normalizeDocumentEntry(rawDoc);
        const existing = docMap.get(normalized.key);
        if (existing) {
          if (!existing.requiredBy.includes(scheme.title)) {
            existing.requiredBy.push(scheme.title);
          }
          if (normalized.note && !existing.notes.includes(normalized.note)) {
            existing.notes.push(normalized.note);
          }
        } else {
          docMap.set(normalized.key, {
            key: normalized.key,
            label: normalized.label,
            requiredBy: [scheme.title],
            notes: normalized.note ? [normalized.note] : []
          });
        }
      }
    }

    const list = Array.from(docMap.values()).sort(
      (a, b) => b.requiredBy.length - a.requiredBy.length
    );

    return {
      uniqueDocuments: list,
      rawDocumentCount: rawCount,
      deduplicatedSavedCount: Math.max(0, rawCount - list.length)
    };
  }, [schemes]);

  if (schemes.length === 0) {
    return null;
  }

  const buildWhatsAppGuideText = () => {
    const schemeLines = schemes
      .map(
        (s, i) =>
          `${i + 1}. *${s.title}*${s.hindi_title ? ` (${s.hindi_title})` : ''}\n` +
          `   Ministry: ${s.ministry}\n` +
          `   Benefit: ${s.benefit_summary}\n` +
          `   Apply: ${s.official_portal}`
      )
      .join('\n\n');

    const docLines = uniqueDocuments
      .map(
        (doc) =>
          `✅ *${doc.label}* (for ${doc.requiredBy.join(', ')})` +
          (doc.notes.length > 0 ? `\n   _Note: ${doc.notes.join(' | ')}_` : '')
      )
      .join('\n');

    return [
      `*YojanaSetu — Citizen Benefit Packet (${schemes.length}/3 Schemes)*`,
      '',
      `*Bundled Welfare Schemes & Financial Benefits:*`,
      schemeLines,
      '',
      `*Merged Document Checklist (${uniqueDocuments.length} unique docs, ${deduplicatedSavedCount} duplicates removed):*`,
      docLines,
      '',
      `_Generated via YojanaSetu (BharatGen Param 2 Embedding)_`
    ].join('\n');
  };

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(buildWhatsAppGuideText());
      setCopiedWhatsApp(true);
      setTimeout(() => setCopiedWhatsApp(false), 2400);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  return (
    <div className="fixed bottom-4 inset-x-0 z-40 px-3 sm:px-6 pr-20 sm:pr-24 pointer-events-none">
      <div className="max-w-5xl mx-auto pointer-events-auto bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#D4D0C8] dark:border-[#2A2D34] rounded-2xl shadow-[0_-8px_30px_rgba(24,24,27,0.12)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.5)] overflow-hidden">
        {/* Top Control Bar (Always Visible) */}
        <div className="px-4 py-3 bg-[#18181B] dark:bg-[#111215] text-white flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#D95D24] dark:bg-[#E86A33] flex items-center justify-center flex-shrink-0">
              <Briefcase className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xs sm:text-sm font-bold tracking-tight">
                  Citizen Benefit Packet
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold text-[#FDE68A]">
                  {schemes.length}/3 Bundled
                </span>
              </div>
              <p className="text-[11px] text-[#A1A1AA] hidden sm:block">
                Combined benefits &amp; {uniqueDocuments.length} deduplicated documents ({deduplicatedSavedCount} overlapping items merged)
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleCopyWhatsApp}
              className="min-h-[36px] flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {copiedWhatsApp ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied Guide!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Copy Full WhatsApp Guide</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="min-h-[36px] flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
              aria-expanded={isExpanded}
            >
              <span>{isExpanded ? 'Minimize' : 'Open Packet'}</span>
              {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Compact Chips Strip when Collapsed */}
        {!isExpanded && (
          <div className="px-4 py-2 bg-[#FAF9F6] dark:bg-[#16181B] border-t border-[#E5E2DC] dark:border-[#2A2D34] flex flex-wrap items-center gap-2">
            {schemes.map((s) => (
              <span
                key={s.id}
                className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]"
              >
                <span className="truncate max-w-[180px]">{s.title}</span>
                <button
                  type="button"
                  onClick={() => onRemoveScheme(s.id)}
                  className="text-[#71717A] dark:text-[#A1A1AA] hover:text-[#B91C1C] dark:hover:text-[#F87171] cursor-pointer"
                  aria-label={`Remove ${s.title} from packet`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Expanded Packet Details */}
        {isExpanded && (
          <div className="p-4 sm:p-5 max-h-[60vh] overflow-y-auto bg-[#F8F7F4] dark:bg-[#111215] space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left: Combined Financial Benefits across Bundled Schemes */}
              <div className="lg:col-span-7 bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-xl p-4">
                <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#F4F2EE] dark:border-[#2A2D34]">
                  <div className="flex items-center space-x-1.5">
                    <IndianRupee className="w-4 h-4 text-[#D95D24] dark:text-[#E86A33]" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#18181B] dark:text-[#F4F4F5]">
                      Combined Financial &amp; Welfare Benefits ({schemes.length}/3)
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={onClearPacket}
                    className="inline-flex items-center space-x-1 text-[11px] font-semibold text-[#71717A] dark:text-[#A1A1AA] hover:text-[#B91C1C] dark:hover:text-[#F87171] cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear All</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {schemes.map((s) => {
                    const highlights = extractBenefitHighlights(s.benefit_summary);
                    return (
                      <div
                        key={s.id}
                        className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-[#16181B] border border-[#EDEAE3] dark:border-[#2A2D34] flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className="text-xs font-bold text-[#18181B] dark:text-[#F4F4F5]">
                              {s.title}
                            </span>
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#FFF7ED] dark:bg-[#2C1D16] text-[#D95D24] dark:text-[#E86A33] border border-[#FFEDD5] dark:border-[#422415]">
                              {s.category}
                            </span>
                            {s.status && (
                              <span className="text-[10px] font-bold text-[#B91C1C] dark:text-[#F87171] bg-[#FEF2F2] dark:bg-[#2C1A1A] border border-[#FECACA] dark:border-[#522525] px-1.5 py-0.5 rounded-full">
                                ● {s.status}
                              </span>
                            )}
                          </div>

                          {highlights.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-1.5">
                              {highlights.map((h) => (
                                <span
                                  key={h}
                                  className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F0FDF4] dark:bg-[#132E1D] text-[#15803D] dark:text-[#4ADE80] border border-[#BBF7D0] dark:border-[#1F4E2D]"
                                >
                                  {h}
                                </span>
                              ))}
                            </div>
                          )}

                          <p className="text-xs text-[#3F3F46] dark:text-[#D4D4D8] leading-relaxed">
                            {s.benefit_summary}
                          </p>

                          <div className="mt-2">
                            <a
                              href={s.official_portal}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1 text-[11px] font-semibold text-[#D95D24] dark:text-[#E86A33] hover:underline"
                            >
                              <span>Official Portal</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveScheme(s.id)}
                          className="p-1.5 rounded-lg border border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#1A1C20] text-[#71717A] dark:text-[#A1A1AA] hover:text-[#B91C1C] dark:hover:text-[#F87171] hover:border-[#FECACA] dark:hover:border-[#522525] transition-colors cursor-pointer flex-shrink-0"
                          title="Remove from packet"
                          aria-label={`Remove ${s.title}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: Merged & Deduplicated Document Checklist */}
              <div className="lg:col-span-5 bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#F4F2EE] dark:border-[#2A2D34]">
                    <div className="flex items-center space-x-1.5">
                      <FileText className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#18181B] dark:text-[#F4F4F5]">
                        Merged Document Checklist
                      </h4>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F0FDF4] dark:bg-[#132E1D] text-[#15803D] dark:text-[#4ADE80] border border-[#BBF7D0] dark:border-[#1F4E2D]">
                      {rawDocumentCount} → {uniqueDocuments.length} Unique
                    </span>
                  </div>

                  <ul className="space-y-2">
                    {uniqueDocuments.map((doc) => (
                      <li
                        key={doc.key}
                        className="p-2.5 rounded-lg bg-[#FAF9F6] dark:bg-[#16181B] border border-[#EDEAE3] dark:border-[#2A2D34] text-xs"
                      >
                        <div className="flex items-start space-x-2">
                          <CheckSquare className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80] mt-0.5 flex-shrink-0" />
                          <div className="min-w-0 flex-1">
                            <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5] block">
                              {doc.label}
                            </span>
                            <span className="text-[10px] text-[#71717A] dark:text-[#A1A1AA] block mt-0.5">
                              Used for: {doc.requiredBy.join(' • ')}
                            </span>
                            {doc.notes.length > 0 && doc.notes.some((n) => n !== doc.label) && (
                              <span className="text-[10px] text-[#52525B] dark:text-[#A1A1AA] italic block mt-0.5">
                                Specifics: {doc.notes.join('; ')}
                              </span>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-3 pt-3 border-t border-[#F4F2EE] dark:border-[#2A2D34] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                    Ready to share with family or CSC operator
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyWhatsApp}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#18181B] dark:bg-[#2A2D34] hover:bg-[#27272A] dark:hover:bg-[#343840] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {copiedWhatsApp ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#86EFAC]" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy WhatsApp Guide</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
