import React from 'react';
import { ArrowRight, Moon, RefreshCw, Sun, Upload } from 'lucide-react';

export type ActivePage = 'home' | 'schedule' | 'years' | 'data';
export type ThemeMode = 'dark' | 'light';

interface HeaderProps {
  activePage: ActivePage;
  onChangePage: (page: ActivePage) => void;
  hasData: boolean;
  isGenerating: boolean;
  onGenerate: () => void;
  onOpenUpload: () => void;
  conflictCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activePage,
  onChangePage,
  hasData,
  isGenerating,
  onGenerate,
  onOpenUpload,
  conflictCount,
  theme,
  onToggleTheme
}) => {
  const navItems: { key: ActivePage; label: string }[] = [
    { key: 'home', label: 'Home' },
    { key: 'schedule', label: 'Schedule' },
    { key: 'years', label: 'Classes by Year' },
    { key: 'data', label: conflictCount > 0 ? `Data & Audit (${conflictCount})` : 'Data & Audit' }
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#D2DAE6] bg-[#E8ECF2]/95 backdrop-blur-md transition-colors duration-200 dark:border-[#1D202B] dark:bg-[#030305]/95">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onChangePage('home')}
          className="shrink-0 whitespace-nowrap font-['Outfit'] text-lg font-bold tracking-tight transition-opacity hover:opacity-85"
        >
          <span className="text-[#0077B6] dark:text-[#38B6FF]">TimeTable</span>{' '}
          <span className="text-[#D8116D] dark:text-[#FF1F8E]">Studio</span>
        </button>

        {/* Zone 2: Right-aligned single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="ml-auto flex items-center gap-6 overflow-x-auto"
        >
          {navItems.map(item => {
            const isActive = activePage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onChangePage(item.key)}
                className={`relative shrink-0 whitespace-nowrap py-5 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'text-[#090A0F] dark:text-[#F5F7FA]'
                    : 'text-[#4F5969] hover:text-[#090A0F] dark:text-[#8D95A5] dark:hover:text-[#F5F7FA]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-[2px] ${
                      item.key === 'data' && conflictCount > 0
                        ? 'bg-[#D8116D] dark:bg-[#FF1F8E]'
                        : 'bg-[#0077B6] dark:bg-[#38B6FF]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle + Contextual Primary Action */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#C6D0DF] bg-white px-3.5 text-xs font-medium text-[#090A0F] transition-colors duration-150 hover:border-[#0077B6] hover:text-[#0077B6] dark:border-[#282C3B] dark:bg-[#0A0B0F] dark:text-[#F5F7FA] dark:hover:border-[#38B6FF] dark:hover:text-[#38B6FF]"
          >
            {theme === 'dark' ? (
              <>
                <Sun size={14} className="text-[#38B6FF]" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon size={14} className="text-[#D8116D]" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          {!hasData ? (
            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#0077B6] px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#005F92] dark:bg-[#38B6FF] dark:text-[#030305] dark:hover:bg-[#5EC5FF]"
            >
              <Upload size={15} />
              <span>Import Excel</span>
            </button>
          ) : activePage === 'home' ? (
            <button
              type="button"
              onClick={() => onChangePage('schedule')}
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#0077B6] px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#005F92] dark:bg-[#38B6FF] dark:text-[#030305] dark:hover:bg-[#5EC5FF]"
            >
              <span>Open Schedule</span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onGenerate}
              disabled={isGenerating}
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0077B6] px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#005F92] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#38B6FF] dark:text-[#030305] dark:hover:bg-[#5EC5FF]"
            >
              <RefreshCw size={15} className={isGenerating ? 'animate-spin' : ''} />
              <span>{isGenerating ? 'Generating...' : 'Generate'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
