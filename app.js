'use strict';
// ---------- easy things to change ----------
const APPS = ['Instagram', 'TikTok'];      // buttons shown after unlocking (also change the "Nag Unlock" shortcut)
const UNLOCK_SHORTCUT = 'Nag Unlock';      // must match the shortcut's name exactly
const MIN_TASK_MINUTES = 1;                // task times are only estimates
const MIN_TAPS = 11, MAX_TAPS = 111;       // runaway button: random number of taps
const KINDS = { light: 'Light', productive: 'Productive', mega: 'Mega productive', fun: 'Fun !' };
const LEVELS = { sweet: { max: 25 }, mom: { max: 65, flash: true }, unhinged: { max: 111, flash: true, audio: true } };  // Lucy, Lucier, Luciest
const LAZY = ['Let me be lazy', 'Let me be ugly', 'Let me be dumb'];
const CHEERS = { mega: ['Yay, go you', 'I was productive'], productive: ['😉', 'I did something'], light: ['As you should', 'Okay'], fun: ['As you should', 'Okay'] };
const HEADERS = [['Just do one'], ['You got it'], ['Brick city', true], ['I think I see your brain melting'], ['Lazy chud', true]]; // true = extra bold
const FLASHES = 4;                         // color 1, color 2, this many times
const FLASH_MS = 400;                      // keep at 400 or more: fast flashing can trigger seizures
const FLASH_COLORS = { pink: ['#FF3EA5', '#7B2FF7'], wine: ['#5A0A14', '#D4A62A'], navy: ['#132A57', '#B3132B'], mono: ['#000', '#fff'] };

// ---------- saved data (lives only on this phone) ----------
const KEY = 'nag-v1';
const fresh = () => ({
  tasks: [],                               // {id, name, mins, daily, doneOn}
  settings: { need: 1, scroll: 10, level: 'mom', light: 10, productive: 15, mega: 30, sound: true, fun: 30, funPts: 2, per: 5, tax1: 1, tax3: 5, tax4: 10, taxStep: 5, theme: 'pink' },
  pending: null,                           // easier settings waiting for tomorrow: {need?, scroll?, from}
  day: today(), visits: 0, cavesToday: 0,
  progress: 0,                             // tasks finished since the last unlock
  active: null,                            // {id, start}
  passUntil: 0,
  stats: { done: 0, mins: 0, caves: 0, streak: 0, lastDone: '' },
  lastNag: '', lastVisit: 0,
  bank: 0, points: 0, rewards: [], guided: false, guide: 0, earned: 0,
});
let S = load();
let loud = false, screen = 'home', nag = '', timer = null, override = null, draftMins = 15, setupAddr = 0;

function dayOf(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function today() { return dayOf(new Date()); }
function yesterday() { const d = new Date(); d.setDate(d.getDate() - 1); return dayOf(d); }
function load() {
  const base = fresh();
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {};
    return { ...base, ...s, settings: { ...base.settings, ...s.settings }, stats: { ...base.stats, ...s.stats } };
  } catch { return base; }
}
function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

function newDay() {
  if (S.day === today()) return;
  S.day = today();
  S.visits = 0; S.cavesToday = 0; S.progress = 0; S.earned = 0;
  S.tasks = S.tasks.filter(t => t.daily || !t.doneOn);
  S.tasks.forEach(t => { t.doneOn = ''; });
  if (S.pending && S.pending.from <= S.day) {
    const { from, ...changes } = S.pending;
    Object.assign(S.settings, changes);
    S.pending = null;
  }
  save();
}

