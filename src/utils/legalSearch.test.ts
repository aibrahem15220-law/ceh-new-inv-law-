import test from 'node:test';
import assert from 'node:assert/strict';
import { AMENDMENTS } from '../data/amendments';
import {
  normalizeArabic,
  searchAmendments,
  filterAmendments,
  formatAmendmentForCopy,
} from './legalSearch';

test('normalizeArabic converts Eastern Arabic numerals and unifies letters', () => {
  assert.equal(normalizeArabic('المادة ٢٦ — أَسهم'), 'الماده 26 — اسهم');
  assert.equal(normalizeArabic('تأدية قيمة الأسهم'), 'تاديه قيمه الاسهم');
});

test('dataset contains all 42 required items with non-empty before and after texts', () => {
  assert.equal(AMENDMENTS.length, 42);
  for (const item of AMENDMENTS) {
    assert.ok(item.title.length > 5, `Missing title for ${item.id}`);
    assert.ok(item.beforeText.length > 15, `Missing beforeText for ${item.id}`);
    assert.ok(item.afterText.length > 15, `Missing afterText for ${item.id}`);
    assert.ok(item.summary.length >= 1, `Missing summary for ${item.id}`);
  }
});

test('searchAmendments resolves exact article numbers and mukarrar articles', () => {
  const r26 = searchAmendments('مادة 26', AMENDMENTS);
  assert.equal(r26.kind, 'matches');
  if (r26.kind === 'matches') assert.equal(r26.items[0].id, '26');

  const r299m1 = searchAmendments('مادة 299 مكرر 1', AMENDMENTS);
  assert.equal(r299m1.kind, 'matches');
  if (r299m1.kind === 'matches') assert.equal(r299m1.items[0].id, '299م1');

  const r299m12 = searchAmendments('299 مكرر 12', AMENDMENTS);
  assert.equal(r299m12.kind, 'matches');
  if (r299m12.kind === 'matches') assert.equal(r299m12.items[0].id, '299م12');

  const r203m = searchAmendments('مادة 203 مكرر', AMENDMENTS);
  assert.equal(r203m.kind, 'matches');
  if (r203m.kind === 'matches') assert.equal(r203m.items[0].id, '203م');
});

test('searchAmendments routes repealed articles to repeals entry', () => {
  const r11 = searchAmendments('مادة 11', AMENDMENTS);
  assert.equal(r11.kind, 'matches');
  if (r11.kind === 'matches') assert.equal(r11.items[0].id, 'repeals');

  const r55 = searchAmendments('مادة 55', AMENDMENTS);
  assert.equal(r55.kind, 'matches');
  if (r55.kind === 'matches') assert.equal(r55.items[0].id, 'repeals');
});

test('searchAmendments identifies unamended articles accurately', () => {
  const r120 = searchAmendments('مادة 120', AMENDMENTS);
  assert.deepEqual(r120, { kind: 'not_amended', articleNumber: '120' });
});

test('searchAmendments finds topical queries in Arabic', () => {
  const rSole = searchAmendments('تحويل المنشأة الفردية', AMENDMENTS);
  assert.equal(rSole.kind, 'matches');
  if (rSole.kind === 'matches') {
    assert.ok(rSole.items.some((i) => i.id === '299'));
  }

  const rVote = searchAmendments('التصويت عن بعد', AMENDMENTS);
  assert.equal(rVote.kind, 'matches');
  if (rVote.kind === 'matches') {
    assert.equal(rVote.items[0].id, '201');
  }

  const rAnnex6 = searchAmendments('الملحق 6', AMENDMENTS);
  assert.equal(rAnnex6.kind, 'matches');
  if (rAnnex6.kind === 'matches') {
    assert.equal(rAnnex6.items[0].id, 'annex6');
  }
});

test('filterAmendments filters by category and search query', () => {
  const gov = filterAmendments(AMENDMENTS, 'governance', '');
  assert.ok(gov.length >= 10);
  assert.ok(gov.every((a) => a.category === 'governance'));

  const narrowed = filterAmendments(AMENDMENTS, 'all', 'سندات');
  assert.ok(narrowed.some((a) => a.id === '163'));
});

test('formatAmendmentForCopy includes both before and after sections', () => {
  const art26 = AMENDMENTS.find((a) => a.id === '26')!;
  const formatted = formatAmendmentForCopy(art26);
  assert.ok(formatted.includes('قبل التعديل'));
  assert.ok(formatted.includes('بعد التعديل'));
  assert.ok(formatted.includes('تعليقات المؤتمر'));
});
