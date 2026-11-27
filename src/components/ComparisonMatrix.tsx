import { ArrowUpLeft, Printer, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CATEGORY_LABELS, CHANGE_TYPE_LABELS } from '../data/amendments';
import type { AmendmentCategory, LegalAmendment } from '../types/legal';
import { filterAmendments } from '../utils/legalSearch';

interface ComparisonMatrixProps {
  amendments: LegalAmendment[];
  onOpenInAssistant: (item: LegalAmendment) => void;
}

const CATEGORIES: AmendmentCategory[] = [
  'all',
  'incorporation',
  'capital',
  'governance',
  'restructuring',
  'conference',
];

export function ComparisonMatrix({
  amendments,
  onOpenInAssistant,
}: ComparisonMatrixProps) {
  const [category, setCategory] = useState<AmendmentCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = useMemo(
    () => filterAmendments(amendments, category, searchTerm),
    [amendments, category, searchTerm]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Header & Controls */}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#2c5d8a]">
              جدول المقارنة التشريعية الكامل · قبل التعديل وبعد التعديل
            </p>
            <h1 className="font-display mt-1 text-xl font-bold text-[#102742]">
              مقارنة نصوص قرار 96 لسنة 1982 مقابل قرار 457 لسنة 2026
            </h1>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              عرض {filtered.length} من إجمالي {amendments.length} مادة وبندًا تشريعيًا ومؤتمريًا
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 text-xs font-semibold text-[#102742] transition-colors hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            <span>طباعة / حفظ PDF</span>
          </button>
        </div>

        {/* Search & Filter Controls */}
        <div className="no-print mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              maxLength={200}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="تصفية الجدول برقم المادة أو موضوع التعديل..."
              aria-label="تصفية جدول المقارنة"
              className="w-full rounded-md border border-slate-200 bg-[#f8fafc] py-2 pr-9 pl-8 text-xs text-[#102033] placeholder:text-slate-400 focus:border-[#102742] focus:bg-white focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="مسح التصفية"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => {
              const isActive = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#2B4F6C] text-white'
                      : 'border border-[#D8E4EF] bg-white text-[#4E6275] hover:border-[#5A93BE] hover:bg-[#EBF3FA] hover:text-[#2B4F6C]'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Comparison Rows */}
      <div className="mt-5 space-y-4" data-testid="comparison-matrix-list">
        {filtered.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
            لا توجد بنود مطابقة لمعايير التصفية الحالية.
          </div>
        ) : (
          filtered.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-lg border border-slate-200 bg-white break-inside-avoid"
            >
              {/* Row Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E1EBF3] bg-[#F4F7FA] px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#4E6275]">
                    <span className="font-bold text-[#2B4F6C] tabular-nums">
                      {item.btnLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{CHANGE_TYPE_LABELS[item.changeType]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{CATEGORY_LABELS[item.category]}</span>
                  </div>
                  <h2 className="font-display mt-0.5 text-sm font-bold text-[#161E26] sm:text-base">
                    {item.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenInAssistant(item)}
                  className="no-print inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-[#D8E4EF] bg-white px-3 text-xs font-semibold text-[#2B4F6C] transition-colors hover:border-[#5A93BE] hover:bg-[#EBF3FA]"
                >
                  <span>عرض في المساعد</span>
                  <ArrowUpLeft className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Two-column Before / After Text */}
              <div className="grid grid-cols-1 divide-y divide-slate-200 md:grid-cols-2 md:divide-x md:divide-x-reverse md:divide-y-0">
                <div className="flex flex-col">
                  <div className="border-b border-rose-200/70 bg-[#fdf5f4] px-4 py-2 text-xs">
                    <span className="font-display font-bold text-[#8c2d2d]">قبل التعديل</span>
                    <span className="mx-1.5 text-slate-300">·</span>
                    <span className="text-slate-600">{item.beforeSource}</span>
                  </div>
                  <div className="p-4 text-sm leading-7 text-slate-800 whitespace-pre-line">
                    {item.beforeText}
                  </div>
                </div>

                <div className="flex flex-col">
                  <div className="border-b border-emerald-200/70 bg-[#f2f9f5] px-4 py-2 text-xs">
                    <span className="font-display font-bold text-[#14593c]">بعد التعديل</span>
                    <span className="mx-1.5 text-slate-300">·</span>
                    <span className="text-slate-600">{item.afterSource}</span>
                  </div>
                  <div className="p-4 text-sm leading-7 text-[#102033] whitespace-pre-line">
                    {item.afterText}
                  </div>
                </div>
              </div>

              {/* Conference Note Strip */}
              {item.conferenceComment && (
                <div className="border-t border-slate-200 bg-[#f4f7fb] px-4 py-2.5 text-xs leading-6 text-slate-700">
                  <strong className="text-[#102742]">تعليق المؤتمر: </strong>
                  {item.conferenceComment}
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
