import test from 'node:test';
import assert from 'node:assert/strict';
import { AMENDMENTS } from '../data/amendments';
import {
  buildInteractiveArabicChunks,
  selectBestArabicFemaleVoice,
} from './arabicSpeech';

test('selectBestArabicFemaleVoice prefers Egyptian female natural Arabic voices over male or English voices', () => {
  const voices = [
    { name: 'Google US English', lang: 'en-US' },
    { name: 'Microsoft Shaker Online (Natural) - Arabic (Egypt)', lang: 'ar-EG' },
    { name: 'Microsoft Salma Online (Natural) - Arabic (Egypt)', lang: 'ar-EG' },
    { name: 'Microsoft Zariyah Online (Natural) - Arabic (Saudi Arabia)', lang: 'ar-SA' },
  ];

  const picked = selectBestArabicFemaleVoice(voices);
  assert.ok(picked);
  assert.equal(picked.name, 'Microsoft Salma Online (Natural) - Arabic (Egypt)');
});

test('selectBestArabicFemaleVoice returns null when no Arabic voice is installed instead of falling back to English', () => {
  const voices = [
    { name: 'Google US English', lang: 'en-US' },
    { name: 'Microsoft Zira - English (United States)', lang: 'en-US' },
  ];

  assert.equal(selectBestArabicFemaleVoice(voices), null);
});

test('buildInteractiveArabicChunks creates conversational Arabic narration split into manageable chunks', () => {
  const art7 = AMENDMENTS.find((a) => a.id === '7')!;
  const chunks = buildInteractiveArabicChunks(art7);
  assert.ok(chunks.length >= 3);
  assert.ok(chunks[0].includes('أهلًا بك'));
  assert.ok(chunks.some((c) => c.includes('قبل التعديل')));
  assert.ok(chunks.some((c) => c.includes('بعد التعديل')));
});
