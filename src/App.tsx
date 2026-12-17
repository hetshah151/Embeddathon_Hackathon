import { useState, useEffect } from 'react';
import { Header, type AppTab } from './components/Header.tsx';
import { WelcomeScreen } from './components/WelcomeScreen.tsx';
import { SahayakChat } from './components/SahayakChat.tsx';
import { SearchHero } from './components/SearchHero.tsx';
import { SchemeCard } from './components/SchemeCard.tsx';
import { BrowseAllSchemes } from './components/BrowseAllSchemes.tsx';
import { ModelAuditTab } from './components/ModelAuditTab.tsx';
import { Footer } from './components/Footer.tsx';
import { BenefitPacketDrawer } from './components/BenefitPacketDrawer.tsx';
import type { Scheme, SearchResultItem, SearchResponse, ExecutionMode } from './types/scheme.ts';
import { Sparkles, Clock, Globe2, ShieldCheck, ArrowRight, HelpCircle, Database, AlertCircle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('welcome');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(false);
  const [searchResponse, setSearchResponse] = useState<SearchResponse | null>(null);
  const [allSchemes, setAllSchemes] = useState<Scheme[]>([]);
  const [executionMode, setExecutionMode] = useState<ExecutionMode>('cached_live_param2');
  const [searchError, setSearchError] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState(2048);
  const [liveIndexedCount, setLiveIndexedCount] = useState(0);
  const [isReindexing, setIsReindexing] = useState(false);
  const [packetSchemes, setPacketSchemes] = useState<Scheme[]>([]);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('yojanasetu_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('yojanasetu_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('yojanasetu_theme', 'light');
    }
  }, [isDarkMode]);

  const handleToggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const fetchModelStatus = () => {
    fetch('/api/model-status')
      .then(res => res.json())
      .then(data => {
        if (data.embeddingsSource === 'live_param2') {
          setExecutionMode('live_param2');
        } else if (data.hasApiKey) {
          setExecutionMode('live_param2');
        } else if (data.queryCache?.count > 0 && data.persistentCache?.source === 'live_param2') {
          setExecutionMode('cached_live_param2');
        } else {
          setExecutionMode('fallback_mode');
        }
        if (data.dimensions) setDimensions(data.dimensions);
        if (data.liveIndexedCount !== undefined) setLiveIndexedCount(data.liveIndexedCount);
      })
      .catch(err => console.error('Error fetching model status:', err));
  };

  useEffect(() => {
    fetch('/api/schemes')
      .then(res => res.json())
      .then(data => {
        if (data.schemes) {
          setAllSchemes(data.schemes);
        }
      })
      .catch(err => console.error('Error fetching schemes:', err));

    fetchModelStatus();

    const defaultQuery = 'मुझे खेती के लिए सस्ता लोन और खाद की मदद चाहिए';
    setQuery(defaultQuery);
    executeSearch(defaultQuery, 'All');
  }, []);

  const handleTriggerReindex = async () => {
    setIsReindexing(true);
    try {
      await fetch('/api/reindex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forceLive: true })
      });
      fetchModelStatus();
      if (query.trim()) {
        executeSearch(query.trim(), selectedCategory);
      }
    } catch (e) {
      console.error('Re-index error:', e);
    } finally {
      setIsReindexing(false);
    }
  };

  const executeSearch = async (searchQuery: string, category = selectedCategory) => {
    if (!searchQuery.trim()) return;
    setIsLoading(true);
    setSearchError(null);

    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: searchQuery.trim(),
          category: category !== 'All' ? category : undefined
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.unavailable) {
          setSearchError(data.error || 'Live Param 2 API unavailable — try one of the pre-cached example queries below.');
          setSearchResponse(null);
        } else {
          setSearchResponse(data as SearchResponse);
          setSearchError(null);
          setExecutionMode(data.executionMode);
          if (data.modelInfo?.embeddingDimensions) {
            setDimensions(data.modelInfo.embeddingDimensions);
          }
        }
      } else {
        const errJson = await res.json().catch(() => ({}));
        const msg = errJson?.error || 'Live Param 2 API unavailable — try one of the pre-cached example queries below.';
        setSearchError(msg);
        setSearchResponse(null);
      }
    } catch {
      setSearchError('Live Param 2 API unavailable — try one of the pre-cached example queries below.');
      setSearchResponse(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = (newQuery?: string) => {
    const q = (newQuery || query).trim();
    if (!q) return;
    setSelectedCategory('All');
    executeSearch(q, 'All');
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    if (query.trim()) {
      executeSearch(query, cat);
    }
  };

  const handleBrowseSelectQuery = (schemeTitle: string) => {
    setQuery(schemeTitle);
    setSelectedCategory('All');
    setActiveTab('search');
    executeSearch(schemeTitle, 'All');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenFinderFromChat = (chatQuery?: string) => {
    if (chatQuery && chatQuery.trim()) {
      setQuery(chatQuery.trim());
      setSelectedCategory('All');
      executeSearch(chatQuery.trim(), 'All');
    }
    setActiveTab('search');
    setIsChatOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTogglePacket = (scheme: Scheme) => {
    setPacketSchemes((prev) => {
      const exists = prev.some((s) => s.id === scheme.id);
      if (exists) {
        return prev.filter((s) => s.id !== scheme.id);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, scheme];
    });
  };

  const handleRemoveFromPacket = (schemeId: string) => {
    setPacketSchemes((prev) => prev.filter((s) => s.id !== schemeId));
  };

  const handleClearPacket = () => {
    setPacketSchemes([]);
  };

  return (
    <div
      className={`min-h-screen overflow-x-hidden bg-[#F8F7F4] dark:bg-[#111215] text-[#18181B] dark:text-[#F4F4F5] flex flex-col justify-between selection:bg-[#D95D24]/20 selection:text-[#18181B] dark:selection:text-[#F4F4F5] transition-colors duration-200 relative ${
        packetSchemes.length > 0 ? 'pb-40 sm:pb-48' : ''
      }`}
    >
      {/* Subtle Ambient Warm Orange Light Orb */}
      <div className="ambient-orange-glow" aria-hidden="true" />
      <div>
        {/* Clean 4-Tab Top Header Navigation */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          executionMode={executionMode}
          dimensions={dimensions}
          totalSchemes={allSchemes.length || 35}
          liveIndexedCount={liveIndexedCount}
          isDarkMode={isDarkMode}
          onToggleTheme={handleToggleTheme}
        />

        {/* Main Content Area */}
        <main className="max-w-5xl mx-auto px-4 sm:px-6 w-full">
          {activeTab === 'welcome' && (
            <WelcomeScreen
              onLaunchFinder={() => {
                setActiveTab('search');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenAudit={() => {
                setActiveTab('audit');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenDirectory={() => {
                setActiveTab('browse');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onQuickStarter={(starterQuery, starterCat) => {
                setQuery(starterQuery);
                setSelectedCategory(starterCat);
                setActiveTab('search');
                executeSearch(starterQuery, starterCat);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              executionMode={executionMode}
              totalSchemes={allSchemes.length || 35}
            />
          )}

          {activeTab === 'search' && (
            <div className="space-y-6">
              <SearchHero
                query={query}
                setQuery={setQuery}
                onSearch={handleSearchSubmit}
                selectedCategory={selectedCategory}
                setSelectedCategory={handleCategoryChange}
                isLoading={isLoading}
              />

              <div className="py-4">
                {isLoading ? (
                  <div className="py-16 text-center space-y-3">
                    <div className="w-8 h-8 border-3 border-[#D95D24]/30 border-t-[#D95D24] rounded-full animate-spin mx-auto" />
                    <p className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      Vectorizing query via BharatGen Param 2...
                    </p>
                    <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                      Evaluating 2048-dimensional cosine similarity across 35 official schemes
                    </p>
                  </div>
                ) : searchError ? (
                  <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#F59E0B]/50 dark:border-[#F59E0B]/40 rounded-2xl p-6 sm:p-8 text-center shadow-xs transition-colors">
                    <div className="w-12 h-12 rounded-2xl bg-[#FFFBEB] dark:bg-[#2C2114] border border-[#FDE68A] dark:border-[#523B19] flex items-center justify-center mx-auto mb-3">
                      <AlertCircle className="w-6 h-6 text-[#B45309] dark:text-[#FBBF24]" />
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#18181B] dark:text-[#F4F4F5] max-w-xl mx-auto mb-2">
                      Live Param 2 API unavailable — try one of the pre-cached example queries below.
                    </h3>
                    <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] max-w-xl mx-auto leading-relaxed mb-5">
                      To preserve integrity, YojanaSetu never fabricates synthetic vectors. Tap any verified pre-cached query to run real 2048d vector cosine retrieval:
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto">
                      {[
                        { lang: 'Hindi', q: 'मुझे अपनी खेती के लिए खाद और बीज की आर्थिक मदद और सालाना सहायता चाहिए' },
                        { lang: 'Gujarati', q: 'મારે નાની દુકાન કે વેપાર શરૂ કરવા માટે વગર ગેરંટી 10 લાખ સુધીની મુદ્રા લોન જોઈએ છે' },
                        { lang: 'Tamil', q: 'ஏழை குடும்பத்திற்கு அரசு மற்றும் தனியார் மருத்துவமனையில் 5 லட்சம் இலவச சிகிச்சை' },
                        { lang: 'Marathi', q: 'घराच्या छतावर सोलर पॅनेल बसवून दरमहा 300 युनिट मोफत वीज मिळवण्यासाठी सरकारी अनुदान' },
                        { lang: 'Hinglish', q: 'meri beti ki higher education aur shaadi ke liye government small saving scheme with high interest' }
                      ].map((item, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setQuery(item.q);
                            setSelectedCategory('All');
                            executeSearch(item.q, 'All');
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FAF9F6] dark:bg-[#16181B] border border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D95D24] dark:hover:border-[#E86A33] text-[#18181B] dark:text-[#F4F4F5] transition-colors cursor-pointer"
                        >
                          <span className="font-bold text-[#D95D24] dark:text-[#E86A33] mr-1">{item.lang}:</span>
                          <span>"{item.q}"</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : searchResponse ? (
                  <div className="space-y-4">
                    <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#E5E2DC] dark:border-[#2A2D34] rounded-xl p-3.5 px-4 flex flex-wrap items-center justify-between gap-3 text-xs transition-colors">
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <span className="font-bold text-[#18181B] dark:text-[#F4F4F5]">
                          {(searchResponse.lowConfidence || (searchResponse.results[0]?.similarity ?? 0) < 0.42)
                            ? 'Confidence Guardrail Triggered'
                            : `Top ${searchResponse.results.length} Ranked Schemes`}
                        </span>
                        <span className="text-[#A1A1AA]">·</span>
                        <div className="inline-flex items-center space-x-1 text-[#52525B] dark:text-[#A1A1AA]">
                          <Globe2 className="w-3.5 h-3.5 text-[#D95D24] dark:text-[#E86A33]" />
                          <span>Detected:</span>
                          <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                            {searchResponse.detectedLanguage}
                          </span>
                        </div>
                        <span className="text-[#A1A1AA]">·</span>
                        <div className="inline-flex items-center space-x-1 text-[#52525B] dark:text-[#A1A1AA] tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#71717A] dark:text-[#A1A1AA]" />
                          <span>{searchResponse.latencyMs} ms</span>
                        </div>
                        {searchResponse.vectorSourceLabel && (
                          <>
                            <span className="text-[#A1A1AA]">·</span>
                            <span className="inline-flex items-center space-x-1 font-semibold text-[#15803D] dark:text-[#4ADE80]">
                              <Database className="w-3 h-3" />
                              <span>{searchResponse.vectorSourceLabel}</span>
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setActiveTab('audit')}
                          className="inline-flex items-center space-x-1 text-[#D95D24] dark:text-[#E86A33] hover:underline font-semibold cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Inspect Vector Math</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {(searchResponse.lowConfidence || (searchResponse.results[0]?.similarity ?? 0) < 0.42) ? (
                      <div className="bg-[#FFFFFF] dark:bg-[#1A1C20] border border-[#F59E0B]/40 dark:border-[#F59E0B]/30 rounded-2xl p-6 sm:p-8 text-center shadow-xs transition-colors">
                        <div className="w-12 h-12 rounded-2xl bg-[#FFFBEB] dark:bg-[#2C2114] border border-[#FDE68A] dark:border-[#523B19] flex items-center justify-center mx-auto mb-3">
                          <HelpCircle className="w-6 h-6 text-[#B45309] dark:text-[#FBBF24]" />
                        </div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24] mb-2 tabular-nums">
                          Top Cosine Score: {searchResponse.results[0]?.similarityPercent ?? 0}% (Below 42% Threshold)
                        </p>
                        <h3 className="text-base sm:text-lg font-bold text-[#18181B] dark:text-[#F4F4F5] max-w-xl mx-auto mb-2">
                          No exact government scheme matched your query.
                        </h3>
                        <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A1A1AA] max-w-xl mx-auto leading-relaxed mb-5">
                          The highest semantic match score fell below the 42% confidence threshold. Try describing your occupation, family need, or assistance required:
                        </p>
                        {selectedCategory !== 'All' && (
                          <div className="mb-5">
                            <button
                              type="button"
                              onClick={() => handleCategoryChange('All')}
                              className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#D95D24] hover:bg-[#C24E19] dark:bg-[#E86A33] dark:hover:bg-[#D95D24] text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer"
                            >
                              Filtered by: {selectedCategory} — Show All Categories
                            </button>
                          </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-2xl mx-auto">
                          {[
                            {
                              lang: 'Hindi',
                              label: 'Farming & Inputs',
                              q: 'मुझे अपनी खेती के लिए खाद और बीज की आर्थिक मदद और सालाना सहायता चाहिए',
                              desc: 'PM-KISAN ₹6,000 & Seed Subsidy'
                            },
                            {
                              lang: 'Gujarati',
                              label: 'Small Business Loan',
                              q: 'મારે નાની દુકાન કે વેપાર શરૂ કરવા માટે વગર ગેરંટી 10 લાખ સુધીની મુદ્રા લોન જોઈએ છે',
                              desc: 'Mudra Collateral-Free Loans'
                            },
                            {
                              lang: 'Tamil',
                              label: 'Cashless Healthcare',
                              q: 'ஏழை குடும்பத்திற்கு அரசு மற்றும் தனியார் மருத்துவமனையில் 5 லட்சம் இலவச சிகிச்சை',
                              desc: 'Ayushman Bharat ₹5L Cover'
                            }
                          ].map((ex) => (
                            <button
                              key={ex.label}
                              type="button"
                              onClick={() => {
                                setQuery(ex.q);
                                setSelectedCategory('All');
                                executeSearch(ex.q, 'All');
                              }}
                              className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-[#16181B] hover:bg-[#FFF7ED] dark:hover:bg-[#202228] border border-[#E5E2DC] dark:border-[#2A2D34] hover:border-[#D95D24]/40 dark:hover:border-[#E86A33]/50 text-left transition-all cursor-pointer group"
                            >
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#D95D24] dark:text-[#E86A33]">
                                  {ex.lang}
                                </span>
                                <span className="text-[11px] font-bold text-[#18181B] dark:text-[#F4F4F5] group-hover:text-[#D95D24] dark:group-hover:text-[#E86A33] transition-colors">
                                  {ex.label}
                                </span>
                              </div>
                              <p className="text-xs text-[#3F3F46] dark:text-[#D4D4D8] font-medium line-clamp-1 mb-1">
                                &ldquo;{ex.q}&rdquo;
                              </p>
                              <span className="text-[10px] text-[#71717A] dark:text-[#A1A1AA] block">
                                → {ex.desc}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {searchResponse.results.map((result: SearchResultItem, idx: number) => (
                          <SchemeCard
                            key={result.id}
                            item={result}
                            detectedLanguage={searchResponse.detectedLanguage}
                            isTopResult={idx === 0}
                            isInPacket={packetSchemes.some((s) => s.id === result.id)}
                            isPacketFull={packetSchemes.length >= 3}
                            onTogglePacket={handleTogglePacket}
                            onSelectSimilarScheme={(schemeTitle) => {
                              setQuery(schemeTitle);
                              setSelectedCategory('All');
                              executeSearch(schemeTitle, 'All');
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-12 text-center bg-[#FFFFFF] dark:bg-[#1A1C20] rounded-xl border border-[#E5E2DC] dark:border-[#2A2D34] p-8 transition-colors">
                    <Sparkles className="w-8 h-8 text-[#D95D24] dark:text-[#E86A33] mx-auto mb-2" />
                    <h3 className="text-base font-bold text-[#18181B] dark:text-[#F4F4F5] mb-1">
                      Ready to Search Schemes
                    </h3>
                    <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] max-w-md mx-auto mb-4">
                      Select one of the sample queries above or type what you need in Hindi, Gujarati, Tamil, Marathi, Bengali, Telugu, Kannada, Malayalam, Punjabi, Odia, Urdu, Hinglish, or English.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'browse' && (
            <BrowseAllSchemes
              schemes={allSchemes}
              onSelectQuery={handleBrowseSelectQuery}
            />
          )}

          {activeTab === 'audit' && (
            <ModelAuditTab
              onRefreshSearch={() => {
                if (query.trim()) {
                  executeSearch(query.trim());
                }
              }}
              onTriggerReindex={handleTriggerReindex}
              isReindexing={isReindexing}
            />
          )}
        </main>
      </div>

      {/* Editorial Footer */}
      <Footer
        onNavigateTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onTriggerReindex={handleTriggerReindex}
        isReindexing={isReindexing}
      />

      {/* Citizen Benefit Packet Bottom Drawer */}
      <BenefitPacketDrawer
        schemes={packetSchemes}
        onRemoveScheme={handleRemoveFromPacket}
        onClearPacket={handleClearPacket}
      />

      {/* Floating Bottom-Right Sahayak Chat Popover */}
      <div
        role="dialog"
        aria-label="YojanaSetu Sahayak Chat"
        className={
          isChatOpen
            ? 'fixed bottom-4 sm:bottom-5 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-96 h-[min(74dvh,560px)] rounded-2xl border border-[#E5E2DC] dark:border-[#2A2D34] bg-[#F8F7F4] dark:bg-[#111215] shadow-xl overflow-hidden flex flex-col'
            : 'hidden'
        }
      >
        <SahayakChat
          packetSchemes={packetSchemes}
          onTogglePacket={handleTogglePacket}
          onOpenFinder={handleOpenFinderFromChat}
          onOpenAudit={() => {
            setActiveTab('audit');
            setIsChatOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSyncMode={(mode, dims) => {
            setExecutionMode(mode);
            if (dims) setDimensions(dims);
          }}
          onClose={() => setIsChatOpen(false)}
        />
      </div>

      {/* High-Contrast Prominent Corner Sahayak Chat Launcher */}
      {!isChatOpen && (
        <button
          type="button"
          onClick={() => setIsChatOpen(true)}
          aria-label="Open Sahayak Chat"
          title="Open YojanaSetu Sahayak Chat"
          className="fixed bottom-5 right-5 z-50 h-14 w-14 sm:w-auto sm:px-4 sm:py-2 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white shadow-lg border border-white/35 dark:border-white/20 ring-1 ring-black/10 flex items-center justify-center cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-xl active:translate-y-0 active:scale-95 sahayak-launcher-pulse"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-6 h-6 flex-shrink-0 text-white"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3.5" y="4" width="17" height="13.5" rx="3" />
            <path d="M8 17.5L5.5 20.5V17.5" />
            <circle cx="12" cy="10.75" r="2.1" />
            <path d="M12 6.8v1.1M12 13.6v1.1M8.05 10.75h1.1M14.85 10.75h1.1" />
          </svg>
          <span className="hidden sm:inline-block font-extrabold text-sm text-white tracking-tight ml-2.5 select-none whitespace-nowrap">
            Sahayak Chat
          </span>
          <span className="hidden sm:inline-flex w-2 h-2 rounded-full bg-white ml-1.5 opacity-90 animate-pulse" />
        </button>
      )}
    </div>
  );
}
