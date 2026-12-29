{
const $ = (s, r = document) => r.querySelector(s), E = window.Engine, main = $('#main');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = v => JSON.parse(JSON.stringify(v));

/* ---------- storage: one browser only; the app still works when it is blocked ---------- */
const KEY = 'branching-cases-v1';
const blankStore = { custom: [], runs: {}, best: {}, mode: 'now', draft: null };
let store = { ...blankStore };
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s && typeof s === 'object') store = { ...blankStore, ...s };
  if (!Array.isArray(store.custom)) store.custom = [];
  store.custom = store.custom.filter(c => !E.validate(c).errors.length);
} catch {}
let warned = false;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { if (!warned) { warned = true; toast('This browser is not saving. Export your work before closing.'); } } };

let toastTimer;
function toast(msg) { $('#toast').textContent = msg; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').textContent = '', 4500); }
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied.'); }
  catch {
    const d = $('#manual') || main.appendChild(Object.assign(document.createElement('div'), { id: 'manual', className: 'band' }));
    d.innerHTML = '<label class="f">Copying was blocked. Select this text and copy it.<textarea rows="8" readonly></textarea></label>';
    const t = $('textarea', d); t.value = text; t.focus(); t.select();
  }
}
const builtin = window.CASES || [];
const all = () => [...builtin, ...store.custom];
const byId = id => all().find(c => c.id === id);
const go = hash => { if (location.hash === '#' + hash) route(); else location.hash = hash; };

/* ---------- monitor ---------- */
function trace(hr, rhythm, sec = 6) {
  const W = 1200, px = W / sec; let d = 'M0 50';
  if (rhythm === 'flat' || !(hr > 0) && rhythm !== 'vf') return d + ` L${W} 50`;
  if (rhythm === 'vf') { for (let x = 0; x <= W; x += 9) d += ` L${x} ${(50 + 17 * Math.sin(x / 13) + 13 * Math.sin(x / 7.3 + 1)).toFixed(1)}`; return d; }
  const step = 60 / hr * px, u = Math.min(1, step / 100);
  for (let x = step * .3, i = 0; x < W; x += step, i++) {
    const wide = rhythm === 'vt' && i % 9 > 2 || rhythm === 'ectopic' && i % 4 === 3;
    const p = wide ? [[-30, 50], [-14, 8], [4, 30], [20, 86], [40, 50]]
      : [[-34, 50], [-26, 43], [-18, 50], [-7, 50], [-4, 55], [0, 8], [5, 66], [9, 50], [26, 50], [38, 39], [50, 50]];
    d += p.map(([a, b]) => ` L${Math.max(0, x + a * u).toFixed(1)} ${b}`).join('');
  }
  return d + ` L${W} 50`;
}
const strip = (n, sec) => `<svg class="strip" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true"><path d="${trace(Number(n.vitals?.hr), n.rhythm, sec)}"/></svg>`;
const VITALS = [['hr', 'Heart rate', '/min'], ['bp', 'Blood pressure', 'mmHg'], ['rr', 'Resp. rate', '/min'], ['spo2', 'SpO₂', '%'], ['gcs', 'GCS', 'of 15'], ['temp', 'Temp.', '°C']];
function monitor(n, prev) {
  const v = n.vitals || {}, shown = VITALS.filter(([k]) => v[k] !== undefined && v[k] !== '');
  if (!shown.length) return '';
  return `<section class="monitor band" aria-label="Patient monitor">${strip(n)}<dl class="vitals">${shown.map(([k, label, unit]) => {
    const a = parseFloat(prev?.vitals?.[k]), b = parseFloat(v[k]);
    const was = prev && a !== b && prev.vitals?.[k] !== undefined ? `${b > a ? '↑' : b < a ? '↓' : ''} was ${esc(prev.vitals[k])}` : esc(unit);
    return `<div><dt>${label}</dt><dd>${esc(v[k])}</dd><small>${was}</small></div>`;
  }).join('')}</dl><p class="cap"><span>${esc(n.time || '')}</span><span>6-second rhythm strip, illustrative</span></p></section>`;
}

