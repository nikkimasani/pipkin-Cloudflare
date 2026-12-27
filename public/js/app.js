/* Pipkin app: state, screens and the lesson player. play.js adds the game and starts it all. */
const $ = s => document.querySelector(s), app = $('#app'), tabs = $('#tabs');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const fmt = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
const LESSONS = WEEKS.flatMap((w, wi) => w.lessons.map((l, li) => {
  const tasks = l.tasks.map((t, i) => ({ ...t, id: l.id + i })), [walk, hard] = EXTRA[l.id];
  tasks.splice(tasks.findIndex(t => t.k === 'write'), 0, walk); tasks.push(hard);
  return { ...l, tasks, w: wi, n: li };
}));
const TASKS = {};
LESSONS.forEach(l => l.tasks.forEach(t => TASKS[t.id] = { ...t, from: l.name }));
PROJECTS.forEach(p => p.steps.forEach((t, i) => TASKS[p.id + '-' + i] = { ...t, id: p.id + '-' + i, from: p.name }));
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (n, d = new Date()) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const nice = d => d.toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/* ---------- saved progress ---------- */
const KEY = 'pipkin1';
const fresh = (gen = 1) => ({ gen, plan: null, done: {}, first: {}, days: {}, miss: {}, code: {}, sand: '', stars: {}, loot: {}, boss: {}, own: {}, look: {}, daily: {}, seen: {}, mine: {}, at: 0 });
let S = fresh();
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
let cloud = null, pushT, pushing = false, again = false;
function save() {
  S.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
  if (cloud) { clearTimeout(pushT); pushT = setTimeout(push, 1500); }
}
async function push() {
  if (pushing) { again = true; return; }
  pushing = true;
  try { await cloud.set(JSON.parse(JSON.stringify(S))); } catch {}
  pushing = false; if (again) { again = false; push(); }
}
/* Two devices: keep the best of both. A reset has a higher gen and wins outright. */
function merge(a, b) {
  if ((a.gen || 1) !== (b.gen || 1)) return (a.gen || 1) > (b.gen || 1) ? a : b;
  const [n, o] = a.at >= b.at ? [a, b] : [b, a], m = { ...fresh(a.gen), ...o, ...n };
  for (const k of ['done', 'days', 'loot', 'boss', 'own', 'seen', 'daily']) { m[k] = { ...o[k] }; for (const i in n[k]) m[k][i] = Math.max(n[k][i], m[k][i] || 0); }
  for (const k of ['first', 'miss', 'code', 'mine']) m[k] = { ...o[k], ...n[k] };
  m.stars = { ...o.stars }; for (const i in n.stars) m.stars[i] = n.stars[i] | (m.stars[i] || 0);
  return m;
}
async function cloudLoad() {
  try {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]);
    const id = db && user && await user.id(); if (!id) return;
    const ref = db.doc(`data/users/${id}/progress`), snap = await ref.get();
    if (!snap.exists && snap.metadata?.fromCache) return;
    if (snap.exists) S = { ...fresh(), ...merge(S, JSON.parse(JSON.stringify(snap.data()))) };
    cloud = ref;
    if (S.plan || S.at) save();
    if (!P && !G && (S.plan || !quiz.i)) render();
  } catch {}
}

/* ---------- progress maths ---------- */
const xp = () => Object.values(S.done).reduce((a, b) => a + b, 0) + PUZZLES.reduce((a, p) => a + starsOf(p.id) * 10, 0);
const level = () => Math.floor(Math.sqrt(xp() / 40)) + 1;
const goalN = () => ({ 10: 5, 15: 7, 25: 12 }[S.plan?.min] || 7);
const today = () => S.days[dayKey()] || 0;
function streak() { let n = 0, d = today() ? 0 : 1; while (S.days[dayKey(addDays(-(d + n)))]) n++; return n; }
const lessonDone = l => l.tasks.every(t => S.done[t.id] !== undefined);
const lessonCount = l => l.tasks.filter(t => S.done[t.id] !== undefined).length;
const projDone = p => p.steps.filter((_, i) => S.done[p.id + '-' + i] !== undefined).length;
const nextLesson = () => { const s = S.plan?.start || 0; return LESSONS.find(l => l.w >= s && !lessonDone(l)) || LESSONS.find(l => !lessonDone(l)); };
const due = () => Object.keys(S.miss).filter(id => TASKS[id] && S.miss[id].due <= dayKey());
const capstone = () => PROJECTS.find(p => p.goal === S.plan?.goal) || PROJECTS[0];
function finish(plan) { // about 20 min a lesson and 40 for the project, spread over the days you picked
  const left = LESSONS.filter(l => l.w >= plan.start && !lessonDone(l)).length;
  const p = PROJECTS.find(x => x.goal === plan.goal), min = left * 20 + (projDone(p) === p.steps.length ? 0 : 40);
  return addDays(Math.max(0, Math.ceil(Math.ceil(min / plan.min) * 7 / plan.days) - 1));
}
const BADGES = [
  ['seed', 'First line', 'Finish your first lesson', () => LESSONS.some(lessonDone)],
  ['flame', 'Three in a row', 'Learn 3 days running', () => best() >= 3],
  ['flame', 'Full week', 'Learn 7 days running', () => best() >= 7],
  ['star', 'Sharp', 'Get 25 tasks right first time', () => Object.values(S.first).filter(Boolean).length >= 25],
  ['bug', 'Bug hunter', 'Finish the debugging lesson', () => lessonDone(LESSONS.find(l => l.id === 'debug'))],
  ['hammer', 'Builder', 'Finish a project', () => PROJECTS.some(p => projDone(p) === p.steps.length)],
  ['book', 'Halfway', 'Finish 10 lessons', () => LESSONS.filter(lessonDone).length >= 10],
  ['map', 'Town hero', 'Beat Glitch', () => beaten(BOSSES[0])],
  ['seed', 'Farm hero', 'Beat Loopworm', () => beaten(BOSSES[1])],
  ['spark', 'All the stars', 'Get 3 stars on all 5 town puzzles', () => PUZZLES.filter(p => p.w === 0).every(p => starsOf(p.id) === 3)],
  ['hammer', 'Works hero', 'Beat Traceback', () => beaten(BOSSES[2])],
  ['trophy', 'City hero', 'Beat Mega Glitch', () => beaten(BOSSES[3])],
  ['spark', 'Regular', 'Solve 7 daily puzzles', () => Object.keys(S.daily).length >= 7],
  ['trophy', 'Course complete', 'Finish all 20 lessons', () => LESSONS.every(lessonDone)],
];
function best() { let b = 0, n = 0, prev = null; for (const k of Object.keys(S.days).sort()) { n = prev && dayKey(addDays(1, new Date(prev + 'T12:00'))) === k ? n + 1 : 1; b = Math.max(b, n); prev = k; } return b; }

