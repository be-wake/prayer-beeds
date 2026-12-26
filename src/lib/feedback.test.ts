import { canSend, feedbackUrl, wordCount } from './feedback';

test('feedback needs at least one word and at most a hundred', () => {
  expect(wordCount('  the   bell\nrang ')).toBe(3);
  expect([canSend('  '), canSend('word '.repeat(100)), canSend('word '.repeat(101))]).toEqual([false, true, false]);
});

test('the topic goes in the subject', () => {
  expect(feedbackUrl('a@b.c', ' Loved it & more ', 'An idea')).toBe('mailto:a@b.c?subject=Hanuman%20Chalisa%20app%3A%20An%20idea&body=Loved%20it%20%26%20more');
  expect(feedbackUrl('a@b.c', 'Hi', null)).toContain('subject=Hanuman%20Chalisa%20app&');
});
