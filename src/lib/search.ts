import { CHARACTERS, type Character } from '../content/glossary.ts';
import { transliterate } from './transliterate.ts';

/** Lower-case without diacritics, so "siya" finds Siyahiṁ. */
export const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export type CharacterEntry = { character: Character; /** What the Chalisa calls them, in Roman. */ names: string[]; text: string };

const index: CharacterEntry[] = CHARACTERS.map((c) => {
  const names = c.calledAs.map((n) => transliterate(n.word, 'roman'));
  return { character: c, names, text: plain([c.name, c.native, c.role, ...c.calledAs.map((n) => n.word), ...names].join(' ')) };
});

/** Matches names, roles and what the Chalisa calls them. An empty search gives everyone. */
export const searchCharacters = (query: string) => index.filter((e) => e.text.includes(plain(query.trim())));
