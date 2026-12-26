import { LINES } from '../content/chalisa';
import { clock, FOLLOW_SECONDS, lineAt, secondOf } from './follow';

test('each line lasts six seconds and the last one holds', () => {
  expect([lineAt(0), lineAt(5), lineAt(6)]).toEqual([0, 0, 1]);
  expect(lineAt(secondOf(40))).toBe(40);
  expect(lineAt(FOLLOW_SECONDS)).toBe(LINES.length - 1);
});

test('clock', () => expect([clock(0), clock(65), clock(FOLLOW_SECONDS)]).toEqual(['0:00', '1:05', '9:24']));
