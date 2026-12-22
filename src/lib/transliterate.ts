import type { ScriptId } from '../content/scripts.ts';

/**
 * Rule-based rendering of the Awadhi (Devanagari) text in other scripts.
 *
 * The Indic blocks in Unicode share one layout, so most letters map by a fixed
 * offset; the rules below cover where a script's spelling differs. Roman follows
 * IAST and keeps the inherent "a", which is voiced when the Chalisa is chanted.
 */

const VIRAMA = '्';
const NUKTA = '़';
const isConsonant = (ch: string | undefined) => !!ch && ch >= 'क' && ch <= 'ह';
const isMatra = (ch: string | undefined) => !!ch && ch >= 'ा' && ch <= 'ौ';
const isNasal = (ch: string | undefined) => ch === 'ं' || ch === 'ँ';
const isLetter = (ch: string | undefined) => !!ch && ch >= '\u0900' && ch <= '\u0963';

const BASE: Partial<Record<ScriptId, number>> = {
  gurmukhi: 0x0a00, gujarati: 0x0a80, odia: 0x0b00, bengali: 0x0980, assamese: 0x0980,
  tamil: 0x0b80, telugu: 0x0c00, kannada: 0x0c80, malayalam: 0x0d00,
};

const VARGAS = ['कखगघङ', 'चछजझञ', 'टठडढण', 'तथदधन', 'पफबभम'];
const vargaOf = (ch: string | undefined) => (ch ? VARGAS.findIndex((v) => v.includes(ch)) : -1);

/** Tamil has one letter per stop series (plus ஜ for the voiced palatals). */
const TAMIL: Record<string, string> = {
  ...Object.fromEntries([...'कखगघ'].map((c) => [c, 'க'])),
  ...Object.fromEntries([...'चछ'].map((c) => [c, 'ச'])),
  ...Object.fromEntries([...'जझ'].map((c) => [c, 'ஜ'])),
  ...Object.fromEntries([...'टठडढ'].map((c) => [c, 'ட'])),
  ...Object.fromEntries([...'तथदध'].map((c) => [c, 'த'])),
  ...Object.fromEntries([...'पफबभ'].map((c) => [c, 'ப'])),
  ङ: 'ங', ञ: 'ஞ', ण: 'ண', म: 'ம', य: 'ய', र: 'ர', ल: 'ல', व: 'வ',
  श: 'ஶ', ष: 'ஷ', स: 'ஸ', ह: 'ஹ',
};
const TAMIL_NASALS = ['ங்', 'ஞ்', 'ண்', 'ந்', 'ம்'];

