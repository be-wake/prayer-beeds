import assert from 'node:assert/strict';
import { LINES } from '../content/chalisa';
import { buildQuiz, isQuizMode } from './quiz';

test('quizzes offer three different options with one right answer', () => {
  for (const mode of ['blank', 'next', 'picture'] as const) for (let run = 0; run < 30; run++) {
    const quiz = buildQuiz(mode, LINES.map((_, i) => i));
    assert.equal(quiz.length, 10);
    for (const q of quiz) {
      assert.equal(new Set(q.options).size, 3);
      assert.ok(q.options.includes(q.answer));
    }
  }
  assert.equal(buildQuiz('picture', []).length, 0);
});

test('only known games are accepted', () => {
  assert.equal(isQuizMode('blank'), true);
  assert.equal(isQuizMode('constructor'), false);
  assert.equal(isQuizMode(undefined), false);
});
