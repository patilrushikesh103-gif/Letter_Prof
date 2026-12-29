const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const E = require('../js/engine.js');
global.window = {};
const dir = path.join(__dirname, '../cases');
fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => require(path.join(dir, f)));
const mini = () => ({ id: 'm', title: 'M', start: 'a', nodes: {
  a: { title: 'A', text: 'x', prompt: 'q', options: [{ text: '1', quality: 'best', feedback: 'f', next: 'z' }, { text: '2', quality: 'danger', feedback: 'f', next: 'a' }] },
  z: { title: 'Z', text: 'x', outcome: 'good' } } });
const msgs = c => E.validate(c).errors.map(e => e.msg).join('|');

for (const c of window.CASES) {
  test(`${c.id}: valid, no warnings`, () => assert.deepEqual(E.validate(c), { errors: [], warnings: [] }));
  test(`${c.id}: every all-Appropriate path ends well at 100%`, () => {
    const walk = run => {
      const n = c.nodes[run.at];
      if (n.outcome) { const s = E.score(c, run); assert.equal(n.outcome, 'good'); assert.equal(s.percent, 100); return; }
      assert.ok(run.steps.length < 20);
      n.options.forEach((o, i) => o.quality === 'best' && walk(E.choose(c, run, i)));
    };
    walk(E.start(c, 1));
  });
  test(`${c.id}: every reference is cited`, () => {
    const used = new Set(Object.values(c.nodes).flatMap(n => (n.options || []).flatMap(o => o.refs || [])));
    c.refs.forEach(r => assert.ok(used.has(r.id), r.id));
  });
}
test('validator catches broken links, dead loops, bad refs and bad URLs', () => {
  assert.equal(msgs(mini()), '');
  let c = mini(); c.nodes.a.options[0].next = 'nope'; assert.match(msgs(c), /leads nowhere/);
  c = mini(); c.nodes.a.options[0].next = 'constructor'; assert.match(msgs(c), /leads nowhere/);
  c = mini(); c.nodes.a.options[1].next = 'b'; c.nodes.b = { ...mini().nodes.a, options: [0, 1].map(() => ({ text: 'o', quality: 'poor', next: 'b' })) }; assert.match(msgs(c), /never finish/);
  c = mini(); c.nodes.a.options[0].refs = ['X']; assert.match(msgs(c), /not in the reference list/);
  c = mini(); c.refs = [{ id: 'X', text: 't', url: 'javascript:alert(1)' }]; assert.match(msgs(c), /https/);
  for (const bad of [null, [], 'x', {}, { nodes: [] }, { id: 'a', title: 'a', start: 'a', nodes: { a: null } }, { id: 'a', title: 'a', start: 'a', nodes: { a: { options: [null, 1] } } }]) assert.ok(E.validate(bad).errors.length);
});
test('score, rewind and saved-run checks', () => {
  const c = mini(); let r = E.start(c, 7);
  r = E.choose(c, r, 1); r = E.choose(c, r, 0);
  assert.deepEqual(E.score(c, r), { got: 2, max: 4, unsafe: 1, percent: 50, outcome: 'good' });
  assert.ok(E.fits(c, r));
  assert.equal(E.rewind(r, 1).at, 'a'); assert.equal(E.rewind(r, 1).steps.length, 1);
  assert.ok(!E.fits(c, { ...r, at: 'a' }));
  assert.throws(() => E.choose(c, r, 0));
});
test('option order is a stable permutation', () => {
  const r = E.start(mini(), 42);
  assert.deepEqual(E.order(r, 4), E.order(r, 4));
  assert.deepEqual([...E.order(r, 4)].sort(), [0, 1, 2, 3]);
  const first = new Set(); for (let s = 0; s < 50; s++) first.add(E.order(E.start(mini(), s), 4)[0]);
  assert.equal(first.size, 4);
});
test('the correct option is not given away by being the longest', () => {
  for (const c of window.CASES) {
    const steps = Object.values(c.nodes).filter(n => !n.outcome);
    const longest = steps.filter(n => n.options.reduce((a, b) => b.text.length > a.text.length ? b : a).quality === 'best').length;
    assert.ok(longest / steps.length <= 0.4, `${c.id}: longest option is correct in ${longest} of ${steps.length} steps`);
  }
});
