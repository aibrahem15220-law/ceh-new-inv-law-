import { Menu } from 'lucide-react';
import type { ActiveTab } from '../types/legal';
import { CehLogo } from './CehLogo';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onGoHome: () => void;
  onToggleSidebar: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'assistant', label: 'المساعد التفاعلي' },
  { id: 'comparison', label: 'جدول المقارنة الشامل' },
  { id: 'conference', label: 'تعليقات المؤتمر' },
];

export function Header({
  activeTab,
  onTabChange,
  onGoHome,
  onToggleSidebar,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E1EBF3] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 md:h-[76px] lg:px-8">
        {/* Zone 1: Official CEH Seal + Single-Line Brand Wordmark */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="فتح فهرس المواد المعدلة"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#D8E4EF] bg-white text-[#2B4F6C] transition-colors hover:bg-[#F4F7FA] sm:h-10 sm:w-10 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            data-testid="go-home-btn"
            title="العودة إلى الصفحة الرئيسية"
            aria-label="العودة إلى الصفحة الرئيسية"
            className="flex min-w-0 cursor-pointer items-center gap-2.5 text-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A93BE] sm:gap-3"
          >
            <CehLogo
              size={44}
              className="shrink-0 ring-1 ring-[#8FC3E8]/60"
            />
            <span className="font-display truncate whitespace-nowrap text-[15px] font-bold tracking-tight text-[#161E26] sm:text-lg">
              بيت الخبرة الاستشاري
            </span>
          </button>
        </div>

        {/* Zone 2: Clean Single-Line Navigation (mrf.sa style) */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden h-full items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`font-display relative flex h-full shrink-0 items-center whitespace-nowrap text-[15px] font-semibold transition-colors ${
                  isActive
                    ? 'text-[#2B4F6C]'
                    : 'text-[#3A4D5F] hover:text-[#2B4F6C]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#5A93BE]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action Button (mrf.sa rectangular accent CTA in CEH Sky Blue) */}
        <div className="hidden shrink-0 items-center sm:flex">
          <button
            type="button"
            onClick={() =>
              activeTab === 'comparison'
                ? onTabChange('assistant')
                : onTabChange('comparison')
            }
            className="font-display inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-[#5A93BE] px-4 text-xs font-bold text-white transition-colors hover:bg-[#2B4F6C] sm:px-5 sm:text-sm"
          >
            {activeTab === 'comparison' ? 'المساعد القانوني' : 'جدول المواد (42)'}
          </button>
        </div>
      </div>

      {/* Mobile Tab Bar (below md) */}
      <div className="flex items-center border-t border-[#E1EBF3] bg-white px-2 md:hidden">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`font-display relative min-w-0 flex-1 truncate px-1 py-2.5 text-center text-xs font-semibold transition-colors ${
                isActive ? 'text-[#2B4F6C]' : 'text-[#5B6F82]'
              }`}
            >
              {item.label}
              {isActive && (
                <span className="absolute inset-x-2 bottom-0 h-[2px] bg-[#5A93BE]" />
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
}
