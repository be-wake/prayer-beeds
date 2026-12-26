import assert from 'node:assert/strict';
import { LINES } from '../content/chalisa';
import { SCRIPTS } from '../content/scripts';
import { transliterate } from './transliterate';

test('transliteration leaves no Devanagari letters or unassigned code points', () => {
  for (const { id } of SCRIPTS) for (const { text } of LINES) {
    const out = transliterate(text, id);
    assert.doesNotMatch(out, /\p{Cn}/u, `${id}: ${out}`);
    if (id !== 'devanagari' && id !== 'marathi') assert.doesNotMatch(out, /[\u0900-\u0963]/, `${id}: ${out}`);
  }
});

test('transliteration spells known words correctly', () => {
  assert.equal(transliterate('जय हनुमान ज्ञान गुन सागर।', 'roman'), 'Jaya Hanumāna jñāna guna sāgara');
  assert.equal(transliterate('राम', 'tamil'), 'ராம');
  assert.equal(transliterate('ज्ञान', 'gurmukhi'), 'ਗਿਆਨ');
  assert.equal(transliterate('बुद्धि', 'gurmukhi'), 'ਬੁੱਧਿ');
  assert.equal(transliterate('कंचन', 'bengali'), 'কঞ্চন');
  assert.equal(transliterate('राम', 'assamese'), 'ৰাম');
  assert.equal(transliterate('ज्ञान', 'urdu'), 'گیان');
  assert.equal(transliterate('लाये', 'urdu'), 'لائے');
});
