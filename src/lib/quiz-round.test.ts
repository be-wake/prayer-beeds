import type { Question } from './quiz';
import { isLastQuestion, isOver, nextQuestion, pick, startRound } from './quiz-round';

const question = (answer: string): Question => ({ kind: 'blank', verseIndex: 0, lineIndex: 0, prompt: '', answer, options: ['a', 'b', 'c'] });

test('a round counts right answers, and only the first pick', () => {
  let round = startRound([question('a'), question('b')]);
  round = pick(pick(round, 'a'), 'b');
  expect([round.picked, round.score, isLastQuestion(round)]).toEqual(['a', 1, false]);

  round = nextQuestion(round);
  expect([round.picked, isLastQuestion(round), isOver(round)]).toEqual([null, true, false]);
  round = nextQuestion(pick(round, 'c'));
  expect([round.score, isOver(round)]).toEqual([1, true]);
  expect(pick(round, 'a')).toBe(round);
});

test('with another try allowed, a question waits for the right answer but scores only the first', () => {
  let round = startRound([question('a'), question('b')], true);
  round = pick(round, 'c');
  expect(round).toMatchObject({ picked: null, missed: ['c'], score: 0 });
  expect(pick(round, 'c')).toBe(round);
  round = nextQuestion(pick(round, 'a'));
  expect(round).toMatchObject({ at: 1, picked: null, missed: [], score: 0 });
  expect(pick(round, 'b')).toMatchObject({ picked: 'b', score: 1 });
});
