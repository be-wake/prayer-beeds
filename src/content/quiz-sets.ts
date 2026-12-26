import { VERSES, type Verse } from './chalisa';

/** A quiz on a few verses in a row. `id` is what its best score is saved under. */
export type QuizSet = { id: `verses-${number}`; title: string; detail: string; verses: Verse[] };

const COUNT = 10;
const CHAUPAIS_EACH = 4;

/** Ten quizzes that go through the whole Chalisa in order. The opening dohas join the first, the closing doha the last. */
export const QUIZ_SETS: QuizSet[] = Array.from({ length: COUNT }, (_, i) => {
  const from = i * CHAUPAIS_EACH + 1;
  const to = from + CHAUPAIS_EACH - 1;
  const first = i === 0;
  const last = i === COUNT - 1;
  return {
    id: `verses-${i + 1}`,
    title: `Quiz ${i + 1}`,
    detail: `${first ? 'Opening dohas, chaupais' : 'Chaupais'} ${from} to ${to}${last ? ', closing doha' : ''}`,
    verses: VERSES.filter((v) => (v.kind === 'chaupai' ? v.number >= from && v.number <= to : v.number === 3 ? last : first)),
  };
});
