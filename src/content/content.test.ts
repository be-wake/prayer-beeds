import assert from 'node:assert/strict';
import { CHARACTERS } from './glossary';
import { LINES, linePlace, VERSES } from './chalisa';

test('the text has 2 dohas, 40 chaupais and a closing doha', () => {
  assert.equal(VERSES.length, 43);
  assert.deepEqual([VERSES[0].id, VERSES[1].id, VERSES[2].id, VERSES[41].id, VERSES[42].id], ['d1', 'd2', 'c1', 'c40', 'd3']);
  for (const v of VERSES) assert.equal(v.lines.length, v.kind === 'doha' ? 4 : 2, v.id);
});

test('the paath ends with the jaikara, which is not counted as part of the doha', () => {
  assert.equal(LINES.length, 94);
  assert.equal(linePlace(VERSES[42], 3), 'Line 4 of 4');
  assert.equal(linePlace(VERSES[42], LINES[93].lineIndex), 'Jaikara');
});

test('every glossed word and glossary name appears in its verse', () => {
  for (const v of VERSES) for (const w of v.words) {
    assert.ok(w.meaning, `${v.id} ${w.word}`);
    assert.ok(v.lines.join(' ').replace(/[।॥]/g, '').includes(w.word), `${v.id} ${w.word}`);
  }
  for (const c of CHARACTERS) for (const { word, verseId } of c.calledAs) {
    assert.ok(VERSES.find((v) => v.id === verseId)?.lines.join(' ').includes(word), `${c.id} ${word}`);
  }
});