// ---------- rules ----------
const todo = () => S.tasks.filter(t => !t.doneOn && t.kind !== 'fun');
const funTodo = () => S.tasks.filter(t => !t.doneOn && t.kind === 'fun');
const lvl = () => (todo().length ? S.settings.level : 'sweet');
const needed = () => {                     // how many more tasks before scrolling
  if (S.settings.need === 'all') return todo().length;
  return Math.min(Math.max(0, S.settings.need - S.progress), todo().length);
};
const canUnlock = () => S.tasks.length > 0 && needed() === 0;
const hasPass = () => Date.now() < S.passUntil;
const kindOf = t => (KINDS[t.kind] ? t.kind : 'light');
const scrollMins = () => S.settings[Object.keys(KINDS)[S.earned || 0]];   // biggest task done wins
const grouped = list => Object.entries(KINDS).map(([k, label]) => {
  const g = list.filter(t => kindOf(t) === k);
  return g.length ? `<h3>${label}</h3>` + g.map(row).join('') : '';
}).join('');
const taskName = () => (todo()[0] || { name: 'literally anything else' }).name;
const activeTask = () => S.active && S.tasks.find(t => t.id === S.active.id);

// The shortcuts compare times as plain numbers like 202612301445, rounded up to the minute.
function stamp(ms) {
  const d = new Date(Math.ceil(ms / 60000) * 60000);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes()]
    .map(n => String(n).padStart(2, '0')).join('');
}
const unlockUrl = app => 'shortcuts://run-shortcut?name=' + encodeURIComponent(UNLOCK_SHORTCUT) +
  '&input=text&text=' + encodeURIComponent(stamp(S.passUntil) + ' ' + app);

// ---------- helpers ----------
const $ = q => document.querySelector(q);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fill = (s, v = {}) => { const all = { task: taskName(), n: S.visits, ...v }; return s.replace(/\{(\w+)\}/g, (m, k) => all[k] ?? m); };
function pick(list, v) {                   // never the same line twice in a row
  const options = list.filter(l => l !== S.lastNag);
  const line = options[Math.floor(Math.random() * options.length)] || list[0];
  S.lastNag = line; save();
  return fill(line, v);
}
const tier = () => (S.visits >= 5 ? 2 : S.visits >= 3 ? 1 : 0);
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

function say(text) {
  if (!S.settings.sound || !LEVELS[lvl()].audio || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.toLowerCase());
  u.rate = 1.1; u.pitch = 1.3;
  speechSynthesis.speak(u);
}
function shake() {
  const m = $('#screen'); m.classList.remove('shake1', 'shake2');
  void m.offsetWidth;
  m.classList.add(tier() === 2 ? 'shake2' : 'shake1');
}
function boom() {
  const box = $('#sparkles'); box.classList.add('boom');
  for (let i = 0; i < 14; i++) {
    const p = document.createElement('i'); p.className = 'pop';
    p.textContent = '■';
    p.style.cssText = `left:50%;top:45%;font-size:${8 + Math.random() * 8}px;--x:${(Math.random() - .5) * 110}vw;--y:${(Math.random() - .5) * 100}vh`;
    box.append(p);
  }
  setTimeout(() => { box.classList.remove('boom'); box.querySelectorAll('.pop').forEach(p => p.remove()); }, 1400);
}

function paint() {                        // color mode
  document.documentElement.dataset.theme = S.settings.theme;
  $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
}

// ---------- screens ----------
function show(html, tabs = true) {
  clearInterval(timer); timer = null;
  $('#screen').innerHTML = html;
  $('#tabs').hidden = !tabs;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === screen));
}
function render() {
  if (!S.guided) return renderSetup();     // first run
  if (override) return renderOverride();
  ({ home: renderHome, list: renderList, stats: renderStats, rewards: renderRewards, settings: renderSettings, setup: renderSetup })[screen]();
}
function go(name) { screen = name; render(); scrollTo(0, 0); }

const row = t => `<button class="task ${t.doneOn ? 'done' : ''}" ${t.doneOn ? 'disabled' : `data-start="${t.id}"`}>
  <span class="bubble">${t.doneOn ? '✓' : ''}</span><span class="name">${esc(t.name)}</span><span class="mins">${t.mins} min</span></button>`;

