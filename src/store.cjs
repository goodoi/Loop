const { DatabaseSync } = require('node:sqlite');

function validate({ items, theme }) {
  if (!Array.isArray(items) || !['escuro', 'claro'].includes(theme)) throw Error('Estado inválido');
  const ids = new Set();
  for (const item of items) {
    const { id, text, date, time, kind, done, dismissed } = item;
    if (!Number.isSafeInteger(id) || id <= 0 || ids.has(id) ||
        typeof text !== 'string' || !text.trim() || text.length > 280 ||
        typeof date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(date) ||
        new Date(date + 'T00:00:00Z').toISOString().slice(0, 10) !== date ||
        typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
        !['in', 'out'].includes(kind) ||
        (done !== undefined && typeof done !== 'boolean') ||
        (dismissed !== undefined && typeof dismissed !== 'boolean')) {
      throw Error('Lembrete inválido');
    }
    ids.add(id);
  }
}

function openStore(filename) {
  const db = new DatabaseSync(filename);
  db.exec(`
    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY, text TEXT NOT NULL, date TEXT NOT NULL,
      time TEXT NOT NULL, kind TEXT NOT NULL, done INTEGER NOT NULL, dismissed INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS preferences (id INTEGER PRIMARY KEY, theme TEXT NOT NULL);
  `);
  const insert = db.prepare('INSERT INTO reminders VALUES (?,?,?,?,?,?,?)');
  const theme = db.prepare('INSERT OR REPLACE INTO preferences VALUES (1,?)');
  return {
    load() {
      const state = {
        items: db.prepare('SELECT * FROM reminders ORDER BY id').all().map(row => ({
          ...row, done: Boolean(row.done), dismissed: Boolean(row.dismissed)
        })),
        theme: db.prepare('SELECT theme FROM preferences WHERE id=1').get()?.theme ?? 'escuro'
      };
      validate(state);
      return state;
    },
    save(state) {
      validate(state);
      // A lista, o histórico e o tema formam uma única alteração, inclusive ao desfazer.
      db.exec('BEGIN IMMEDIATE');
      try {
        db.exec('DELETE FROM reminders');
        for (const r of state.items) {
          insert.run(r.id, r.text, r.date, r.time, r.kind, r.done ? 1 : 0, r.dismissed ? 1 : 0);
        }
        theme.run(state.theme);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    close: () => db.close()
  };
}

module.exports = { openStore };