/* ---------- decision map ---------- */
function wrap(s, max = 21) {
  const out = ['']; for (const w of String(s).split(/\s+/)) (out[out.length - 1] + ' ' + w).trim().length > max && out[out.length - 1] ? out.push(w) : out[out.length - 1] = (out[out.length - 1] + ' ' + w).trim();
  if (out.length > 2) { out.length = 2; out[1] = out[1].slice(0, max - 1) + '…'; }
  return out.map(l => l.length > max + 2 ? l.slice(0, max) + '…' : l);
}
function map(c, { steps = [], at = null, selected = null, click = false } = {}) {
  const { rows, depth } = E.layers(c), bw = 172, bh = 54, gx = 26, gy = 62, side = 46;
  const cols = Math.max(...rows.map(r => r.length)), W = cols * (bw + gx) + side * 2, H = rows.length * (bh + gy) - gy + 40, pos = {};
  rows.forEach((r, y) => r.forEach((id, i) => pos[id] = { x: W / 2 - (r.length * (bw + gx) - gx) / 2 + i * (bw + gx), y: 20 + y * (bh + gy) }));
  const on = new Set(steps.map(s => s.node + '>' + c.nodes[s.node].options[s.option].next)), visited = new Set([...steps.map(s => s.node), at]);
  const drawn = new Set(), lines = [];
  for (const [id, n] of Object.entries(c.nodes)) for (const o of n.options || []) {
    const key = id + '>' + o?.next, b = o && Object.hasOwn(pos, o.next) && pos[o.next], a = pos[id];
    if (!b || drawn.has(key)) continue; drawn.add(key);
    const down = depth[o.next] > depth[id], x1 = a.x + bw / 2, x2 = b.x + bw / 2;
    let d;
    if (down) { const y1 = a.y + bh, m = (b.y - y1) / 2; d = `M${x1} ${y1} C${x1} ${y1 + m} ${x2} ${b.y - m} ${x2} ${b.y}`; }
    else if (depth[o.next] === depth[id]) { const y = a.y + bh; d = `M${x1 + 30} ${y} C${x1 + 30} ${y + 46} ${x2 - 30} ${y + 46} ${x2 - 30} ${y}`; }
    else { const y2 = b.y + bh, m = (a.y - y2) / 2; d = `M${x1 + 40} ${a.y} C${x1 + 40} ${a.y - m} ${x2 + 40} ${y2 + m} ${x2 + 40} ${y2}`; }
    lines.push([on.has(key), `<path class="e${down ? '' : ' back'}${on.has(key) ? ' on' : ''}" d="${d}"/>`]);
  }
  lines.sort((a, b) => a[0] - b[0]);
  return `<div class="map" tabindex="0" role="region" aria-label="Decision map, scrollable"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${lines.map(l => l[1]).join('')}${Object.entries(c.nodes).map(([id, n]) => {
    const p = pos[id], t = wrap(n.title || id);
    return `<g class="${visited.has(id) ? 'on ' : ''}${selected === id ? 'sel ' : ''}${n.outcome ? 'end' : ''}" ${click ? `role="button" tabindex="0" data-node="${esc(id)}" aria-label="Edit step: ${esc(n.title || id)}"` : ''}><rect x="${p.x}" y="${p.y}" width="${bw}" height="${bh}" rx="6"/>${t.map((l, i) => `<text x="${p.x + bw / 2}" y="${p.y + bh / 2 + 5 + (i - (t.length - 1) / 2) * 17}" text-anchor="middle">${esc(l)}</text>`).join('')}</g>`;
  }).join('')}</svg></div>`;
}

/* ---------- case list ---------- */
function library() {
  document.title = 'Branching clinical cases';
  main.innerHTML = `<div class="band stack"><h1>Your decisions change what happens next</h1>
  <p>Read the monitor, choose an action and live with the result. Each case takes about 10 minutes and ends with a debrief.</p>
  <ul class="cases">${all().map(c => {
    const n = c.nodes[c.start], run = store.runs[c.id], b = store.best[c.id], ds = Object.values(c.nodes), live = run && E.fits(c, run) && run.steps.length && !c.nodes[run.at].outcome;
    return `<li><div class="mini">${strip(n)}</div><div class="body"><h2>${esc(c.title)}</h2><p class="small soft">${esc(c.topic || 'Your own case')}</p><p>${esc(c.summary || '')}</p>
    <p class="small soft">${ds.filter(x => !x.outcome).length} decision points, ${ds.filter(x => x.outcome).length} endings${Number.isFinite(b) ? `. Your best: ${b}%` : ''}</p>
    <div class="row"><button class="main" data-play="${esc(c.id)}">${live ? 'Resume' : 'Start case'}</button><button data-edit="${esc(c.id)}">${builtin.includes(c) ? 'Copy and edit' : 'Edit'}</button>${builtin.includes(c) ? '' : `<button data-del="${esc(c.id)}">Delete</button>`}</div></div></li>`;
  }).join('')}</ul></div>
  <div class="band tint"><fieldset><legend>When should feedback appear?</legend><div class="seg">
  <label><input type="radio" name="mode" id="mode-now" value="now" ${store.mode !== 'end' ? 'checked' : ''}> After each decision (learning)</label>
  <label><input type="radio" name="mode" id="mode-end" value="end" ${store.mode === 'end' ? 'checked' : ''}> Only in the debrief (assessment)</label></div></fieldset></div>`;
}

