import type { Question } from './quiz';
import { isLastQuestion, isOver, nextQuestion, pick, startRound } from './quiz-round';

const question = (answer: string): Question => ({ verseIndex: 0, lineIndex: 0, prompt: '', answer, options: ['a', 'b', 'c'] });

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
