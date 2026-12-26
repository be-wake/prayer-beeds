import { LINES, VERSES } from '../content/chalisa.ts';

const MODES = ['picture', 'blank', 'next'] as const;
export type QuizMode = (typeof MODES)[number];
export const isQuizMode = (value: unknown): value is QuizMode => MODES.includes(value as QuizMode);
/** `line` and `options` are Devanagari; the screen renders them in the reader's script. */
export type Question = { verseIndex: number; lineIndex: number; prompt: string; options: string[]; answer: string };
export type Random = () => number;

export const QUIZ_LENGTH = 10;
export const BLANK = '____';

export function shuffle<T>(items: T[], random: Random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const bare = (line: string) => line.replace(/[।॥]/g, '').trim();
const lastWord = (line: string) => bare(line).split(' ').pop()!;

/** How many characters two words share at the end: rhyming options make a fairer choice. */
function rhyme(a: string, b: string): number {
  let n = 0;
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n++;
  return n;
}

/** Questions come from the verses themselves, not from the jaikara after them. */
const VERSE_LINES = LINES.map((_, i) => i).filter((i) => LINES[i].lineIndex < VERSES[LINES[i].verseIndex].lines.length);

function blank(index: number, random: Random): Question {
  const { verseIndex, lineIndex, text } = LINES[index];
  const answer = lastWord(text);
  const own = new Set(VERSES[verseIndex].lines.map(lastWord));
  const others = [...new Set(VERSE_LINES.map((i) => lastWord(LINES[i].text)))].filter((w) => !own.has(w));
  const wrong = shuffle(others, random).sort((a, b) => rhyme(b, answer) - rhyme(a, answer)).slice(0, 2);
  return {
    verseIndex, lineIndex, answer,
    prompt: bare(text).slice(0, -answer.length) + BLANK,
    options: shuffle([answer, ...wrong], random),
  };
}

function next(index: number, random: Random): Question {
  const { verseIndex, lineIndex, text } = LINES[index];
  const answer = LINES[index + 1].text;
  const wrong = shuffle(VERSE_LINES.map((i) => LINES[i]).filter((l) => l.verseIndex !== verseIndex && l.text !== answer), random).slice(0, 2);
  return { verseIndex, lineIndex, prompt: text, answer, options: shuffle([answer, ...wrong.map((l) => l.text)], random) };
}

function picture(index: number, random: Random): Question {
  const { verseIndex, lineIndex, text } = LINES[index];
  const wrong = shuffle(VERSE_LINES.map((i) => LINES[i]).filter((l) => l.verseIndex !== verseIndex), random).slice(0, 2);
  return { verseIndex, lineIndex, prompt: '', answer: text, options: shuffle([text, ...wrong.map((l) => l.text)], random) };
}

/** `painted` lists the LINES indexes that have art, for picture questions. */
export function buildQuiz(mode: QuizMode, painted: number[] = [], random: Random = Math.random): Question[] {
  const pool = mode === 'picture' ? painted.filter((i) => VERSE_LINES.includes(i)) : mode === 'next' ? VERSE_LINES.slice(0, -1) : VERSE_LINES;
  const make = { blank, next, picture }[mode];
  return shuffle(pool, random).slice(0, QUIZ_LENGTH).map((i) => make(i, random));
}
