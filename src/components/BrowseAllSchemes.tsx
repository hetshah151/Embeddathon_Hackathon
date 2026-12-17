import React, { useState } from 'react';
import {
  Search,
  ExternalLink,
  Building2,
  CheckCircle2,
  FileText,
  ChevronDown,
  ChevronUp,
  Network,
  LayoutGrid,
  ArrowLeftRight,
  Sparkles
} from 'lucide-react';
import type { Scheme, SemanticClustersResponse } from '../types/scheme.ts';

interface BrowseAllSchemesProps {
  schemes: Scheme[];
  onSelectQuery: (title: string) => void;
}

export const BrowseAllSchemes: React.FC<BrowseAllSchemesProps> = ({ schemes, onSelectQuery }) => {
  const [viewMode, setViewMode] = useState<'grid' | 'clusters'>('grid');
  const [filterText, setFilterText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [clusterData, setClusterData] = useState<SemanticClustersResponse | null>(null);
  const [isLoadingClusters, setIsLoadingClusters] = useState(false);
  const [clusterError, setClusterError] = useState<string | null>(null);

  const categories = [
    'All',
    'Agriculture',
    'Business & Loans',
    'Education',
    'Healthcare',
    'Housing & Women',
    'Social Security & Energy'
  ];

  const handleSwitchView = async (mode: 'grid' | 'clusters') => {
    setViewMode(mode);
    if (mode === 'clusters' && !clusterData && !isLoadingClusters) {
      setIsLoadingClusters(true);
      setClusterError(null);
      try {
        const res = await fetch('/api/schemes/clusters');
        if (res.ok) {
          const data: SemanticClustersResponse = await res.json();
          setClusterData(data);
        } else {
          setClusterError('Could not compute semantic clusters.');
        }
      } catch {
        setClusterError('Network error while loading semantic cluster map.');
      } finally {
        setIsLoadingClusters(false);
      }
    }
  };

  const filtered = schemes.filter(s => {
    const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesText = filterText === '' ||
      s.title.toLowerCase().includes(filterText.toLowerCase()) ||
      (s.hindi_title && s.hindi_title.toLowerCase().includes(filterText.toLowerCase())) ||
      s.benefit_summary.toLowerCase().includes(filterText.toLowerCase()) ||
      s.ministry.toLowerCase().includes(filterText.toLowerCase());
    return matchesCategory && matchesText;
  });

  return (
    <div className="py-4 sm:py-6">
      {/* Intro header + View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#18181B] dark:text-[#F4F4F5] tracking-tight mb-1">
            Official Government of India Schemes Directory
          </h2>
          <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Browse all {schemes.length} authentic central &amp; state welfare programs indexed in YojanaSetu's Param 2 embedding database.
          </p>
        </div>

        {/* Toggle: Directory Grid vs Semantic Clusters & Overlap */}
        <div className="inline-flex items-center bg-[#FFFFFF] dark:bg-[#1A1C20] p-1 rounded-xl border border-[#E5E2DC] dark:border-[#2A2D34] shadow-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => handleSwitchView('grid')}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-[#18181B] dark:bg-[#2A2D34] text-white shadow-xs'
                : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Directory Grid</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchView('clusters')}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === 'clusters'
                ? 'bg-[#D95D24] dark:bg-[#E86A33] text-white shadow-xs'
                : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>Semantic Clusters &amp; Overlap</span>
          </button>
        </div>
      </div>

      {viewMode === 'clusters' ? (
        <div className="space-y-6">
          {isLoadingClusters ? (
            <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-2xl p-12 text-center space-y-2">
              <div className="w-7 h-7 border-2 border-[#D95D24]/30 border-t-[#D95D24] rounded-full animate-spin mx-auto" />
              <p className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Computing 35 × 35 pairwise cosine similarity across cached 2048d vectors...
              </p>
              <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">Zero external API calls required</p>
            </div>
          ) : clusterError ? (
            <div className="bg-[#FEF2F2] dark:bg-[#2C1A1A] border border-[#FECACA] dark:border-[#522525] rounded-xl p-4 text-xs text-[#B91C1C] dark:text-[#F87171]">
              {clusterError}
            </div>
          ) : clusterData ? (
            <>
              {/* Cluster Summary Banner */}
              <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-[#F0FDF4] dark:bg-[#132E1D] text-[#15803D] dark:text-[#4ADE80] border border-[#BBF7D0] dark:border-[#1F4E2D] font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>0 Extra API Calls • {clusterData.computeTimeMs}ms Matrix Compute</span>
                  </span>
                  <span className="text-[#52525B] dark:text-[#A1A1AA]">
                    <strong className="text-[#18181B] dark:text-[#F4F4F5]">{clusterData.totalClusters}</strong> Semantic Clusters
                  </span>
                  <span className="text-[#A1A1AA] dark:text-[#52525B]">•</span>
                  <span className="text-[#52525B] dark:text-[#A1A1AA]">
                    <strong className="text-[#18181B] dark:text-[#F4F4F5]">{clusterData.pairwiseComparisons}</strong> Pairwise Vector Comparisons
                  </span>
                </div>
                <span className="text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                  {clusterData.vectorSourceLabel}
                </span>
              </div>

              {/* Strongest Scheme Overlap Pairs Strip */}
              <div className="bg-[#FAF9F6] dark:bg-[#16181B] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <ArrowLeftRight className="w-4 h-4 text-[#D95D24] dark:text-[#E86A33]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#18181B] dark:text-[#F4F4F5]">
                    Highest Pairwise Semantic Overlaps Across 35 Schemes
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {clusterData.topOverlapPairs.slice(0, 6).map((pair, idx) => (
                    <div
                      key={idx}
                      className="bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-lg p-3 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#18181B] dark:text-[#F4F4F5] truncate" title={pair.schemeA.title}>
                          {pair.schemeA.title}
                        </p>
                        <p className="text-[11px] text-[#52525B] dark:text-[#A1A1AA] truncate" title={pair.schemeB.title}>
                          ↔ {pair.schemeB.title}
                        </p>
                      </div>
                      <div className="flex flex-col items-end flex-shrink-0">
                        <span className="text-xs font-extrabold text-[#15803D] dark:text-[#4ADE80]">
                          {pair.similarityPercent}%
                        </span>
                        <span className="text-[10px] text-[#71717A] dark:text-[#A1A1AA]">
                          {pair.crossCategory ? 'Cross-Category' : pair.schemeA.category}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clusters Grid */}
              <div className="space-y-5">
                {clusterData.clusters.map((cluster, cIdx) => (
                  <div
                    key={cluster.clusterId}
                    className="bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-2xl p-4 sm:p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[#F4F2EE] dark:border-[#2A2D34]">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[#FFF7ED] dark:bg-[#2C1D16] text-[#D95D24] dark:text-[#E86A33] border border-[#FFEDD5] dark:border-[#422415]">
                            Cluster {cIdx + 1}
                          </span>
                          <h3 className="text-base font-bold text-[#18181B] dark:text-[#F4F4F5]">
                            {cluster.label}
                          </h3>
                        </div>
                        <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                          Grouped automatically from 2048d vector geometry ({cluster.members.length} schemes)
                        </p>
                      </div>

                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#F0FDF4] dark:bg-[#132E1D] text-[#15803D] dark:text-[#4ADE80] border border-[#BBF7D0] dark:border-[#1F4E2D]">
                        Avg Intra-Cluster Similarity: {cluster.avgIntraClusterSimilarity}%
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {cluster.members.map((member) => (
                        <div
                          key={member.scheme.id}
                          className="bg-[#FAF9F6] dark:bg-[#16181B] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-xl p-3.5 flex flex-col justify-between gap-2.5"
                        >
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                              <div className="flex items-center space-x-1.5">
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#D95D24] dark:text-[#E86A33] bg-[#FFF7ED] dark:bg-[#2C1D16] px-1.5 py-0.5 rounded border border-[#FFEDD5] dark:border-[#422415]">
                                  {member.scheme.category}
                                </span>
                                {member.isCentroid && (
                                  <span className="text-[10px] font-bold text-[#15803D] dark:text-[#4ADE80] bg-[#F0FDF4] dark:bg-[#132E1D] px-1.5 py-0.5 rounded border border-[#BBF7D0] dark:border-[#1F4E2D]">
                                    Cluster Medoid
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] truncate max-w-[160px]">
                                {member.scheme.ministry}
                              </span>
                            </div>

                            <h4 className="text-xs sm:text-sm font-bold text-[#18181B] dark:text-[#F4F4F5] leading-snug">
                              {member.scheme.title}
                            </h4>
                            {member.scheme.hindi_title && (
                              <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] font-['Noto_Sans_Devanagari'] mt-0.5">
                                {member.scheme.hindi_title}
                              </p>
                            )}
                          </div>

                          {/* Closest Overlapping Counterpart */}
                          <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-lg p-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] block">
                                Closest Overlapping Counterpart
                              </span>
                              <p className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5] truncate" title={member.closestCounterpart.title}>
                                ↔ {member.closestCounterpart.title}
                              </p>
                              <span className="text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                                {member.closestCounterpart.category}
                              </span>
                            </div>
                            <div className="flex flex-col items-end flex-shrink-0">
                              <span className="text-xs font-extrabold text-[#15803D] dark:text-[#4ADE80] bg-[#F0FDF4] dark:bg-[#132E1D] px-2 py-0.5 rounded border border-[#BBF7D0] dark:border-[#1F4E2D]">
                                {member.closestCounterpart.similarityPercent}%
                              </span>
                              <button
                                type="button"
                                onClick={() => onSelectQuery(member.scheme.title)}
                                className="text-[10px] font-bold text-[#D95D24] dark:text-[#E86A33] hover:underline mt-1 cursor-pointer"
                              >
                                Inspect →
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : null}
        </div>
      ) : (
        <>
          {/* Filter and Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#71717A] dark:text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter schemes by name, ministry, or keyword..."
                className="w-full min-h-[44px] pl-9 pr-3 py-2.5 bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-xl text-base sm:text-sm text-[#18181B] dark:text-[#F4F4F5] placeholder-[#A1A1AA] dark:placeholder-[#71717A] focus:outline-none focus:border-[#D95D24] dark:focus:border-[#E86A33]"
              />
            </div>

            <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar snap-x">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`snap-start min-h-[42px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#18181B] dark:bg-[#E86A33] text-white shadow-xs'
                      : 'bg-[#FFFFFF] dark:bg-[#1A1C20] text-[#52525B] dark:text-[#A1A1AA] border border-[#E5E2DC] dark:border-[#2A2D34] hover:text-[#18181B] dark:hover:text-[#F4F4F5]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Count */}
          <div className="mb-4 text-xs text-[#71717A] dark:text-[#A1A1AA]">
            Showing <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">{filtered.length}</span> of {schemes.length} schemes
          </div>

          {/* Grid of Schemes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((scheme) => {
              const isExp = expandedId === scheme.id;

              return (
                <div
                  key={scheme.id}
                  className="bg-[#FFFFFF] dark:bg-[#1A1C20] rounded-xl border border-[#E5E2DC] dark:border-[#2A2D34] p-4 flex flex-col justify-between hover:border-[#D4D0C8] dark:hover:border-[#3F3F46] transition-all"
                >
                  <div>
                    {/* Meta */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#D95D24] dark:text-[#E86A33] bg-[#FFF7ED] dark:bg-[#2C1D16] px-2 py-0.5 rounded border border-[#FFEDD5] dark:border-[#422415]">
                          {scheme.category}
                        </span>
                        {scheme.status && (
                          <span className="text-[10px] font-bold text-[#B91C1C] dark:text-[#F87171] bg-[#FEF2F2] dark:bg-[#2C1A1A] px-2 py-0.5 rounded-full border border-[#FECACA] dark:border-[#522525]">
                            ● {scheme.status}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] flex items-center space-x-1 truncate max-w-[200px]">
                        <Building2 className="w-3 h-3" />
                        <span className="truncate">{scheme.ministry}</span>
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-sm sm:text-base text-[#18181B] dark:text-[#F4F4F5] mb-1">
                      {scheme.title}
                    </h3>
                    {scheme.hindi_title && (
                      <p className="text-xs text-[#71717A] dark:text-[#A1A1AA] font-['Noto_Sans_Devanagari'] mb-2.5">
                        {scheme.hindi_title}
                      </p>
                    )}

                    {/* Benefits */}
                    <p className="text-xs text-[#3F3F46] dark:text-[#D4D4D8] leading-relaxed line-clamp-3 mb-3">
                      {scheme.benefit_summary}
                    </p>

                    {/* Expanded Details */}
                    {isExp && (
                      <div className="mt-3 pt-3 border-t border-[#F4F2EE] dark:border-[#2A2D34] text-xs space-y-3">
                        <div>
                          <span className="font-bold text-[#18181B] dark:text-[#F4F4F5] block mb-1">Target Group:</span>
                          <p className="text-[#52525B] dark:text-[#A1A1AA]">{scheme.target_group}</p>
                        </div>

                        <div>
                          <span className="font-bold text-[#18181B] dark:text-[#F4F4F5] block mb-1">Key Eligibility:</span>
                          <ul className="space-y-1 text-[#52525B] dark:text-[#A1A1AA]">
                            {scheme.eligibility_criteria.map((c, i) => (
                              <li key={i} className="flex items-start space-x-1.5">
                                <CheckCircle2 className="w-3 h-3 text-[#15803D] dark:text-[#4ADE80] mt-0.5 flex-shrink-0" />
                                <span>{c}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <span className="font-bold text-[#18181B] dark:text-[#F4F4F5] block mb-1">Documents Required:</span>
                          <ul className="space-y-1 text-[#52525B] dark:text-[#A1A1AA]">
                            {scheme.documents_required.map((d, i) => (
                              <li key={i} className="flex items-start space-x-1.5">
                                <FileText className="w-3 h-3 text-[#D95D24] dark:text-[#E86A33] mt-0.5 flex-shrink-0" />
                                <span>{d}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bottom Actions */}
                  <div className="mt-3 pt-3 border-t border-[#F4F2EE] dark:border-[#2A2D34] flex items-center justify-between">
                    <button
                      onClick={() => setExpandedId(isExp ? null : scheme.id)}
                      className="text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] flex items-center space-x-1 cursor-pointer"
                    >
                      <span>{isExp ? 'Less' : 'Details'}</span>
                      {isExp ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onSelectQuery(scheme.title)}
                        className="text-xs text-[#D95D24] dark:text-[#E86A33] hover:underline font-medium cursor-pointer"
                      >
                        Search in Finder
                      </button>

                      <a
                        href={scheme.official_portal}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] transition-colors"
                        title="Open official portal"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
