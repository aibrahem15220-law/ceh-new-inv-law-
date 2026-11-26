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
  { id: 'conference', label: 'تعليقات المؤتمر الصحفي' },
];

export function Header({
  activeTab,
  onTabChange,
  onGoHome,
  onToggleSidebar,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4 lg:px-6">
        {/* Zone 1: Brand + Mobile Drawer Trigger */}
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3 md:flex-initial">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="فتح فهرس المواد المعدلة"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-[#102742] transition-colors hover:bg-slate-50 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            data-testid="go-home-btn"
            title="العودة إلى الصفحة الرئيسية"
            aria-label="العودة إلى الصفحة الرئيسية"
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-right focus:outline-none sm:gap-2.5"
          >
            <CehLogo size={36} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="font-display truncate text-xs font-bold leading-tight text-[#102742] sm:text-base">
                تعديلات لائحة قانون الشركات 159
              </div>
              <div className="hidden truncate text-[11px] font-medium text-slate-500 sm:block">
                بيت الخبرة الاستشاري CEH · قرار 457 لسنة 2026
              </div>
            </div>
          </button>
        </div>

        {/* Zone 2: Single-line Primary Navigation */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden h-full items-center gap-1 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative flex h-full shrink-0 items-center whitespace-nowrap px-3.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-[#102742]'
                    : 'text-slate-600 hover:text-[#102742]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-2 bottom-0 h-[2px] bg-[#102742]" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Mobile Tab Bar (below md) */}
      <div className="flex items-center border-t border-slate-200 bg-white px-1 md:hidden">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`relative min-w-0 flex-1 truncate px-1 py-2.5 text-center text-[11px] font-semibold transition-colors ${
                isActive ? 'text-[#102742]' : 'text-slate-500'
              }`}
            >
              {item.label}
              {isActive && (
                <span className="absolute inset-x-2 bottom-0 h-[2px] bg-[#102742]" />
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
}
