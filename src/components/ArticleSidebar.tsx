import { Search, X } from 'lucide-react';
import { CATEGORY_LABELS, CHANGE_TYPE_LABELS } from '../data/amendments';
import type { AmendmentCategory, LegalAmendment } from '../types/legal';

interface ArticleSidebarProps {
  amendments: LegalAmendment[];
  totalCount: number;
  selectedId: string | null;
  category: AmendmentCategory;
  searchTerm: string;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onCategoryChange: (category: AmendmentCategory) => void;
  onSearchChange: (term: string) => void;
  onSelectArticle: (item: LegalAmendment) => void;
}

const CATEGORIES: AmendmentCategory[] = [
  'all',
  'incorporation',
  'capital',
  'governance',
  'restructuring',
  'conference',
];

export function ArticleSidebar({
  amendments,
  totalCount,
  selectedId,
  category,
  searchTerm,
  isOpenMobile,
  onCloseMobile,
  onCategoryChange,
  onSearchChange,
  onSelectArticle,
}: ArticleSidebarProps) {
  const sidebarBody = (
    <div className="flex h-full flex-col bg-white">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
        <div>
          <h2 className="font-display text-sm font-bold text-[#102742]">
            فهرس المواد والبنود المعدلة
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {amendments.length} من أصل {totalCount} بندًا · قرار 457 لسنة 2026
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="إغلاق الفهرس"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Live Search */}
      <div className="border-b border-slate-200 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            maxLength={200}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث برقم المادة أو الكلمة (مثال: 26، السندات)..."
            aria-label="بحث في فهرس المواد"
            className="w-full rounded-md border border-slate-200 bg-[#f8fafc] py-2 pr-9 pl-8 text-xs text-[#102033] placeholder:text-slate-400 focus:border-[#2c5d8a] focus:bg-white focus:outline-none"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="مسح البحث"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-2.5 grid grid-cols-2 gap-1">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`truncate rounded-md px-2 py-1.5 text-right text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#2B4F6C] text-white'
                    : 'bg-[#F4F7FA] text-[#4E6275] hover:bg-[#EBF3FA] hover:text-[#2B4F6C]'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Article Index */}
      <div
        className="legal-scroll flex-1 overflow-y-auto divide-y divide-slate-100"
        data-testid="sidebar-article-list"
      >
        {amendments.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-slate-500">
            لا توجد مواد مطابقة لعبارة البحث الحالية.
          </div>
        ) : (
          amendments.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`sidebar-item-${item.id}`}
                onClick={() => {
                  onSelectArticle(item);
                  onCloseMobile();
                }}
                className={`flex w-full items-start justify-between gap-2 px-4 py-2.5 text-right transition-colors ${
                  isSelected
                    ? 'bg-[#EBF3FA] text-[#161E26]'
                    : 'bg-white text-[#3A4D5F] hover:bg-[#F4F7FA]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-xs font-bold tabular-nums ${
                        isSelected ? 'text-[#2B4F6C]' : 'text-[#5A93BE]'
                      }`}
                    >
                      {item.btnLabel}
                    </span>
                    <span className="text-[11px] text-[#C5D6E6]">·</span>
                    <span className="truncate text-[11px] text-[#5B6F82]">
                      {CHANGE_TYPE_LABELS[item.changeType]}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-xs leading-relaxed text-[#3A4D5F]">
                    {item.title.replace(/^مادة\s*\([^)]+\)\s*[—-]\s*/, '')}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Reference Footer */}
      <div className="border-t border-[#E1EBF3] bg-[#F4F7FA] px-4 py-2.5 text-[11px] leading-relaxed text-[#4E6275]">
        المصادر المعتمدة: الوقائع المصرية ع 263 (تابع) 2026 · قرار 96 لسنة 1982 · المؤتمر الصحفي
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Right Rail */}
      <aside className="no-print hidden w-[308px] shrink-0 border-l border-[#E1EBF3] bg-white lg:block">
        <div className="sticky top-[76px] h-[calc(100vh-76px)]">{sidebarBody}</div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {isOpenMobile && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-[300px] max-w-[85vw] flex-col border-l border-slate-200 bg-white shadow-xl">
            {sidebarBody}
          </div>
        </div>
      )}
    </>
  );
}
