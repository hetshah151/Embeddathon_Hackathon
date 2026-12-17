import React from 'react';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import type { AppTab } from './Header.tsx';

interface FooterProps {
  onNavigateTab: (tab: AppTab) => void;
  onTriggerReindex?: () => void;
  isReindexing?: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateTab,
  onTriggerReindex,
  isReindexing = false
}) => {
  return (
    <footer className="mt-8 sm:mt-12 border-t border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#1A1C20] pt-6 sm:pt-8 pb-8 sm:pb-12 text-xs text-[#52525B] dark:text-[#A1A1AA]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#F4F2EE] dark:border-[#2A2D34]">
          {/* Col 1: Brand & Mission */}
          <div className="md:col-span-6 space-y-3">
            <div 
              className="flex items-center space-x-2.5 cursor-pointer" 
              onClick={() => onNavigateTab('welcome')}
            >
              <div className="w-8 h-8 rounded-lg bg-[#D95D24] dark:bg-[#E86A33] flex items-center justify-center text-white shadow-xs">
                <svg viewBox="0 0 28 28" fill="none" className="w-5 h-5 stroke-current" strokeWidth="1.75">
                  <circle cx="14" cy="14" r="10" stroke="#FFFFFF" strokeWidth="1.5" />
                  <circle cx="14" cy="14" r="2.5" fill="#FFFFFF" />
                  <path d="M14 4v4M14 20v4M4 14h4M20 14h4M6.9 6.9l2.8 2.8M18.3 18.3l2.8 2.8M6.9 21.1l2.8-2.8M18.3 9.7l2.8-2.8" strokeLinecap="round" />
                </svg>
              </div>
              <span className="font-extrabold text-lg tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                Yojana<span className="text-[#D95D24] dark:text-[#E86A33]">Setu</span>
              </span>
            </div>

            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed max-w-md">
              Bridging India's linguistic divide in public welfare discovery using BharatGen Param 2 Embedding. Empowering citizens across 22 scheduled national languages to find life-changing benefits in their mother tongue.
            </p>

            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#F0FDF4] dark:bg-[#132E1D] text-[#15803D] dark:text-[#4ADE80] border border-[#BBF7D0] dark:border-[#1F4E2D] text-[11px] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Zero-LLM • 100% Param 2 Embedding Compliant</span>
            </div>
          </div>

          {/* Col 2: Quick Navigation */}
          <div className="md:col-span-3 space-y-2">
            <span className="font-bold uppercase tracking-wider text-[11px] text-[#18181B] dark:text-[#F4F4F5] block mb-1">
              Navigation
            </span>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onNavigateTab('welcome')}
                  className="hover:text-[#D95D24] dark:hover:text-[#E86A33] transition-colors cursor-pointer text-left text-[#52525B] dark:text-[#A1A1AA]"
                >
                  Welcome &amp; Architecture
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab('search')}
                  className="hover:text-[#D95D24] dark:hover:text-[#E86A33] transition-colors cursor-pointer text-left text-[#52525B] dark:text-[#A1A1AA]"
                >
                  Scheme Finder (Search)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab('browse')}
                  className="hover:text-[#D95D24] dark:hover:text-[#E86A33] transition-colors cursor-pointer text-left text-[#52525B] dark:text-[#A1A1AA]"
                >
                  35 Schemes Directory
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateTab('audit')}
                  className="hover:text-[#D95D24] dark:hover:text-[#E86A33] transition-colors cursor-pointer text-left text-[#52525B] dark:text-[#A1A1AA]"
                >
                  Model Audit &amp; Benchmark
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Param 2 Specs & Reindex Trigger */}
          <div className="md:col-span-3 space-y-2">
            <span className="font-bold uppercase tracking-wider text-[11px] text-[#18181B] dark:text-[#F4F4F5] block mb-1">
              Embedding Engine
            </span>
            <div className="space-y-1 text-xs text-[#71717A] dark:text-[#A1A1AA]">
              <p className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">BharatGen Param 2 Embedding (param2-embedding)</p>
              <p>2048 Dense Semantic Dims</p>
              <p>Exact Cosine Metric: (Q · D) / ||Q|| ||D||</p>
            </div>

            {onTriggerReindex && (
              <div className="pt-2">
                <button
                  onClick={onTriggerReindex}
                  disabled={isReindexing}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FAF9F6] dark:bg-[#16181B] hover:bg-[#F4F2EE] dark:hover:bg-[#202228] text-[11px] font-semibold text-[#18181B] dark:text-[#F4F4F5] transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 text-[#D95D24] dark:text-[#E86A33] ${isReindexing ? 'animate-spin' : ''}`} />
                  <span>{isReindexing ? 'Re-Indexing...' : 'Re-Index Live Vectors'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Attribution Bar */}
        <div className="pt-5 sm:pt-6 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-center sm:text-left text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
          <div>
            <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">Team : Prompt Pirates</span> • Built for <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">BharatGen Embeddathon 2026</span> • Techfest, IIT Bombay
          </div>

          <div className="flex items-center space-x-3">
            <span>Open Digital Public Infrastructure</span>
            <span>•</span>
            <span className="font-mono text-[10px]">v2.1.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
