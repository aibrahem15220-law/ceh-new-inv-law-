import { ArrowUpLeft } from 'lucide-react';
import { AMENDMENTS } from '../data/amendments';
import { CONFERENCE_HIGHLIGHTS } from '../data/conference';
import type { LegalAmendment } from '../types/legal';

interface ConferenceViewProps {
  onSelectArticleById: (id: string) => void;
}

export function ConferenceView({ onSelectArticleById }: ConferenceViewProps) {
  const amendmentMap = new Map<string, LegalAmendment>(
    AMENDMENTS.map((a) => [a.id, a])
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Section Heading */}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <p className="text-xs font-semibold text-[#2c5d8a]">
          التصريحات الرسمية · المؤتمر الصحفي بمجلس الوزراء (25 نوفمبر 2026)
        </p>
        <h1 className="font-display mt-1 text-xl font-bold text-[#102742]">
          تعليقات المؤتمر الصحفي لتعديلات لائحة قانون الشركات 159 لسنة 1981
        </h1>
        <p className="mt-1.5 text-sm leading-7 text-slate-600">
          ملخص التصريحات والتوضيحات العملية الواردة في المؤتمر الصحفي لإعلان حزمة قرار وزير الاستثمار
          رقم 457 لسنة 2026، مع ربط مباشر بكل مادة لعرض نصها الكامل قبل التعديل وبعد التعديل.
        </p>
      </div>

      {/* Speaker Commentary Highlights */}
      <div className="mt-6 space-y-4" data-testid="conference-highlights-list">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#102742]">
            أبرز ما ورد في كلمات وتعليقات المؤتمر الصحفي
          </h2>
          <span className="text-xs text-slate-500">
            اضغط على أي مادة لعرض نصها قبل وبعد التعديل
          </span>
        </div>

        {CONFERENCE_HIGHLIGHTS.map((highlight) => (
          <section
            key={highlight.id}
            className="rounded-lg border border-slate-200 bg-white p-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#102742]">
                  {highlight.speaker}
                </h3>
                <p className="text-xs font-medium text-[#2c5d8a]">
                  {highlight.role}
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {highlight.theme}
              </span>
            </div>

            <ul className="mt-3.5 space-y-2 text-sm leading-7 text-slate-700">
              {highlight.points.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#102742]"
                  />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
              <span className="text-xs font-semibold text-slate-500">
                المواد والبنود المرتبطة:
              </span>
              {highlight.relatedIds.map((id) => {
                const item = amendmentMap.get(id);
                if (!item) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectArticleById(id)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-[#f8fafc] px-2.5 py-1 text-xs font-semibold text-[#102742] transition-colors hover:border-[#2c5d8a] hover:bg-[#edf3f9]"
                  >
                    <span>{item.btnLabel}</span>
                    <ArrowUpLeft className="h-3 w-3 text-[#2c5d8a]" />
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
