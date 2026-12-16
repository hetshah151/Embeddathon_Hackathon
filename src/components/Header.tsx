import React, { useState } from 'react';
import { Sun, Moon, Menu, X } from 'lucide-react';
import type { ExecutionMode } from '../types/scheme.ts';

export type AppTab = 'welcome' | 'search' | 'browse' | 'audit';

interface HeaderProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  executionMode: ExecutionMode;
  dimensions: number;
  totalSchemes: number;
  liveIndexedCount: number;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  executionMode,
  totalSchemes,
  liveIndexedCount,
  isDarkMode,
  onToggleTheme
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAllLiveIndexed =
    executionMode === 'live_param2' && liveIndexedCount === totalSchemes && totalSchemes > 0;
  const schemeCount = totalSchemes || 35;

  const navTabs: Array<{ id: AppTab; label: string }> = [
    { id: 'welcome', label: 'Welcome' },
    { id: 'search', label: 'Scheme Finder' },
    { id: 'browse', label: `${schemeCount} Schemes` },
    { id: 'audit', label: 'Audit & Benchmark' }
  ];

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 dark:bg-[#1A1C20]/95 backdrop-blur-md border-b border-[#E5E2DC] dark:border-[#2A2D34] transition-colors duration-200">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
        {/* Left: Mandala Logo + Brand */}
        <button
          type="button"
          onClick={() => handleSelectTab('welcome')}
          className="flex items-center space-x-2 cursor-pointer select-none flex-shrink-0 text-left"
        >
          <div className="w-8 h-8 rounded-lg bg-[#D95D24] dark:bg-[#E86A33] flex items-center justify-center text-white flex-shrink-0">
            <svg viewBox="0 0 28 28" fill="none" className="w-5 h-5 stroke-current" strokeWidth="1.75">
              <circle cx="14" cy="14" r="10" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx="14" cy="14" r="2.5" fill="#FFFFFF" />
              <path
                d="M14 4v4M14 20v4M4 14h4M20 14h4M6.9 6.9l2.8 2.8M18.3 18.3l2.8 2.8M6.9 21.1l2.8-2.8M18.3 9.7l2.8-2.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span className="font-extrabold text-base sm:text-lg tracking-tight text-[#18181B] dark:text-[#F4F4F5] whitespace-nowrap">
            Yojana<span className="text-[#D95D24] dark:text-[#E86A33]">Setu</span>
          </span>
        </button>

        {/* Center: Clean 4-Tab Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center space-x-1">
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#FFF7ED] dark:bg-[#2A1D15] text-[#D95D24] dark:text-[#E86A33] border border-[#FED7AA] dark:border-[#4D2D1B]'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] hover:bg-[#F8F7F4] dark:hover:bg-[#111215] border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Right: 35/35 Live Badge + Theme Toggle + Mobile Hamburger */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 flex-shrink-0">
          {/* Compact Live Param 2 Status Indicator */}
          <button
            type="button"
            onClick={() => handleSelectTab('audit')}
            title="Inspect Param 2 2048d vectors & audit logs"
            className={`min-h-[34px] flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors whitespace-nowrap tabular-nums ${
              isAllLiveIndexed
                ? 'bg-[#F0FDF4] dark:bg-[#142A1E] text-[#15803D] dark:text-[#4ADE80] border-[#BBF7D0] dark:border-[#1E4D30]'
                : executionMode === 'cached_live_param2'
                ? 'bg-[#FFF7ED] dark:bg-[#2A1D15] text-[#C24E19] dark:text-[#FB923C] border-[#FED7AA] dark:border-[#4D2D1B]'
                : 'bg-[#FFFBEB] dark:bg-[#2A2315] text-[#B45309] dark:text-[#FBBF24] border-[#FDE68A] dark:border-[#4D3F1B]'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full flex-shrink-0 ${
                isAllLiveIndexed
                  ? 'bg-[#15803D] dark:bg-[#4ADE80]'
                  : executionMode === 'cached_live_param2'
                  ? 'bg-[#C24E19] dark:bg-[#FB923C]'
                  : 'bg-[#D97706]'
              }`}
            />
            <span>
              {isAllLiveIndexed
                ? `${schemeCount}/${schemeCount} Live`
                : executionMode === 'cached_live_param2'
                ? `${schemeCount}/${schemeCount} Cached`
                : `${schemeCount}/${schemeCount} Fallback`}
            </span>
          </button>

          {/* Light / Dark Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-9 h-9 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#111215] text-[#52525B] dark:text-[#F4F4F5] hover:text-[#D95D24] dark:hover:text-[#E86A33] transition-colors cursor-pointer"
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-[#FBBF24]" />
            ) : (
              <Moon className="w-4 h-4 text-[#52525B]" />
            )}
          </button>

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden w-9 h-9 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#111215] text-[#18181B] dark:text-[#F4F4F5] hover:text-[#D95D24] dark:hover:text-[#E86A33] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[#E5E2DC] dark:border-[#2A2D34] bg-[#FFFFFF] dark:bg-[#1A1C20] px-3 py-2.5 space-y-1"
        >
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-left text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                  isActive
                    ? 'bg-[#FFF7ED] dark:bg-[#2A1D15] text-[#D95D24] dark:text-[#E86A33] border border-[#FED7AA] dark:border-[#4D2D1B]'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F8F7F4] dark:hover:bg-[#111215] border border-transparent'
                }`}
              >
                <span>{tab.label}</span>
                {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#D95D24] dark:bg-[#E86A33]" />}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
