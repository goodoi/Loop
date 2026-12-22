const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const { openStore } = require('../src/store.cjs');

const reminder = {
  id: 1, text: 'Revisar orçamento', kind: 'out', date: '2026-12-23', time: '10:30',
  dismissed: false, done: false
};

test('reabrir preserva pendências, histórico, avisos dispensados e tema', t => {
  const folder = mkdtempSync(join(tmpdir(), 'loop-db-'));
  const filename = join(folder, 'test.sqlite');
  const state = { theme: 'claro', items: [reminder, { ...reminder, id: 2, kind: 'in', done: true },
    { ...reminder, id: 3, dismissed: true }] };
  let db = openStore(filename);
  t.after(() => { db.close(); rmSync(folder, { recursive: true, force: true }); });
  assert.deepEqual(db.load(), { items: [], theme: 'escuro' });
  db.save(state);
  db.close();
  db = openStore(filename);
  assert.deepEqual(db.load(), state);
  db.save({ theme: 'escuro', items: [] });
  assert.deepEqual(db.load().items, []);
});

test('entrada inválida não substitui os dados anteriores', t => {
  const db = openStore(':memory:');
  t.after(() => db.close());
  const original = { theme: 'escuro', items: [reminder] };
  db.save(original);
  for (const bad of [{ text: ' ' }, { id: 0 }, { kind: 'x' }, { date: '2026-02-29' },
    { time: '24:60' }, { done: 1 }, { text: 'x'.repeat(281) }]) {
    assert.throws(() => db.save({ ...original, items: [{ ...reminder, ...bad }] }));
  }
  assert.throws(() => db.save({ ...original, items: [reminder, reminder] }));
  assert.deepEqual(db.load(), original);
});
