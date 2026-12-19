const test = require('node:test'), assert = require('node:assert');
const Reco = require('../../src/js/reco.js');
test('косинусная похожесть: одинаковые векторы = 1, без общих признаков = 0', () => {
  assert.ok(Math.abs(Reco.cos({a:1, b:2}, {a:1, b:2}) - 1) < 1e-9);
  assert.strictEqual(Reco.cos({a:1}, {b:1}), 0);
  assert.strictEqual(Reco.cos({}, {a:1}), 0);
});
test('репетитор по нужному предмету стоит выше остальных', () => {
  const user = {need:['calc'], fac:'ala-eng', course:1};
  const tutors = [{id:'x', subjects:['psych'], fac:'ala-hum'}, {id:'y', subjects:['calc', 'discrete'], fac:'ala-eng'}, {id:'z', subjects:['db'], fac:'ala-eng'}];
  const s = Reco.rank(user, tutors, t => Reco.asTutor(t));
  assert.ok(s[1] > s[0] && s[1] > s[2]);
});
test('редкий общий признак весит больше частого (IDF)', () => {
  const w = Reco.idf([['a', 'b'], ['a'], ['a'], ['a', 'c']]);
  assert.ok(w.b > w.a);
});
