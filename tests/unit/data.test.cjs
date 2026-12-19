const test = require('node:test'), assert = require('node:assert');
const load = require('./load.cjs');
const D = load(['src/js/icons.js', 'src/js/data.js', 'src/js/reco.js']);
const ids = new Set(D.SUBJ.map(s => s.id));
const facs = new Set(D.UNIS.find(u => u.id === 'ala').faculties.map(f => f.id));
test('у каждого предмета уникальный id и официальное название', () => {
  assert.strictEqual(ids.size, D.SUBJ.length);
  for (const s of D.SUBJ) assert.ok(s.name && s.name.length > 1, s.id);
});
test('демо-репетиторы ведут только существующие предметы и учатся в Ala-Too', () => {
  for (const t of D.SEED_TUTORS) { assert.strictEqual(t.uni, 'ala'); assert.ok(facs.has(t.fac), t.fac); for (const s of t.subjects) assert.ok(ids.has(s), t.id + ':' + s); }
});
test('у демо-студентов «могу» и «нужно» не пересекаются', () => {
  for (const s of D.SEED_STUDENTS) for (const n of s.need) assert.ok(!s.can.includes(n), s.id + ':' + n);
});
test('тесты по предметам: 5 вопросов, верный ответ существует', () => {
  for (const [k, qs] of Object.entries(D.TESTS)) { assert.ok(ids.has(k), k); assert.strictEqual(qs.length, 5); for (const [, opts, c] of qs) assert.ok(c >= 0 && c < opts.length); }
});
test('предметы факультетов есть в каталоге', () => { for (const l of Object.values(D.FAC_SUBJ)) for (const s of l) assert.ok(ids.has(s), s); });
