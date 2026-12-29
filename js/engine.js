/* Branching engine: no DOM, no storage. Loaded by the page and by the Node tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Engine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const QUALITY = {
    best: { label: 'Appropriate', points: 2 },
    ok: { label: 'Acceptable, not ideal', points: 1 },
    poor: { label: 'Suboptimal', points: 0 },
    danger: { label: 'Unsafe', points: 0 }
  };
  const OUTCOME = { good: 'Good outcome', mixed: 'Avoidable harm', bad: 'Poor outcome' };
  const TAGS = ['Certain', 'Likely', 'Guessing'];
  const ID = /^[a-z][a-z0-9_-]{0,39}$/i;
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const has = (o, k) => isObj(o) && Object.prototype.hasOwnProperty.call(o, k);
  const blank = v => typeof v !== 'string' || !v.trim();

  /* Returns {errors, warnings}: each item is {node, msg}. A case with errors cannot be played. */
  function validate(c) {
    const errors = [], warnings = [];
    const err = (msg, node) => errors.push({ node: node || null, msg });
    const warn = (msg, node) => warnings.push({ node: node || null, msg });
    if (!isObj(c)) { err('The case is not a JSON object.'); return { errors, warnings }; }
    if (typeof c.id !== 'string' || !ID.test(c.id)) err('The case id must start with a letter and use only letters, digits, - and _.');
    if (blank(c.title)) err('The case has no title.');
    if (!isObj(c.nodes) || !Object.keys(c.nodes).length) { err('The case has no steps.'); return { errors, warnings }; }
    if (!has(c.nodes, c.start)) err('The starting step does not exist.');
    if (c.refs !== undefined && !Array.isArray(c.refs)) err('References must be a list.');
    const refs = Array.isArray(c.refs) ? c.refs : [];
    refs.forEach((r, i) => {
      if (!isObj(r) || blank(r.id) || blank(r.text)) err(`Reference ${i + 1} needs an id and a citation.`);
      else if (r.url && !/^https:\/\//.test(r.url)) err(`Reference "${r.id}" must link to an https address.`);
    });
    const refIds = new Set(refs.filter(isObj).map(r => r.id));
    let ends = 0;
    for (const [id, n] of Object.entries(c.nodes)) {
      if (!ID.test(id)) err(`Step id "${id}" is not valid.`, id);
      if (!isObj(n)) { err('This step is not an object.', id); continue; }
      if (blank(n.title)) err('The step has no title.', id);
      if (blank(n.text)) err('The step has no narrative.', id);
      if (n.vitals !== undefined && !isObj(n.vitals)) err('Vitals must be an object.', id);
      if (n.findings !== undefined && !Array.isArray(n.findings)) err('Findings must be a list.', id);
      if (n.outcome) {
        ends++;
        if (!has(OUTCOME, n.outcome)) err(`Unknown outcome "${n.outcome}".`, id);
        continue;
      }
      if (!Array.isArray(n.options) || n.options.length < 2) { err('A decision step needs at least two options.', id); if (!Array.isArray(n.options)) continue; }
      if (blank(n.prompt)) warn('The step asks no question.', id);
      let best = 0;
      n.options.forEach((o, i) => {
        const at = `Option ${i + 1}`;
        if (!isObj(o)) { err(`${at} is not an object.`, id); return; }
        if (blank(o.text)) err(`${at} has no text.`, id);
        if (!has(QUALITY, o.quality)) err(`${at} has no valid rating.`, id);
        if (o.quality === 'best') best++;
        if (!has(c.nodes, o.next)) err(`${at} leads nowhere.`, id);
        if (blank(o.feedback)) warn(`${at} has no feedback.`, id);
        if (o.tag && !TAGS.includes(o.tag)) err(`${at} has an unknown confidence tag.`, id);
        if (o.refs !== undefined && !Array.isArray(o.refs)) err(`${at}: refs must be a list.`, id);
        else (o.refs || []).forEach(r => { if (!refIds.has(r)) err(`${at} cites "${r}", which is not in the reference list.`, id); });
      });
      if (!best) warn('No option is rated Appropriate.', id);
    }
    if (!ends) err('The case has no ending.');
    if (!errors.length) {
      const reach = reachable(c, c.start);
      for (const id of Object.keys(c.nodes)) {
        if (!reach.has(id)) warn('No path leads to this step.', id);
        else if (![...reachable(c, id)].some(x => c.nodes[x].outcome)) err('A learner who gets here can never finish.', id);
      }
    }
    return { errors, warnings };
  }

  function reachable(c, from) {
    const seen = new Set([from]), queue = [from];
    while (queue.length) for (const o of c.nodes[queue.shift()].options || [])
      if (has(c.nodes, o.next) && !seen.has(o.next)) { seen.add(o.next); queue.push(o.next); }
    return seen;
  }

  /* A run is plain JSON, so it can be saved and resumed. steps: [{node, option}] */
  const start = (c, seed) => ({ caseId: c.id, seed: seed >>> 0, at: c.start, steps: [] });

  function choose(c, run, index) {
    const n = c.nodes[run.at];
    if (n.outcome || !n.options[index]) throw new RangeError('No such option at this step.');
    return { ...run, at: n.options[index].next, steps: [...run.steps, { node: run.at, option: index }] };
  }

  /* Go back to just before decision i, dropping it and everything after. */
  const rewind = (run, i) => ({ ...run, at: run.steps[i].node, steps: run.steps.slice(0, i) });

  /* True if a saved run still fits the case, which may have been edited since. */
  function fits(c, run) {
    if (!isObj(run) || !Array.isArray(run.steps) || run.caseId !== c.id) return false;
    let at = c.start;
    for (const s of run.steps) {
      if (!s || s.node !== at || !has(c.nodes, at)) return false;
      const o = (c.nodes[at].options || [])[s.option];
      if (!o) return false;
      at = o.next;
    }
    return at === run.at && has(c.nodes, at);
  }

  function score(c, run) {
    let got = 0, unsafe = 0;
    for (const s of run.steps) {
      const q = c.nodes[s.node].options[s.option].quality;
      got += QUALITY[q].points;
      if (q === 'danger') unsafe++;
    }
    const max = run.steps.length * 2;
    return { got, max, unsafe, percent: max ? Math.round(100 * got / max) : 0, outcome: c.nodes[run.at].outcome || null };
  }

  /* Stable shuffle: same run and step give the same order, so a reload does not move the options. */
  function order(run, count) {
    let s = (run.seed ^ Math.imul(run.steps.length + 1, 0x9e3779b1)) >>> 0;
    const next = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const a = Array.from({ length: count }, (_, i) => i);
    for (let i = count - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* Breadth-first rows for the map; steps no path reaches go in a last row. */
  function layers(c) {
    const depth = { }, rows = [];
    if (has(c.nodes, c.start)) {
      depth[c.start] = 0;
      const queue = [c.start];
      while (queue.length) {
        const id = queue.shift();
        (rows[depth[id]] = rows[depth[id]] || []).push(id);
        for (const o of c.nodes[id].options || []) if (has(c.nodes, o.next) && !has(depth, o.next)) { depth[o.next] = depth[id] + 1; queue.push(o.next); }
      }
    }
    const lost = Object.keys(c.nodes).filter(id => !has(depth, id));
    if (lost.length) { lost.forEach(id => depth[id] = rows.length); rows.push(lost); }
    return { rows, depth };
  }

  return { QUALITY, OUTCOME, TAGS, ID, validate, start, choose, rewind, fits, score, order, layers };
});
