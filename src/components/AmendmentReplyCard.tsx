import { Check, Copy, ExternalLink, MessageSquareText, Square, Volume2 } from 'lucide-react';
import { useState } from 'react';
import {
  CABINET_CONFERENCE_VIDEO_URL,
  CATEGORY_LABELS,
  CHANGE_TYPE_LABELS,
} from '../data/amendments';
import type { LegalAmendment } from '../types/legal';
import { formatAmendmentForCopy } from '../utils/legalSearch';

interface AmendmentReplyCardProps {
  amendment: LegalAmendment;
  isSpeaking: boolean;
  onSpeak: (amendment: LegalAmendment) => void;
  onStopSpeak: () => void;
  onOpenConferenceTab?: () => void;
}

export function AmendmentReplyCard({
  amendment,
  isSpeaking,
  onSpeak,
  onStopSpeak,
  onOpenConferenceTab,
}: AmendmentReplyCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatAmendmentForCopy(amendment));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  return (
    <article
      data-testid={`amendment-card-${amendment.id}`}
      className="overflow-hidden rounded-lg border border-[#D8E4EF] bg-white"
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E1EBF3] bg-[#F4F7FA] px-4 py-3.5 sm:px-5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[#4E6275]">
            <span className="font-bold text-[#2B4F6C] tabular-nums">
              {amendment.btnLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{CHANGE_TYPE_LABELS[amendment.changeType]}</span>
            <span aria-hidden="true">·</span>
            <span>{CATEGORY_LABELS[amendment.category]}</span>
          </div>
          <h3 className="font-display mt-1 text-base font-bold leading-snug text-[#161E26] sm:text-lg">
            {amendment.title}
          </h3>
        </div>

        <div className="no-print flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => (isSpeaking ? onStopSpeak() : onSpeak(amendment))}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors ${
              isSpeaking
                ? 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100'
                : 'border-[#D8E4EF] bg-white text-[#2B4F6C] hover:border-[#5A93BE] hover:bg-[#EBF3FA]'
            }`}
          >
            {isSpeaking ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>إيقاف</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                <span>استماع</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#102742]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                <span className="text-emerald-700">تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>نسخ المقارنة</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Side-by-Side Before & After Columns */}
      <div className="grid grid-cols-1 divide-y divide-slate-200 md:grid-cols-2 md:divide-x md:divide-x-reverse md:divide-y-0">
        {/* Before Amendment Column */}
        <section aria-label="قبل التعديل" className="flex flex-col bg-white">
          <div className="border-b border-rose-200/70 bg-[#fdf5f4] px-4 py-2.5 sm:px-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-xs font-bold text-[#8c2d2d]">
                قبل التعديل
              </span>
              <span className="text-[11px] font-medium text-rose-900/70">
                النص السابق (قرار 96 / 1982)
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-600">
              {amendment.beforeSource}
            </p>
          </div>
          <div className="flex-1 px-4 py-4 text-sm leading-7 text-slate-800 whitespace-pre-line sm:px-5">
            {amendment.beforeText}
          </div>
        </section>

        {/* After Amendment Column */}
        <section aria-label="بعد التعديل" className="flex flex-col bg-white">
          <div className="border-b border-emerald-200/70 bg-[#f2f9f5] px-4 py-2.5 sm:px-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-xs font-bold text-[#14593c]">
                بعد التعديل
              </span>
              <span className="text-[11px] font-medium text-emerald-900/70">
                النص المعدل (قرار 457 / 2026)
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-600">
              {amendment.afterSource}
            </p>
          </div>
          <div className="flex-1 px-4 py-4 text-sm leading-7 text-[#102033] whitespace-pre-line sm:px-5">
            {amendment.afterText}
          </div>
        </section>
      </div>

      {/* Key Changes Summary */}
      <div className="border-t border-[#E1EBF3] bg-[#F4F7FA] px-4 py-3.5 sm:px-5">
        <h4 className="font-display text-xs font-bold text-[#2B4F6C]">
          أبرز أوجه التعديل والأثر العملي
        </h4>
        <ul className="mt-2 space-y-1.5 text-sm leading-6 text-[#3A4D5F]">
          {amendment.summary.map((point, index) => (
            <li key={index} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5A93BE]"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Conference Commentary Block */}
      {amendment.conferenceComment && (
        <div className="border-t border-[#E1EBF3] bg-[#EBF3FA]/70 px-4 py-3.5 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#2B4F6C]">
              <MessageSquareText className="h-4 w-4 text-[#5A93BE]" />
              <span>تعليقات المؤتمر الصحفي</span>
            </div>
            <div className="no-print flex flex-wrap items-center gap-3 text-xs">
              {onOpenConferenceTab && (
                <button
                  type="button"
                  onClick={onOpenConferenceTab}
                  className="font-semibold text-[#2B4F6C] underline-offset-2 hover:underline"
                >
                  كافة تعليقات المؤتمر
                </button>
              )}
              <a
                href={CABINET_CONFERENCE_VIDEO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-slate-600 underline-offset-2 hover:text-[#102742] hover:underline"
              >
                <span>تسجيل المؤتمر الرسمي</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
          <p className="mt-2 text-sm leading-7 text-slate-700">
            {amendment.conferenceComment}
          </p>
        </div>
      )}
    </article>
  );
}
