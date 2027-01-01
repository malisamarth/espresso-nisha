{
  const $ = s => document.querySelector(s);
  const app = $('#app'), veil = $('#veil'), sheet = $('#sheet');
  const rnd = a => a[Math.random() * a.length | 0];
  const shuf = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const coins = n => icon('coin') + n;
  const stars = n => `<span class="stars" role="img" aria-label="${n} out of 5">${[1, 2, 3, 4, 5].map(i => icon('star', i > n ? 'off' : '')).join('')}</span>`;
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const DAY_LEN = 72, KEY = 'espresso-nisha-v1';

  /* ---------- saved state ---------- */
  const fresh = () => ({
    coins: 40, rep: 0, week: 1, day: 3, phase: 'day', recipes: ['croissant', 'cookie', 'espresso'], ups: [],
    books: ['pride', 'hound', 'frank', 'anne', 'treasure', 'women'], read: [], friends: {}, clubs: [], stamps: [], about: '', trend: '', mute: false, music: true, taught: {},
    menu: [], top: 0, keep: [], // menu: today's choices once there are more than fit; top: highest rank; keep: scrapbook
    st: { served: 0, perfect: 0, lent: 0, days: 0, sold: {} }, last: null,
  });
  // Saves can come from an older version or a pasted code, so keep only what the game knows.
  function clean(s) {
    if (!s || typeof s !== 'object' || !s.st || !Array.isArray(s.recipes)) return null;
    const num = v => Number.isFinite(+v) ? Math.max(0, +v) : 0, int = v => Math.round(num(v));
    const known = (a, o) => [...new Set(Array.isArray(a) ? a : [])].filter(k => Object.hasOwn(o, k));
    const nums = (m, o) => Object.fromEntries(Object.entries(m || {}).filter(([k]) => Object.hasOwn(o, k)).map(([k, v]) => [k, num(v)]));
    const list = a => Array.isArray(a) ? a.filter(x => x && typeof x === 'object') : [];
    const f = fresh(), l = s.last, st = s.st;
    const g = {
      coins: int(s.coins), rep: int(s.rep), week: int(s.week) || 1, day: Math.min(5, int(s.day)), phase: s.phase === 'eve' ? 'eve' : 'day',
      recipes: [...new Set([...f.recipes, ...known(s.recipes, ITEMS)])], ups: known(s.ups, UPGRADES), books: [...new Set([...f.books, ...known(s.books, BOOKS)])], read: known(s.read, BOOKS),
      friends: nums(s.friends, REGULARS), stamps: known(s.stamps, STAMPS), about: String(s.about || '').slice(0, 70), trend: Object.hasOwn(TAGS, s.trend) ? s.trend : '', mute: !!s.mute, music: s.music !== false,
      clubs: list(s.clubs).filter(c => Object.hasOwn(BOOKS, c.b)).map(c => ({ w: int(c.w), b: c.b, s: clamp(int(c.s), 1, 5) })),
      taught: Object.fromEntries(Object.keys(s.taught || {}).map(k => [k, 1])), menu: known(s.menu, ITEMS), top: clamp(int(s.top), 0, TITLES.length - 1),
      keep: list(s.keep).map(k => ({ t: clamp(int(k.t), 0, TITLES.length - 1), w: int(k.w), s: int(k.s), p: int(k.p), l: int(k.l) })),
      st: { served: int(st.served), perfect: int(st.perfect), lent: int(st.lent), days: int(st.days), sold: nums(st.sold, ITEMS) }, last: null,
    };
    if (l && l.goal) g.last = { ...Object.fromEntries(['served', 'perfect', 'lent', 'lost', 'in', 'tips', 'cost', 'burnt', 'left'].map(k => [k, int(l[k])])), day: Math.min(4, int(l.day)), profit: Math.round(+l.profit) || 0, goal: { done: l.goal.done ? 1 : 0, pay: int(l.goal.pay), text: String(l.goal.text || '').replace(/[<>&]/g, '') } };
    if (g.day === 5) g.phase = 'eve';
    return g;
  }
  const readSave = k => { try { return clean(JSON.parse(localStorage.getItem(k))); } catch { return null; } };
  const load = () => readSave(KEY) || readSave(KEY + '-backup'); // the backup is written every evening
  let G = load() || fresh();
  const save = safe => { try { const s = JSON.stringify(G); localStorage.setItem(KEY, s); if (safe) localStorage.setItem(KEY + '-backup', s); } catch { } };
  const toCode = () => 'NISHA-' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(G))));
  const fromCode = t => { try { return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '').replace(/^NISHA-/, '')), c => c.charCodeAt(0))))); } catch { return null; } };
  const has = u => G.ups.includes(u);
  const level = () => TITLES.filter(t => G.rep >= t[0]).length - 1;
  const tier = () => Math.max(level(), G.top); // what has been unlocked stays unlocked
  const pace = () => Math.min(level(), 4) + Math.max(0, level() - 4) * .12; // how busy it gets: gentle after City institution
  const here = o => Object.keys(o).filter(k => (o[k].lv || 0) <= tier());
  const ev = () => tier() >= 4 ? EVENTS[G.week % EVENTS.length] : null;
  const MENU = 8;
  const menu = () => {
    if (G.recipes.length <= MENU) return G.recipes;
    const m = G.menu.filter(k => G.recipes.includes(k));
    return ['oven', 'bar'].every(t => m.some(k => ITEMS[k].kind === t)) ? m.slice(0, MENU) : G.recipes.slice(0, MENU);
  };
  // Nobody can get stuck: the cheapest bake and drink on the menu are always on credit.
  const costOf = k => { const c = ITEMS[k].cost, low = Math.min(...menu().filter(x => ITEMS[x].kind === ITEMS[k].kind).map(x => ITEMS[x].cost)); return c <= low ? Math.min(c, G.coins) : c; };
  const friend = (k, n) => { G.friends[k] = Math.min(5, (G.friends[k] || 0) + n); if (G.friends[k] >= 5) stamp('friend'); if (Object.keys(REGULARS).every(r => G.friends[r] >= 5)) stamp('friends'); };
  // A new highest rank goes in the scrapbook with the numbers as they stood.
  function milestone() {
    const l = level(); if (l <= G.top) return;
    G.top = l; if (l >= 4) G.keep.push({ t: l, w: G.week, s: G.st.served, p: G.st.perfect, l: G.st.lent });
    if (l === TITLES.length - 1) stamp('legend'); toast('New rank: ' + TITLES[l][1]);
  }
  function stamp(k) { if (!G.stamps.includes(k)) { G.stamps.push(k); toast('New stamp: ' + STAMPS[k][0]); } }

  /* ---------- sound ---------- */
  let ac;
  const audio = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); return ac; };
  function snd(notes, type = 'triangle', vol = .09) {
    if (G.mute) return;
    try {
      audio();
      notes.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .07; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .24); });
    } catch { }
  }
  const SFX = { tap: () => snd([330]), ding: () => snd([880, 1320]), gold: () => snd([784, 988, 1319]), pay: () => snd([659, 988]), bad: () => snd([220, 165], 'sawtooth', .04), page: () => snd([520, 440], 'sine'), win: () => snd([523, 659, 784, 1047, 1319]) };

  // Music starts with the first tap, rests while the game is out of sight, and follows the time of day.
  const music = () => { try { window.Music?.set(G.music); if (G.music) window.Music?.start(audio()); } catch { } };
  addEventListener('click', music);
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

  let toastT;
  function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2300); }
  function say(t) { const e = $('#say'); e.hidden = !t; if (e.textContent !== t) e.textContent = t || ''; }
  function fly(el, t) {
    const a = el.getBoundingClientRect(), b = app.getBoundingClientRect(), f = document.createElement('div');
    f.className = 'fly'; f.textContent = t; f.style.left = clamp(a.left - b.left + a.width / 2 - 20, 6, b.width - 90) + 'px'; f.style.top = a.top - b.top + 14 + 'px';
    app.append(f); setTimeout(() => f.remove(), 1100);
  }

  // A little shower of stars or hearts from wherever something good happened.
  function burst(el, k = 'star', n = 8) {
    const a = el.getBoundingClientRect(), b = app.getBoundingClientRect(), f = document.createElement('div');
    f.className = 'burst'; f.style.left = a.left - b.left + a.width / 2 + 'px'; f.style.top = a.top - b.top + a.height * .35 + 'px';
    f.innerHTML = Array.from({ length: n }, (_, i) => { const r = (i + Math.random() * .6) / n * 6.28, d = 34 + Math.random() * 30; return `<i style="--x:${(Math.cos(r) * d).toFixed()}px;--y:${(Math.sin(r) * d - 14).toFixed()}px">${icon(k)}</i>`; }).join('');
    app.append(f); setTimeout(() => f.remove(), 900);
  }

  /* ---------- scene ---------- */
  $('#t-awn').innerHTML = awning(); $('#t-awn2').innerHTML = awning();
  $('#loft').insertAdjacentHTML('afterbegin', loftArt());
  $('#shop').insertAdjacentHTML('afterbegin', shopArt());
  $('#t-window').innerHTML = loftArt();
  $('#b-pause').innerHTML = icon('pause');

  const SKY = [[255, 214, 190], [191, 224, 242], [191, 224, 242], [247, 168, 150], [22, 40, 84]];
  function sky(p) {
    const x = clamp(p, 0, 1) * 4, i = Math.min(3, x | 0), f = x - i;
    const c = SKY[i].map((v, k) => Math.round(v + (SKY[i + 1][k] - v) * f));
    document.querySelectorAll('#loft .sky,#shop .sky').forEach(e => e.style.fill = `rgb(${c})`);
    app.classList.toggle('night', p > .88);
  }
  function hud() {
    $('#h-coin').innerHTML = coins(G.coins);
    $('#h-rep').innerHTML = icon('star') + G.rep;
    $('#h-day').textContent = `${DAYS[G.day]}, week ${G.week}`;
    for (const u of ['lights', 'plants', 'record', 'cat']) app.classList.toggle('has-' + u, has(u));
    for (const u of ['timer', 'lamp', 'basket']) app.classList.toggle('has-' + u, has(u));
    for (const r of [5, 6, 7, 8]) app.classList.toggle('has-r' + r, tier() >= r);
    for (const e of EVENTS) app.classList.toggle('has-' + e.look, ev() === e);
  }
  function mode(m) { app.dataset.mode = m; window.Music?.mood(m === 'title' ? 'eve' : m); hud(); }
  function open(html) { sheet.innerHTML = html; veil.hidden = false; sheet.scrollTop = 0; (sheet.querySelector('button:not(:disabled)') || sheet).focus?.({ preventScroll: true }); }
  function close() { veil.hidden = true; sheet.innerHTML = ''; D && (D.hold = null); }
  const on = (sel, fn, root = sheet) => root.querySelectorAll(sel).forEach(b => b.onclick = () => fn(b));

  /* ---------- a working day ---------- */
  let D = null; // today's live state, never saved
  const nSeats = () => 2 + has('chair1') + has('chair2');

  function goalFor() {
    const pay = 20 + Math.max(0, level() - 3) * 10;
    return rnd([
      { k: 'served', n: 8 + Math.round(pace() * 2), t: n => `Serve ${n} customers`, pay },
      { k: 'perfect', n: 4 + level(), t: n => `Catch ${n} golden moments`, pay },
      { k: 'lent', n: 2 + (level() > 1), t: n => `Match ${n} readers to a book`, pay },
    ]);
  }
  function startDay() {
    close();
    const g = goalFor();
    D = { t: 0, next: 1.2, cust: [], readers: [], stock: {}, hold: null, paused: false, sts: [], goal: { k: g.k, n: g.n, text: g.t(g.n), pay: g.pay }, c: { served: 0, perfect: 0, lent: 0, lost: 0, in: 0, tips: 0, cost: 0, burnt: 0 }, seen: [] };
    const n = 1 + has('oven2') + has('oven3'), b = 1 + has('bar2');
    for (let i = 0; i < n; i++) D.sts.push({ kind: 'oven', s: 'idle', t: 0 });
    for (let i = 0; i < b; i++) D.sts.push({ kind: 'bar', s: 'idle', t: 0 });
    $('#queue').innerHTML = '';
    $('#stations').innerHTML = D.sts.map((s, i) => `<button class="st ${s.kind === 'bar' ? 'brew' : 'oven'}" data-i="${i}">${s.kind === 'oven' ? ovenArt(['#f9c3cb', '#ffcf6b', '#e58a9b'][i]) : machineArt()}<span><em></em></span></button>`).join('');
    D.sts.forEach((s, i) => { s.el = $('#stations').children[i]; s.el.onclick = () => tapStation(s); paint(s); });
    drawSeats(); drawCase(); board(); sky(0); mode('day'); G.phase = 'day'; save(); if (ev()) toast(`${ev().name}. ${ev().text}`);
  }
  function drawSeats() {
    const n = nSeats(), xs = { 2: [39, 61], 3: [31, 50, 69], 4: [24, 41, 59, 76] }[n];
    $('#seats').innerHTML = xs.map((x, i) => `<div class="seat" style="left:${x}%" data-mood="happy">${svg(100, 118, '<path fill="#7a1726" d="M17 112V34C17-4 83-4 83 34v78Z"/><path stroke="#a32a3d" d="M50 14v60"/>')}<span class="sit"></span>${svg(100, 118, '<path fill="#a32a3d" d="M3 74c0-14 21-14 21 0v18h52V74c0-14 21-14 21 0v34H3Z"/><path d="M12 108v7M88 108v7"/>')}</div>`).join('');
  }
  function drawCase(pop) {
    $('#case').innerHTML = menu().map(k => { const s = D.stock[k]; return `<div class="slot ${s?.n ? '' : 'no'} ${pop === k ? 'in' : ''}" title="${ITEMS[k].name}" aria-label="${ITEMS[k].name}: ${s?.n || 0}">${icon(k)}<b>${s?.n || 0}</b></div>`; }).join('');
    D.cust.forEach(glow);
  }
  const canServe = c => c.s === 'wait' && c.want.some(w => !w.got && (w.k === 'book' || D.stock[w.k]?.n));
  const glow = c => c.el.classList.toggle('can', canServe(c));

  function paint(s) {
    const e = s.el;
    e.className = 'st ' + (s.kind === 'bar' ? 'brew' : 'oven') + ({ idle: '', on: ' on', gold: ' gold', done: ' done', burnt: ' burnt' })[s.s];
    e.querySelector('.what')?.remove();
    if (s.s !== 'idle') e.insertAdjacentHTML('beforeend', icon(s.s === 'burnt' ? 'burnt' : s.k, 'what'));
    const label = { idle: s.kind === 'oven' ? 'Bake' : 'Brew', on: ITEMS[s.k]?.name.split(' ').pop(), gold: 'Now!', done: 'Take it', burnt: 'Burnt' }[s.s];
    e.querySelector('em').textContent = label; e.style.setProperty('--p', 0);
    e.setAttribute('aria-label', (s.kind === 'oven' ? 'Oven: ' : 'Espresso machine: ') + label);
  }
  function tapStation(s) {
    if (!D || D.paused) return;
    if (s.s === 'idle') {
      const opts = menu().filter(k => ITEMS[k].kind === s.kind);
      if (opts.length === 1) return start(s, opts[0]);
      D.hold = 'pick'; SFX.tap();
      open(`<h2>${s.kind === 'oven' ? 'What goes in the oven?' : 'What are you brewing?'}</h2><div class="picks">${opts.map(k => `<button class="pick" data-k="${k}" ${G.coins < costOf(k) ? 'disabled' : ''}>${icon(k)}${ITEMS[k].name}<small>${ITEMS[k].n} for ${coins(ITEMS[k].cost)}</small></button>`).join('')}</div><button class="alt">Never mind</button>`);
      on('.pick', b => { close(); start(s, b.dataset.k); }); on('.alt', close);
    } else if (s.s === 'gold' || s.s === 'done') {
      const it = ITEMS[s.k], st = D.stock[s.k] = D.stock[s.k] || { n: 0, p: 0 };
      st.n += it.n;
      if (s.s === 'gold') { st.p += it.n; D.c.perfect++; G.st.perfect++; if (G.st.perfect >= 25) stamp('perfect'); fly(s.el, 'Perfect!'); burst(s.el); SFX.gold(); } else SFX.ding();
      G.taught.take = 1; navigator.vibrate?.(12);
      const k = s.k; s.s = 'idle'; paint(s); drawCase(k);
    } else if (s.s === 'burnt') { s.s = 'idle'; paint(s); SFX.tap(); }
  }
  function start(s, k) {
    const it = ITEMS[k];
    const cost = costOf(k);
    if (G.coins < cost) return toast('Not enough coins');
    G.coins -= cost; D.c.cost += cost; s.k = k; s.s = 'on'; s.t = 0;
    s.need = it.time * (s.kind === 'oven' && has('hot') ? .75 : 1);
    G.taught[s.kind] = 1; paint(s); hud(); SFX.tap();
  }

  const SLOTS = [31, 48.5, 66, 83];
  function spawn() {
    const free = SLOTS.map((_, i) => i).filter(i => !D.cust.some(c => c.slot === i && c.s !== 'out'));
    if (!free.length) return;
    const e0 = ev(), pool = here(REGULARS).filter(k => !D.seen.includes(k));
    const reg = Math.random() < .45 && pool.length ? rnd(pool) : null;
    if (reg) D.seen.push(reg);
    const look = reg ? REGULARS[reg].look : Object.fromEntries([...Object.entries(LOOKS).map(([k, v]) => [k, rnd(v)]), ['glasses', Math.random() < .2]]);
    const food = menu().filter(k => ITEMS[k].kind === 'oven'), bar = menu().filter(k => ITEMS[k].kind === 'bar');
    const pickF = () => reg && menu().includes(REGULARS[reg].fav) && Math.random() < .6 ? REGULARS[reg].fav : rnd(food);
    const r = Math.random(), first = G.st.days === 0 && D.seen.n === undefined;
    D.seen.n = 1;
    let w = first ? ['espresso'] : r < .26 ? ['book'] : r < .36 ? [rnd(bar), 'book'] : r < .58 ? [pickF()] : r < .74 ? [rnd(bar)] : level() > 1 && r > .88 ? [pickF(), pickF(), rnd(bar)] : [pickF(), rnd(bar)];
    if (!first && Math.random() < (e0?.book || 0)) w = ['book'];
    else if (!first && Math.random() < (e0?.bar || 0)) w = [rnd(bar)];
    w = [...new Set(w)];
    const tag = G.trend && Math.random() < .5 ? G.trend : reg ? rnd(REGULARS[reg].g) : rnd(Object.keys(TAGS));
    const c = { slot: free[0], s: 'walk', t: 0, reg, look, tag, line: rnd(TAGS[tag]), want: w.map(k => ({ k, got: false })), pay: 0, perf: 0 };
    c.max = c.left = 30 * (1 + .15 * has('lights') + .2 * has('cat')) * (first ? 2 : 1) * (1 - pace() * .04) * (e0?.wait || 1);
    const e = c.el = document.createElement('button');
    e.className = 'cust walk'; e.style.left = '112%'; e.dataset.mood = 'n';
    e.innerHTML = `<div class="bub">${w.map(k => icon(k)).join('')}<i></i></div>${person(look)}${reg ? `<span class="nm">${REGULARS[reg].name}</span>` : ''}`;
    e.setAttribute('aria-label', `${reg ? REGULARS[reg].name : 'Customer'} wants ${w.map(k => ITEMS[k]?.name || 'a book').join(' and ')}`);
    e.onclick = () => tapCust(c);
    $('#queue').append(e); D.cust.push(c);
    requestAnimationFrame(() => requestAnimationFrame(() => e.style.left = SLOTS[c.slot] + '%'));
  }
  function tapCust(c) {
    if (c.s !== 'wait' || D.paused) return;
    let gave = false;
    c.want.forEach((w, i) => {
      const s = D.stock[w.k];
      if (!w.got && s?.n) {
        s.n--; if (s.p > 0) { s.p--; c.perf++; }
        w.got = gave = true; c.pay += ITEMS[w.k].price; G.st.sold[w.k] = (G.st.sold[w.k] || 0) + 1;
        c.el.querySelectorAll('.bub .ic')[i].classList.add('got');
        if (c.reg && REGULARS[c.reg].fav === w.k) friend(c.reg, .5);
      }
    });
    if (gave) { hop(); drawCase(); SFX.pay(); G.taught.serve = 1; }
    const left = c.want.filter(w => !w.got);
    if (!left.length) return finish(c);
    if (left.some(w => w.k === 'book')) return recommend(c);
    if (!gave) { SFX.bad(); say(`I need ${left.map(w => ITEMS[w.k].name.toLowerCase()).join(' and ')} first.`); D.sayT = 1.800; }
  }
  const hop = () => { const n = $('#nisha'); n.classList.remove('hop'); void n.offsetWidth; n.classList.add('hop'); setTimeout(() => n.classList.remove('hop'), 360); };

  function recommend(c) {
    D.hold = 'book'; SFX.page();
    const yes = G.books.filter(b => BOOKS[b].g.includes(c.tag)), no = G.books.filter(b => !BOOKS[b].g.includes(c.tag));
    const opts = shuf([rnd(yes), ...shuf(no).slice(0, 2)]);
    open(`<div class="ask">${person(c.look)}<p>${c.line}</p></div><div class="list">${opts.map(b => bookRow(b, { tags: false })).join('')}</div><button class="alt">Ask them to wait</button>`);
    on('.alt', close);
    on('.bk', b => {
      const ok = BOOKS[b.dataset.b].g.includes(c.tag);
      close(); c.want.find(w => w.k === 'book').got = true; c.lent = 1;
      c.el.querySelectorAll('.bub .ic')[c.want.findIndex(w => w.k === 'book')].classList.add('got');
      if (ok) { c.pay += 8; c.bonus = 1; D.c.lent++; G.st.lent++; if (G.st.lent >= 20) stamp('lend'); if (c.reg) friend(c.reg, .5); say('That one. You will love it.'); burst(c.el, 'heart', 6); SFX.gold(); }
      else { c.pay += 2; say('Hmm. Not quite their mood.'); SFX.page(); }
      D.sayT = 2; hop();
      if (c.want.every(w => w.got)) finish(c); else glow(c);
    });
  }
  const bookRow = (k, { tags = true, extra = '', hits = [], press } = {}) => {
    const b = BOOKS[k];
    return `<${extra ? 'div' : 'button'} class="bk" data-b="${k}" style="--c:${b.c}" ${press != null ? `aria-pressed="${press}"` : ''}><i></i><div><b>${b.t}</b><small>${b.a}. ${b.b}</small>${tags ? b.g.map(g => `<span class="tag ${hits.includes(g) ? 'hit' : ''}">${TAG_NAME[g]}</span>`).join('') : ''}</div>${extra}</${extra ? 'div' : 'button'}>`;
  };

  function finish(c) {
    c.pay += ev()?.pay || 0;
    const tip = Math.round(3 * c.left / c.max) + c.perf + has('plants');
    G.coins += c.pay + tip; D.c.in += c.pay; D.c.tips += tip; D.c.served++; G.st.served++; if (G.st.served >= 750) stamp('served');
    G.rep += 1 + (c.bonus || 0);
    if (c.reg) friend(c.reg, .25);
    c.el.dataset.mood = 'happy'; fly(c.el, '+' + (c.pay + tip)); hud(); SFX.pay();
    const seats = [...$('#seats').children], i = seats.findIndex((_, i) => !D.readers.some(r => r.i === i));
    if (i >= 0 && (c.lent || Math.random() < .35)) {
      c.s = 'out'; c.el.remove(); D.cust = D.cust.filter(x => x !== c);
      seats[i].querySelector('.sit').innerHTML = person(c.look, HELD_BOOK); D.readers.push({ i, t: 11 + Math.random() * 7 });
    } else leave(c);
    checkGoal();
  }
  function board() {
    const g = D.goal, v = Math.min(g.n, D.c[g.k]), h = `<b>${g.done ? 'Goal done!' : 'Today'}</b>${g.text}<strong>${v} / ${g.n}</strong>`;
    if (D.boardH !== h) $('#board').innerHTML = D.boardH = h;
  }
  function checkGoal() {
    board();
    if (D.goal.done || D.c[D.goal.k] < D.goal.n) return;
    D.goal.done = 1; board(); G.coins += D.goal.pay; hud(); toast(`Goal done! +${D.goal.pay} coins`); SFX.win();
  }
  function leave(c) {
    c.s = 'out'; c.el.classList.remove('can'); c.el.classList.add('out', 'walk'); c.el.style.left = '114%'; c.el.disabled = true;
    setTimeout(() => { c.el.remove(); if (D) D.cust = D.cust.filter(x => x !== c); }, 900);
  }

  function coach() {
    if (D.sayT > 0) return;
    const t = G.taught, got = D.cust.find(canServe), ready = D.sts.some(s => s.s === 'gold' || s.s === 'done');
    let m = '';
    if (!t.bar) m = 'Tap the espresso machine to brew.';
    else if (!t.take && ready) m = 'Golden! Tap it before it burns.';
    else if (!t.oven) m = 'Tap the oven and choose a bake.';
    else if (!t.serve && got) m = 'Ready! Tap the glowing customer.';
    say(m);
  }

  function tick(dt) {
    const closed = D.t >= DAY_LEN;
    D.t += dt; D.sayT = (D.sayT || 0) - dt;
    $('#h-sun').style.left = clamp(D.t / DAY_LEN * 100, 0, 100) + '%';
    if ((D.skyT = (D.skyT || 0) - dt) < 0) { D.skyT = .8; sky(D.t / DAY_LEN); }
    if (!closed && (D.next -= dt) <= 0) { spawn(); D.next = (G.st.days === 0 && D.t < 14 ? 7 : (6 - pace() * .85) * (ev()?.rush || 1)) * (.75 + Math.random() * .5); }
    const gold = 3 + 2 * has('timer');
    for (const s of D.sts) {
      if (s.s === 'idle' || s.s === 'burnt') continue;
      s.t += dt;
      const over = s.t - s.need, was = s.s;
      s.s = over < 0 ? 'on' : over < gold ? 'gold' : over < 10 ? 'done' : 'burnt';
      if (was !== s.s) { paint(s); if (s.s === 'gold') SFX.ding(); if (s.s === 'burnt') { SFX.bad(); D.c.burnt++; } }
      if (s.s === 'on') s.el.style.setProperty('--p', s.t / s.need);
    }
    for (const c of [...D.cust]) {
      c.t += dt;
      if (c.s === 'walk' && c.t > .8) { c.s = 'wait'; c.el.classList.remove('walk'); glow(c); }
      if (c.s !== 'wait') continue;
      c.left -= dt; const p = c.left / c.max, b = c.el.querySelector('.bub');
      b.style.setProperty('--p', Math.max(0, p)); b.style.setProperty('--pc', p > .5 ? '#3f8a5a' : p > .25 ? '#f2ac3c' : '#d8344f');
      if (p < .25) c.el.dataset.mood = 'cross';
      if (p <= 0) {
        D.c.lost++; G.rep = Math.max(0, G.rep - 1); fly(c.el, 'Too slow'); SFX.bad();
        if (c.pay) { G.coins += c.pay; D.c.in += c.pay; }
        hud(); leave(c);
      }
    }
    for (const r of [...D.readers]) if ((r.t -= dt) <= 0) {
      const e = $('#seats').children[r.i]; e.querySelector('.sit').innerHTML = ''; D.readers = D.readers.filter(x => x !== r);
      const tip = has('lamp') ? 5 : 2; G.coins += tip; D.c.tips += tip; fly(e, '+' + tip); hud();
    }
    checkGoal(); coach();
    if (closed && !D.cust.some(c => c.s !== 'out') || D.t > DAY_LEN + 25) endDay();
  }
  function endDay() {
    close(); say('');
    const c = D.c, left = Object.values(D.stock).reduce((a, s) => a + s.n, 0) * (has('basket') ? 2 : 1);
    G.coins += left; G.st.days++; stamp('first'); if (!c.lost && c.served > 4) stamp('calm');
    G.last = { ...c, left, goal: D.goal, day: G.day, profit: c.in + c.tips + left + (D.goal.done ? D.goal.pay : 0) - c.cost };
    D = null; milestone(); G.day++; G.phase = 'eve'; save(true); SFX.win(); evening('today');
  }

  /* ---------- evenings ---------- */
  const TABS = { today: 'Today', shop: 'Improve', books: 'Books', card: 'Nisha' };
  function evening(tab) {
    mode('eve'); sky(1); drawSeats(); $('#h-sun').style.left = '100%';
    $('#h-day').textContent = (G.last && G.phase === 'eve' ? DAYS[G.day - 1] || 'Sunday' : 'Sunday') + ' evening';
    $('#tabs').innerHTML = Object.entries(TABS).map(([k, v]) => `<button role="tab" data-k="${k}" aria-selected="${k === tab}">${v}</button>`).join('');
    on('button', b => { SFX.page(); evening(b.dataset.k); }, $('#tabs'));
    const p = $('#pane'); p.innerHTML = { today: paneToday, shop: paneShop, books: paneBooks, card: profile }[tab](); p.scrollTop = 0;
    bindProfile(p); bindMenu(p);
    if (tier() >= 4 && !G.taught.ch2) chapterTwo();
    on('.buy', b => {
      const { u, r, b: bk } = b.dataset, cost = (UPGRADES[u] || BOOKS[bk] || {}).cost ?? ITEMS[r].unlock;
      if (G.coins < cost) return;
      G.coins -= cost; u ? G.ups.push(u) : r ? learn(r) : G.books.push(bk);
      if (u === 'cat') stamp('cat'); if (G.books.length === Object.keys(BOOKS).length) stamp('shelf');
      const y = p.scrollTop; SFX.gold(); save(); evening(tab); p.scrollTop = y;
    }, p);
    const n = $('#next'); n.textContent = G.day === 5 ? 'Host Saturday’s book club' : `Open on ${DAYS[G.day]}`;
    n.onclick = () => G.day === 5 ? planClub() : startDay();
  }
  function learn(r) {
    const m = [...menu()]; G.recipes.push(r);
    if (G.recipes.length > MENU) { // the new one goes straight in the case, in place of the cheapest bake
      if (m.length >= MENU) m.splice(m.indexOf(m.filter(k => ITEMS[k].kind === 'oven').sort((a, b) => ITEMS[a].cost - ITEMS[b].cost)[0]), 1);
      G.menu = [...m, r]; toast('It’s on the menu. Swap things on the Today tab.');
    }
    if (G.recipes.length === Object.keys(ITEMS).length) stamp('menu');
  }
  function chapterTwo() {
    G.taught.ch2 = 1; save();
    open(`<h2>Chapter two</h2><p>The whole city knows the shop now, and word is travelling further. Everything you have earned is still here, and your scrapbook has a page for it.</p>
      <div class="list"><div class="up">${icon('star')}<div><b>Four new ranks</b>All the way to ${TITLES.at(-1)[1]}.</div></div><div class="up">${icon('eclair')}<div><b>New recipes, books and tools</b>More turn up with each rank.</div></div><div class="up">${icon('heart')}<div><b>New regulars</b>Noor and Gus have heard about you.</div></div><div class="up">${icon('lights')}<div><b>Every week is different</b>${ev().name}: ${ev().text}</div></div></div><button class="big">Turn the page</button>`);
    on('.big', close);
  }
  const weekNote = () => ev() ? `<p class="note"><b>${ev().name}.</b> ${ev().text}</p>` : '';
  function menuPicker() {
    if (G.recipes.length <= MENU) return '';
    const m = menu();
    return `<h3>On the menu: ${m.length} of ${MENU}</h3><div class="picks" id="menu">${G.recipes.map(k => `<button class="pick" data-k="${k}" aria-pressed="${m.includes(k)}">${icon(k)}${ITEMS[k].name}</button>`).join('')}</div>`;
  }
  function bindMenu(p) {
    on('#menu .pick', b => {
      const k = b.dataset.k, m = [...menu()];
      if (m.includes(k)) {
        if (m.filter(x => ITEMS[x].kind === ITEMS[k].kind).length < 2) return toast(ITEMS[k].kind === 'bar' ? 'Keep at least one drink.' : 'Keep at least one bake.');
        m.splice(m.indexOf(k), 1);
      } else if (m.length >= MENU) return toast(`Only ${MENU} fit in the case. Take one off first.`);
      else m.push(k);
      const y = p.scrollTop; G.menu = m; SFX.tap(); save(); evening('today'); p.scrollTop = y;
    }, p);
  }
  function paneToday() {
    const l = G.last;
    if (!l) return `<h2>A quiet Sunday</h2><p>The shop is shut and the chairs are still warm from last night.</p>${G.trend ? `<p class="note">Everyone is talking about the club. Expect plenty of requests for <b>${TAG_NAME[G.trend].toLowerCase()}</b> this week.</p>` : ''}${weekNote()}${menuPicker()}`;
    const nx = TITLES[level() + 1];
    return `<h2>${DAYS[l.day]} is done</h2>
      <div class="sum"><strong>${coins(l.profit)}</strong><span>${l.profit < 0 ? 'More flour than customers today.' : 'profit for the day'}</span></div>
      <dl><dt>Sales</dt><dd>${l.in}</dd><dt>Tips</dt><dd>${l.tips}</dd><dt>Leftovers sold cheap</dt><dd>${l.left}</dd><dt>Ingredients</dt><dd>−${l.cost}</dd><dt>Customers served</dt><dd>${l.served}</dd><dt>Left without being served</dt><dd>${l.lost}</dd><dt>Readers matched</dt><dd>${l.lent}</dd></dl>
      <p class="note"><b>${l.goal.done ? 'Goal done, +' + l.goal.pay : 'Goal missed'}:</b> ${l.goal.text.toLowerCase()}.</p>
      ${G.day === 5 ? '<p class="note"><b>Tomorrow is book club.</b> Pick a book your guests will love and something good to eat.</p>' : ''}
      ${nx ? `<p class="note">${nx[0] - G.rep} more stars to become <b>${nx[1]}</b>. ${G.top < 4 ? 'Busier shop, better club.' : 'Something new turns up with every rank.'}</p>` : ''}${G.day < 5 ? weekNote() : ''}${menuPicker()}`;
  }
  const buyBtn = (d, v, cost) => `<button class="buy" data-${d}="${v}" ${G.coins < cost ? 'disabled' : ''} aria-label="Buy for ${cost} coins">${coins(cost)}</button>`;
  function paneShop() {
    const near = ([, i]) => (i.lv || 0) <= tier(), rec = Object.entries(ITEMS).filter(x => near(x) && x[1].unlock && !G.recipes.includes(x[0])), nx = tier() + 1;
    const soon = [...Object.values(ITEMS), ...Object.values(UPGRADES)].filter(i => i.lv === nx).map(i => i.name);
    const ups = Object.entries(UPGRADES).filter(x => near(x)).filter(([k]) => !has(k) && !(k === 'oven3' && !has('oven2')) && !(k === 'chair2' && !has('chair1')));
    return `<h2>Make it better</h2>${rec.length ? `<h3>New recipes</h3><div class="list">${rec.map(([k, i]) => `<div class="up">${icon(k)}<div><b>${i.name}</b>Sells for ${i.price} each.</div>${buyBtn('r', k, i.unlock)}</div>`).join('')}</div>` : ''}
      ${ups.length ? `<h3>For the shop</h3><div class="list">${ups.map(([k, u]) => `<div class="up">${icon(u.icon)}<div><b>${u.name}</b>${u.text}</div>${buyBtn('u', k, u.cost)}</div>`).join('')}</div>` : ''}
      ${soon.length ? `<p class="note"><b>Coming at ${TITLES[nx][1]}:</b> ${soon.join(', ')}.</p>` : ''}
      ${G.ups.length ? `<h3>Already yours</h3><p>${G.ups.map(u => UPGRADES[u].name).join(', ')}.</p>` : ''}`;
  }
  function paneBooks() {
    const more = here(BOOKS).filter(b => !G.books.includes(b));
    return `<h2>The library</h2><p>${G.books.length} of ${Object.keys(BOOKS).length} books on the shelf. A five-star or four-star club night brings in a donated one.</p>
      ${more.length ? `<h3>At the second-hand stall</h3><div class="list">${more.map(b => bookRow(b, { extra: buyBtn('b', b, BOOKS[b].cost) })).join('')}</div>` : ''}
      <h3>On your shelf</h3><div class="list">${G.books.map(b => bookRow(b, { extra: `<span class="owned" style="align-self:center">${G.read.includes(b) ? 'Discussed' : ''}</span>` })).join('')}</div>`;
  }

  /* ---------- Nisha's profile ---------- */
  function profile() {
    const lv = level(), a = TITLES[lv], b = TITLES[lv + 1], sold = Object.entries(G.st.sold).sort((x, y) => y[1] - x[1])[0];
    const met = here(REGULARS), toMeet = Object.keys(REGULARS).length - met.length;
    const due = [...G.clubs].reverse().map(c => `<div class="due"><b>Wk ${c.w}</b><span>${BOOKS[c.b].t}</span>${stars(c.s)}</div>`);
    const pals = met.map(k => [k, REGULARS[k]]).sort((x, y) => (G.friends[y[0]] || 0) - (G.friends[x[0]] || 0));
    return `<div class="card"><div class="top"><div class="face" role="img" aria-label="Portrait of Nisha"></div><div class="who"><h2>Espresso Nisha</h2><p>${a[1]}</p><div class="bar"><i style="width:${b ? (G.rep - a[0]) / (b[0] - a[0]) * 100 : 100}%"></i></div><small>${b ? `${G.rep} of ${b[0]} stars to ${b[1]}` : `${G.rep} stars, as high as it goes`}</small></div></div>
      <label for="about">A line about me</label><div style="padding:0 13px"><input id="about" maxlength="70" placeholder="Tap to write something" autocomplete="off"></div>
      <dl><dt>Customers served</dt><dd>${G.st.served}</dd><dt>Golden moments</dt><dd>${G.st.perfect}</dd><dt>Readers matched</dt><dd>${G.st.lent}</dd><dt>Bestseller</dt><dd>${sold ? ITEMS[sold[0]].name : 'None yet'}</dd></dl>
      ${due.length ? due.slice(0, 6).join('') + (due.length > 6 ? `<details><summary>${due.length - 6} earlier ${due.length > 7 ? 'nights' : 'night'}</summary>${due.slice(6).join('')}</details>` : '') : '<div class="due"><span style="grid-column:1/-1">Book club nights get stamped here.</span></div>'}</div>
      ${G.keep.length ? `<h3>Scrapbook</h3><div class="list">${[...G.keep].reverse().map(k => `<div class="keep"><b>${TITLES[k.t][1]}</b><small>Week ${k.w}</small><p>${k.s} customers served, ${k.p} golden moments and ${k.l} readers matched.</p></div>`).join('')}</div>` : ''}
      <h3>Stamps</h3><div class="stamps">${Object.entries(STAMPS).map(([k, s]) => `<div class="stamp ${G.stamps.includes(k) ? 'got' : ''}"><b>${s[0]}</b>${s[1]}</div>`).join('')}</div>
      <h3>Regulars</h3><div class="list">${pals.map(([k, r]) => `<div class="pal" data-mood="happy">${person(r.look)}<div><b>${r.name}</b><span class="hearts" role="img" aria-label="${Math.floor(G.friends[k] || 0)} of 5 hearts">${[1, 2, 3, 4, 5].map(i => icon('heart', (G.friends[k] || 0) >= i ? '' : 'off')).join('')}</span><small>${r.line} Loves ${r.g.map(g => TAG_NAME[g].toLowerCase()).join(' and ')}, and ${ITEMS[r.fav].name.toLowerCase()}.</small></div></div>`).join('')}</div>${toMeet && tier() > 2 ? `<p class="note">${toMeet} more ${toMeet > 1 ? 'people have' : 'person has'} yet to find the shop.</p>` : ''}
      ${G.st.days ? '<h3>Keep it safe</h3><p>Your game is saved on this device. A save code lets you get it back, or move it to another phone.</p>' : ''}<button class="alt safe">Save code</button><p class="love">With love from sum earth <svg width="16" height="16" fill="#e5506a" style="display:inline-block" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C-3 11 4 1 12 7c8-6 15 4 0 14Z"/></svg></p>`;
  }
  function saveCode() {
    if (D) return;
    open(`<h2>Save code</h2>${G.st.days ? '<p>Copy this and keep it somewhere safe, like a message to yourself.</p><textarea id="code-out" readonly rows="3" aria-label="Your save code"></textarea><button class="big" data-a="copy">Copy my code</button>' : ''}
      <label for="code-in"><b>Have a code?</b> Paste it here.</label><textarea id="code-in" rows="3" autocomplete="off" spellcheck="false"></textarea><button class="alt" data-a="use">Load this code</button><button class="alt" data-a="x">Close</button>`);
    const out = $('#code-out'), box = $('#code-in'); if (out) out.value = toCode();
    let ready = null; box.oninput = () => { ready = null; sheet.querySelector('[data-a=use]').textContent = 'Load this code'; };
    on('button', async b => {
      if (b.dataset.a === 'copy') { try { await navigator.clipboard.writeText(out.value); toast('Copied. Paste it somewhere safe.'); } catch { out.focus(); out.select(); toast('Press and hold the code to copy it.'); } return; }
      if (b.dataset.a === 'x') return close();
      if (!ready) { ready = fromCode(box.value); if (!ready) return toast('That code isn’t complete. Try copying it again.'); b.textContent = `Replace this game with week ${ready.week}, ${ready.rep} stars?`; return; }
      G = ready; C = null; milestone(); save(true); close(); title(); toast('Welcome back.');
    });
  }
  function bindProfile(root) { on('.safe', saveCode, root); const i = root.querySelector('#about'); if (i) { i.value = G.about; i.oninput = () => { G.about = i.value; save(); }; } }

  /* ---------- Saturday book club ---------- */
  let C = null;
  const club = $('#club');
  function planClub() {
    const n = 3 + has('chair1') + has('chair2');
    if (!C) {
      const ks = here(REGULARS);
      C = { g: shuf(ks).sort((a, b) => (G.friends[b] || 0) - (G.friends[a] || 0) + (Math.random() - .5) * 2).slice(0, n), b: null, f: null };
      // Once there are more friends than chairs, the last chair goes to somebody else each week.
      const rest = ks.filter(k => !C.g.includes(k)); if (tier() >= 4 && rest.length) C.g[n - 1] = rnd(rest);
    }
    const left = G.books.filter(b => !G.read.includes(b)), books = left.length ? left : G.books, food = G.recipes.filter(k => ITEMS[k].kind === 'oven');
    const love = C.g.flatMap(k => REGULARS[k].g);
    const score = b => C.g.filter(k => REGULARS[k].g.some(g => BOOKS[b].g.includes(g))).length;
    mode('club');
    const y = club.querySelector('.plan')?.scrollTop || 0;
    club.innerHTML = `<div class="plan"><h2>Saturday’s book club</h2><p>${C.g.length} guests are coming. Choose a book that suits them.</p>
      <div class="guests" style="margin-top:14px">${C.g.map(k => { const r = REGULARS[k], hit = C.b && r.g.some(g => BOOKS[C.b].g.includes(g)); return `<div class="guest" data-mood="${hit ? 'happy' : 'n'}">${person(r.look)}<b>${r.name}</b>${r.g.map(g => `<span class="tag ${C.b && BOOKS[C.b].g.includes(g) ? 'hit' : ''}">${TAG_NAME[g]}</span>`).join('')}</div>`; }).join('')}</div>
      <h3>Tonight’s bake</h3><div class="picks">${food.map(k => `<button class="pick" data-k="${k}" aria-pressed="${C.f === k}" ${G.coins < ITEMS[k].cost && k !== 'cookie' ? 'disabled' : ''}>${icon(k)}${ITEMS[k].name}<small>${coins(ITEMS[k].cost)}</small></button>`).join('')}</div>
      <h3>The book</h3><div class="list">${books.map(b => bookRow(b, { hits: love, press: C.b === b })).join('')}</div>
      <button class="big" ${C.b && C.f ? '' : 'disabled'}>${C.b && C.f ? 'Light the lamps' : !C.f ? 'Pick a bake and a book' : 'Pick a book'}</button></div>`;
    club.querySelector('.plan').scrollTop = y;
    on('.pick', b => { C.f = b.dataset.k; SFX.tap(); planClub(); }, club);
    on('.bk', b => { C.b = b.dataset.b; SFX.page(); planClub(); }, club);
    on('.big', () => {
      const it = ITEMS[C.f]; G.coins -= Math.min(G.coins, it.cost);
      const fav = C.g.filter(k => REGULARS[k].fav === C.f).length;
      C.warm = 8 + Math.round(24 * score(C.b) / C.g.length) + Math.min(8, it.price / 3 | 0) + fav * 4 + 8 * has('record');
      const other = shuf(Object.keys(BOOKS).filter(b => b !== C.b)).slice(0, 2);
      const q = { t: `Everyone has a cup and a ${it.name.toLowerCase()}. How do you open the talk about ${BOOKS[C.b].t}?`, o: [[BOOKS[C.b].q, 15, 'A pause, then four answers at once. Just right.'], ...other.map(b => [BOOKS[b].q, -3, 'Puzzled looks. Somebody checks the cover of their book.'])], open: 1 };
      const ms = shuf(MOMENTS).map(m => ({ ...m, who: rnd((m.w || C.g).filter(k => C.g.includes(k))) })).filter(m => m.who).slice(0, 4);
      C.beats = [q, ...ms, CLOSERS]; C.i = 0; SFX.win(); stage(); beat();
    }, club);
  }
  const SPOT = [[2, 5], [79, 5], [19, 27], [62, 27], [40.500, 35]];
  function stage() {
    club.innerHTML = `<div class="stage">${loftArt()}<div class="floor"></div><div class="glow"></div><div class="warm"><span>Warmth</span><div class="bar"><i></i></div></div>
      ${C.g.map((k, i) => `<div class="gst ${i % 2 ? '' : 'flip'}" data-k="${k}" data-mood="n" style="left:${SPOT[i][0]}%;bottom:${SPOT[i][1]}%">${person(REGULARS[k].look)}</div>`).join('')}<img class="me" src="nisha.png" alt="Nisha"></div><div class="talkbox"></div>`;
    club.querySelector('.sky').style.fill = '#162854'; app.classList.add('night'); warm();
  }
  function warm() {
    club.querySelector('.warm i').style.width = C.warm + '%';
    club.querySelectorAll('.gst').forEach(e => e.dataset.mood = C.warm > 45 ? 'happy' : 'n');
  }
  function beat() {
    const m = C.beats[C.i], nm = m.who ? REGULARS[m.who].name : '', f = s => s.replaceAll('{n}', nm), box = club.querySelector('.talkbox');
    club.querySelectorAll('.gst').forEach(e => e.classList.toggle('talk', e.dataset.k === m.who));
    const o = shuf(m.o);
    box.innerHTML = `<p>${f(m.t)}</p>${o.map((x, i) => `<button class="opt" data-i="${i}">${f(x[0])}</button>`).join('')}`;
    on('.opt', b => {
      const x = o[b.dataset.i]; C.warm = clamp(C.warm + x[1], 0, 100); warm();
      if (x[1] < 0) { SFX.bad(); const e = club.querySelector('.talk'); if (e) e.dataset.mood = 'cross'; } else x[1] > 10 ? SFX.gold() : SFX.ding();
      box.innerHTML = `<p>${f(x[2])}</p><div class="delta">${x[1] > 10 ? 'The room glows' : x[1] > 0 ? 'A little warmer' : 'A little chillier'}</div><button class="big">${C.i < C.beats.length - 1 ? 'Go on' : 'Say goodnight'}</button>`;
      on('.big', () => { C.i++; C.i < C.beats.length ? beat() : endClub(); }, box);
    }, box);
  }
  function endClub() {
    const w = C.warm, s = w >= 88 ? 5 : w >= 68 ? 4 : w >= 45 ? 3 : w >= 25 ? 2 : 1, pay = C.g.length * 8 + Math.round(w / 2), rep = s * 4;
    G.coins += pay; G.rep += rep; G.clubs.push({ w: G.week, b: C.b, s }); if (!G.read.includes(C.b)) G.read.push(C.b);
    C.g.forEach(k => friend(k, s / 4)); G.trend = BOOKS[C.b].g[0]; milestone();
    const more = here(BOOKS).filter(b => !G.books.includes(b)), gift = s >= 4 && more.length ? rnd(more) : null;
    if (gift) { G.books.push(gift); if (G.books.length === Object.keys(BOOKS).length) stamp('shelf'); }
    if (s === 5) stamp('club5'); if (G.clubs.length >= 4) stamp('clubs4'); if (G.clubs.length >= 10) stamp('clubs10');
    const bk = C.b; C = null; G.week++; G.day = 0; G.phase = 'eve'; G.last = null; save(true); SFX.win();
    club.innerHTML = `<div class="fin"><img src="nisha.png" alt="Nisha"><h2>${['', 'An honest attempt', 'A gentle evening', 'A good night', 'Nobody wanted to leave', 'One for the history books'][s]}</h2>${stars(s)}
      <p class="note"><b>Takings</b> ${pay} coins and ${rep} stars.<br><b>This week</b> people will come in asking for ${TAG_NAME[G.trend].toLowerCase()} books.${gift ? `<br><b>A gift</b> Someone left you their copy of ${BOOKS[gift].t}.` : ''}</p><p>${BOOKS[bk].t} is stamped on your library card.</p><button class="big">Wake up on Sunday</button></div>`;
    club.querySelector('.stars').querySelectorAll('.off').forEach(e => e.style.setProperty('--sf', '#552015'));
    on('.big', () => evening('today'), club);
  }

  /* ---------- pause, title, loop ---------- */
  function pause() {
    if (D) D.paused = true;
    const draw = () => {
      open(`<h2>${D ? 'The shop is paused' : 'Paused'}</h2><button class="big" data-a="go">Carry on</button><button class="alt" data-a="mute">Sounds: ${G.mute ? 'off' : 'on'}</button><button class="alt" data-a="music">Music: ${G.music ? 'on' : 'off'}</button><button class="alt" data-a="title">Title screen</button>${D ? '<p>Leaving now restarts today. Coins you spent or earned today are put back.</p>' : ''}`);
      on('button', b => {
        const a = b.dataset.a;
        if (a === 'mute') { G.mute = !G.mute; if (!D) save(); return draw(); }
        if (a === 'music') { G.music = !G.music; music(); if (!D) save(); return draw(); }
        close(); if (D) D.paused = false;
        if (a === 'title') { D = null; C = null; const m = G.mute, mu = G.music; G = load() || G; G.mute = m; G.music = mu; save(); title(); }
      });
    };
    draw();
  }
  function title() {
    mode('title'); app.classList.add('night'); $('#t-window .sky').style.fill = '#162854';
    $('#go').textContent = G.st.days ? `Back to ${G.day === 5 ? 'Saturday’s club' : DAYS[G.day] + ', week ' + G.week}` : 'Open the shop';
  }
  $('#go').onclick = () => { navigator.storage?.persist?.().catch(() => { }); SFX.ding(); G.phase === 'eve' ? evening('today') : startDay(); };
  $('#t-card').onclick = () => {
    const draw = ask => {
      open(profile() + `<button class="big">Close</button>${G.st.days ? `<button class="alt">${ask ? 'Yes, erase everything and start again' : 'Start a new game'}</button>` : ''}`);
      bindProfile(sheet); on('.big', close);
      on('.alt:not(.safe)', () => { if (!ask) { draw(true); sheet.scrollTop = 1e6; return; } const { about, mute, music: mu } = G; G = { ...fresh(), about, mute, music: mu }; save(); close(); title(); });
    };
    draw();
  };
  $('#b-pause').onclick = pause;
  veil.onclick = e => { if (e.target === veil && D && !D.paused) close(); };
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (veil.hidden) { if (app.dataset.mode !== 'title') pause(); } else if (!D?.paused) close(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && D && !D.paused) { close(); pause(); } });

  let last = performance.now();
  const loop = now => {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (D && !D.paused && D.hold !== 'book') tick(dt * (D.hold === 'pick' ? .25 : 1));
    requestAnimationFrame(loop);
  };
  if (level() > G.top) { milestone(); save(true); } // saves from before the scrapbook
  title(); requestAnimationFrame(loop);

  // For testing from the console: nishaDev.skip(20) runs 20 seconds of the day.
  window.nishaDev = { get G() { return G; }, get D() { return D; }, skip: s => { for (let i = 0; i < s * 20 && D; i++) tick(.05); }, evening, planClub, give: n => { G.coins += n; hud(); } };
}