function toIndic(text: string, script: ScriptId): string {
  const base = BASE[script]!;
  const shift = (ch: string) => String.fromCharCode(ch.charCodeAt(0) - 0x0900 + base);
  const chars = [...text];
  let out = '';

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const prev = chars[i - 1];
    const next = chars[i + 1];
    if (!isLetter(ch)) { out += ch; continue; }
    if (ch === NUKTA) continue; // handled with its consonant

    if (script === 'tamil') {
      if (ch === 'श' && next === VIRAMA && chars[i + 2] === 'र' && chars[i + 3] === 'ी') {
        out += 'ஸ்ரீ'; i += 3; continue;
      }
      if (ch === 'न') { out += !isLetter(prev) || (next === VIRAMA && vargaOf(chars[i + 2]) === 3) ? 'ந' : 'ன'; continue; }
      if (ch === 'ऋ') { out += 'ரு'; continue; }
      if (ch === 'ृ') { out += '்ரு'; continue; }
      if (isNasal(ch)) {
        const varga = vargaOf(next);
        out += varga >= 0 ? TAMIL_NASALS[varga] : next === 'स' || next === 'ह' ? 'ம்' : 'ன்';
        continue;
      }
      out += TAMIL[ch] ?? shift(ch);
      continue;
    }

    if (script === 'gurmukhi') {
      if (ch === 'ज' && next === VIRAMA && chars[i + 2] === 'ञ' && chars[i + 3] === 'ा') {
        out += 'ਗਿਆ'; i += 3; continue;
      }
      // Doubled consonants are written with addak.
      if (isConsonant(ch) && next === VIRAMA && isConsonant(chars[i + 2]) && vargaOf(ch) >= 0 && vargaOf(ch) === vargaOf(chars[i + 2])) {
        out += 'ੱ'; i += 1; continue;
      }
      if (ch === 'श' || ch === 'ष') { out += 'ਸ਼'; continue; }
      if (ch === 'ऋ') { out += 'ਰਿ'; continue; }
      if (ch === 'ृ') { out += '੍ਰਿ'; continue; }
      if (isNasal(ch)) { out += isConsonant(prev) || prev === 'ि' || prev === 'ु' || prev === 'ू' ? 'ੰ' : 'ਂ'; continue; }
      if (ch === 'ड' && next === NUKTA) { out += 'ੜ'; continue; }
      if (ch === 'ढ' && next === NUKTA) { out += 'ੜ੍ਹ'; continue; }
    }

    if (script === 'bengali' || script === 'assamese') {
      if (ch === 'व') { out += script === 'assamese' ? 'ৱ' : 'ব'; continue; }
      if (ch === 'र' && script === 'assamese') { out += 'ৰ'; continue; }
    }
    if (script === 'bengali' || script === 'assamese' || script === 'odia') {
      // Between vowels these scripts write a separate letter for "ya".
      if (ch === 'य' && isLetter(prev) && prev !== VIRAMA) { out += script === 'odia' ? 'ୟ' : 'য়'; continue; }
      if ((ch === 'ड' || ch === 'ढ') && next === NUKTA) { out += shift(ch) + shift(NUKTA); continue; }
    }
    // These scripts spell a nasal before a stop with the matching nasal letter.
    if (ch === 'ं' && vargaOf(next) >= 0 && ['bengali', 'assamese', 'odia', 'malayalam'].includes(script)) {
      out += shift([...VARGAS[vargaOf(next)]][4]) + shift(VIRAMA);
      continue;
    }
    if (script === 'odia' && ch === 'व') { out += 'ୱ'; continue; }
    if (ch === 'ँ' && ['gujarati', 'telugu', 'kannada', 'malayalam'].includes(script)) { out += shift('ं'); continue; }

    out += shift(ch);
  }
  return out;
}

const ROMAN_CONSONANTS: Record<string, string> = {
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ṅ', च: 'c', छ: 'ch', ज: 'j', झ: 'jh', ञ: 'ñ',
  ट: 'ṭ', ठ: 'ṭh', ड: 'ḍ', ढ: 'ḍh', ण: 'ṇ', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v',
  श: 'ś', ष: 'ṣ', स: 's', ह: 'h',
};
const ROMAN_VOWELS: Record<string, string> = {
  अ: 'a', आ: 'ā', इ: 'i', ई: 'ī', उ: 'u', ऊ: 'ū', ऋ: 'ṛ', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au',
  'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū', 'ृ': 'ṛ', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
};
const ROMAN_NASALS = ['ṅ', 'ñ', 'ṇ', 'n', 'm'];
/** Words that start with one of these are names and take a capital. */
const NAME_STARTS = [
  'हनुम', 'राम', 'लखन', 'सीता', 'सिय', 'अंजनि', 'पवन', 'केसरी', 'संकर', 'रघु', 'श्री', 'लंक', 'भरत',
  'नारद', 'सारद', 'ब्रह्म', 'सनक', 'कुबेर', 'सुग्रीव', 'बिभीषन', 'जानकी', 'महाबीर', 'गौरीसा', 'तुलसी', 'हरि-', 'कपीस',
];

