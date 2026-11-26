import type { LegalAmendment } from '../types/legal';

const PREFERRED_FEMALE_ARABIC_VOICES = [
  'salma',      // Microsoft Salma Online (Natural) - Arabic (Egypt)
  'hoda',       // Microsoft Hoda - Arabic (Egypt)
  'mariam',     // Apple Arabic female voice
  'laila',      // Apple Arabic female voice
  'zariyah',    // Microsoft Zariyah Online (Natural) - Arabic (Saudi)
  'fatima',     // Microsoft Fatima Online (Natural) - Arabic (UAE)
  'amira',      // Microsoft Amira - Arabic
  'rana',       // Microsoft Rana - Arabic
  'noura',      // Arabic female
  'sana',       // Arabic female
  'amina',      // Arabic female
  'layla',      // Arabic female
  'zeina',      // Arabic female
  'hala',       // Arabic female
  'google العربية',
  'google arabic',
];

const MALE_VOICE_HINTS = [
  'shaker',
  'naayf',
  'hamed',
  'tarik',
  'maged',
  'hamdan',
  'bassel',
  'fahed',
  'jamal',
  'omar',
  'male',
];

export interface VoiceLike {
  name: string;
  lang: string;
  localService?: boolean;
}

/**
 * Selects the best available Arabic female voice from browser speechSynthesis voices.
 * Strictly returns null if no Arabic voice is installed, avoiding English-voice gibberish.
 */
export function selectBestArabicFemaleVoice<T extends VoiceLike>(
  voices: T[]
): T | null {
  const arabicVoices = voices.filter((v) => {
    const lang = (v.lang || '').toLowerCase();
    const name = (v.name || '').toLowerCase();
    return (
      lang.startsWith('ar') ||
      name.includes('arabic') ||
      name.includes('العربية')
    );
  });

  if (arabicVoices.length === 0) {
    return null;
  }

  let bestVoice = arabicVoices[0];
  let bestScore = -Infinity;

  for (const voice of arabicVoices) {
    const name = (voice.name || '').toLowerCase();
    const lang = (voice.lang || '').toLowerCase();
    let score = 10;

    // Prefer Egyptian Arabic first, then modern standard / Gulf
    if (lang.includes('eg')) score += 35;
    else if (lang.includes('sa') || lang.includes('ae')) score += 15;

    // Prefer natural / neural / online voices over legacy robotic voices
    if (name.includes('natural') || name.includes('neural') || name.includes('online')) {
      score += 40;
    }

    // Strongly prefer known female Arabic voice names
    const femaleIdx = PREFERRED_FEMALE_ARABIC_VOICES.findIndex((hint) =>
      name.includes(hint)
    );
    if (femaleIdx !== -1) {
      score += 120 - femaleIdx * 4;
    }

    if (name.includes('female')) {
      score += 60;
    }

    // Penalize known male Arabic voices so female voices always win
    if (MALE_VOICE_HINTS.some((hint) => name.includes(hint))) {
      score -= 80;
    }

    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  return bestVoice;
}

/**
 * Cleans text of symbols and English parentheticals that disrupt Arabic TTS pronunciation,
 * and builds an engaging, conversational Arabic legal briefing split into short chunks
 * so Chrome's speechSynthesis never freezes or drops long passages.
 */
export function buildInteractiveArabicChunks(item: LegalAmendment): string[] {
  const clean = (txt: string) =>
    txt
      .replace(/[—–\-]{2,}/g, '، ')
      .replace(/[«»"“”()[\]]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const sections: string[] = [
    `أهلًا بك. إليك المقارنة القانونية لـ ${clean(item.title)}.`,
    `أولًا، النص قبل التعديل: ${clean(item.beforeText)}`,
    `ثانيًا، النص بعد التعديل وفق قرار 457 لسنة 2026: ${clean(item.afterText)}`,
  ];

  if (item.summary.length > 0) {
    sections.push(
      `وأبرز ما تغيّر عمليًا في هذا التعديل: ${item.summary.map(clean).join('. ')}`
    );
  }

  if (item.conferenceComment) {
    sections.push(`وفي تعليقات المؤتمر الصحفي: ${clean(item.conferenceComment)}`);
  }

  // Split long sections into ~180-char sentence chunks to avoid Chrome TTS cutoff
  const chunks: string[] = [];
  for (const section of sections) {
    const sentences = section
      .split(/(?<=[.،؛:!؟])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    let buffer = '';
    for (const sentence of sentences) {
      if (buffer && buffer.length + sentence.length > 180) {
        chunks.push(buffer.trim());
        buffer = sentence;
      } else {
        buffer = buffer ? `${buffer} ${sentence}` : sentence;
      }
    }
    if (buffer.trim()) {
      chunks.push(buffer.trim());
    }
  }

  return chunks;
}