let offer = false;                          // shortcut buttons show once
function renderHome() {
  const up = !hasPass() && S.passUntil && Date.now() - S.passUntil < 3600000;
  const bank = `<div class="bank"><div><b id="left">0:00</b>timer</div><button data-use="show"><b>${S.bank} min</b>time bank</button></div>`;
  const apps = offer && S.bank ? APPS.map(a => `<button class="big" data-use="${a}">${a} · ${S.bank} min</button>`).join('') : '';
  const list = todo().length ? grouped(todo()) : funTodo().map(row).join('');
  let title, sub = '';
  if (!S.tasks.length) { title = 'You have things to do'; sub = 'What are you avoiding?'; }
  else if (up || !todo().length) { title = 'Do something else'; sub = 'Be interesting'; }
  else {
    if (!nag) { const i = Math.floor(Math.random() * HEADERS.length); nag = HEADERS[i][0]; loud = !!HEADERS[i][1]; }
    title = nag;
  }
  show(`${bank}<h1 class="${loud && title === nag ? 'loud' : ''}">${esc(title)}</h1>${sub ? `<p class="light">${sub}</p>` : ''}${apps}
    ${list ? `<div class="card">${list}</div>` : ''}
    ${S.tasks.length ? '' : '<button class="big" data-go="list">Add my to-dos</button><button class="quiet" data-step="0" data-redo="1">Set up your iPhone</button>'}
    ${todo().length || funTodo().length ? '<button class="quiet tiny" data-act="override">let me in anyway</button>' : ''}`);
  const tick = () => { $('#left').textContent = clock(Math.max(0, S.passUntil - Date.now()) / 1000); };
  timer = setInterval(tick, 500); tick();
}

function renderRewards() {
  show(`<h1 class="score">You have<br>${S.points}<br>points</h1><div class="card">
    <table><tr><th>Cost</th><th>You need</th><th>Reward</th></tr>${S.rewards.map(r => `<tr><td>${r.cost}</td><td>${Math.max(0, r.cost - S.points)}</td>
      <td>${esc(r.name)} ${S.points >= r.cost ? `<button data-buy="${r.id}">Get</button>` : ''}<button data-drop="${r.id}" aria-label="Delete">✕</button></td></tr>`).join('')}</table></div>
    <div class="card"><input type="text" id="rname" placeholder="Reward, like ice cream" aria-label="Reward"><input type="number" id="rcost" min="1" placeholder="Cost in points" aria-label="Cost"><button class="big" data-addrw="1">Add reward</button></div>`);
}

function celebrate(kind, gained) {
  const [text, button] = CHEERS[kind], d = document.createElement('div');
  d.className = 'pop-up';
  const bits = kind === 'mega' ? Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .5}s;background:${['#FF3EA5', '#7B2FF7', '#D4A62A', '#B3132B', '#2E7DF6'][i % 5]}"></i>`).join('') : '';
  d.innerHTML = `${bits}<div><h2>${text}</h2><button class="big">${button}</button></div>`;
  d.querySelector('button').onclick = () => { d.remove(); offer = gained; screen = 'home'; render(); };
  document.body.append(d);
}

function caved() {                          // points tax, then time goes in the bank
  const n = todo().length, c = S.settings;
  const tax = !n ? 0 : n === 1 ? c.tax1 : n <= 3 ? c.tax3 : c.tax4 + c.taxStep * (n - 4);
  S.points = Math.max(0, S.points - tax);
  S.stats.caves++; S.cavesToday++; S.bank += halfTime(); save();
  override = null; offer = true; screen = 'home'; render();
}

