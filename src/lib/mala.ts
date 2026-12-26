import { VERSES, type Verse } from '../content/chalisa.ts';

/** Paaths to offer before the mala opens: by then the verses are familiar. */
export const MALA_OPENS_AT = 11;
export const malaOpensIn = (paathCount: number) => Math.max(0, MALA_OPENS_AT - paathCount);

const wordsOf = (verse: Verse) => verse.lines.join(' ').replace(/[।॥]/g, '').split(/\s+/).filter(Boolean);

/** The fewest first words, two at least, that no other verse begins with. */
export function cue(verse: Verse, verses: Verse[] = VERSES): string {
  const words = wordsOf(verse);
  const others = verses.filter((v) => v.id !== verse.id).map(wordsOf);
  let n = 2;
  while (n < words.length && others.some((other) => words.slice(0, n).every((word, i) => other[i] === word))) n++;
  return words.slice(0, n).join(' ');
}

/** Pressing a flower means "recited as far as here". Pressing the last one again takes it back. */
export const placeAfterPress = (place: number, index: number) => (index + 1 === place ? index : index + 1);
