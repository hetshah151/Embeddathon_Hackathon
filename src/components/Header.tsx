import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Search, 
  BookOpen, 
  Menu, 
  X, 
  Home, 
  Sun, 
  Moon, 
  ChevronRight,
  Database
} from 'lucide-react';
import type { ExecutionMode } from '../types/scheme.ts';

interface HeaderProps {
  activeTab: 'welcome' | 'search' | 'browse' | 'audit';
  setActiveTab: (tab: 'welcome' | 'search' | 'browse' | 'audit') => void;
  executionMode: ExecutionMode;
  dimensions: number;
  totalSchemes: number;
  liveIndexedCount: number;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

const NAV_ITEMS = [
  { id: 'welcome', label: 'Welcome', icon: Home },
  { id: 'search', label: 'Finder', icon: Search },
  { id: 'browse', label: '35 Schemes', icon: BookOpen },
  { id: 'audit', label: 'Audit', icon: ShieldCheck }
] as const;

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  executionMode,
  totalSchemes,
  liveIndexedCount,
  isDarkMode,
  onToggleTheme
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isAllLiveIndexed = executionMode === 'live_param2' && liveIndexedCount === totalSchemes && totalSchemes > 0;

  const handleNavClick = (tab: 'welcome' | 'search' | 'browse' | 'audit') => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FFFFFF] dark:bg-[#1A1C20] border-b border-[#E5E2DC] dark:border-[#2A2D34] shadow-[0_1px_3px_rgba(0,0,0,0.02)] transition-colors duration-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand Emblem & Single-Line Title */}
          <div 
            className="flex items-center space-x-2.5 cursor-pointer select-none flex-shrink-0" 
            onClick={() => handleNavClick('welcome')}
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#D95D24] dark:bg-[#E86A33] flex items-center justify-center text-white shadow-xs flex-shrink-0 transition-transform hover:scale-105 duration-200">
              <svg viewBox="0 0 28 28" fill="none" className="w-5 h-5 sm:w-6 sm:h-6 stroke-current" strokeWidth="1.75">
                <circle cx="14" cy="14" r="10" stroke="#FFFFFF" strokeWidth="1.5" />
                <circle cx="14" cy="14" r="2.5" fill="#FFFFFF" />
                <path d="M14 4v4M14 20v4M4 14h4M20 14h4M6.9 6.9l2.8 2.8M18.3 18.3l2.8 2.8M6.9 21.1l2.8-2.8M18.3 9.7l2.8-2.8" strokeLinecap="round" />
              </svg>
            </div>
            <div className="leading-none">
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                  Yojana<span className="text-[#D95D24] dark:text-[#E86A33]">Setu</span>
                </span>
                <span className="text-[9px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded bg-[#F8F7F4] dark:bg-[#111215] text-[#52525B] dark:text-[#A1A1AA] border border-[#E5E2DC] dark:border-[#2A2D34]">
                  BHARATGEN
                </span>
              </div>
              <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] hidden lg:block whitespace-nowrap mt-0.5">
                Multilingual Welfare Finder • Param 2 Embedding
              </p>
            </div>
          </div>

          {/* Desktop Navigation Tabs: Sleek Pill Container with Sliding State */}
          <nav 
            role="tablist"
            className="hidden md:flex items-center bg-[#F4F2EE] dark:bg-[#111215] p-1 rounded-full border border-[#E5E2DC] dark:border-[#2A2D34] shadow-xs relative flex-shrink-0"
          >
            {NAV_ITEMS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleNavClick(tab.id)}
                  className={`relative flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300 select-none cursor-pointer ${
                    isActive
                      ? 'bg-[#FFFFFF] dark:bg-[#1A1C20] text-[#D95D24] dark:text-[#E86A33] shadow-xs scale-[1.02]'
                      : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:-translate-y-0.5'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 transition-colors ${
                    isActive 
                      ? 'text-[#D95D24] dark:text-[#E86A33]' 
                      : 'text-[#71717A] dark:text-[#A1A1AA]'
                  }`} />
                  <span>{tab.id === 'browse' ? `${totalSchemes || 35} Schemes` : tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Desktop Top-Right Controls: Live Pulse Indicator + Theme Toggle */}
          <div className="flex items-center space-x-2 flex-shrink-0">
            {/* Compact Live Pulse Indicator */}
            <div
              onClick={() => handleNavClick('audit')}
              role="button"
              tabIndex={0}
              title="Click to inspect Param 2 2048d vectors and model audit ledger"
              className={`hidden sm:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer select-none transition-all duration-200 hover:shadow-xs ${
                isAllLiveIndexed
                  ? 'bg-[#F0FDF4] dark:bg-[#142A1E] text-[#15803D] dark:text-[#4ADE80] border-[#BBF7D0] dark:border-[#1E4D30]'
                  : executionMode === 'cached_live_param2'
                  ? 'bg-[#FFF7ED] dark:bg-[#2A1D15] text-[#C24E19] dark:text-[#FB923C] border-[#FED7AA] dark:border-[#4D2D1B]'
                  : 'bg-[#FFFBEB] dark:bg-[#2A2315] text-[#B45309] dark:text-[#FBBF24] border-[#FDE68A] dark:border-[#4D3F1B]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isAllLiveIndexed
                    ? 'bg-[#15803D] dark:bg-[#4ADE80] animate-pulse'
                    : executionMode === 'cached_live_param2'
                    ? 'bg-[#C24E19] dark:bg-[#FB923C]'
                    : 'bg-[#D97706]'
                }`}
              />
              <span className="whitespace-nowrap">
                {isAllLiveIndexed
                  ? `${totalSchemes}/${totalSchemes} Live (2048d)`
                  : executionMode === 'cached_live_param2'
                  ? 'Cached Live (2048d)'
                  : `${totalSchemes}/${totalSchemes} Fallback`}
              </span>
            </div>

            {/* Crisp Light / Dark Mode Toggle Button */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="w-9 h-9 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl border border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#111215] text-[#52525B] dark:text-[#F4F4F5] hover:text-[#D95D24] dark:hover:text-[#E86A33] hover:border-[#D95D24]/40 dark:hover:border-[#E86A33]/40 transition-all duration-200 cursor-pointer shadow-xs active:scale-95"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-[#FBBF24] transition-transform duration-300 hover:rotate-45" />
              ) : (
                <Moon className="w-4 h-4 text-[#52525B] transition-transform duration-300 hover:-rotate-12" />
              )}
            </button>

            {/* Mobile Hamburger Button */}
            <div className="flex md:hidden">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle navigation menu"
                className="w-9 h-9 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl border border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#111215] text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#F8F7F4] dark:hover:bg-[#1A1C20] transition-colors"
              >
                {isMobileMenuOpen ? (
                  <X className="w-4 h-4 text-[#D95D24] dark:text-[#E86A33]" />
                ) : (
                  <Menu className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#1A1C20] px-4 py-4 space-y-3 animate-in slide-in-from-top-2 duration-150">
            <div className="space-y-1">
              {NAV_ITEMS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleNavClick(tab.id)}
                    className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-[#FFF7ED] dark:bg-[#2A1D15] text-[#D95D24] dark:text-[#E86A33] border border-[#FFEDD5] dark:border-[#4D2D1B]'
                        : 'text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#F8F7F4] dark:hover:bg-[#111215]'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{tab.id === 'browse' ? `${totalSchemes || 35} Schemes Directory` : tab.label}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-40" />
                  </button>
                );
              })}
            </div>

            {/* Mobile Drawer Footer: Live Status & Model Spec */}
            <div className="pt-3 border-t border-[#F4F2EE] dark:border-[#2A2D34] flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center space-x-1.5 text-[#52525B] dark:text-[#A1A1AA]">
                <Database className="w-3.5 h-3.5 text-[#D95D24] dark:text-[#E86A33]" />
                <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {isAllLiveIndexed
                    ? `${totalSchemes}/${totalSchemes} Live (2048d)`
                    : `${totalSchemes} Schemes (2048d)`}
                </span>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg border border-[#E5E2DC] dark:border-[#2A2D34] bg-[#F8F7F4] dark:bg-[#111215] text-[11px] font-semibold text-[#18181B] dark:text-[#F4F4F5]"
              >
                {isDarkMode ? <Sun className="w-3 h-3 text-[#FBBF24]" /> : <Moon className="w-3 h-3" />}
                <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