/* ---------- shared pieces ---------- */
const COLS = ['#f0533e', '#f0713c', '#f58f3a', '#f8a63a', '#eebc3e', '#c9bd45', '#9ac154', '#69bf6c', '#3dba7e', '#1fb588'];
const blocks = (v, n = 10, rainbow) => `<span class="blocks" role="img" aria-label="${v} of ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < v ? 'on' : ''}" ${rainbow ? `style="--c:${COLS[Math.floor(i * 10 / n)]}"` : ''}></i>`).join('')}</span>`;
const SPK_ON = ['............', '....KK......', '...KK...K...', '.KKKK.K..K..', '.KKKK..K.K..', '.KKKK..K.K..', '.KKKK..K.K..', '.KKKK.K..K..', '...KK...K...', '....KK......', '............', '............'].map(r => r.replace(/K/g, 'D'));
const SPK_OFF = ['............', '....DD......', '...DD.......', '.DDDD.R...R.', '.DDDD..R.R..', '.DDDD...R...', '.DDDD..R.R..', '.DDDD.R...R.', '...DD.......', '....DD......', '............', '............'];
const logo = () => `<span class="logo">${svgPix(NOODLE)}Pipkin</span>`;
const top_ = () => `<div class="top">${logo()}<div class="row" style="gap:11px"><button class="mute" data-a="mute" aria-pressed="${!Snd.off}" aria-label="Sound ${Snd.off ? 'off' : 'on'}">${svgPix(Snd.off ? SPK_OFF : SPK_ON, 'ic')}</button><span class="stat" title="Coins">${coinIc()}<span aria-label="${coins()} coins">${coins()}</span></span><span class="stat" title="Day streak">${icon('flame')}<span aria-label="${streak()} day streak">${streak()}</span></span></div></div>`;
const scene = flag => { // floor grid and a path that climbs to the finish date
  let g = ''; for (let i = -9; i <= 9; i++) g += `<path d="M${200 + i * 13} 165L${200 + i * 62} 300"/>`; [172, 182, 197, 218, 246, 282].forEach(y => g += `<path d="M0 ${y}H400"/>`);
  return `<div class="scene"><svg class="bgd" viewBox="0 0 400 290" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="var(--line)" stroke-width="1.5" fill="none">${g}</g><defs><linearGradient id="pg"><stop stop-color="#ff5c4d"/><stop offset=".5" stop-color="#ffb938"/><stop offset="1" stop-color="#1fb588"/></linearGradient></defs><path d="M62 226C140 226 130 160 205 150S250 96 322 96" fill="none" stroke="url(#pg)" stroke-width="7"/><circle cx="62" cy="226" r="8" fill="var(--bg)" stroke="#ff5c4d" stroke-width="5"/><circle cx="322" cy="96" r="8" fill="var(--bg)" stroke="#1fb588" stroke-width="5"/></svg>${pipSvg('pip', 'Pip, holding a laptop')}${svgPix(NOODLE, 'noo', 'Noodle the snake')}<div class="flag">${flag}</div></div>`;
};
function highlight(c) {
  return esc(c).replace(/(#[^\n]*)|(f?(?:&quot;){3}[\s\S]*?(?:&quot;){3}|f?&quot;(?:(?!&quot;)[^\n])*(?:&quot;)?|f?&#39;(?:(?!&#39;)[^\n])*(?:&#39;)?)|\b(def|return|if|elif|else|for|in|while|import|from|class|try|except|and|or|not|break|continue|pass|lambda|True|False|None|as|with|finally|raise)\b|\b(print|len|range|int|str|float|round|sum|min|max|sorted|enumerate|input|list|dict|open|zip)\b(?=\()|\b(\d+(?:\.\d+)?)\b/g,
    (m, a, b, k, f, n) => a ? `<span class="t-c">${m}</span>` : b ? `<span class="t-s">${m}</span>` : k ? `<span class="t-k">${m}</span>` : f ? `<span class="t-f">${m}</span>` : n ? `<span class="t-n">${m}</span>` : m);
}
const DOTS = '<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>';
const win = (title, inner, extra = '', cls = '') => `<section class="card win ${cls}"><div class="bar"><h2>${title}</h2>${extra}${DOTS}</div><div class="in">${inner}</div></section>`;
const editor = (code, label = 'Python code') => `<div class="edw">${DOTS}<div class="ed"><pre aria-hidden="true"></pre><textarea id="code" aria-label="${label}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off">${'\n' + esc(code)}</textarea></div></div>
<div class="keys" aria-label="Quick keys">${['Tab', ':', '(', ')', '"', "'", '=', '[', ']', '{', '}', '_', '#', '%', '<', '>'].map(k => `<button type="button" data-key="${esc(k)}">${esc(k)}</button>`).join('')}</div>`;
function wireEditor(onChange) {
  const ta = $('#code'); if (!ta) return; const pre = ta.previousElementSibling;
  const draw = () => { pre.innerHTML = highlight(ta.value) + '\n '; ta.style.height = 'auto'; ta.style.height = Math.max(126, Math.min(ta.scrollHeight + 4, innerHeight * .56)) + 'px'; pre.scrollLeft = ta.scrollLeft; pre.scrollTop = ta.scrollTop; };
  ta.addEventListener('scroll', () => { pre.scrollLeft = ta.scrollLeft; pre.scrollTop = ta.scrollTop; });
  ta.addEventListener('input', () => { draw(); onChange?.(ta.value); });
  const ins = t => { ta.focus(); ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); };
  ta.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); G ? act.grun() : act.run(); }
    else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const l = ta.value.slice(0, ta.selectionStart).split('\n').pop(); ins('\n' + l.match(/^ */)[0] + (/:\s*(#.*)?$/.test(l) ? '    ' : '')); }
    else if (e.key === 'Tab' && !e.shiftKey && !ta.dataset.esc) { e.preventDefault(); ins('    '); }
    else if (e.key === 'Backspace' && ta.selectionStart === ta.selectionEnd) { const l = ta.value.slice(0, ta.selectionStart).split('\n').pop(); if (l && /^ +$/.test(l) && l.length % 4 === 0) { e.preventDefault(); ta.setRangeText('', ta.selectionStart - 4, ta.selectionStart, 'end'); ta.dispatchEvent(new Event('input')); } }
    if (e.key === 'Escape') ta.dataset.esc = 1; else delete ta.dataset.esc; // Esc then Tab leaves the editor
  });
  document.querySelectorAll('[data-key]').forEach(b => { b.addEventListener('pointerdown', e => e.preventDefault()); b.onclick = () => {
    const k = b.dataset.key; if (k === 'Tab') return ins('    '); if (k.length < 2) return ins(k);
    const own = /^(pip\.(?!read|look)|if|else|for|while)/.test(k); if (own) { const e = ta.value.indexOf('\n', ta.selectionStart), z = e < 0 ? ta.value.length : e; ta.setSelectionRange(z, z); }
    const at = ta.value.slice(0, ta.selectionStart).split('\n').pop(), fresh_ = own && at.trim(); // whole commands start a new line
    ins((fresh_ ? '\n' + at.match(/^ */)[0] + (/:\s*$/.test(at) ? '    ' : '') : '') + k);
    const back = k.endsWith('("")') ? 2 : k.endsWith('()') && !/read|title|water|pick/.test(k) ? 1 : k.endsWith(' :') ? 1 : 0; if (back) ta.setSelectionRange(ta.selectionStart - back, ta.selectionStart - back);
  }; });
  draw(); document.fonts?.ready.then(draw);
}
const errHtml = r => r.stopped ? '<p class="err">Stopped.</p>' : `<p class="err"><b>${esc(r.err.type)}${r.err.line ? ` on line ${r.err.line}` : ''}</b><br>${esc(r.err.msg)}</p><p style="margin-top:6px">${fmt(r.err.help)}</p>`;
const outBox = r => `<div class="out"><h3>Output</h3><pre>${esc(r.out) || (r.err ? '' : '<span class="dim">Nothing printed</span>')}</pre>${r.err || r.stopped ? `<div style="padding:0 14px 14px">${errHtml(r)}</div>` : ''}</div>`;

/* ---------- onboarding ---------- */
const QUIZ = [
  { k: 'goal', q: 'What do you want Python for?', o: [['work', 'Use it at my job', 'Your project: a work problem sorter', 'term'], ['build', 'Build my own projects', 'Your project: a text adventure', 'hammer'], ['automate', 'Automate boring work', 'Your project: a file tidier', 'folder'], ['data', 'Work with data', 'Your project: a spending report', 'chart'], ['ai', 'Understand AI code', 'Your project: an AI cost meter', 'spark']] },
  { k: 'start', q: 'How much code have you written?', o: [[0, 'None yet', 'Start at the very beginning', 'seed'], [0.1, 'I have tried a little', 'Start at the beginning and move quickly', 'book'], [1, 'I know the basics', 'Start at lists and loops', 'term']] },
  { k: 'min', q: 'How long can you give it a day?', o: [[10, '10 minutes', 'About 5 tasks', 'clock'], [15, '15 minutes', 'About 7 tasks', 'clock'], [25, '25 minutes', 'About 12 tasks', 'clock']] },
  { k: 'days', q: 'How many days a week?', o: [[3, '3 days', 'Steady', 'flame'], [5, '5 days', 'Weekdays, weekends off', 'flame'], [7, 'Every day', 'Fastest finish', 'flame']] },
];
let quiz = { i: 0, a: {}, open: false };
function quizView() {
  if (!quiz.open) return `<main class="stack"><h1 tabindex="-1" class="poster">Pipkin</h1><p class="tag2">Type code. <b>Move the world.</b></p>${device('GO')}${road()}<p>Learn Python with short daily lessons, then use it to run a town, a farm and a few boss fights. It is free, and your code runs on your own device.</p><button class="btn wide" data-a="quiz">Make my plan</button></main>`;
  const q = QUIZ[quiz.i];
  return `<main class="stack"><div class="phead"><button class="x" data-a="qback" aria-label="Back">←</button>${blocks(quiz.i + 1, 4)}</div><h1 tabindex="-1">${q.q}</h1>${q.o.map((o, i) => `<button class="opt" data-a="qpick" data-v="${i}"><span class="tile">${icon(o[3])}</span><span>${o[1]}<small>${o[2]}</small></span></button>`).join('')}</main>`;
}
function planView(first) {
  const p = S.plan, end = finish(p), cap = capstone(), lbl = k => QUIZ.find(q => q.k === k).o.find(o => Math.floor(o[0]) === Math.floor(p[k]) || o[0] === p[k]);
  const row = (ic, a, b) => `<div class="row"><span class="tile">${icon(ic)}</span><span class="grow"><span class="dim">${a}</span><br><b style="font-weight:600;font-size:18px">${b}</b></span></div>`;
  return `<main class="stack"><h1 tabindex="-1" class="center">Your Python plan is ready</h1>${device('GO', `<div class="chip fin">Finish around <b>${nice(end)}</b></div>`)}
  <div class="card rows">${row(lbl('goal')[3], 'Goal', lbl('goal')[1])}${row('clock', 'Pace', `${p.min} min, ${p.days === 7 ? 'every day' : p.days + ' days a week'}`)}${row('book', 'Starts with', WEEKS[p.start].name)}${row(cap.icon, 'You will build', cap.name)}</div>
  <h2>What you will learn</h2><div class="card rows">${WEEKS.map((w, i) => `<div class="row ${i < p.start ? 'off' : ''}"><span class="tile big">${i + 1}</span><span><b style="font-weight:600">${w.name}</b><br><span class="dim">${w.goal}</span></span></div>`).join('')}</div>
  <p class="dim sm">The date assumes 20 minutes a lesson and 40 for your project. It moves as you go.</p><button class="btn wide" data-a="home">${first ? 'Start learning' : 'Back to learning'}</button>${first ? '' : '<button class="link" data-a="replan">Change my answers</button>'}</main>`;
}

/* ---------- main tabs ---------- */
/* The landscape picture in its frame, and the five stops of the course. */
const device = (sign, over = '') => `<div class="device"><div class="screen"><canvas class="adv" data-sign="${sign}" role="img" aria-label="Pip and Noodle walking past a floating castle, a bridge and a treasure chest"></canvas>${over}</div></div>`;
const STOPS = [['seed', 'First steps', '#8fe08a'], ['loop', 'Loops', '#8fb4ff'], ['hammer', 'Tools', '#c3a2f2'], ['trophy', 'Real code', '#ffd42e'], ['cert', 'Finish', '#b9d6ff']];
const road = nx => `<ol class="road">${STOPS.map(([ic, nm, col], i) => { const done = i < 4 ? LESSONS.filter(l => l.w === i).every(lessonDone) : LESSONS.every(lessonDone); return `<li><button data-a="${i < 4 ? 'week' : 'cert'}" data-v="${i}" ${S.plan ? '' : 'disabled'} class="${nx && nx.w === i ? 'now' : ''}"><span class="disc" style="background:${col}">${icon(ic)}<b>${done ? '✓' : i + 1}</b></span><span>${nm}</span></button></li>`; }).join('')}</ol>`;
function certView() {
  const n = LESSONS.filter(lessonDone).length, all = n === LESSONS.length, last = Object.keys(S.days).sort().pop();
  return `<main class="stack"><div class="phead"><button class="x" data-a="home" aria-label="Back">←</button><h1 tabindex="-1" class="grow">Certificate</h1></div>${all ? win('Pipkin', `<div class="cert">${pipSvg('', 'Pip')}<p class="mono">This says that</p><b id="cname">${esc(S.look.name || 'Your name')}</b><p class="mono">finished all 20 Pipkin lessons, ${plural(Object.values(S.done).length, 'task')} in total, on ${nice(new Date((last || dayKey()) + 'T12:00'))}.</p>${icon('trophy')}</div><label class="mono">Name on the certificate<input class="txt" id="myname" autocomplete="name" maxlength="40" value="${esc(S.look.name || '')}"></label>`) : win('Not yet', `<p>Finish all 20 lessons and your certificate appears here. You have ${n} so far.</p><div class="row" style="margin:14px 0">${blocks(n, 20, true)}</div><button class="btn" data-a="home">Keep going</button>`)}</main>`;
}
function weekView(wi) {
  const nx = nextLesson(), w = WEEKS[wi], pl = PLACES[wi];
  const ls = LESSONS.filter(l => l.w === wi), d = ls.filter(lessonDone).length; return `<main>${top_()}<div class="row"><button class="x" data-a="tab" data-v="learn" aria-label="Back to Learn">←</button><h1 tabindex="-1" class="grow">Week ${wi + 1}</h1>${wi ? `<button class="x" data-a="week" data-v="${wi - 1}" aria-label="Previous week">‹</button>` : ""}${wi < 3 ? `<button class="x" data-a="week" data-v="${wi + 1}" aria-label="Next week">›</button>` : ""}</div><section class="week card win"><div class="bar"><h2>${w.name}</h2><span class="pf">${d}/5</span>${DOTS}</div><p class="mono" style="padding:12px 0 16px">${w.goal}</p><ol class="trail">${ls.map((l, i) => { const dn = lessonDone(l), now = nx?.id === l.id; return `<li style="--x:${[0, 26, 48, 26, 0][i]}px"><button class="node ${dn ? 'done' : now ? 'now' : ''}" data-a="lesson" data-v="${l.id}" aria-label="${l.name}${dn ? ', done' : ''}">${dn ? icon('check') : i + 1}</button><button class="lab" data-a="lesson" data-v="${l.id}" tabindex="-1"><b>${l.name}</b><span class="dim sm">${lessonCount(l) && !dn ? `${lessonCount(l)} of ${l.tasks.length} done` : l.about}</span></button>${now ? pipSvg('pipm') : ''}</li>${townStop(l, [0, 26, 48, 26, 0][i])}`; }).join('')}${BOSSES[wi] ? bossStop(BOSSES[wi]) : ''}</ol></section><button class="btn alt wide" style="margin-top:22px" data-a="place" data-v="${wi}">See the ${pl.name} map</button></main>`;
}
const dailyRow = () => { const p = daily(dayKey()), b = S.daily[p.daily] || 0; return `<button class="opt" style="margin-top:16px" data-a="daily"><span class="tile">${icon('spark')}</span><span class="grow">Daily puzzle: ${p.name}<small>${b ? 'Solved. A new one comes tomorrow.' : `Uses ${p.uses}. Worth 15 coins.`}</small></span>${b ? icon('check') : ''}</button>`; };
const TABS = [['learn', 'Learn', 'book'], ['play', 'Play', 'map'], ['practice', 'Practice', 'star'], ['projects', 'Build', 'hammer'], ['me', 'Me', 'trophy']];
const townStop = (l, x) => { const p = PUZZLES.find(q => q.lesson === l.id); return p ? `<li class="stop" style="--x:${x}px"><button class="node" data-a="puzzle" data-v="${p.id}" aria-label="Puzzle: ${p.name}">${icon('map')}</button><button class="lab" data-a="puzzle" data-v="${p.id}" tabindex="-1"><b>${p.name}</b><span class="dim sm">${PLACES[p.w].kind.replace(/^./, c => c.toUpperCase())} puzzle</span></button>${starRow(starsOf(p.id))}</li>` : ''; };
const bossStop = b => { const ok = solved(b.w) >= 3, won = beaten(b); return `<li class="stop ${ok ? '' : 'off'}" style="--x:26px"><button class="node" data-a="boss" data-v="${b.id}" ${ok ? '' : 'disabled'} aria-label="Boss: ${b.name}">${svgPix(bossArt(b), 'ic')}</button><button class="lab" data-a="boss" data-v="${b.id}" tabindex="-1"><b>Boss: ${b.name}</b><span class="dim sm">${won ? 'Beaten' : ok ? 'Ready to fight' : `Solve 3 ${PLACES[b.w].kind} puzzles first`}</span></button></li>`; };
let view = 'learn', sub = null;
const VIEWS = {
  learn() {
    const nx = nextLesson(), g = goalN(), t = Math.min(today(), g), c = nx && lessonCount(nx);
    const lv = level(), hi = 40 * lv * lv, code = nx ? (nx.tasks.find(q => q.k === 'read').code) : EX.Pyramid;
    return `<main class="home"><h1 tabindex="-1" class="poster">Pipkin</h1><p class="tag2">Type code. <b>Move the world.</b></p>
    ${device('WEEK ' + ((nx?.w ?? 3) + 1), `<div class="hud"><span class="chip lvl">${svgPix(NOODLE)}<span>Lv. ${lv}<i><i style="width:${xp() / hi * 100}%"></i></i></span></span><span class="chip">${icon('flame')}<span aria-label="${streak()} day streak">${streak()}</span></span><span class="chip">${coinIc()}<span aria-label="${coins()} coins">${coins()}</span></span><button class="chip" data-a="mute" aria-pressed="${!Snd.off}" aria-label="Sound ${Snd.off ? 'off' : 'on'}">${svgPix(Snd.off ? SPK_OFF : SPK_ON, 'ic')}</button></div>`)}
    ${road(nx)}
    <div class="wins g1">${win('Today’s quest', `<div class="row" style="align-items:start"><span class="tick ${today() >= g ? 'on' : ''}">${today() >= g ? '✓' : ''}</span><p class="mono">${today() >= g ? 'Quest complete. Come back tomorrow, or keep going.' : `Do ${g} tasks today. ${today()} done.`}${nx ? ` Next up: <b>${nx.name}</b>.` : ''}</p></div><div class="edw">${DOTS}<pre class="snip">${highlight(code)}</pre></div><div id="qout" role="status"></div><div class="wrap">${nx ? `<button class="btn" data-a="lesson" data-v="${nx.id}">${c ? 'Continue' : 'Start'}</button>` : `<button class="btn" data-a="tab" data-v="projects">See projects</button>`}<button class="btn alt" data-a="qrun">▶ Run</button></div>`)}</div>
    ${due().length ? `<button class="opt" style="margin-top:14px" data-a="review"><span class="tile">${icon('star')}</span><span>Review ${plural(due().length, 'task')}<small>Ones you missed before, due today</small></span></button>` : ''}
    ${dailyRow()}</main>`;
  },
  practice() {
    const d = due(), waiting = Object.keys(S.miss).length - d.length, pool = mixPool();
    return `<main class="stack">${top_()}<h1 tabindex="-1">Practice</h1>
    <div class="card stack"><div class="row"><span class="tile">${icon('star')}</span><div class="grow"><h2>${d.length ? plural(d.length, 'task') + ' to review' : 'Nothing to review today'}</h2><p class="dim">A task you miss comes back the next day, then after 3 days and 7, until it sticks.${waiting ? ` ${plural(waiting, 'more task')} on the way.` : ''}</p></div></div>${d.length ? '<button class="btn" data-a="review">Review now</button>' : ''}</div>
    <div class="card stack"><div class="row"><span class="tile">${icon('spark')}</span><div class="grow"><h2>Mixed practice</h2><p class="dim">${pool.length >= 5 ? 'Five tasks picked from lessons you have finished.' : 'Finish a lesson and it opens here.'}</p></div></div><button class="btn ${d.length ? 'alt' : ''}" data-a="mix" ${pool.length < 5 ? 'disabled' : ''}>Pick five</button></div><h2>More ways to learn</h2><button class="opt" data-a="tab" data-v="cards"><span class="tile">${icon('book')}</span><span class="grow">Code cards<small>${LESSONS.filter(lessonDone).length} of 20 collected</small></span></button><button class="opt" data-a="tab" data-v="listen"><span class="tile">${svgPix(SPK_ON, 'ic')}</span><span class="grow">Listen<small>Lessons and quick questions, read out loud</small></span></button></main>`;
  },
  projects() {
    const cap = capstone(), list = [cap, ...PROJECTS.filter(p => p !== cap)];
    return `<main class="stack">${top_()}<h1 tabindex="-1">Build</h1><button class="opt" data-a="tab" data-v="sandbox"><span class="tile">${icon('term')}</span><span>Sandbox<small>A blank page to try anything</small></span></button><button class="opt" data-a="maker"><span class="tile">${icon('map')}</span><span>Puzzle maker<small>Paint your own map and share it</small></span></button><h2>Projects</h2><p class="dim">Four steps each. Your code carries over from one step to the next, so you end with a whole program.</p><div class="g2">${list.map(p => { const d = projDone(p), n = p.steps.length; return `<article class="card stack" style="align-content:space-between"><div class="row" style="align-items:start"><span class="tile">${icon(p.icon)}</span><div>${p.use ? '<span class="tag">Use this at work</span>' : ''}<h2>${p.name}</h2><p class="dim">${p.about}</p></div></div><div class="row">${blocks(d, n)}<span class="sm dim">${d === n ? 'Finished' : `Best after week ${p.after}`}</span></div><button class="btn ${p === cap ? '' : 'alt'}" data-a="project" data-v="${p.id}">${d === n ? 'Open again' : d ? 'Continue' : 'Start'}</button></article>`; }).join('')}</div></main>`;
  },
  sandbox() {
    return `<main class="stack">${top_()}<h1 tabindex="-1">Sandbox</h1><p class="dim">Try anything. It saves as you type.</p><div class="wrap">${Object.keys(EX).map(k => `<button class="btn alt mini" data-a="ex" data-v="${k}">${k}</button>`).join('')}</div>${editor(S.sand || EX['Dice'])}<div class="wrap"><button class="btn" data-a="run" id="runb">Run</button><button class="btn alt mini" data-a="copy">Copy</button><button class="btn alt mini" data-a="stop">Stop</button></div><div id="out" role="status"></div></main>`;
  },
  me() {
    const cells = Array.from({ length: 35 }, (_, i) => { const d = addDays(i - 34), n = S.days[dayKey(d)] || 0; return `<i class="${n >= goalN() ? 'b' : n ? 'a' : ''} ${i === 34 ? 't' : ''}" title="${nice(d)}: ${plural(n, 'task')}">${d.getDate()}</i>`; }).join('');
    const got = BADGES.filter(b => b[3]()).length;
    const lv = level(), hi = 40 * lv * lv, pct = Math.round(LESSONS.filter(lessonDone).length / LESSONS.length * 100), tile = (ic, a, b) => `<div class="mini3">${icon(ic)}<b>${a}</b><span>${b}</span></div>`;
    return `<main class="stack">${top_()}<h1 tabindex="-1">Me</h1>${win('Your progress', `<div class="row" style="align-items:start"><div class="face">${pipSvg('', 'Pip')}</div><div class="grow"><b class="lvb">Level ${lv}</b><div class="meter" role="img" aria-label="${xp()} of ${hi} XP"><i style="width:${xp() / hi * 100}%"></i></div><span class="mono">${xp()} / ${hi} XP</span></div></div><div class="three">${tile('flame', streak(), 'Day streak')}${tile('trophy', best(), 'Best streak')}${tile('chart', pct + '%', 'Completed')}</div>`)}
    <div class="card"><h2 style="margin-bottom:12px">Last five weeks</h2><div class="cal">${cells}</div><p class="sm dim" style="margin-top:10px">Light green is a day you learned. Dark green is a day you hit your goal.</p></div>
    <h2>Badges, ${got} of ${BADGES.length}</h2><div class="g2">${BADGES.map(b => `<div class="row ${b[3]() ? '' : 'off'}"><span class="tile">${icon(b[0])}</span><span><b style="font-weight:600">${b[1]}</b><br><span class="dim sm">${b[2]}</span></span></div>`).join('')}</div>
    <div class="wrap" style="margin-top:12px"><button class="btn alt mini" data-a="plan">My plan</button><button class="btn alt mini" data-a="cert">Certificate</button><button class="btn alt mini" data-a="askreset">Start over</button></div><div id="reset"></div>
    ${win('Move my progress', `<div class="stack" style="gap:12px"><p>Using Pipkin somewhere else too? Copy your progress code here, then paste it there. It adds to what is already there and never erases anything.</p><button class="btn alt mini" data-a="saveout">Copy my progress code</button><input class="txt" id="savecode" aria-label="Progress code" placeholder="Paste a code that starts with SAVE-" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn mini" data-a="savein">Add this progress</button><p id="savemsg" role="status" style="overflow-wrap:anywhere"></p></div>`)}
    <p class="sm dim">${cloud ? 'Progress is saved to your account and follows you to other devices.' : 'Progress is saved in this browser.'}</p></main>`;
  },
};
const EX = {
  'Dice': 'import random\n\nrolls = [random.randint(1, 6) for i in range(5)]\nprint("You rolled", rolls)\nprint("Total", sum(rolls))\n',
  'Ask a name': 'name = input("Your name? ")\nprint(f"Hello, {name}!")\nprint("Backwards:", name[::-1])\n',
  'Word count': 'text = "the cat and the dog and the bird"\ncounts = {}\nfor word in text.split():\n    counts[word] = counts.get(word, 0) + 1\n\nfor word in sorted(counts, key=lambda w: -counts[w]):\n    print(word, counts[word])\n',
  'Pyramid': 'size = 6\nfor row in range(1, size + 1):\n    print(" " * (size - row) + "*" * (row * 2 - 1))\n',
};
const mixPool = () => Object.keys(TASKS).filter(id => !id.includes('-') && !['read', 'trace'].includes(TASKS[id].k) && S.done[id] !== undefined);

/* ---------- player ---------- */
let P = null; // {ids, i, mode, title, ref, tries, state, right, gained, code}
function open_(mode, title, ids, i, ref) { if (Ear.on) earStop(); G = null; P = { mode, title, ids, i, ref, right: 0, asked: 0, gained: 0 }; begin(); }
function begin() { Object.assign(P, { tries: 0, pick: null, order: [], fb: null, out: '', shown: false, busy: false, typed: '', step: 0 }); const t = cur(); if (t.k === 'write' || t.k === 'read') P.code = startCode(t); render(); Py.load().catch(() => {}); }
const cur = () => TASKS[P.ids[P.i]];
function startCode(t) {
  if (t.k === 'read') return t.code;
  if (P.mode !== 'review' && S.code[t.id] !== undefined) return S.code[t.id];
  if (t.start !== null) return t.start;
  const prev = P.ids[P.i - 1]; return S.code[prev] ?? TASKS[prev].sol;
}
const shuffled = t => { const a = t.lines.map((_, i) => i); let s = t.id.length * 7 + t.id.charCodeAt(0); for (let i = a.length - 1; i > 0; i--) { s = (s * 31 + 11) % 97; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } if (a.every((v, i) => v === i)) a.reverse(); return a; };
function body(t) {
  const dis = P.fb?.ok ? 'disabled' : '';
  if (t.k === 'read') return `<h1 tabindex="-1">${fmt(t.title)}</h1><p>${fmt(t.text)}</p>${editor(P.code, 'Example you can change and run')}<div><button class="btn alt mini" data-a="run" id="runb">Run it</button></div><div id="out" role="status">${P.out}</div>`;
  if (t.k === 'trace') {
    const st = TRACES[t.id.slice(0, -1)], [line, vars, fn, o] = st[P.step], old = P.step ? Object.fromEntries([...st[P.step - 1][1], ...(st[P.step - 1][2]?.[1] || [])]) : {};
    const box = vs => vs.map(([k, v]) => `<div class="var ${old[k] !== v ? 'new' : ''}"><span>${esc(k)}</span><code>${esc(v)}</code></div>`).join('') || '<span class="dim sm">Nothing stored yet</span>';
    return `<h1 tabindex="-1">${fmt(t.title)}</h1><p>${fmt(t.text)}</p><pre class="snip walk">${t.code.split('\n').map((l, i) => `<span class="${i + 1 === line ? 'at' : ''}">${highlight(l) || ' '}</span>`).join('')}</pre><div class="g2" style="gap:12px" role="status"><div class="out"><h3>What Python remembers</h3><div class="vars">${box(vars)}${fn ? `<h3 style="grid-column:1/-1;margin:6px -14px 0">Inside ${esc(fn[0])}()</h3>${box(fn[1])}` : ''}</div></div><div class="out"><h3>Output</h3><pre>${esc(o)}</pre></div></div><div class="row"><button class="btn alt mini" data-a="back1" ${P.step ? '' : 'disabled'}>Back a step</button><span class="dim sm">Step ${P.step + 1} of ${st.length}</span></div>`;
  }
  const tagH = t.hard ? '<span class="tag">Challenge, 20 XP</span>' : '';
  const q = `${tagH}<h2 tabindex="-1" id="q">${fmt(t.q)}</h2>`, snip = t.code ? `<pre class="snip">${highlight(t.code)}</pre>` : '';
  if (t.k === 'pick') return q + snip + t.opts.map((o, i) => `<button class="opt ${P.pick === i ? (P.fb ? (P.fb.ok ? 'good' : 'bad') : 'sel') : ''}" aria-pressed="${P.pick === i}" data-a="opt" data-v="${i}" ${dis}><span class="${/[()=:"\[]/.test(o) ? 'code' : ''}">${esc(o)}</span></button>`).join('');
  if (t.k === 'out') return q + snip + `<input class="txt" id="typed" aria-label="Your answer" placeholder="Type what it prints" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(P.typed)}" ${dis}>`;
  if (t.k === 'fill') return q + `<pre class="snip">${highlight(t.code).replace('___', `<span class="blank">${P.pick !== null ? esc(t.opts[P.pick]) : '&nbsp;'}</span>`)}</pre><div class="wrap">${t.opts.map((o, i) => `<button class="chip ${P.pick === i ? 'sel' : ''}" aria-pressed="${P.pick === i}" data-a="opt" data-v="${i}" ${dis}>${esc(o)}</button>`).join('')}</div>`;
  if (t.k === 'order') { const pool = shuffled(t).filter(i => !P.order.includes(i)); return q + `<p class="dim sm">Tap a line to add it. Tap it again to take it back.</p><div class="slots" aria-label="Your order">${P.order.map(i => `<button class="line" data-a="unline" data-v="${i}" ${dis}>${highlight(t.lines[i])}</button>`).join('') || '<span class="dim sm">Your lines go here</span>'}</div><div class="stack" style="gap:8px">${pool.map(i => `<button class="line" data-a="line" data-v="${i}">${highlight(t.lines[i])}</button>`).join('')}</div>`; }
  return q + editor(P.code) + `<div class="wrap"><button class="btn alt mini" data-a="run" id="runb">Run</button><button class="btn alt mini" data-a="hint">Hint</button>${P.tries >= 2 && !P.fb?.ok ? '<button class="btn alt mini" data-a="show">Show an answer</button>' : ''}<button class="link sm" data-a="restart">Reset code</button></div><div id="hint">${P.hint === t.id ? `<p class="card">${fmt(t.hint)}</p>` : ''}</div><div id="out" role="status">${P.out}</div>`;
}
const line_ = t => TRACES[t.id.slice(0, -1)][P.step][0];
function footer(t) {
  const f = P.fb;
  if (f) return `<div class="foot ${f.ok ? 'good' : 'bad'}"><div><div class="msg" role="status"><h3>${f.head}</h3><div class="sm" style="font-size:15px">${f.html}</div></div><div class="btns">${f.ok ? '<button class="btn" data-a="next">Continue</button>' : `${t.k !== 'write' && P.tries >= 2 ? '<button class="btn alt" data-a="reveal">Show me</button>' : ''}<button class="btn" data-a="retry">Try again</button>`}</div></div></div>`;
  if (t.k === 'trace') { const end = P.step === TRACES[t.id.slice(0, -1)].length - 1; return `<div class="foot"><div><button class="btn wide" id="go" data-a="${end ? 'got' : 'step1'}">${end ? 'Got it' : line_(t) ? 'Run line ' + line_(t) : 'Next step'}</button></div></div>`; }
  const ready = t.k === 'read' || t.k === 'write' || (t.k === 'order' ? P.order.length === t.lines.length : t.k === 'out' ? P.typed.trim() : P.pick !== null);
  return `<div class="foot"><div><button class="btn wide" id="go" data-a="${t.k === 'read' ? 'got' : 'check'}" ${ready ? '' : 'disabled'}>${t.k === 'read' ? 'Got it' : 'Check'}</button></div></div>`;
}
function playView() {
  if (P.end) return endView();
  const t = cur();
  return `<div class="play stack"><div class="phead"><button class="x" data-a="close" aria-label="Close">✕</button>${blocks(P.i, P.ids.length)}<span class="pf">${P.i + 1}/${P.ids.length}</span></div>${P.mode === 'review' ? `<span class="dim sm">From ${esc(t.from)}</span>` : ''}${body(t)}</div>${footer(t)}`;
}
function endView() {
  const l = P.ref, proj = P.mode === 'project', nx = nextLesson(), pz = P.mode === 'lesson' && PUZZLES.find(p => p.lesson === l.id && !starsOf(p.id));
  const head = proj ? `${l.name} works` : P.mode === 'lesson' ? 'Lesson done' : 'Practice done';
  return `<main class="stack center" style="padding-top:36px">${pipSvg('pip" style="height:204px')}<h1 tabindex="-1">${head}</h1><p>${proj ? 'You wrote every part of this program. It is yours to keep and change.' + (l.use ? '</p><p class="card" style="text-align:left">' + l.use : '') : P.asked ? `${P.right} of ${P.asked} right first time.` : ''}${P.mode === 'lesson' && lessonDone(l) ? ' You got a new code card.' : ''}</p><div class="nums" style="width:100%">${[['+' + P.gained, 'XP'], [streak(), 'Day streak'], [`${Math.min(today(), goalN())}/${goalN()}`, 'Daily goal']].map(([a, b]) => `<div class="card"><div class="big" style="font-size:36px">${a}</div><span class="dim sm">${b}</span></div>`).join('')}</div>
  ${proj ? '<button class="btn wide" data-a="tosand">Open it in the Sandbox</button><button class="btn alt wide" data-a="close">Done</button>' : `${pz ? `<button class="btn wide" data-a="puzzle" data-v="${pz.id}">Play it: ${pz.name}</button>` : ''}${P.mode === 'lesson' && nx ? `<button class="btn ${pz ? 'alt' : ''} wide" data-a="lesson" data-v="${nx.id}">Next: ${nx.name}</button>` : ''}<button class="btn ${P.mode === 'lesson' && nx ? 'alt' : ''} wide" data-a="close">Done for now</button>`}</main>`;
}
const norm = s => s.replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
function record(ok) { // xp: 10 first time, 5 after a miss, 2 for reading
  const t = cur(), first = P.tries === 0 && !P.shown, calm = t.k === 'read' || t.k === 'trace';
  const pts = calm ? 2 : P.shown ? 1 : (first ? 10 : 5) * (t.hard ? 2 : 1);
  if (P.mode !== 'review') { if (S.done[t.id] === undefined) { P.gained += pts; S.done[t.id] = pts; } }
  else { S.done[t.id] = (S.done[t.id] || 0) + 2; P.gained += 2; }
  if (!calm) { P.combo = first ? (P.combo || 0) + 1 : 0; P.asked++; if (first) P.right++; if (S.first[t.id] === undefined) S.first[t.id] = first; }
  const m = S.miss[t.id];
  if (!calm && !t.id.includes('-')) {
    if (!first) S.miss[t.id] = { box: 0, due: dayKey(addDays(1)) };
    else if (m && m.due <= dayKey()) { const b = m.box + 1; S.miss[t.id] = b >= 3 ? { box: b, due: '9999' } : { box: b, due: dayKey(addDays([1, 3, 7][b])) }; }
  }
  S.days[dayKey()] = today() + 1; save();
}
const right = html => { record(); P.fb = { ok: true, head: P.combo >= 3 ? `${P.combo} in a row` : ['Correct', 'Nice work', 'That works', 'Yes'][P.i % 4], html }; Snd.play('ok', P.combo); if (cur().hard) confetti(); render('#none'); };
const wrong = html => { P.tries++; Snd.play('bad'); P.fb = { ok: false, head: 'Not quite', html }; render('#none'); };
async function grade() {
  const t = cur(); if (P.busy) return;
  if (t.k === 'pick' || t.k === 'fill') { const ok = t.k === 'pick' ? P.pick === t.a : t.opts[P.pick] === t.a; return ok ? right(fmt(t.why)) : wrong('Have another look at the code and the wording.'); }
  if (t.k === 'out') { const c = s => s.trim().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', '); return c(P.typed) === c(t.a) ? right(fmt(t.why)) : wrong(c(P.typed).replace(/^["']|["']$/g, '') === c(t.a) ? 'So close. print() shows text without its quotes.' : 'Follow it one line at a time and keep track of each value.'); }
  P.busy = true; const p = P, b = $('#go'); if (b) { b.disabled = true; b.textContent = 'Checking'; }
  let mine, model;
  try {
    const src = t.k === 'order' ? P.order.map(i => t.lines[i]).join('\n') : P.code;
    mine = await Py.run(src + (t.test || '')); model = await Py.run((t.k === 'order' ? t.lines.join('\n') : t.sol) + (t.test || ''));
  } catch { p.busy = false; if (P === p) { P.out = '<p class="err">Python did not load. Check your connection and try again.</p>'; render('#none'); } return; }
  p.busy = false; if (P !== p) return;
  if (t.k === 'order') return !mine.err && norm(mine.out) === norm(model.out) ? right(fmt(t.why)) : wrong(mine.err ? fmt(mine.err.help) : 'It runs, but the output is different.');
  P.out = mine.err && !mine.out ? '' : outBox({ out: mine.out });
  if (mine.err) return wrong(errHtml(mine));
  if (norm(mine.out) !== norm(model.out)) return wrong(`<div class="cmp"><div>You got<pre class="snip">${esc(norm(mine.out)) || '(nothing)'}</pre></div><div>Expected<pre class="snip">${esc(norm(model.out))}</pre></div></div>`);
  const need = (t.need || []).find(([re]) => !re.test(P.code)); if (need) return wrong(esc(need[1]));
  if (t.alts) {
    if (!P.code.includes(t.alts[0])) return wrong(`Keep the starting line${t.alts[0].includes('\n') ? 's' : ''} as they were, so your code can be tried with other values:<pre class="snip">${esc(t.alts[0])}</pre>`);
    P.busy = true;
    for (const a of t.alts[1]) {
      const sw = c => c.replace(t.alts[0], () => a), x = await Py.run(sw(P.code) + (t.test || '')), y = await Py.run(sw(t.sol) + (t.test || '')); if (P !== p) return;
      if (x.err || norm(x.out) !== norm(y.out)) { P.busy = false; return wrong(`It works here, but not when it starts with:<pre class="snip">${esc(a)}</pre>${x.err ? fmt(x.err.help) : `It gave <code>${esc(norm(x.out)) || 'nothing'}</code> and should give <code>${esc(norm(y.out))}</code>.`}`); }
    }
    P.busy = false;
  }
  right(P.shown ? 'Read it through once more. It will come back in Practice.' : 'Your code gives the right result.');
}

/* ---------- actions ---------- */
let running = false;
const act = {
  quiz() { quiz.open = true; render(); }, qback() { quiz.i ? quiz.i-- : quiz.open = false; render(); },
  qpick(v) { const q = QUIZ[quiz.i]; quiz.a[q.k] = q.o[v][0]; if (++quiz.i < 4) return render(); S.plan = { ...quiz.a, start: Math.floor(quiz.a.start) }; quiz = { i: 0, a: {}, open: false }; save(); sub = 'plan1'; render(); },
  home() { const first = sub === 'plan1' && !S.seen.intro; sub = null; if (first) return act.story('intro'); go('learn'); }, plan() { sub = 'plan'; render(); }, replan() { sub = null; S.plan = null; quiz = { i: 0, a: {}, open: true }; render(); },
  tab(v) { go(v); }, cert() { sub = 'cert'; render(); }, week(v) { go('week' + (+v + 1)); },
  async qrun() { const o = $('#qout'), code = nextLesson()?.tasks.find(q => q.k === 'read').code || EX.Pyramid; Snd.play('step'); try { const r = await Py.run(code); if (o.isConnected) o.innerHTML = outBox(r); } catch { o.innerHTML = '<p class="err">Python did not load. Check your connection and try again.</p>'; } },
  lesson(v) { const l = LESSONS.find(x => x.id === v), n = l.tasks.findIndex(t => S.done[t.id] === undefined); open_('lesson', l.name, l.tasks.map(t => t.id), Math.max(0, n), l); },
  project(v) { const p = PROJECTS.find(x => x.id === v), n = p.steps.findIndex((_, i) => S.done[p.id + '-' + i] === undefined); open_('project', p.name, p.steps.map((_, i) => p.id + '-' + i), Math.max(0, n), p); },
  review() { const d = due().slice(0, 10); d.length && open_('review', 'Review', d, 0); },
  mix() { const a = mixPool().map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).slice(0, 5).map(x => x[1]); a.length && open_('review', 'Mixed practice', a, 0); },
  close() { Py.stop(); P = null; render(); },
  opt(v) { P.pick = +v; if (P.fb && !P.fb.ok) P.fb = null; render('#none'); },
  line(v) { P.order.push(+v); P.fb = null; render('#none'); }, unline(v) { P.order = P.order.filter(i => i !== +v); P.fb = null; render('#none'); },
  step1() { P.step++; Snd.play('step', P.step); render('#none'); $('#go')?.focus({ preventScroll: true }); }, back1() { P.step--; render('#none'); },
  check: grade, got() { record(); act.next(); },
  retry() { P.fb = null; if (cur().k === 'order') P.order = []; render('#none'); (cur().k === 'write' ? null : $('#typed'))?.focus(); },
  reveal() { const t = cur(); P.shown = true; if (t.k === 'pick') P.pick = t.a; if (t.k === 'fill') P.pick = t.opts.indexOf(t.a); if (t.k === 'out') P.typed = t.a; if (t.k === 'order') P.order = t.lines.map((_, i) => i); P.fb = { ok: true, head: 'Here is the answer', html: fmt(t.why) }; record(); render('#none'); },
  show() { P.shown = true; P.code = cur().sol; P.fb = null; P.out = '<p class="card">This is one way to do it. Read each line, then press Check.</p>'; render('#none'); },
  hint() { P.hint = cur().id; $('#hint').innerHTML = `<p class="card">${fmt(cur().hint)}</p>`; },
  restart() { const t = cur(); delete S.code[t.id]; P.fb = null; P.out = ''; P.code = startCode(t); save(); render('#none'); },
  next() { if (P.i + 1 < P.ids.length) { P.i++; begin(); } else { P.end = true; Snd.play('win'); confetti(); render(); } },
  async run() {
    if (running) return; running = true; const out = $('#out'), b = $('#runb'), p = P; if (b) b.disabled = true;
    out.innerHTML = '<div class="out"><h3>Output</h3><pre id="live"></pre><div id="ask"></div></div>';
    const live = $('#live');
    try {
      const r = await Py.run($('#code').value, { onOut: t => live.append(t), onInput: q => new Promise(ok => {
        live.append(q || ''); const a = $('#ask'); if (!a) return ok('');
        a.innerHTML = '<form class="row" style="padding:0 14px 14px"><input class="txt" id="ans" aria-label="Type your answer" autocomplete="off"><button class="btn mini">Enter</button></form>';
        const done = v => { clearInterval(w); a.innerHTML = ''; ok(v); }, w = setInterval(() => { if (!a.isConnected || stopAsk) { stopAsk = false; done(''); } }, 200);
        a.firstChild.onsubmit = e => { e.preventDefault(); const v = $('#ans').value; live.append(v + '\n'); done(v); }; $('#ans').focus();
      }) });
      if (out.isConnected) { out.innerHTML = outBox(r); if (p) p.out = out.innerHTML; }
    } catch { if (out.isConnected) out.innerHTML = '<p class="err">Python did not load. Check your connection and try again.</p>'; }
    running = false; if (b) b.disabled = false;
  },
  stop() { stopAsk = !!$('#ans'); Py.stop(); },
  ex(v) { S.sand = EX[v]; save(); render('#none'); },
  copy() { const b = document.querySelector('[data-a=copy]'); navigator.clipboard?.writeText($('#code').value).then(() => b.textContent = 'Copied', () => b.textContent = 'Select and copy'); },
  tosand() { const id = P.ids[P.ids.length - 1]; S.sand = (S.code[id] ?? TASKS[id].sol) + '\n# try it here\n'; save(); P = null; go('sandbox'); },
  askreset() { $('#reset').innerHTML = '<div class="card stack"><p>This clears your progress, streak and saved code. It cannot be undone.</p><div class="wrap"><button class="btn alt mini" data-a="reset">Clear everything</button><button class="btn mini" data-a="noreset">Keep it</button></div></div>'; },
  noreset() { $('#reset').innerHTML = ''; }, reset() { G = null; S = fresh((S.gen || 1) + 1); save(); view = 'learn'; render(); },
};
let stopAsk = false;
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) act[b.dataset.a]?.(b.dataset.v); });
document.addEventListener('input', e => { if (e.target.id === 'myname') { S.look.name = e.target.value; $('#cname').textContent = e.target.value || 'Your name'; save(); } if (e.target.id === 'typed') { P.typed = e.target.value; const g = $('#go'); if (g) g.disabled = !P.typed.trim(); else if (P.fb && !P.fb.ok) { P.fb = null; $('.foot').outerHTML = footer(cur()); } } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'typed' && P.typed.trim()) { e.preventDefault(); P.fb ? (P.fb.ok ? act.next() : act.retry()) : grade(); } });