/* ---------- playing ---------- */
let pending = null; /* decision made, feedback on screen: {run, index} */
const newRun = c => store.runs[c.id] = E.start(c, Math.floor(Math.random() * 2 ** 32));
const refList = (c, ids) => (ids || []).map(id => (c.refs || []).find(r => r.id === id)).filter(Boolean).map(r => r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.text)}</a>` : esc(r.text));
const feedback = (c, o) => `<p class="q q-${o.quality}">${E.QUALITY[o.quality].label}</p><p>${esc(o.feedback)}${o.tag ? ` <span class="tag">[${esc(o.tag)}]</span>` : ''}</p>`;

function play(id) {
  const c = byId(id); if (!c) { go('cases'); return; }
  document.title = c.title;
  let run = store.runs[id]; if (!E.fits(c, run)) run = newRun(c);
  const n = c.nodes[run.at], last = run.steps.at(-1), prev = last && c.nodes[last.node];
  if (n.outcome) return debrief(c, run, n, prev);
  const picked = pending && pending.id === id ? pending.index : null;
  main.innerHTML = `${monitor(n, prev)}<div class="band play"><section class="stack"><p class="small soft">${esc(c.title)}. Decision ${run.steps.length + 1}</p><h1 tabindex="-1" id="head">${esc(n.title)}</h1><p>${esc(n.text)}</p>
  ${n.findings?.length ? `<h3>Findings</h3><ul class="find">${n.findings.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
  <div class="row"><button data-restart="${esc(id)}">Restart case</button><a class="btn" href="#cases">Leave</a></div></section>
  <section>${picked === null ? `<form id="decide" class="opts"><fieldset><legend>${esc(n.prompt || 'What do you do?')}</legend>${E.order(run, n.options.length).map(i => `<label><input type="radio" name="o" value="${i}" id="o-${i}"><span>${esc(n.options[i].text)}</span></label>`).join('')}</fieldset><button class="main" disabled>Commit to this decision</button></form>`
    : `<div class="stack"><h2>You chose</h2><p>${esc(n.options[picked].text)}</p><div class="fb stack" id="fb" tabindex="-1">${feedback(c, n.options[picked])}${refList(c, n.options[picked].refs).map(r => `<p class="small soft">${r}</p>`).join('')}</div><button class="main" id="onward">See what happens</button></div>`}</section></div>`;
}
function advance(id, index) {
  const c = byId(id), run = E.choose(c, store.runs[id], index); store.runs[id] = run; pending = null;
  if (c.nodes[run.at].outcome) store.best[id] = Math.max(store.best[id] || 0, E.score(c, run).percent);
  save(); show();
}
/* Redraw, then move reading position to the new content. */
function show(target = '#head') { route(false); window.scrollTo(0, 0); $(target)?.focus({ preventScroll: target === '#head' }); }