function renderList() {
  show(`<h1>New</h1>
    <form class="card" id="add">
      <input type="text" id="name" maxlength="60" placeholder="What do you need to do?" aria-label="Task name" autocomplete="off">
      <div class="chips">${[5, 10, 15, 30].map(m => `<button type="button" data-mins="${m}" class="${draftMins === m ? 'on' : ''}">${m} min</button>`).join('')}
        <button type="button" data-mins="custom" class="${[5, 10, 15, 30].includes(draftMins) ? '' : 'on'}">Custom</button></div>
      ${[5, 10, 15, 30].includes(draftMins) ? '' : `<input type="number" id="custom" inputmode="numeric" min="${MIN_TASK_MINUTES}" max="480" value="${draftMins}" aria-label="Minutes">`}
      <select id="kind" aria-label="Task level">${Object.entries(KINDS).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select>
      <label class="row"><span>Repeat every day</span><input type="checkbox" id="daily"></label>
      <button class="big">Add it</button>
    </form>
    ${S.tasks.length ? `<div class="card" id="tasks">${S.tasks.map(t => `<div class="task ${t.doneOn ? 'done' : ''}" data-id="${t.id}">
      <span class="icon handle" style="display:grid;place-items:center" aria-hidden="true">☰</span>
      <span class="name">${esc(t.name)}${t.daily ? ' 🔁' : ''}</span><span class="mins">${KINDS[kindOf(t)]}<br>${t.mins} min</span>
      <button class="icon" data-del="${t.id}" aria-label="Delete ${esc(t.name)}">✕</button></div>`).join('')}</div>
      <p class="light note">Drag ☰ to reorder. The top one gets nagged about first.</p>` : ''}`);
}

function renderStats() {
  const alive = [today(), yesterday()].includes(S.stats.lastDone);
  const box = (n, label) => `<div class="card"><strong>${n}</strong>${label}</div>`;
  show(`<h1>The receipts</h1><div class="stats">
    ${box(S.stats.done, 'tasks done')}${box(alive ? S.stats.streak : 0, 'day streak')}
    ${box(S.stats.mins, 'minutes of tasks')}${box(S.stats.caves, 'times you caved')}</div>`);
}

function renderSettings() {
  const s = S.settings, p = S.pending || {};
  const opts = (list, now) => list.map(([v, l]) => `<option value="${v}" ${String(v) === String(now) ? 'selected' : ''}>${l}</option>`).join('');
  const times = Object.entries(KINDS).filter(([k]) => k !== 'fun').map(([k, l]) => `<label class="row"><span>${l} scroll time</span><select data-set="${k}">${opts([...new Set([5, 10, 15, 30, 45, 60, s[k]])].sort((a, b) => a - b).map(m => [m, m + ' min']), s[k])}</select></label>`).join('');
  const waiting = [p.need !== undefined && `Tasks per unlock: ${p.need}`, ...Object.entries(KINDS).map(([k, l]) => p[k] !== undefined && `${l}: ${p[k]} min`)].filter(Boolean);
  show(`<h1>Settings</h1><div class="card">
    <label class="row"><span>Colors</span><select data-set="theme">${opts([['pink', 'Pink and purple'], ['wine', 'Dark red and gold'], ['navy', 'Navy and red'], ['mono', 'Black and white']], s.theme)}</select></label>
    <label class="row"><span>Tasks per unlock</span><select data-set="need">${opts([[1, '1'], [2, '2'], [3, '3'], ['all', 'All of them']], s.need)}</select></label>
    ${times}
    <label class="row"><span>Nag level</span><select data-set="level">${opts([['sweet', 'Lucy'], ['mom', 'Lucier'], ['unhinged', 'Luciest']], s.level)}</select></label>
    <label class="row"><span>Say it out loud</span><input type="checkbox" data-set="sound" ${s.sound ? 'checked' : ''}></label>
    ${[['fun', 'Fun scroll minutes'], ['funPts', 'Fun points'], ['per', 'Minutes per point'], ['tax1', 'Cave tax: 1 task'], ['tax3', 'Cave tax: 2 to 3'], ['tax4', 'Cave tax: 4 tasks'], ['taxStep', 'Extra per task after 4']].map(([k, l]) => `<label class="row"><span>${l}</span><input type="number" min="1" data-num="${k}" value="${s[k]}"></label>`).join('')}</div>
    ${waiting.length ? `<div class="card" role="status"><b>Starting tomorrow:</b> ${waiting.join(', ')}. Making it easier takes a day. Nice try.</div>` : ''}
    <button class="big" data-step="0" data-redo="1">iPhone setup</button>`);
}