function romanWord(word: string): string {
  const chars = [...word];
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (isConsonant(ch)) {
      const nukta = chars[i + 1] === NUKTA;
      out += nukta && ch === 'ड' ? 'ṛ' : nukta && ch === 'ढ' ? 'ṛh' : ROMAN_CONSONANTS[ch];
      if (nukta) i++;
      const after = chars[i + 1];
      if (after === VIRAMA) i++;
      else if (!isMatra(after)) out += 'a';
    } else if (isNasal(ch)) {
      const varga = ch === 'ं' ? vargaOf(chars[i + 1]) : -1;
      out += varga >= 0 ? ROMAN_NASALS[varga] : 'ṁ';
    } else out += ROMAN_VOWELS[ch] ?? ch;
  }
  return NAME_STARTS.some((name) => word.startsWith(name)) ? capital(out) : out;
}
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const URDU_CONSONANTS: Record<string, string> = {
  क: 'ک', ख: 'کھ', ग: 'گ', घ: 'گھ', ङ: 'ن', च: 'چ', छ: 'چھ', ज: 'ج', झ: 'جھ', ञ: 'ن',
  ट: 'ٹ', ठ: 'ٹھ', ड: 'ڈ', ढ: 'ڈھ', ण: 'ن', त: 'ت', थ: 'تھ', द: 'د', ध: 'دھ', न: 'ن',
  प: 'پ', फ: 'پھ', ब: 'ب', भ: 'بھ', म: 'م', य: 'ی', र: 'ر', ल: 'ل', व: 'و',
  श: 'ش', ष: 'ش', स: 'س', ह: 'ہ',
};
const URDU_INITIAL: Record<string, string> = {
  अ: 'ا', आ: 'آ', इ: 'اِ', ई: 'ای', उ: 'اُ', ऊ: 'اُو', ऋ: 'رِ', ए: 'اے', ऐ: 'اَے', ओ: 'او', औ: 'اَو',
};
const URDU_AFTER_VOWEL: Record<string, string> = {
  ...URDU_INITIAL, इ: 'ئِ', ई: 'ئی', उ: 'ؤ', ऊ: 'ؤ', ए: 'ئے', ओ: 'ؤ', औ: 'ؤ', आ: 'ا',
};
const URDU_MATRAS: Record<string, string> = {
  'ा': 'ا', 'ि': 'ِ', 'ी': 'ی', 'ु': 'ُ', 'ू': 'و', 'ृ': 'رِ', 'े': 'ی', 'ै': 'ی', 'ो': 'و', 'ौ': 'و',
};

function urduWord(word: string): string {
  // Final "ya" and "ye" are written with bari ye, not choti ye.
  if (word === 'जय') return 'جَے';
  const chars = [...word.replace(/ज्ञ/g, 'ग्य').replace(/([ािी])य[ेै]$/, '$1ए')];
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];
    if (isConsonant(ch)) {
      if (next === NUKTA) { out += ch === 'ढ' ? 'ڑھ' : 'ڑ'; i++; continue; }
      const second = chars[i + 2];
      if (next === VIRAMA && isConsonant(second) && vargaOf(ch) >= 0 && vargaOf(ch) === vargaOf(second)) {
        // Doubled consonant: one letter with tashdid.
        const [first, ...rest] = [...URDU_CONSONANTS[second]];
        out += `${first}ّ${rest.join('')}`;
        i += 2;
        continue;
      }
      out += URDU_CONSONANTS[ch];
    } else if (isMatra(ch)) {
      out += (ch === 'े' || ch === 'ै') && next === undefined ? 'ے' : URDU_MATRAS[ch];
    } else if (isNasal(ch)) out += next === undefined ? 'ں' : 'ن';
    else if (ch in URDU_INITIAL) out += i === 0 ? URDU_INITIAL[ch] : URDU_AFTER_VOWEL[ch];
    else if (ch !== VIRAMA) out += ch;
  }
  return out;
}

const mapWords = (text: string, fn: (word: string) => string) =>
  text.replace(/[\u0900-\u0963]+(?:-[\u0900-\u0963]+)*/g, (word) => word.split('-').map(fn).join('-'));

export function transliterate(text: string, script: ScriptId): string {
  switch (script) {
    case 'devanagari':
    case 'marathi':
      return text;
    case 'roman':
      return capital(mapWords(text, romanWord).replace(/\s*[।॥]/g, ''));
    case 'urdu':
      return mapWords(text, urduWord).replace(/[।॥]/g, '۔');
    default:
      return toIndic(text, script);
  }
}
