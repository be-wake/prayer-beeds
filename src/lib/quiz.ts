import { LINES, VERSES, type Verse } from '../content/chalisa.ts';
import { QUIZ_SETS, type QuizSet } from '../content/quiz-sets.ts';

const MODES = ['picture', 'blank', 'next'] as const;
export type QuizMode = (typeof MODES)[number];
export const isQuizMode = (value: unknown): value is QuizMode => MODES.includes(value as QuizMode);
/** Everything with a best score: a game, or a quiz on some of the verses. */
export type QuizId = QuizMode | QuizSet['id'];
export type QuestionKind = QuizMode | 'meaning' | 'word';
/** Verse text is Devanagari; the screen renders it in the reader's script. The options of `meaning` and `word` are English. */
export type Question = { kind: QuestionKind; verseIndex: number; lineIndex: number; prompt: string; options: string[]; answer: string };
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
    kind: 'blank', verseIndex, lineIndex, answer,
    prompt: bare(text).slice(0, -answer.length) + BLANK,
    options: shuffle([answer, ...wrong], random),
  };
}

function next(index: number, random: Random): Question {
  const { verseIndex, lineIndex, text } = LINES[index];
  const answer = LINES[index + 1].text;
  const wrong = shuffle(VERSE_LINES.map((i) => LINES[i]).filter((l) => l.verseIndex !== verseIndex && l.text !== answer), random).slice(0, 2);
  return { kind: 'next', verseIndex, lineIndex, prompt: text, answer, options: shuffle([answer, ...wrong.map((l) => l.text)], random) };
}

function picture(index: number, random: Random): Question {
  const { verseIndex, lineIndex, text } = LINES[index];
  const wrong = shuffle(VERSE_LINES.map((i) => LINES[i]).filter((l) => l.verseIndex !== verseIndex), random).slice(0, 2);
  return { kind: 'picture', verseIndex, lineIndex, prompt: '', answer: text, options: shuffle([text, ...wrong.map((l) => l.text)], random) };
}

/** `painted` lists the LINES indexes that have art, for picture questions. */
export function buildQuiz(mode: QuizMode, painted: number[] = [], random: Random = Math.random): Question[] {
  const pool = mode === 'picture' ? painted.filter((i) => VERSE_LINES.includes(i)) : mode === 'next' ? VERSE_LINES.slice(0, -1) : VERSE_LINES;
  const make = { blank, next, picture }[mode];
  return shuffle(pool, random).slice(0, QUIZ_LENGTH).map((i) => make(i, random));
}

function meaning(verse: Verse, random: Random): Question {
  const wrong = shuffle(VERSES.filter((v) => v !== verse), random).slice(0, 2);
  return {
    kind: 'meaning', verseIndex: VERSES.indexOf(verse), lineIndex: 0, prompt: verse.lines.join('\n'), answer: verse.meaning,
    options: shuffle([verse, ...wrong].map((v) => v.meaning), random),
  };
}

const SMALL_WORDS = ['the', 'a', 'an', 'of', 'to', 'in', 'on', 'at', 'by', 'and', 'with', 'is', 'are', 'you', 'your', 'for', 'from', 'as', 'who', 'one'];
const telling = (gloss: string) => gloss.toLowerCase().split(/[^a-z]+/).filter((w) => w && !SMALL_WORDS.includes(w));

/** Two meanings that share a telling word could both be right. */
export const tooClose = (a: string, b: string) => telling(a).some((w) => telling(b).includes(w));

function word(verse: Verse, entry: Verse['words'][number], random: Random): Question {
  const others = [...new Set(VERSES.flatMap((v) => v.words.map((x) => x.meaning)))].filter((m) => !tooClose(m, entry.meaning));
  return {
    kind: 'word', verseIndex: VERSES.indexOf(verse), lineIndex: 0, prompt: entry.word, answer: entry.meaning,
    options: shuffle([entry.meaning, ...shuffle(others, random).slice(0, 2)], random),
  };
}

/** Ten questions on a few verses: what they mean, their words, a missing word and the line that follows. */
export function buildSetQuiz({ verses }: QuizSet, random: Random = Math.random): Question[] {
  const lines = shuffle(VERSE_LINES.filter((i) => verses.includes(VERSES[LINES[i].verseIndex])), random);
  const words = shuffle(verses.flatMap((v) => v.words.map((entry) => ({ v, entry }))), random);
  const following = lines.filter((i) => i !== VERSE_LINES.at(-1)).slice(0, 3);
  // Another line for the missing word, so that no question gives away the next.
  const missing = lines.filter((i) => !following.includes(i) && !following.includes(i - 1)).concat(lines).slice(0, 2);
  return shuffle([
    ...shuffle(verses, random).slice(0, 3).map((v) => meaning(v, random)),
    ...words.slice(0, 2).map(({ v, entry }) => word(v, entry, random)),
    ...missing.map((i) => blank(i, random)),
    ...following.map((i) => next(i, random)),
  ], random);
}

export const quizSet = (id: unknown) => QUIZ_SETS.find((s) => s.id === id);
