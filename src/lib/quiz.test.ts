import assert from 'node:assert/strict';
import { LINES } from '../content/chalisa';
import { VERSES } from '../content/chalisa';
import { QUIZ_SETS } from '../content/quiz-sets';
import { buildQuiz, buildSetQuiz, isQuizMode, quizSet, tooClose } from './quiz';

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

test('the ten quizzes cover every verse once, in order', () => {
  assert.equal(QUIZ_SETS.length, 10);
  assert.deepEqual(QUIZ_SETS.flatMap((s) => s.verses.map((v) => v.id)), VERSES.map((v) => v.id));
  assert.equal(quizSet('verses-10')?.detail, 'Chaupais 37 to 40, closing doha');
  assert.equal(quizSet('verses-11'), undefined);
});

test('each verse quiz has ten fair questions on its own verses', () => {
  for (const set of QUIZ_SETS) for (let run = 0; run < 30; run++) {
    const quiz = buildSetQuiz(set);
    assert.equal(quiz.length, 10);
    assert.equal(new Set(quiz.map((q) => q.kind + q.prompt)).size, 10);
    for (const q of quiz) {
      assert.ok(set.verses.includes(VERSES[q.verseIndex]));
      assert.equal(new Set(q.options).size, 3);
      assert.ok(q.options.includes(q.answer));
      if (q.kind === 'word') assert.ok(q.options.every((o) => o === q.answer || !tooClose(o, q.answer)));
    }
  }
});

test('meanings that say nearly the same are never offered together', () => {
  assert.equal(tooClose('the world', 'the whole world'), true);
  assert.equal(tooClose('ring', 'the ocean'), false);
});
