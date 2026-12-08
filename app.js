(function () {
  const VERSION = '2026-12-08.5'; // must match version.json
  const $ = s => document.querySelector(s), app = $('#app'), KEY = 'coinquest1', ROUND = 8, HINT = 15, PAY = 25, PAYDAY = 3, KNOWN = 3, BOSS = 30, BEAT = 5, POINT = 5, PRIZE = 100, TOP = 25, ROWS = 20, LAND = 10;
  const ICON = { sport: ['⚽', '#f0483e'], psychology: ['🧠', '#c2368f'], business: ['💼', '#2463d6'] };
  let S = { coins: 0, own: [], wear: {}, seen: {}, mute: false, day: '', streak: 0, read: { day: '', ids: [] }, boss: {}, daily: { day: '', n: {}, paid: [] }, name: 'Ben', scores: {} };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let token = 0; // changes with every screen, so old timers stop

  const ALL = [];
  for (const [sub, s] of Object.entries(BANK)) for (const [paper, qs] of Object.entries(s.papers))
    for (const q of qs) ALL.push({ sub, paper, topic: q[0], q: q[1], right: q[2][0], opts: q[2], why: q[3], pic: q[4], wiki: q[5], id: [sub, paper, q[1], q[2][0]].join('|') });
  const pool = (sub, paper) => ALL.filter(q => q.sub === sub && (!paper || q.paper === paper));
  // seen[id]: 0 = got it wrong last time, 1 = right once, 2+ = mastered
  const mastery = list => Math.round(100 * list.reduce((n, q) => n + Math.min(2, S.seen[q.id] || 0), 0) / (list.length * 2));

  const num = n => n.toLocaleString('en-GB');
  // what still has to be mastered before a reward can be bought, or ''
  const locked = i => Object.entries(i.need || {}).filter(([k, n]) => mastery(k === 'all' ? ALL : pool(k)) < n).map(([k, n]) => `Master ${n}% of ${k === 'all' ? 'all subjects' : BANK[k].name.toLowerCase()}`)[0] || '';

  /* sound */
  let ac;
  const beep = (notes, type = 'triangle') => {
    if (S.mute) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      notes.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .08; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .17); });
    } catch (e) { }
  };

  /* coins */
  const paint = () => { $('#coins').textContent = num(S.coins); $('#sound').textContent = S.mute ? '🔇' : '🔊'; $('#sound').setAttribute('aria-label', S.mute ? 'Turn sound on' : 'Turn sound off'); };
  const earn = (n, from) => {
    S.coins += n; save(); paint();
    const p = $('#purse'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump');
    if (!from || calm || !from.animate) return;
    const a = from.getBoundingClientRect(), b = p.getBoundingClientRect();
    for (let i = 0; i < Math.min(8, n / 2); i++) {
      const c = document.createElement('span'); c.className = 'coin fly'; c.style.left = a.left + a.width * Math.random() + 'px'; c.style.top = a.top + 10 + 'px'; document.body.append(c);
      c.animate([{ transform: 'none' }, { transform: `translate(${Math.random() * 60 - 30}px,-50px) scale(1.4)` }, { transform: `translate(${b.left + 18 - parseFloat(c.style.left)}px,${b.top + 10 - parseFloat(c.style.top)}px)` }], { duration: 600 + i * 60, easing: 'ease-in-out' }).onfinish = () => c.remove();
    }
  };
  const show = (html, world, home = true) => { token++; document.body.dataset.world = world || ''; $('#home').hidden = !home; app.innerHTML = html; scrollTo(0, 0); };

  /* daily challenges: three a day, picked by the date. CH coins each and CH more for all three. */
  const CH = 30, dayStr = (back = 0) => { const x = new Date(); x.setDate(x.getDate() - back); return x.toDateString(); };
  const toast = text => { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = text; document.body.append(t); setTimeout(() => t.remove(), 3500); };
  const challenges = () => {
    const x = new Date(), d = Math.round(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5), subs = Object.keys(BANK), a = subs[d % 3], b = subs[(d + 1) % 3], c = subs[(d + 2) % 3];
    const topics = [...new Set(pool(b).map(q => q.topic))], topic = topics[Math.floor(d / 3) % topics.length];
    return [
      { key: 'right:' + a, goal: 10, text: `Get 10 right in ${BANK[a].name}` },
      { key: 'topic:' + b + topic, goal: 1, text: `Finish a ${BANK[b].name} round on ${topic}`, go: () => start(b, '', topic) },
      [{ key: 'run', goal: 6, text: 'Get 6 in a row' }, { key: 'boss:' + c, goal: 1, text: `Beat the ${BANK[c].name} boss (score ${BEAT})`, go: () => boss(c) }, { key: 'paper', goal: 1, text: 'Open a real exam paper' }, { key: 'round', goal: 4, text: 'Finish 4 rounds' }][d % 4]
    ];
  };
  const today = () => { if (S.daily.day !== dayStr()) S.daily = { day: dayStr(), n: {}, paid: [] }; return S.daily; };
  const note = (key, n = 1, best) => { // best: keep the highest value instead of adding up
    const D = today(), list = challenges(), c = list.find(x => x.key === key);
    D.n[key] = best ? Math.max(D.n[key] || 0, n) : (D.n[key] || 0) + n;
    if (c && D.n[key] >= c.goal && !D.paid.includes(key)) {
      D.paid.push(key); const all = list.every(x => D.paid.includes(x.key)), pay = all ? CH * 2 : CH;
      earn(pay); toast(`${all ? 'All 3 challenges done' : 'Challenge done'}! +${pay} coins`);
    }
    save();
  };
  /* streak: play a round every day. Day 3 pays 30, then every 7th day pays 10 coins for each day in the streak. */
  const streak = () => S.day === dayStr() || S.day === dayStr(1) ? S.streak : 0;
  const bonus = n => n === 3 ? 30 : n && n % 7 === 0 ? n * 10 : 0;
  const todayCard = () => {
    const D = today(), n = streak(), done = S.day === dayStr(); let next = n + 1; while (!bonus(next)) next++;
    const from = n ? Math.floor((n - (done ? 1 : 0)) / 7) * 7 : 0;
    return `<section class="why real"><h3>🔥 ${n ? `${n} day streak` : 'Start a streak'}</h3><div class="week" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 7].map(i => `<span class="${from + i <= n ? 'got' : ''}">${bonus(from + i) ? '🎁' : from + i}</span>`).join('')}</div>
      <p>${done ? 'Done for today. ' : 'Play a round today. '}Reach day ${next} for ${bonus(next)} extra coins.</p>
      <h3>Today’s challenges</h3>${challenges().map((c, i) => { const ok = D.paid.includes(c.key), h = Math.min(c.goal, D.n[c.key] || 0), t = `<span>${ok ? '✅' : '⬜'} ${esc(c.text)}${c.goal > 1 && !ok ? ` (${h}/${c.goal})` : ''}</span><span class="tag">${ok ? 'Done' : `<span class="coin"></span>+${CH}`}</span>`; return c.go && !ok ? `<button class="chal" data-go="${i}">${t}</button>` : `<div class="chal">${t}</div>`; }).join('')}
      <p style="margin:10px 0 0">Do all three for ${CH} more. New ones tomorrow.</p></section>`;
  };

  /* updates: check on every open and every return to the app. Never interrupts a round. */
  let playing = false, newer = '';
  const update = () => {
    if (!newer || playing) return;
    try { // one try per new version every 5 minutes, so it can never get stuck reloading
      const [v, t] = (sessionStorage.getItem('cq-try') || '').split('|');
      if (v === newer && Date.now() - t < 3e5) return;
      sessionStorage.setItem('cq-try', newer + '|' + Date.now());
    } catch (e) { return; }
    location.reload();
  };
  const check = async () => {
    try { const v = (await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json()).version; newer = v && v !== VERSION ? v : ''; update(); } catch (e) { }
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  addEventListener('pageshow', e => { if (e.persisted) check(); });

  /* screens */
  function home() {
    playing = false; update();
    show(`<section class="hero"><div><h1>Coin Quest</h1><p>${streak() > 1 ? `🔥 ${streak()} days in a row! ` : ''}Pick a subject. Right answers earn coins.</p></div><div class="hop">${buddy(S.wear)}</div></section>
      ${Object.entries(BANK).map(([k, s]) => `<button class="door" data-sub="${k}" style="--c:${ICON[k][1]}"><span class="ico">${ICON[k][0]}</span><span><b>${s.name}</b><small>${esc(s.board)} · ${mastery(pool(k))}% mastered</small><span class="meter"><i style="width:${mastery(pool(k))}%"></i></span></span></button>`).join('')}
      ${todayCard()}
      <button class="door paper" id="real"><span class="ico">📝</span><span><b>Real exam papers</b><small>Earn ${PAY} coins for each one you open</small></span></button>
      <button class="door" id="board" style="--c:var(--gold)"><span class="ico">🏆</span><span><b>Scoreboard</b><small>${scores('')[0] ? `Top score: ${esc(scores('')[0].name)} with ${scores('')[0].n}` : `Top ${ROWS} boss battle scores`}</small></span></button>
      <button class="big-btn" id="shop">Dress up your coin buddy</button>
      <p class="foot">${ALL.length} practice questions written from the exam specifications and past mark schemes. Not official AQA or OCR questions. Bonus photos load from Wikipedia when you are online. Your coins are saved on this phone only. Version ${VERSION}.</p>`, '', false);
    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => challenges()[b.dataset.go].go());
    app.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => papers(b.dataset.sub));
    $('#shop').onclick = shop; $('#real').onclick = () => real(); $('#board').onclick = () => board();
  }
  function papers(sub) {
    const s = BANK[sub], topics = [...new Set(pool(sub).map(q => q.topic))];
    show(`<h2>${s.name}</h2><p>${esc(s.board)}. ${ROUND} questions, then an asteroid dash. New questions pay most. Ones you have mastered pay ${KNOWN} coins.</p>
      ${Object.keys(s.papers).map(p => `<button class="door" data-p="${p}" style="--c:var(--world)"><span class="ico" style="color:#fff;font-weight:900">${p.slice(-1)}</span><span><b>${p}</b><small>${esc([...new Set(pool(sub, p).map(q => q.topic))].join(', '))}</small></span></button>`).join('')}
      <button class="door" data-p="" style="--c:var(--gold)"><span class="ico">🎲</span><span><b>Mix it up</b><small>Questions from both exams</small></span></button>
      <button class="door" id="boss" style="--c:#dbe5ea"><span class="ico">${buddy({ skin: 'silver' }, 'oops')}</span><span><b>Boss battle</b><small>${BOSS} seconds. How many can you get? ${(S.scores[sub] || [])[0] ? `Score to beat: ${S.scores[sub][0].n}` : 'Set the first high score.'}</small></span></button>
      <button class="door paper" id="real"><span class="ico">📝</span><span><b>Real exam papers</b><small>Earn ${PAY} coins for each one you open</small></span></button>
      <h2 style="margin-top:24px">Practise one topic</h2>
      ${topics.map(t => { const m = mastery(pool(sub).filter(q => q.topic === t)); return `<button class="pick" data-t="${esc(t)}"><span class="topic" style="margin:0"><span>${esc(t)}</span><span>${m}%</span></span><span class="meter" style="background:#fff"><i style="width:${m}%"></i></span></button>`; }).join('')}`, sub);
    app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => start(sub, b.dataset.p));
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => start(sub, '', b.dataset.t));
    $('#real').onclick = () => real(sub); $('#boss').onclick = () => boss(sub);
  }

  /* official papers: coins once a day for each, up to PAYDAY a day */
  function real(sub) {
    const today = new Date().toDateString(), paid = () => S.read.day === today ? S.read.ids : [];
    const link = (u, t, big) => `<a class="${big ? 'open' : 'ms'}" href="${u}" target="_blank" rel="noopener" ${big ? 'data-pay' : ''}>${t}${big ? '<span class="tag"></span>' : ''}</a>`;
    show(`<h2>Real exam papers</h2><p>Try a paper, then check it with the mark scheme. You get ${PAY} coins for each paper you open, up to ${PAYDAY} a day.</p>
      ${(sub ? [sub] : Object.keys(PAPERS)).map(k => { const P = PAPERS[k]; return `<section class="why real"><h3>${ICON[k][0]} ${BANK[k].name}</h3>${P.note ? `<p>${esc(P.note)}</p>` : ''}
        ${P.list.map(p => `<div class="row">${link(p[2], `<span><b>${p[0]}</b><br>${p[1]}</span>`, true)}${link(p[3], `Mark scheme<span class="sr"> for ${p[0]}, ${p[1]}</span>`)}</div>`).join('')}
        <div class="row">${link(P.all[1], `<b>${P.all[0]}</b>`, true)}</div></section>`; }).join('')}`, sub);
    const tags = () => app.querySelectorAll('[data-pay]').forEach(a => { const got = paid().includes(a.href); a.querySelector('.tag').innerHTML = got ? '✓ Today' : paid().length >= PAYDAY ? '' : `<span class="coin"></span>+${PAY}`; });
    tags();
    app.querySelectorAll('[data-pay]').forEach(a => a.addEventListener('click', () => {
      note('paper');
      const ids = paid(); if (ids.includes(a.href) || ids.length >= PAYDAY) return;
      S.read = { day: today, ids: ids.concat(a.href) }; earn(PAY, a); beep([784, 1047]); tags();
    }));
  }

  /* quiz: wrong ones first, then new, then the least practised */
  function start(sub, paper, topic) {
    playing = true;
    const rank = q => S.seen[q.id] === 0 ? 0 : S.seen[q.id] === undefined ? 1 : 1 + S.seen[q.id];
    const list = shuffle(pool(sub, paper).filter(q => !topic || q.topic === topic)).sort((a, b) => rank(a) - rank(b)), redo = list.filter(q => rank(q) === 0).slice(0, 4);
    const R = { sub, paper, topic, fresh: 0, list: shuffle(redo.concat(list.filter(q => !redo.includes(q)).slice(0, ROUND - redo.length))), i: 0, marks: [], combo: 0, best: 0, right: 0, won: 0, retry: [] };
    ask(R);
  }
  function ask(R) {
    const ROUND = R.list.length, second = R.i >= ROUND, q = second ? R.retry[R.i - ROUND] : R.list[R.i];
    if (!q) return rush(R);
    const opts = shuffle(q.opts);
    show(`<div class="steps" role="img" aria-label="Question ${Math.min(R.i + 1, ROUND)} of ${ROUND}">${R.list.map((_, i) => `<i class="${R.marks[i] || (i === R.i ? 'now' : '')}"></i>`).join('')}</div>
      <div class="topic"><span>${second ? 'Second chance' : esc(q.topic)}</span><span>${R.combo > 1 ? `🔥 ${R.combo} in a row` : esc(q.paper)}</span></div>
      <div class="pic">${picture(q.pic)}</div><p class="q">${esc(q.q)}</p>
      <div id="opts">${opts.map((o, i) => `<button class="ans" data-i="${i}">${esc(o)}</button>`).join('')}</div>
      <button class="hint" id="hint" ${S.coins < HINT ? 'disabled' : ''}>Remove two wrong answers (${HINT} coins)</button><div id="why"></div>`, R.sub);
    const bs = [...app.querySelectorAll('.ans')];
    $('#hint').onclick = () => {
      if (S.coins < HINT) return; S.coins -= HINT; save(); paint(); $('#hint').disabled = true;
      shuffle(bs.filter(b => opts[b.dataset.i] !== q.right)).slice(0, 2).forEach(b => { b.disabled = true; b.classList.add('dim'); });
    };
    const answer = b => {
      const ok = opts[b.dataset.i] === q.right, known = S.seen[q.id] >= 2; let n = 0;
      $('#hint').remove();
      bs.forEach(x => { x.disabled = true; x.classList.add(opts[x.dataset.i] === q.right ? 'right' : x === b ? 'wrong' : 'dim'); });
      if (ok) {
        if (second) n = 5; else { R.combo++; R.right++; R.best = Math.max(R.best, R.combo); if (!known) R.fresh++; n = known ? KNOWN : 10 + Math.min(10, (R.combo - 1) * 2); S.seen[q.id] = (S.seen[q.id] || 0) + 1; }
        R.won += n; earn(n, b); if (!second) { note('right:' + R.sub); note('run', R.combo, true); } beep([660, 880, 1175]);
      } else { if (!second) { R.combo = 0; R.retry.push(q); } S.seen[q.id] = 0; beep([260, 200], 'sine'); }
      if (!second) R.marks[R.i] = ok ? 'ok' : 'no';
      save();
      const last = R.i + 1 >= ROUND + (R.i + 1 >= ROUND ? R.retry.length : 0);
      $('#why').innerHTML = `<div class="why"><h3>${ok ? `Correct! +${n} coins` : 'Not quite'}</h3>${ok ? '' : `<p><b>Answer: ${esc(q.right)}</b></p>`}<p style="margin:0">${esc(q.why)}</p></div><button class="big-btn" id="next">${last ? 'Asteroid dash!' : 'Next question'}</button><div id="photo"></div>`;
      $('#next').onclick = () => { R.i++; ask(R); };
      $('#why').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
      if (q.wiki) photo(q.wiki, $('#photo'));
    };
    bs.forEach(b => b.onclick = () => answer(b));
  }

  /* boss battle: one BOSS second clock, short questions, high score table kept on this phone.
     A wrong answer takes a point and a second of time, so random tapping does not work. */
  const quick = sub => pool(sub).filter(q => q.pic[0] === 'scene' && q.q.length + q.opts.join('').length < 165);
  // saved scores for one subject, or the best from every subject when sub is ''
  const scores = sub => sub ? S.scores[sub] || [] : Object.keys(BANK).flatMap(k => (S.scores[k] || []).map(x => ({ ...x, k }))).sort((a, b) => b.n - a.n).slice(0, ROWS);
  const table = (sub, mark, rows = ROWS) => { const l = scores(sub).slice(0, rows); return `<section class="why real"><h3>🏆 ${sub ? BANK[sub].name : 'All subjects'}: top ${rows}</h3>${l.length ? `<ol class="high">${l.map((x, i) => `<li class="${x === mark ? 'me' : ''}"><span>${['🥇', '🥈', '🥉'][i] || i + 1}</span><b>${x.k ? ICON[x.k][0] + ' ' : ''}${esc(x.name)}</b><small>${esc(x.d)}</small><b>${x.n}</b></li>`).join('')}</ol>` : '<p style="margin:0">No scores yet. Be the first!</p>'}</section>`; };
  function board(sub = '') {
    playing = false;
    show(`<h2>Scoreboard</h2><p>Best boss battle scores on this phone.</p>
      <div class="tabs">${['', ...Object.keys(BANK)].map(k => `<button data-k="${k}" aria-pressed="${k === sub}" aria-label="${k ? BANK[k].name : 'All subjects'}">${k ? ICON[k][0] : 'All'}</button>`).join('')}</div>${table(sub)}
      ${(sub ? [sub] : Object.keys(BANK)).map(k => `<button class="big-btn" data-b="${k}">${ICON[k][0]} ${BANK[k].name} boss battle</button>`).join('')}`, sub);
    app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => board(b.dataset.k)); app.querySelectorAll('[data-b]').forEach(b => b.onclick = () => boss(b.dataset.b));
  }
  function boss(sub) {
    playing = true;
    show(`<div class="mid-buddy" style="width:130px">${buddy({ skin: 'silver' }, 'oops')}</div><h2 style="text-align:center">Boss battle</h2>
      <p>You have ${BOSS} seconds in total. Right answers score a point. Wrong ones lose a point and waste time.</p>
      <p>Each point is worth ${POINT} coins. Score ${BEAT} to beat the boss${S.boss[sub] === dayStr() ? ' (beaten today)' : ` for ${PRIZE} extra, once a day`}.</p>
      <label class="name">Playing as <input id="name" maxlength="10" autocomplete="off" value="${esc(S.name)}"></label>
      <button class="big-btn" id="go" style="margin-bottom:20px">Start the clock</button>${table(sub, null, 5)}<button class="big-btn plain" id="board">See the top ${ROWS}</button>`, sub);
    $('#board').onclick = () => board(sub);
    $('#go').onclick = () => { S.name = $('#name').value.trim() || 'Ben'; save(); fight(sub); };
  }
  function fight(sub) {
    const list = shuffle(quick(sub)), miss = []; let i = 0, score = 0, right = 0, ready = 0, over = false;
    show(`<div class="clock"><i id="clock"></i></div><div class="topic fight"><span id="secs">${BOSS}s</span><span id="score">Score 0</span></div><div id="card"></div>`, sub);
    const me = token, end = Date.now() + BOSS * 1000;
    const next = () => {
      const q = list[i++ % list.length], opts = shuffle(q.opts); ready = Date.now() + 200;
      $('#card').innerHTML = `<p class="q fast">${esc(q.q)}</p>${opts.map(o => `<button class="ans">${esc(o)}</button>`).join('')}`;
      const bs = [...$('#card').querySelectorAll('.ans')];
      bs.forEach((b, k) => b.onclick = () => {
        if (over || Date.now() < ready || Date.now() >= end) return;
        const ok = opts[k] === q.right; bs.forEach((x, j) => { x.disabled = true; x.classList.add(opts[j] === q.right ? 'right' : x === b ? 'wrong' : 'dim'); });
        if (ok) { score++; right++; S.seen[q.id] = (S.seen[q.id] || 0) + 1; beep([880, 1175]); note('right:' + sub); }
        else { score = Math.max(0, score - 1); if (!miss.includes(q)) miss.push(q); if (!(S.seen[q.id] >= 2)) S.seen[q.id] = 0; save(); beep([220], 'sine'); } // a rushed slip does not undo mastery
        $('#score').textContent = 'Score ' + score;
        setTimeout(() => { if (me === token && !over) next(); }, ok ? 220 : 1000);
      });
    };
    const timer = setInterval(() => {
      if (me !== token) return clearInterval(timer);
      const left = end - Date.now(); $('#clock').style.width = Math.max(0, left / BOSS / 10) + '%'; $('#secs').textContent = Math.max(0, Math.ceil(left / 1000)) + 's';
      if (left <= 0) { over = true; clearInterval(timer); fought(sub, score, right, miss); }
    }, 100);
    next();
  }
  function fought(sub, n, right, miss) {
    const old = S.scores[sub] || [], best = old[0] ? old[0].n : 0, row = { n, name: S.name, d: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) };
    if (n) S.scores[sub] = old.concat(row).sort((a, b) => b.n - a.n).slice(0, ROWS);
    const place = (S.scores[sub] || []).indexOf(row) + 1, beat = n >= BEAT, prize = beat && S.boss[sub] !== dayStr() ? PRIZE : 0, top = n > best ? TOP : 0, won = n * POINT + prize + top;
    if (prize) S.boss[sub] = dayStr();
    show(`<h2 style="text-align:center">${top ? 'New high score!' : beat ? 'You beat the boss!' : place ? `Number ${place} on the table!` : 'Time’s up!'}</h2>
      <div class="score"><div><b>${n}</b>score</div><div><b>${right}</b>right</div><div><b>${won}</b>coins won</div></div>
      ${prize || top ? `<p style="text-align:center">${[top && `+${top} for the top score`, prize && `+${prize} for beating the boss`].filter(Boolean).join(', ')}</p>` : ''}
      <button class="big-btn" id="again">Try again</button><button class="big-btn plain" id="back" style="margin-bottom:20px">Back to ${BANK[sub].name}</button>
      ${miss.length ? `<section class="why real"><h3>Learn these for next time</h3>${miss.map(q => `<p>${esc(q.q)}<br><b>${esc(q.right)}</b><br><small>${esc(q.why)}</small></p>`).join('')}</section>` : ''}${table(sub, row)}`, sub);
    if (won) earn(won); save(); beep(beat || top ? [523, 659, 784, 1047] : [440, 330]);
    if (beat) note('boss:' + sub);
    $('#again').onclick = () => boss(sub); $('#back').onclick = () => { playing = false; papers(sub); };
  }

  /* freely licensed photo, live from Wikipedia. If it fails the game carries on without it. */
  async function photo(title, box) {
    try {
      const u = 'https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail%7Cname&pilicense=free&pithumbsize=640&redirects=1&format=json&formatversion=2&origin=*&titles=' + encodeURIComponent(title);
      const p = (await (await fetch(u)).json()).query.pages[0];
      if (!p.thumbnail || !/^https:\/\/upload\.wikimedia\.org\//.test(p.thumbnail.source)) return;
      const img = new Image(); img.alt = p.title;
      img.onload = () => {
        const f = document.createElement('figure'), c = document.createElement('figcaption'); f.className = 'photo';
        const link = (text, page) => { const a = document.createElement('a'); a.textContent = text; a.target = '_blank'; a.rel = 'noopener'; a.href = 'https://en.wikipedia.org/wiki/' + encodeURIComponent(page); return a; };
        c.append(link('Read about ' + p.title.toLowerCase(), p.title), ' · ', link('Photo credit and licence', 'File:' + p.pageimage)); f.append(img, c); box.append(f);
      };
      img.src = p.thumbnail.source;
    } catch (e) { }
  }

  /* asteroid dash after each round (dash.js). Answers that are not yet mastered make the flight longer. */
  function rush(R) {
    if (!R.right) return done(R, 0);
    const secs = 15 + R.fresh * 2;
    show('', R.sub, false); const me = token, el = document.createElement('div'); el.className = 'rush'; app.append(el);
    const finish = n => { if (me !== token) return; R.won += n; if (n) earn(n); done(R, n); };
    el.innerHTML = `<div class="mid"><div class="mid-buddy">${buddy(S.wear, 'wow')}</div><h1>Asteroid dash!</h1><p>Swipe left and right to dodge the asteroids. Watch for coins falling among them.</p><p>${secs} second flight. Two hits and it is over, but you keep your coins. Land safely for ${LAND} more.</p><button class="big-btn" id="go">Launch!</button><button class="big-btn plain" id="skip">Skip (+${LAND} coins)</button></div>`;
    $('#skip').onclick = () => finish(LAND);
    $('#go').onclick = () => { beep([330, 440, 660]); dash(el, { secs, hits: 2, beep, end: (n, safe) => finish(n + (safe ? LAND : 0)) }); };
  }

  function done(R, got) {
    let gift = 0;
    if (S.day !== dayStr()) { S.streak = streak() + 1; S.day = dayStr(); gift = bonus(S.streak); save(); if (gift) { earn(gift); toast(`${S.streak} day streak! +${gift} coins`); } }
    note('round'); if (R.topic) note('topic:' + R.sub + R.topic);
    const next = ITEMS.filter(i => !S.own.includes(i.id)).sort((a, b) => a.price - b.price).find(i => !locked(i));
    show(`<div class="mid-buddy hop">${buddy(S.wear, R.right > 4 ? 'wow' : 'happy')}</div><h2 style="text-align:center">${R.right === R.list.length ? 'Perfect round!' : R.right > 4 ? 'Great round!' : 'Good practice!'}</h2>
      <div class="score"><div><b>${R.right}/${R.list.length}</b>right first time</div><div><b>${R.best}</b>best run</div><div><b>${R.won}</b>coins won</div></div>
      <p style="text-align:center">${R.retry.length ? `${R.retry.length === 1 ? 'The one you missed' : `The ${R.retry.length} you missed`} will come up again. ` : ''}${next ? (S.coins >= next.price ? `You can afford the ${esc(next.name.toLowerCase())}!` : `${num(next.price - S.coins)} more coins for the ${esc(next.name.toLowerCase())}.`) : ITEMS.every(i => S.own.includes(i.id)) ? 'You own every reward!' : 'Master more questions to unlock the last rewards.'}</p>
      ${gift ? `<p style="text-align:center"><b>🔥 ${S.streak} day streak bonus: +${gift} coins</b></p>` : ''}<button class="big-btn" id="again">Play again</button><button class="big-btn plain" id="shop">Spend coins</button><button class="big-btn plain" id="real">Try a real exam paper (+${PAY})</button>`, R.sub);
    $('#real').onclick = () => { playing = false; real(R.sub); }; $('#again').onclick = () => start(R.sub, R.paper, R.topic); $('#shop').onclick = shop;
  }

  function shop(msg) {
    playing = false;
    const names = { hat: 'Hats', face: 'Faces', hand: 'Things to hold', feet: 'Shoes', back: 'Capes and wings', pet: 'Pets', skin: 'Special coins', bg: 'Places' }, y = scrollY;
    show(`<div class="mirror"><div>${buddy(S.wear, 'wow')}</div><p class="say">${typeof msg === 'string' ? esc(msg) : 'Tap a reward to buy it or wear it.'}<small>${S.own.length} of ${ITEMS.length} collected</small></p></div>
      ${Object.entries(names).map(([k, n]) => `<h2>${n}</h2><div class="grid">${ITEMS.filter(i => i.slot === k).map(i => { const o = S.own.includes(i.id), w = S.wear[k] === i.id, l = !o && locked(i); return `<button class="item ${w ? 'on' : !o && (l || S.coins < i.price) ? 'far' : ''}" data-id="${i.id}">${itemArt(i)}<span>${i.name}</span>${l ? `<small>🔒 ${l}</small>` : ''}<span class="price">${w ? 'On' : o ? 'Owned' : `<span class="coin"></span>${num(i.price)}`}</span></button>`; }).join('')}</div>`).join('')}`);
    if (typeof msg === 'string') scrollTo(0, y);
    app.querySelectorAll('.item').forEach(b => b.onclick = () => {
      const i = ITEMS.find(x => x.id === b.dataset.id); let m;
      if (S.own.includes(i.id)) { const off = S.wear[i.slot] === i.id; S.wear[i.slot] = off ? '' : i.id; m = off ? `${i.name} off.` : `${i.name} on!`; }
      else if (locked(i)) m = `${locked(i)} to unlock the ${i.name.toLowerCase()}.`;
      else if (S.coins >= i.price) { S.coins -= i.price; S.own.push(i.id); S.wear[i.slot] = i.id; m = `${i.name} unlocked!`; beep([523, 659, 784, 1047]); }
      else m = `${num(i.price - S.coins)} more coins needed for the ${i.name.toLowerCase()}.`;
      save(); paint(); shop(m);
    });
  }

  $('#home').onclick = home;
  $('#sound').onclick = () => { S.mute = !S.mute; save(); paint(); beep([880]); };
  try { navigator.storage.persist().catch(() => { }); } catch (e) { } // ask the phone to keep the saved coins
  paint(); home(); check();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