/* ---------- render ---------- */
function go(v) { if (v !== 'listen' && Ear.on) earStop(); view = v; sub = null; P = null; G = null; if (location.hash !== '#' + v) try { history.replaceState(null, '', '#' + v); } catch {} render(); }
function render(focus) {
  const soft = focus === '#none', y = scrollY, shell = S.plan && !P && !sub && !G;
  document.body.classList.toggle('shell', !!shell); tabs.hidden = !shell;
  app.innerHTML = P ? playView() : G ? gameView() : !S.plan ? quizView() : sub === 'cert' ? certView() : sub ? planView(sub === 'plan1') : VIEWS[view]();
  if (shell) tabs.innerHTML = `<span class="brand">${logo()}</span>` + TABS.map(t => `<button data-a="tab" data-v="${t[0]}" ${t[0] === (HOMEOF[view] || view) ? 'aria-current="page"' : ''}>${icon(t[2])}${t[1]}</button>`).join('');
  afterRender();
  wireEditor(v => { if (G) { if (G.k === 'room') { S.look.code = v; save(); } else { G.code = v; if (G.k === 'puzzle') { S.code[pzKey(G.p)] = v; save(); } } } else if (P) { P.code = v; if (cur().k === 'write') { S.code[cur().id] = v; save(); } if (P.fb && !P.fb.ok) { P.fb = null; $('.foot').outerHTML = footer(cur()); } } else { S.sand = v; save(); } });
  if (soft) scrollTo(0, y); else { if (!P?.end && !(G?.b && G.i >= G.b.rounds.length)) document.querySelector('.confetti')?.remove(); scrollTo(0, 0); $('h1[tabindex],#q')?.focus({ preventScroll: true }); }
}
[0, 1, 2, 3].forEach(i => { VIEWS['week' + (i + 1)] = () => weekView(i); });
const HOMEOF = { sandbox: 'projects', cards: 'practice', listen: 'practice', week1: 'learn', week2: 'learn', week3: 'learn', week4: 'learn' };
const fromHash = () => { const h = location.hash.slice(1); if (VIEWS[h]) view = h; };
addEventListener('hashchange', () => { fromHash(); if (!P && !G) render(); });
/* A new version reloads the page: put an open lesson back where it was. */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ g: G && { k: G.k, id: G.p?.id || G.b?.id || G.id }, p: P && !P.end ? { mode: P.mode, title: P.title, ids: P.ids, i: P.i, ref: P.ref?.id, code: P.code, typed: P.typed } : null }));
hot?.ready?.(d => { const p = d?.p; if (d?.g && !G && !P) return d.g.k === 'puzzle' ? act.puzzle(d.g.id) : act[d.g.k](d.g.id); if (!p || P || !p.ids.every(i => TASKS[i])) return; open_(p.mode, p.title, p.ids, p.i, [...LESSONS, ...PROJECTS].find(x => x.id === p.ref)); P.typed = p.typed || ''; if (p.code) P.code = p.code; render(); });