function debrief(c, run, n, prev) {
  const s = E.score(c, run);
  main.innerHTML = `${monitor(n, prev)}<div class="band stack"><p class="q q-${{ good: 'best', mixed: 'poor', bad: 'danger' }[n.outcome]}">${E.OUTCOME[n.outcome]}</p><h1 tabindex="-1" id="head">${esc(n.title)}</h1><p>${esc(n.text)}</p>
  <div class="big"><div><b>${s.percent}%</b>decision score</div><div><b>${run.steps.length}</b>decisions made</div><div><b>${s.unsafe}</b>unsafe ${s.unsafe === 1 ? 'choice' : 'choices'}</div></div>
  <p class="small soft">Appropriate scores 2, acceptable 1, others 0. This is a prompt for discussion, not a validated assessment score.</p>
  <div class="row"><button class="main" data-restart="${esc(c.id)}">Play again</button><button id="report">Copy report</button><a class="btn" href="#cases">All cases</a></div></div>
  <div class="band tint stack"><h2>Your path through the case</h2><p class="small">Your route is the thick line. Dashed lines lead sideways or back to an earlier step. Rounded boxes are endings.</p>${map(c, { steps: run.steps, at: run.at })}</div>
  <div class="band stack"><h2>Decision by decision</h2><ol class="trail">${run.steps.map((st, i) => {
    const m = c.nodes[st.node], o = m.options[st.option], best = m.options.filter(x => x.quality === 'best' && x !== o);
    return `<li><div class="stack"><h3>${esc(m.title)}</h3><button data-rewind="${i}">Try another branch from here</button></div><div class="stack"><p>${esc(o.text)}</p>${feedback(c, o)}${best.length ? `<p><b>${o.quality === 'best' ? 'Also defensible' : 'Better choice'}:</b> ${best.map(x => esc(x.text)).join('; ')}</p>` : ''}</div></li>`;
  }).join('')}</ol></div>
  <div class="band tint stack">${c.objectives?.length ? `<h2>What this case teaches</h2><ul>${c.objectives.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
  ${c.refs?.length ? `<h2>References</h2><ol>${refList(c, c.refs.map(r => r.id)).map(r => `<li>${r}</li>`).join('')}</ol>` : ''}
  <p class="small">Confidence tags: Certain, supported by guidelines or primary data; Likely, strong inference; Guessing, reasoned speculation.</p></div>`;
}
function report(c, run) {
  const s = E.score(c, run);
  return [`${c.title}`, `Outcome: ${E.OUTCOME[s.outcome]} (${c.nodes[run.at].title})`, `Score: ${s.got}/${s.max} (${s.percent}%), unsafe choices: ${s.unsafe}`, '',
    ...run.steps.map((st, i) => { const m = c.nodes[st.node], o = m.options[st.option]; return `${i + 1}. ${m.title}\n   Chose: ${o.text}\n   ${E.QUALITY[o.quality].label}`; })].join('\n');
}

/* ---------- editor ---------- */
let sel = null, undo = [], importing = false;
const skeleton = () => ({ id: freeId('my-case'), title: 'Untitled case', summary: '', topic: '', start: 'step1', objectives: [], refs: [], nodes: {
  step1: { title: 'First assessment', time: '0 min', text: 'Describe what the learner sees.', vitals: { hr: 90, bp: '120/80', rr: 18, spo2: 97, gcs: 15 }, findings: [], prompt: 'What do you do first?', options: [
    { text: 'The appropriate action', quality: 'best', feedback: '', next: 'end-good' }, { text: 'A tempting error', quality: 'danger', feedback: '', next: 'end-bad' }] },
  'end-good': { title: 'Recovery', outcome: 'good', text: 'Describe the good outcome.' }, 'end-bad': { title: 'Deterioration', outcome: 'bad', text: 'Describe the harm.' } } });
function freeId(base) { base = base.slice(0, 34); let id = base, i = 2; while (byId(id)) id = `${base}-${i++}`; return id; }
function openEditor(c) {
  const own = store.custom.includes(c), d = clone(c);
  if (!own) { d.id = freeId(c.id + '-copy'); d.title += ' (copy)'; }
  store.draft = d; sel = d.start; undo = []; save(); go('write');
}
const opts = (list, v) => list.map(([k, l]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`).join('');
const field = (label, path, v, kind = 'input', extra = '') => { const id = 'f-' + path.replace(/[^\w-]/g, '-'); return `<label class="f">${label}${kind === 'input' ? `<input id="${id}" data-p="${esc(path)}" value="${esc(v)}" ${extra}>` : `<textarea id="${id}" data-p="${esc(path)}" rows="${kind}" ${extra}>${esc(v)}</textarea>`}</label>`; };
const pick = (label, path, list, v) => `<label class="f">${label}<select id="f-${path.replace(/[^\w-]/g, '-')}" data-p="${esc(path)}">${opts(list, v)}</select></label>`;

function editor() {
  document.title = 'Write a case';
  const d = store.draft;
  if (!d || importing) {
    main.innerHTML = `<div class="band stack"><h1 id="head" tabindex="-1">Write a case</h1><p>Start from a blank case, or use “Copy and edit” on any case in the list. You can also paste a case that someone exported.</p>
    <div class="row"><button class="main" id="blank">Start a blank case</button>${d ? '<button id="cancel-import">Back to my draft</button>' : ''}</div>
    <label class="f">Paste exported case<textarea id="paste" rows="9" spellcheck="false"></textarea></label><div class="row"><button id="import">Import pasted case</button><label class="f">Or choose a .json file<input type="file" id="file" accept=".json,application/json"></label></div><div id="import-err" role="alert"></div></div>`;
    return;
  }
  if (!Object.hasOwn(d.nodes, sel)) sel = Object.hasOwn(d.nodes, d.start) ? d.start : Object.keys(d.nodes)[0];
  const n = d.nodes[sel], ids = Object.entries(d.nodes).map(([k, x]) => [k, x.title || k]);
  main.innerHTML = `<div class="band stack"><h1 id="head" tabindex="-1">${esc(d.title || 'Untitled case')}</h1>
  <div class="row"><button class="main" id="keep">Save and preview</button><button id="undo" ${undo.length ? '' : 'disabled'}>Undo</button><button id="export">Copy as JSON</button><button id="download">Download</button><button id="to-import">Import</button><button id="close">Close draft</button></div>
  <p class="small soft">Drafts and saved cases stay in this browser only. Export a copy to back up or share.</p><div id="issues"></div></div>
  <div class="band tint edit"><section class="stack"><h2>Map</h2><div id="mapbox"></div><div class="row"><button data-add="decision">Add decision step</button><button data-add="end">Add ending</button></div>
    <h2>Case details</h2>${field('Title', 'title', d.title)}${field('Topic', 'topic', d.topic)}${field('Summary for the case list', 'summary', d.summary, 3)}${pick('Starting step', 'start', ids, d.start)}
    ${field('Learning objectives, one per line', 'objectives', (d.objectives || []).join('\n'), 4, 'data-lines')}
    ${field('References, one per line: short id | citation | https link', 'refs', (d.refs || []).map(r => [r.id, r.text, r.url].filter(Boolean).join(' | ')).join('\n'), 5, 'data-refs')}</section>
  <section class="stack"><h2>${n.outcome ? 'Ending' : 'Decision step'}</h2>${field('Step title', `nodes/${sel}/title`, n.title)}${field('Time label', `nodes/${sel}/time`, n.time)}${field('What the learner reads', `nodes/${sel}/text`, n.text, 5)}
    <div class="f3">${VITALS.map(([k, l]) => field(l, `nodes/${sel}/vitals/${k}`, n.vitals?.[k])).join('')}</div>
    ${pick('Rhythm on the monitor', `nodes/${sel}/rhythm`, [['', 'Sinus'], ['ectopic', 'Ventricular ectopics'], ['vt', 'Runs of VT'], ['vf', 'Ventricular fibrillation'], ['flat', 'Asystole']], n.rhythm || '')}
    ${n.outcome ? pick('Outcome', `nodes/${sel}/outcome`, Object.entries(E.OUTCOME), n.outcome) : `${field('Findings, one per line', `nodes/${sel}/findings`, (n.findings || []).join('\n'), 4, 'data-lines')}${field('Question', `nodes/${sel}/prompt`, n.prompt)}
    ${(n.options || []).map((o, i) => `<div class="opt stack"><h3>Option ${i + 1}</h3>${field('Action', `nodes/${sel}/options/${i}/text`, o.text, 2)}<div class="f2">${pick('Rating', `nodes/${sel}/options/${i}/quality`, Object.entries(E.QUALITY).map(([k, q]) => [k, q.label]), o.quality)}${pick('Leads to', `nodes/${sel}/options/${i}/next`, Object.hasOwn(d.nodes, o.next) ? ids : [[o.next || '', 'Choose a step'], ...ids], o.next || '')}</div>
      ${field('Feedback', `nodes/${sel}/options/${i}/feedback`, o.feedback, 3)}<div class="f2">${pick('Confidence tag', `nodes/${sel}/options/${i}/tag`, [['', 'None'], ...E.TAGS.map(t => [t, t])], o.tag || '')}${field('Reference ids, separated by commas', `nodes/${sel}/options/${i}/refs`, (o.refs || []).join(', '), 'input', 'data-list')}</div><button data-rmopt="${i}">Remove option</button></div>`).join('')}<button data-addopt>Add option</button>`}
    <button data-rmnode ${Object.keys(d.nodes).length < 2 ? 'disabled' : ''}>Delete this step</button></section></div>`;
  refresh();
}
/* Only the parts that depend on typing, so the field in use keeps its focus. */
function refresh() {
  const d = store.draft, { errors, warnings } = E.validate(d);
  const old = $('#mapbox .map'), left = old?.scrollLeft, top = old?.scrollTop;
  $('#mapbox').innerHTML = map(d, { selected: sel, click: true });
  const box = $('#mapbox .map'); if (old) box.scrollTo(left, top); else { const r = $('.sel rect', box); box.scrollTo(+r.getAttribute('x') + 86 - box.clientWidth / 2, +r.getAttribute('y') - 60); }
  $('#head').textContent = d.title || 'Untitled case'; $('#keep').disabled = !!errors.length; $('#undo').disabled = !undo.length;
  const line = (x, k) => `<li><button ${x.node ? `data-node="${esc(x.node)}"` : 'disabled'}><span><b class="q-${k}">${k === 'danger' ? 'Fix' : 'Check'}:</b> ${x.node ? esc(d.nodes[x.node]?.title || x.node) + ': ' : ''}${esc(x.msg)}</span></button></li>`;
  $('#issues').innerHTML = errors.length + warnings.length ? `<details ${errors.length ? 'open' : ''}><summary>${errors.length} to fix, ${warnings.length} to check</summary><ul class="issues">${errors.map(x => line(x, 'danger')).join('')}${warnings.map(x => line(x, 'poor')).join('')}</ul></details>` : '<p class="q q-best">Ready to play: every path reaches an ending.</p>';
}
const mark = () => { undo.push(JSON.stringify(store.draft)); if (undo.length > 60) undo.shift(); };
function setField(el) {
  let v = el.value; const path = el.dataset.p.split('/'), lines = s => s.split('\n').map(x => x.trim()).filter(Boolean);
  if ('lines' in el.dataset) v = lines(v);
  if ('list' in el.dataset) v = v.split(',').map(x => x.trim()).filter(Boolean);
  if ('refs' in el.dataset) v = lines(v).map(l => { const [id, text, url] = l.split('|').map(x => x.trim()); return { id, text: text || '', ...(url ? { url } : {}) }; });
  let o = store.draft; for (const k of path.slice(0, -1)) o = o[k] ??= {};
  const k = path.at(-1);
  if (path.at(-2) === 'vitals' && v !== '' && k !== 'bp' && Number.isFinite(+v)) v = +v;
  if (v === '' && ['tag', 'rhythm', 'time'].includes(k) || v === '' && path.at(-2) === 'vitals') delete o[k]; else o[k] = v;
}
function importText(text) {
  let c; try { c = JSON.parse(text); } catch { $('#import-err').textContent = 'That is not valid JSON. Copy the whole export and try again.'; return; }
  const { errors } = E.validate(c);
  if (errors.length) { $('#import-err').innerHTML = `<p>This case cannot be imported yet:</p><ul>${errors.slice(0, 8).map(e => `<li>${esc((e.node ? e.node + ': ' : '') + e.msg)}</li>`).join('')}</ul>`; return; }
  if (byId(c.id)) c.id = freeId(c.id);
  store.draft = c; sel = c.start; undo = []; importing = false; save(); show(); toast('Imported as a draft. Save it to add it to your cases.');
}
async function download() {
  const d = store.draft, data = JSON.stringify(d, null, 2), filename = d.id + '.json';
  try {
    if (window.claude?.use) { const api = await window.claude.use('downloads'); if (api) { await api.save({ filename, data }); return; } toast('Downloads are not available here. Use Copy as JSON.'); return; }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([data], { type: 'application/json' })), download: filename });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } catch { toast('The file was not saved. You can use Copy as JSON instead.'); }
}