function renderSetup() {                   // the setup guide, one step per screen
  const here = location.origin + location.pathname.replace(/index\.html$/, '');
  const bare = here.replace(/^https?:\/\//, '');
  const addr = ['webapp://' + bare, 'webapp://' + here, here];
  const list = items => `<ol>${items.map(x => `<li>${x}</li>`).join('')}</ol>`;
  const pages = [
    ['Put Nag on your Home Screen', list(['Open this page in <b>Safari</b> on your iPhone.', 'Tap <b>Share</b>. If you don\'t see it, tap <b>⋯</b> first.', 'Tap <b>Add to Home Screen</b>, then <b>Add</b>.', 'Open Nag from the new icon and carry on there.'])],
    ['Make "Nag Unlock"', list(['Open the <b>Shortcuts</b> app, tap <b>+</b>, and name it exactly <b>Nag Unlock</b>.', 'Add <b>Text</b>. Inside it, insert <b>Shortcut Input</b>.', 'Add <b>Save File</b>. Tap its arrow. Turn <b>Ask Where to Save</b> off. Folder: <b>Shortcuts</b>. Subpath: <b>nag.txt</b>. Turn <b>Overwrite If File Exists</b> on.', 'Add <b>If</b>: <b>Text</b> contains <b>TikTok</b>.', 'Under If, add <b>Open App</b> and pick TikTok. Under Otherwise, add <b>Open App</b> and pick Instagram.'])],
    ['Test it', `<p>Tap the button and allow what it asks. Instagram should open. Then come back to Nag.</p><button class="big" data-test="Instagram">Test Nag Unlock</button>`],
    ['Make "Nag Gate"', list(['Make another shortcut named exactly <b>Nag Gate</b>.', 'Add <b>Format Date</b>: Current Date, format <b>Custom</b>, typed exactly <b>yyyyMMddHHmm</b>.', 'Add <b>Get Numbers from Input</b> using Formatted Date. Rename the result <b>NOW</b>.', 'Add <b>Get File from Folder</b>: Shortcuts, path <b>nag.txt</b>. Turn <b>Error If Not Found</b> off.', 'Add <b>Get Numbers from Input</b> using the File. Rename the result <b>UNTIL</b>.', 'Add <b>If</b>: NOW <b>is less than</b> UNTIL. Leave If empty.', 'Under <b>Otherwise</b>, add <b>Open URLs</b> and paste the address below.'])
      + `<code id="addr">${esc(addr[setupAddr])}</code><button class="big" data-act="copy">Copy address</button>
      <p class="note">Press play in Shortcuts to test. If Nag doesn't open, try address B, then C. C opens in Safari, which keeps its own list.</p>
      <div class="chips">${['A', 'B', 'C'].map((l, n) => `<button data-addr="${n}" class="${n === setupAddr ? 'on' : ''}">${l}</button>`).join('')}</div>`],
    ['Turn on the automation', list(['Open <b>Nag Gate</b>, tap <b>Edit</b>, then <b>Automation</b>.', 'Choose <b>App</b>. Select Instagram and TikTok, with <b>Is Opened</b> ticked.', 'Choose <b>Run Immediately</b> if asked.', 'On older iPhones: use the <b>Automation</b> tab, tap <b>+</b>, and pick Nag Gate.'])],
    ['Add the time\'s-up alarm', '<p>Optional, and not yet tested on a phone.</p>' + list(['Open <b>Nag Unlock</b>. Below Save File, add <b>Replace Text</b> and turn on <b>Regular Expression</b> in its options.', 'Find: <code>^(\\d{4})(\\d\\d)(\\d\\d)(\\d\\d)(\\d\\d).*</code>', 'Replace with: <code>$1-$2-$3 $4:$5</code>', 'Set its input to <b>Text</b>.', 'Add <b>Create Alarm</b> and use <b>Updated Text</b> as the time.', 'Add an automation to <b>Nag Gate</b>: <b>Alarm</b>, <b>Is Stopped</b>, <b>Any</b>.'])],
    ['You\'re set', '<p>Add your to-dos, then try opening Instagram. Nag should take over.</p>'],
  ];
  const n = Math.min(S.guide || 0, pages.length - 1), last = n === pages.length - 1;
  show(`<p class="light">Step ${n + 1} of ${pages.length}</p><h1>${pages[n][0]}</h1><div class="card">${pages[n][1]}</div>
    <button class="big" data-step="${last ? 'end' : n + 1}">${last ? 'Add my to-dos' : 'Next'}</button>
    ${n ? `<button class="quiet" data-step="${n - 1}">Back</button>` : ''}
    ${last ? '' : '<button class="quiet tiny" data-step="end">Skip setup</button>'}`, false);
}

// ---------- the override gauntlet ----------
function endOverride() { override = null; nag = ''; go('home'); }
const phrase = () => 'I am choosing to doom scroll instead of doing anything productive';
const plain = s => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();

function renderOverride() {
  const no = '<button class="big" data-act="nevermind">No, I\'ll do a task</button>';
  const yes = t => `<button class="quiet" data-act="next">${t}</button>`;
  const list = todo(), shortest = list.reduce((a, b) => (b.mins < a.mins ? b : a), list[0]);
  const steps = [
    () => {
      const n = override.taps || 0;
      override.goal = override.goal || MIN_TAPS + Math.floor(Math.random() * (LEVELS[lvl()].max - MIN_TAPS + 1));
      // alternate left and right so the button always jumps across
      const x = n % 2 ? 55 + Math.random() * 45 : Math.random() * 45, y = n ? Math.random() * 100 : 50;
      show(`<h1>Catch me first.</h1>
        <div style="position:relative;height:45vh;min-height:240px"><button class="big" data-act="chase" style="position:absolute;width:45%;margin:0;left:${x * .55}%;top:${y * .75}%">${LAZY[Math.floor(Math.random() * LAZY.length)]}</button></div>
        ${no}`, false);
    },
    () => show(`<h1>Now say it.</h1><div class="card"><p>Type this. No pasting.</p><p class="phrase">${esc(phrase())}</p>
      <input type="text" id="confess" aria-label="Type the sentence" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
      <button class="big" data-act="next" id="confessed" disabled>I said it</button></div>
      <button class="quiet" data-act="nevermind">Never mind, I'll do a task</button>`, false),
    () => {
      document.activeElement.blur();
      if (!LEVELS[lvl()].flash) return caved();
      show('<div id="flash" style="position:fixed;inset:0;z-index:9"></div>', false);
      const colors = FLASH_COLORS[S.settings.theme] || FLASH_COLORS.pink;
      let i = 0;
      const tick = () => {
        if (i < FLASHES * 2) { $('#flash').style.background = colors[i++ % 2]; return; }
        clearInterval(timer); caved();
      };
      timer = setInterval(tick, FLASH_MS); tick();
    },
  ];
  steps[override.step]();
}
const halfTime = () => Math.max(1, Math.floor(S.settings.light / 2));

function startHold(el) {
  const start = Date.now(), bar = el.querySelector('i');
  clearInterval(timer);
  timer = setInterval(() => {
    const p = (Date.now() - start) / 1000 / HOLD_SECONDS;
    bar.style.width = Math.min(100, p * 100) + '%';
    if (p >= 1) {
      clearInterval(timer);
      S.stats.caves++; S.cavesToday++;
      S.passUntil = Date.now() + halfTime() * 60000; save();
      override = null; screen = 'home'; render();
    }
  }, 50);
}
function stopHold() {
  const el = $('#hold');
  if (el) { clearInterval(timer); el.querySelector('i').style.width = 0; }
}

// ---------- actions ----------
function finish(id) {
  const t = S.tasks.find(x => x.id === id);
  if (!confirm(`Did you really do "${t.name}"?`)) return;
  override = null;
  const kind = kindOf(t), c = S.settings;
  t.doneOn = today(); S.stats.done++; S.stats.mins += t.mins;
  if (S.stats.lastDone !== today()) {
    S.stats.streak = S.stats.lastDone === yesterday() ? S.stats.streak + 1 : 1;
    S.stats.lastDone = today();
  }
  let gained = true;
  if (kind === 'fun') { S.points += c.funPts; S.bank += c.fun; }
  else {
    S.points += Math.floor(t.mins / c.per);
    S.progress++; S.earned = Math.max(S.earned || 0, Object.keys(KINDS).indexOf(kind));
    gained = !todo().length || (c.need !== 'all' && S.progress >= c.need);
    if (gained) { S.bank += scrollMins(); S.progress = 0; S.earned = 0; }
  }
  save(); nag = ''; screen = 'home'; render(); celebrate(kind, gained); say(pick(PROUD));
}
function setSetting(k, v) {
  const s = S.settings;
  if (k === 'theme') { s.theme = v; save(); paint(); return render(); }
  if (k === 'level' || k === 'sound') { s[k] = v; if (k === 'level') nag = ''; save(); return render(); }
  if (v !== 'all') { v = Math.round(Number(v)); if (!(v >= 1 && v <= 60)) return render(); }
  const size = x => (x === 'all' ? Infinity : x);
  const easier = k === 'need' ? size(v) < size(s.need) : v > s[k];
  if (S.pending) { delete S.pending[k]; if (Object.keys(S.pending).length === 1) S.pending = null; }
  if (easier) {
    const d = new Date(); d.setDate(d.getDate() + 1);
    S.pending = { ...S.pending, [k]: v, from: dayOf(d) };
  } else s[k] = v;
  save(); render();
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.step) {
    if (d.redo) S.guided = false;
    if (d.step === 'end') { S.guided = true; S.guide = 0; save(); return go('list'); }
    S.guide = Number(d.step); save(); render(); scrollTo(0, 0); return;
  }
  if (d.go) return go(d.go);
  if (d.start) return finish(d.start);
  if (d.mins) {
    const kind = $('#kind').value, name = $('#name').value, daily = $('#daily').checked;
    draftMins = d.mins === 'custom' ? 20 : Number(d.mins); renderList();
    $('#name').value = name; $('#daily').checked = daily; $('#kind').value = kind;
    return;
  }
  if (d.del) {
    const t = S.tasks.find(x => x.id === d.del);
    if (!t.doneOn && !confirm(`Deleting "${t.name}" is not the same as doing it. Delete anyway?`)) return;
    S.tasks = S.tasks.filter(t => t.id !== d.del); nag = ''; save(); return render();
  }
  if (d.unlock) {
    S.passUntil = Date.now() + scrollMins() * 60000; S.progress = 0; S.earned = 0; save(); boom(); render();
    location.href = unlockUrl(d.unlock); return;
  }
  if (d.open) { location.href = unlockUrl(d.open); return; }
  if (d.addr) { setupAddr = Number(d.addr); return render(); }
  if (d.test) {
    location.href = 'shortcuts://run-shortcut?name=' + encodeURIComponent(UNLOCK_SHORTCUT) + '&input=text&text=' + encodeURIComponent('200001010000 ' + d.test);
    return;
  }
  if (d.act === 'copy') {
    navigator.clipboard.writeText($('#addr').textContent).then(() => { b.textContent = 'Copied!'; }, () => { b.textContent = 'Press and hold the address to copy'; });
  }
  if (d.act === 'override') { override = { step: 0, task: taskName() }; say('Catch me first.'); render(); shake(); }
  if (d.act === 'next') { override.step++; render(); }
  if (d.act === 'chase') {
    override.taps = (override.taps || 0) + 1;
    if (override.taps >= override.goal) override.step++;
    render();
  }
  if (d.act === 'nevermind') endOverride();
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#name').value.trim(); if (!name) return $('#name').focus();
  const mins = Math.min(480, Math.max(MIN_TASK_MINUTES, Math.round(Number(($('#custom') || { value: draftMins }).value)) || 15));
  S.tasks.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, mins, kind: $('#kind').value, daily: $('#daily').checked, doneOn: '' });
  nag = ''; draftMins = 15; save(); render();
});
document.addEventListener('change', e => {
  const k = e.target.dataset.set; if (!k) return;
  setSetting(k, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
});
document.addEventListener('input', e => { if (e.target.id === 'confess') $('#confessed').disabled = plain(e.target.value) !== plain(phrase()); });
document.addEventListener('paste', e => { if (e.target.id === 'confess') e.preventDefault(); });
document.addEventListener('contextmenu', e => { if (e.target.closest('#hold')) e.preventDefault(); });

// hold button + drag to reorder
let drag = null;
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('#hold'); if (h) return startHold(h);
  if (e.target.closest('.handle')) { drag = e.target.closest('.task'); drag.classList.add('dragging'); e.preventDefault(); }
});
document.addEventListener('pointermove', e => {
  if (!drag) return;
  const over = document.elementFromPoint(innerWidth / 2, e.clientY)?.closest('#tasks .task');
  if (!over || over === drag) return;
  const r = over.getBoundingClientRect();
  if (e.clientY < r.top + r.height / 2) over.before(drag); else over.after(drag);
});
const drop = () => {
  stopHold();
  if (!drag) return;
  const order = [...document.querySelectorAll('#tasks .task')].map(x => x.dataset.id);
  S.tasks.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  drag = null; nag = ''; save(); render();
};
document.addEventListener('pointerup', drop);
document.addEventListener('pointercancel', drop);

