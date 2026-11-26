import type { AmendmentCategory, LegalAmendment } from '../types/legal';

export const REPEALED_ARTICLE_NUMBERS = [
  '11',
  '49',
  '50',
  '51',
  '52',
  '53',
  '54',
  '55',
  '56',
  '57',
  '58',
];

const STOP_WORDS = new Set([
  'ماده',
  'الماده',
  'تعديل',
  'تعديلات',
  'قرار',
  'قانون',
  'في',
  'عن',
  'ما',
  'هو',
  'هي',
  'ايه',
  'عايز',
  'قبل',
  'بعد',
  'التعديل',
  'نص',
  'مقارنه',
  'مقارنة',
  'اشرح',
  'شرح',
]);

export function normalizeArabic(str: string): string {
  return str
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .trim()
    .toLowerCase();
}

export type LegalSearchResult =
  | { kind: 'matches'; items: LegalAmendment[] }
  | { kind: 'not_amended'; articleNumber: string }
  | { kind: 'general' };

export function searchAmendments(
  rawQuery: string,
  amendments: LegalAmendment[]
): LegalSearchResult {
  const q = normalizeArabic(rawQuery);
  if (!q) {
    return { kind: 'general' };
  }

  // 1. Direct ID or button label match
  const byDirect = amendments.find(
    (a) =>
      normalizeArabic(a.id) === q ||
      normalizeArabic(a.btnLabel) === q ||
      normalizeArabic(a.title) === q
  );
  if (byDirect) {
    return { kind: 'matches', items: [byDirect] };
  }

  // 2. Specific bis / mukarrar article resolution
  if (q.includes('299') && (q.includes('12') || q.includes('تظلم'))) {
    const item = amendments.find((a) => a.id === '299م12');
    if (item) return { kind: 'matches', items: [item] };
  }
  if (q.includes('299') && (q.includes('1') || q.includes('مكرر') || q.includes('تقسيم'))) {
    const item = amendments.find((a) => a.id === '299م1');
    if (item) return { kind: 'matches', items: [item] };
  }
  if (q.includes('203') && (q.includes('مكرر') || q.includes('مجاني') || q.includes('منصه'))) {
    const item = amendments.find((a) => a.id === '203م');
    if (item) return { kind: 'matches', items: [item] };
  }
  if (q.includes('189')) {
    const item = amendments.find((a) => a.id === '189م');
    if (item) return { kind: 'matches', items: [item] };
  }
  if (q.includes('ملحق') && q.includes('6')) {
    const item = amendments.find((a) => a.id === 'annex6');
    if (item) return { kind: 'matches', items: [item] };
  }
  if (q.includes('ملحق') && q.includes('3')) {
    const item = amendments.find((a) => a.id === 'repeals');
    if (item) return { kind: 'matches', items: [item] };
  }

  // 3. Standalone article number lookup (excluding law/decree reference numbers)
  const stripped = q.replace(/\b(457|2026|159|1981|96|1982|263|25|18|2019|93|2000)\b/g, ' ');
  const numMatch = stripped.match(/(?:ماده|الماده|article|art\.?)?\s*(\d{1,3})\b/);
  if (numMatch) {
    const num = numMatch[1];
    const exactNum = amendments.find((a) => a.id === num);
    if (exactNum) {
      return { kind: 'matches', items: [exactNum] };
    }
    if (REPEALED_ARTICLE_NUMBERS.includes(num)) {
      const repeals = amendments.find((a) => a.id === 'repeals');
      if (repeals) return { kind: 'matches', items: [repeals] };
    }
    // Check if the query also matched strong topical keywords (e.g., "50%", "3 ايام", "5%")
    const isPercentOrUnit =
      q.includes('%') ||
      q.includes('يوم') ||
      q.includes('ايام') ||
      q.includes('سنو') ||
      q.includes('شهر') ||
      q.includes('اشهر') ||
      q.includes('مليون') ||
      q.includes('بند') ||
      q.includes('تعديل');

    if (!isPercentOrUnit) {
      return { kind: 'not_amended', articleNumber: num };
    }
  }

  // 4. All-words match across title, tags, summary, before/after text
  const words = q
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

  if (words.length > 0) {
    const scored = amendments
      .map((item) => {
        const titleNorm = normalizeArabic(item.title);
        const tagsNorm = normalizeArabic(item.tags.join(' '));
        const summaryNorm = normalizeArabic(item.summary.join(' '));
        const bodyNorm = normalizeArabic(`${item.beforeText} ${item.afterText}`);
        const hay = `${titleNorm} ${tagsNorm} ${summaryNorm} ${bodyNorm}`;

        if (!words.every((w) => hay.includes(w))) {
          return null;
        }

        let score = 0;
        if (titleNorm.includes(q)) score += 100;
        if (item.tags.some((t) => normalizeArabic(t) === q)) score += 90;
        else if (tagsNorm.includes(q)) score += 60;
        if (summaryNorm.includes(q)) score += 30;
        if (bodyNorm.includes(q)) score += 10;

        for (const w of words) {
          if (titleNorm.includes(w)) score += 20;
          if (tagsNorm.includes(w)) score += 15;
          if (summaryNorm.includes(w)) score += 5;
        }

        return { item, score };
      })
      .filter((entry): entry is { item: LegalAmendment; score: number } => entry !== null)
      .sort((a, b) => b.score - a.score);

    if (scored.length > 0) {
      return { kind: 'matches', items: scored.slice(0, 4).map((s) => s.item) };
    }
  }

  // 5. Tag substring match
  const tagMatches = amendments.filter((item) =>
    item.tags.some((t) => {
      const nt = normalizeArabic(t);
      return nt.length >= 3 && q.includes(nt);
    })
  );
  if (tagMatches.length > 0) {
    return { kind: 'matches', items: tagMatches.slice(0, 4) };
  }

  return { kind: 'general' };
}

export function filterAmendments(
  amendments: LegalAmendment[],
  category: AmendmentCategory,
  searchTerm: string
): LegalAmendment[] {
  const byCategory =
    category === 'all'
      ? amendments
      : amendments.filter((a) => a.category === category);

  const q = normalizeArabic(searchTerm);
  if (!q) return byCategory;

  return byCategory.filter((item) => {
    const hay = normalizeArabic(
      `${item.articleNumber} ${item.btnLabel} ${item.title} ${item.tags.join(' ')} ${item.summary.join(' ')}`
    );
    return hay.includes(q);
  });
}

export function formatAmendmentForCopy(item: LegalAmendment): string {
  const lines = [
    item.title,
    '='.repeat(40),
    `[قبل التعديل — ${item.beforeSource}]`,
    item.beforeText,
    '',
    `[بعد التعديل — ${item.afterSource}]`,
    item.afterText,
    '',
    '[أبرز أوجه التغيير]',
    ...item.summary.map((s) => `- ${s}`),
  ];
  if (item.conferenceComment) {
    lines.push('', '[تعليقات المؤتمر]', item.conferenceComment);
  }
  return lines.join('\n');
}