/* ---------- events ---------- */
const armed = (b, label) => { if (b.dataset.armed) return true; b.dataset.armed = 1; const t = b.textContent; b.textContent = label; setTimeout(() => { delete b.dataset.armed; b.textContent = t; }, 4000); return false; };
function selectNode(id) { sel = id; editor(); $('#f-nodes-' + id + '-title')?.focus(); }
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-node]'); if (!b || b.disabled) return;
  const x = b.dataset, d = store.draft, here = location.hash.slice(6);
  if (x.play) go('play-' + x.play);
  else if (x.edit) { const c = byId(x.edit); if (d && d.id !== c.id && !armed(b, 'Replace current draft?')) return; openEditor(c); }
  else if (x.del) { if (!armed(b, 'Press again to delete')) return; store.custom = store.custom.filter(c => c.id !== x.del); delete store.runs[x.del]; delete store.best[x.del]; save(); library(); }
  else if (x.restart) { newRun(byId(x.restart)); pending = null; save(); show(); }
  else if (x.rewind) { store.runs[here] = E.rewind(store.runs[here], +x.rewind); save(); show(); }
  else if (x.node) selectNode(x.node);
  else if (x.add) {
    mark(); let i = 1; const base = x.add === 'end' ? 'end' : 'step'; while (Object.hasOwn(d.nodes, base + i)) i++;
    d.nodes[base + i] = x.add === 'end' ? { title: 'New ending', outcome: 'mixed', text: '' } : { title: 'New step', text: '', vitals: {}, findings: [], prompt: 'What do you do now?', options: ['best', 'poor'].map(quality => ({ text: '', quality, feedback: '', next: '' })) };
    save(); selectNode(base + i);
  }
  else if ('addopt' in x) { mark(); (d.nodes[sel].options ??= []).push({ text: '', quality: 'poor', feedback: '', next: '' }); save(); editor(); $(`#f-nodes-${sel}-options-${d.nodes[sel].options.length - 1}-text`)?.focus(); }
  else if (x.rmopt) { mark(); d.nodes[sel].options.splice(+x.rmopt, 1); save(); editor(); toast('Option removed. Undo brings it back.'); }
  else if ('rmnode' in x) { mark(); delete d.nodes[sel]; save(); editor(); toast('Step deleted. Undo brings it back.'); }
  else switch (b.id) {
    case 'onward': advance(pending.id, pending.index); break;
    case 'report': copy(report(byId(here), store.runs[here])); break;
    case 'blank': if (d && !armed(b, 'Replace current draft?')) return; store.draft = skeleton(); sel = 'step1'; undo = []; importing = false; save(); show(); break;
    case 'import': if (d && !armed(b, 'Replace current draft?')) return; importText($('#paste').value); break;
    case 'to-import': importing = true; show(); break;
    case 'cancel-import': importing = false; show(); break;
    case 'undo': store.draft = JSON.parse(undo.pop()); save(); editor(); break;
    case 'export': copy(JSON.stringify(d, null, 2)); break;
    case 'download': download(); break;
    case 'close': if (!armed(b, 'Discard unsaved changes?')) return; store.draft = null; save(); show(); break;
    case 'keep': { const c = clone(d), i = store.custom.findIndex(y => y.id === c.id); if (i < 0) store.custom.push(c); else store.custom[i] = c; delete store.best[c.id]; newRun(c); pending = null; save(); go('play-' + c.id); }
  }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-node]')) { e.preventDefault(); selectNode(e.target.dataset.node); } });
let marked = null;
document.addEventListener('focusin', () => marked = null);
document.addEventListener('input', e => {
  const t = e.target;
  if (t.name === 'o') $('#decide button').disabled = false;
  else if (t.name === 'mode') { store.mode = t.value; save(); }
  else if (t.dataset.p) { if (marked !== t) { mark(); marked = t; } setField(t); save(); refresh(); }
});
document.addEventListener('change', async e => { if (e.target.id === 'file' && e.target.files[0]) { $('#paste').value = await e.target.files[0].text(); toast('File loaded. Press Import pasted case.'); } });
document.addEventListener('submit', e => {
  e.preventDefault(); const v = new FormData(e.target).get('o'); if (v === null) return;
  const id = location.hash.slice(6);
  if (store.mode === 'end') advance(id, +v); else { pending = { id, index: +v }; route(false); $('#fb').focus(); }
});
function route(top = true) {
  const h = location.hash.slice(1);
  if (h.startsWith('play-')) play(h.slice(5)); else if (h === 'write') editor(); else library();
  if (top) window.scrollTo(0, 0);
}
addEventListener('hashchange', () => { pending = null; route(); $('#head')?.focus({ preventScroll: true }); });
route();
}
