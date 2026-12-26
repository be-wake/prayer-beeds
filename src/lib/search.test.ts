import { CHARACTERS } from '../content/glossary';
import { searchCharacters } from './search';

const ids = (query: string) => searchCharacters(query).map((e) => e.character.id);

test('finds people by name, by role and by what the Chalisa calls them', () => {
  expect(ids('siya')).toContain('sita');
  expect(ids('  ANJANI ')).toContain('anjani');
  expect(ids('राम')).toContain('ram');
  expect(ids('god of the wind')).toEqual(['pavan']);
});

test('an empty search gives everyone, and an unknown name no one', () => {
  expect(ids('')).toHaveLength(CHARACTERS.length);
  expect(ids('zzz')).toEqual([]);
});
