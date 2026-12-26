import assert from 'node:assert/strict';
import { loadSaved, withDefaults, type Storage } from './saved';

const memory = (start: Record<string, string>) => {
  const kept = { ...start };
  const storage: Storage = { getItem: async (k) => kept[k] ?? null, setItem: async (k, v) => { kept[k] = v; } };
  return { kept, storage };
};

test('saved data survives damage and failed reads', async () => {
  const good = memory({ k: '{"name":"A"}' });
  assert.deepEqual(await loadSaved(good.storage, 'k', 0), { data: { name: 'A' }, canSave: true });
  good.kept.k = '{"name":"A';
  assert.deepEqual((await loadSaved(good.storage, 'k', 0)).data, { name: 'A' }, 'falls back to the last good copy');
  assert.equal(good.kept['k/damaged'], '{"name":"A');

  assert.deepEqual(await loadSaved(memory({}).storage, 'k', 0), { data: null, canSave: true }, 'first launch');

  let reads = 0;
  const flaky: Storage = { ...memory({ k: '{"name":"B"}' }).storage };
  const read = flaky.getItem;
  flaky.getItem = async (k) => { if (reads++ === 0) throw new Error('busy'); return read(k); };
  assert.deepEqual((await loadSaved(flaky, 'k', 0)).data, { name: 'B' }, 'tries again');
  flaky.getItem = async () => { throw new Error('locked'); };
  assert.deepEqual(await loadSaved(flaky, 'k', 0), { data: null, canSave: false }, 'never saves over data it could not read');

  const defaults = { name: '', count: 0, days: [] as string[], start: null as string | null };
  assert.deepEqual(withDefaults({ name: 5, count: 2, days: {}, start: 'x', old: 1 }, defaults), { name: '', count: 2, days: [], start: 'x' });
});