// ---------- opening the app ----------
function arrive() {
  newDay();
  S.active = null;                          // tasks are no longer timed
  // Each open without scroll time makes the nagging worse (at most once every 20 seconds).
  if (!hasPass() && !S.active && S.tasks.length && Date.now() - S.lastVisit > 20000) {
    S.visits++; S.lastVisit = Date.now(); nag = ''; screen = 'home';
  }
  save(); render();
  if (screen === 'home' && !override && !S.active && !hasPass() && !canUnlock() && tier()) shake();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopHold();
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (override) { clearInterval(timer); timer = null; }
  } else arrive();                         // an override timer starts over here
});

paint();
arrive();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist();

// ---------- rewards and time bank ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.go) offer = false;
  if (d.use === 'show') { offer = true; render(); }
  else if (d.use && S.bank) {
    S.passUntil = Math.max(Date.now(), S.passUntil) + S.bank * 60000; S.bank = 0; offer = false; save(); render();
    location.href = unlockUrl(d.use);
  }
  if (d.addrw) {
    const name = $('#rname').value.trim(), cost = Math.round(Number($('#rcost').value));
    if (name && cost > 0) { S.rewards.push({ id: String(Date.now()), name, cost }); save(); render(); }
  }
  const r = S.rewards.find(x => x.id === (d.buy || d.drop));
  if (r && confirm(d.buy ? `Spend ${r.cost} points on "${r.name}"?` : `Delete "${r.name}"?`)) {
    if (d.buy) S.points -= r.cost; else S.rewards = S.rewards.filter(x => x !== r);
    save(); render();
  }
});
document.addEventListener('change', e => {
  const k = e.target.dataset.num; if (!k) return;
  S.settings[k] = Math.max(1, Math.round(Number(e.target.value)) || 1); save(); render();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && offer) { offer = false; if (!override) render(); } });
