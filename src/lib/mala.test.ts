import { VERSES } from '../content/chalisa';
import { cue, malaOpensIn, placeAfterPress } from './mala';

test('every verse has its own short cue', () => {
  const cues = VERSES.map((v) => cue(v));
  expect(new Set(cues).size).toBe(VERSES.length);
  cues.forEach((c, i) => {
    expect(c.split(' ').length).toBeGreaterThanOrEqual(2);
    expect(VERSES[i].lines.join(' ').startsWith(c)).toBe(true);
  });
});

test('a cue grows until it can only be one verse', () => {
  const verse = (id: string, line: string) => ({ ...VERSES[0], id, lines: [line] });
  const verses = [verse('a', 'राम दूत अतुलित बल।'), verse('b', 'राम दूत महा बीर।'), verse('c', 'जय जय जय॥')];
  expect(verses.map((v) => cue(v, verses))).toEqual(['राम दूत अतुलित', 'राम दूत महा', 'जय जय']);
});

test('the mala opens after eleven paaths', () => {
  expect([0, 10, 11, 200].map(malaOpensIn)).toEqual([11, 1, 0, 0]);
});

test('pressing a flower moves the place, and pressing the last one takes it back', () => {
  expect([placeAfterPress(0, 0), placeAfterPress(3, 7), placeAfterPress(3, 2), placeAfterPress(8, 1)]).toEqual([1, 8, 2, 2]);
});
