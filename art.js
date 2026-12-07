/* All drawings in the game: question diagrams and the coin buddy. */
(function () {
  const INK = '#14213d', C = 'var(--world)', G = '#ffc329', P = '#fff';
  const svg = (b, label, h = 180) => `<svg viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${b}</svg>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const t = (x, y, s, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}" ${o}>${esc(s)}</text>`;
  const line = (d, o = '') => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
  const hot = (d, o = '') => line(d, `style="stroke:${C}" stroke-width="6" class="drawn" pathLength="1" ${o}`);
  const axes = (x, y) => line('M45 15V145H300') + t(172, 169, x) + t(22, 80, y, 'transform="rotate(-90 22 80)"');
  // split a label over up to three lines
  const wrap = (s, n) => { const o = ['']; for (const w of s.split(' ')) { if ((o[o.length - 1] + ' ' + w).trim().length > n && o[o.length - 1]) o.push(w); else o[o.length - 1] = (o[o.length - 1] + ' ' + w).trim(); } return o; };
  const box = (x, y, w, h, s) => {
    const q = s.includes('?'), l = wrap(s, Math.max(6, Math.floor(w / 7.6))), f = s === '?' ? 30 : w < 100 && l.some(v => v.length > 9) ? 11.5 : 13;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" style="fill:${q ? G : P}" stroke="${INK}" stroke-width="3" ${q ? 'class="throb"' : ''}/>` +
      l.map((v, i) => t(x + w / 2, y + h / 2 + f * .35 + (i - (l.length - 1) / 2) * 16, v, `style="font-size:${f}px"`)).join('');
  };
  const person = (x, y, o = '') => `<g ${o}><circle cx="${x}" cy="${y}" r="8" style="fill:${G}" stroke="${INK}" stroke-width="2.5"/></g>`;

  const V = {
    scene: (a, b, c) => `<div class="scene" aria-hidden="true"><span>${a}</span><span>${b}</span><span>${c}</span></div>`,
    table: rows => `<table class="slip"><tbody>${rows.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>`,
    boxes: (...b) => {
      if (b.length > 3) return svg(b.map((s, i) => box(i % 2 ? 180 : 12, i < 2 ? 12 : 108, 128, 60, s)).join('') + line('M144 42h30m-8-7 8 7-8 7') + line('M240 76 80 102m10-8-10 8 12 3') + line('M144 138h30m-8-7 8 7-8 7'), b.join(', then '));
      const w = b.length === 3 ? 88 : 130, g = (312 - b.length * w) / (b.length - 1 || 1);
      return svg(b.map((s, i) => { const x = 4 + i * (w + g); return box(x, 48, w, 84, s) + (i ? line(`M${x - g + 4} 90H${x - 5}m-7-6 7 6-7 6`) : ''); }).join(''), b.join(', then '));
    },
    tree: (top, ...k) => {
      const w = 96, g = k.length > 1 ? (304 - k.length * w) / (k.length - 1) : 0;
      return svg(k.map((s, i) => line(`M160 58V82H${8 + i * (w + g) + w / 2}V106`)).join('') + box(60, 10, 200, 48, top) + k.map((s, i) => box(8 + i * (w + g), 106, w, 60, s)).join(''), `${top}: ${k.join(', ')}`);
    },
    triad: (a, b, c) => svg(line('M160 50 75 130H245Z') + box(100, 10, 120, 50, a) + box(10, 112, 120, 50, b) + box(190, 112, 120, 50, c), `${a}, ${b}, ${c}`),
    curve: k => ({
      invu: () => svg(axes('Arousal', 'Performance') + hot('M50 140C110 140 115 35 172 35S235 140 294 140'), 'Performance rises with arousal then gradually falls'),
      cat: () => svg(axes('Somatic arousal', 'Performance') + hot('M50 140C100 135 130 45 205 32L212 128C240 138 265 140 294 141'), 'Performance rises with arousal then suddenly drops'),
      drive: () => svg(axes('Arousal', 'Performance') + hot('M50 140 290 30'), 'Performance rises steadily with arousal'),
      hick: () => svg(axes('Number of choices', 'Reaction time') + hot('M50 135C90 80 170 45 294 35'), 'Reaction time rises as choices increase, then levels off')
    })[k](),
    bohr: () => svg(axes('Partial pressure of oxygen', '% saturation') + line('M48 143C95 140 100 35 175 30S260 26 296 26', 'stroke-dasharray="7 7"') + hot('M48 143C135 140 145 45 215 36S270 28 296 28') + t(98, 72, 'A') + t(182, 88, 'B') + line('M110 92h36m-8-6 8 6-8 6'), 'Oxygen dissociation curve moving right from A to B'),
    heart: () => svg(`<path d="M160 168C75 118 72 48 118 30c24-9 40 8 42 24 2-16 22-34 46-22 44 22 38 88-46 136Z" fill="#ffb3a8" stroke="${INK}" stroke-width="4"/>` + line('M160 54V162M98 88H224') + line('M127 62C142 66 146 78 152 84M158 88V118M158 118C145 140 125 120 118 108M162 118C178 140 198 120 206 108', 'stroke-dasharray="3 6"') + `<circle cx="124" cy="56" r="11" style="fill:${G}" stroke="${INK}" stroke-width="3" class="throb"/><circle cx="153" cy="86" r="6" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` + t(55, 50, 'Look here') + line('M88 47h18m-6-5 6 5-6 5'), 'Heart with a node glowing in the wall of the right atrium'),
    spiro: k => {
      const tr = 'M20 88C28 70 36 70 44 88S60 106 68 88 84 70 92 88 108 106 116 88C130 20 146 10 156 22 176 60 184 148 204 140 218 132 222 88 232 80 240 70 248 88 256 106 264 88 272 70 288 70 296 88';
      const r = k === 'TV' ? [74, 28] : [18, 56];
      return svg(`<rect x="14" y="${r[0]}" width="292" height="${r[1]}" style="fill:${G}" opacity=".75"/>` + line('M14 74H306M14 102H306M14 18H306M14 142H306', 'stroke-dasharray="3 7" style="stroke-width:1.5"') + hot(tr) + t(160, 168, 'Time'), `Lung volume trace with ${k === 'TV' ? 'the normal breathing band' : 'the band above normal breathing'} highlighted`);
    },
    epoc: () => svg(`<path d="M190 48C205 100 240 116 294 120V124H190Z" style="fill:${G}" class="throb"/>` + axes('Time', 'Oxygen used') + line('M45 124H296', 'stroke-dasharray="4 6"') + hot('M48 124H80C92 60 110 48 130 48H190C205 100 240 116 294 120') + line('M80 20V145M190 20V145', 'stroke-dasharray="2 6"') + t(135, 28, 'Exercise') + t(245, 28, 'Recovery'), 'Oxygen use during exercise and recovery, recovery area shaded'),
    lever: n => {
      const pos = { 1: ['E', 'F', 'R'], 2: ['F', 'R', 'E'], 3: ['F', 'E', 'R'] }[n], x = [50, 160, 270];
      return svg(line('M25 95H295', 'style="stroke-width:9"') + pos.map((p, i) => p === 'F'
        ? `<path d="M${x[i]} 100l-20 34h40Z" style="fill:${G}" stroke="${INK}" stroke-width="3"/>` + t(x[i], 156, 'Fulcrum')
        : p === 'R' ? `<rect x="${x[i] - 22}" y="52" width="44" height="38" rx="6" style="fill:${C}" stroke="${INK}" stroke-width="3"/>` + t(x[i], 42, 'Resistance')
          : (n === '1' ? line(`M${x[i]} 45V84m-9-10 9 10 9-10`) + t(x[i], 34, 'Effort') : line(`M${x[i]} 84V45m-9 10 9-10 9 10`) + t(x[i], 34, 'Effort'))).join(''), `Lever with ${pos.map(p => ({ E: 'effort', F: 'fulcrum', R: 'resistance' }[p])).join(', ')} in order`);
    },
    impulse: k => {
      const a = k === 'acc' ? [22, 85] : [60, 28];
      return svg(`<path d="M60 95Q95 ${95 + a[0] * 1.7} 130 95Z" fill="#ff9d92"/><path d="M130 95Q205 ${95 - a[1] * 1.7} 280 95Z" style="fill:${G}"/>` + line('M45 12V165M45 95H300') + line(`M60 95Q95 ${95 + a[0] * 1.7} 130 95Q205 ${95 - a[1] * 1.7} 280 95`) + t(95, 88, '−', 'style="font-size:22px"') + t(205, 89, '+', 'style="font-size:22px"') + t(270, 120, 'Time') + t(25, 92, 'Force', 'transform="rotate(-90 25 92)"'), `Force time graph, larger ${k === 'acc' ? 'positive' : 'negative'} area`);
    },
    flight: () => svg(line('M15 150H305') + line('M30 146Q155 -50 285 146', 'stroke-dasharray="8 7"') + hot('M30 146C75 60 130 18 165 30 195 42 198 90 200 146') + t(258, 70, 'A') + t(128, 22, 'B') + '<text x="285" y="146" font-size="20" text-anchor="middle">⚫</text>', 'Path A is symmetrical, path B drops steeply'),
    asch: () => svg([[60, 95, 'X'], [150, 60, 'A'], [205, 95, 'B'], [260, 125, 'C']].map(a => line(`M${a[0]} 145V${145 - a[1]}`, 'style="stroke-width:8"') + t(a[0], 170, a[2])).join('') + line('M105 15V165', 'stroke-dasharray="4 7"'), 'Line X beside three comparison lines. A is shorter, B is the same and C is longer'),
    scat: k => svg(axes('Variable 1', 'Variable 2') + [[70, 128], [92, 112], [108, 120], [128, 96], [150, 100], [168, 78], [190, 84], [208, 58], [230, 64], [252, 40], [272, 44]].map((p, i) => `<circle cx="${p[0]}" cy="${k === 'pos' ? p[1] : 168 - p[1]}" r="7" style="fill:${C};animation-delay:${i * 50}ms" class="pop"/>`).join(''), k === 'pos' ? 'Points rising left to right' : 'Points falling left to right'),
    dist: k => svg(axes(k === 'norm' ? 'IQ score' : 'Score', 'Frequency') + (k === 'norm' ? `<path d="M50 142C70 142 85 138 100 125V145H50Z" style="fill:${G}" class="throb"/>` + hot('M50 142C130 142 130 30 172 30S215 142 296 142') + t(84, 92, 'Below 70') : hot('M50 142C75 140 75 30 105 30S160 132 296 141')), k === 'norm' ? 'Bell curve with the lowest scores highlighted' : 'Curve with its peak on the left and a long tail to the right'),
    synapse: () => svg(`<path d="M100 5C100 42 75 42 75 72H245C245 42 220 42 220 5Z" style="fill:${C}" opacity=".4" stroke="${INK}" stroke-width="3"/><path d="M75 128H245V178H75Z" fill="#fff" stroke="${INK}" stroke-width="3"/>` + [105, 160, 215].map(x => `<circle cx="${x}" cy="50" r="13" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` + line(`M${x - 8} 120v8h16v-8`)).join('') + [100, 122, 150, 172, 205, 222].map((x, i) => `<circle cx="${x}" cy="88" r="5" style="fill:${G};animation-delay:${i * 170}ms" stroke="${INK}" stroke-width="1.5" class="drip"/>`).join('') + t(160, 158, 'Next neuron') + t(284, 104, 'Gap'), 'Particles crossing the gap between two neurons'),
    org: k => {
      if (k === 'flat') return svg([40, 100, 160, 220, 280].map(x => line(`M160 50V85H${x}V118`) + person(x, 126, 'class="big"')).join('') + person(160, 42), 'One person directly above five people');
      if (k === 'tall') return svg([20, 55, 90, 125, 160].map((y, i) => (i ? line(`M160 ${y - 27}V${y - 9}`) : '') + person(160, y) + (i ? line(`M160 ${y - 18}H${160 - i * 22}V${y - 9}M160 ${y - 18}H${160 + i * 22}V${y - 9}`) + person(160 - i * 22, y) + person(160 + i * 22, y) : '')).join(''), 'Five layers of staff, one above another');
      return svg(['Marketing', 'Finance', 'HR'].map((s, i) => t(130 + i * 75, 24, s) + line(`M${130 + i * 75} 32V160`)).join('') + ['Project 1', 'Project 2'].map((s, i) => t(42, 84 + i * 55, s) + line(`M78 ${80 + i * 55}H300`) + [0, 1, 2].map(j => person(130 + j * 75, 80 + i * 55)).join('')).join(''), 'Grid of departments across the top and projects down the side');
    },
    be: () => svg(axes('Output', '£') + line('M45 110H296', 'stroke-dasharray="5 6"') + line('M45 110 290 45') + hot('M45 145 285 18') + `<circle cx="169" cy="78" r="10" style="fill:${G}" stroke="${INK}" stroke-width="3" class="throb"/>` + t(160, 60, 'X') + t(250, 18, 'Revenue') + t(272, 74, 'Total costs') + t(262, 126, 'Fixed costs'), 'Revenue and total cost lines crossing at X'),
    swot: () => svg(box(10, 8, 145, 78, 'Strengths') + box(165, 8, 145, 78, 'Weaknesses') + box(10, 94, 145, 78, '?') + box(165, 94, 145, 78, 'Threats'), 'SWOT grid with one box missing')
  };
  window.picture = v => V[v[0]](...v.slice(1));

  /* ---------- coin buddy + wardrobe ---------- */
  const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  window.ITEMS = [
    ['cap', 'hat', 'Match cap', 60, `<path d="M62 58C64 22 134 20 138 58Z" fill="#f0483e" ${S}/><path d="M120 56H172C172 46 150 44 136 46Z" fill="#b92c25" ${S}/>`],
    ['beanie', 'hat', 'Bobble hat', 90, `<circle cx="100" cy="16" r="12" fill="#fff" ${S}/><path d="M60 56C60 12 140 12 140 56Z" fill="#2463d6" ${S}/><rect x="54" y="48" width="92" height="16" rx="8" fill="#fff" ${S}/>`],
    ['party', 'hat', 'Party hat', 120, `<path d="M72 54 100 -4 128 54Z" fill="#c2368f" ${S}/><path d="M82 34 114 26M76 48 122 40" stroke="#ffe9a8" stroke-width="5"/><circle cx="100" cy="-4" r="8" fill="#12a99a" ${S}/>`],
    ['grad', 'hat', 'Graduation cap', 250, `<path d="M72 34V58Q100 70 128 58V34Z" fill="#26375f" ${S}/><path d="M100 6 162 30 100 52 38 30Z" fill="#14213d" ${S}/><path d="M152 32V62" stroke="#f0483e" stroke-width="5"/><circle cx="152" cy="64" r="6" fill="#f0483e"/>`],
    ['crown', 'hat', 'Champion’s crown', 500, `<path d="M58 58 52 12 78 34 100 2 122 34 148 12 142 58Z" fill="#fff1b8" ${S}/><circle cx="100" cy="42" r="7" fill="#f0483e"/><circle cx="74" cy="45" r="5" fill="#2463d6"/><circle cx="126" cy="45" r="5" fill="#2463d6"/>`],
    ['specs', 'face', 'Clever specs', 60, `<circle cx="78" cy="94" r="19" fill="#ffffff66" ${S}/><circle cx="122" cy="94" r="19" fill="#ffffff66" ${S}/><path d="M97 92h6" ${S}/>`],
    ['shades', 'face', 'Cool shades', 110, `<path d="M54 82H146L142 104Q122 118 106 92H94Q78 118 58 104Z" fill="#14213d" ${S}/><path d="M66 90l10 10M114 90l10 10" stroke="#fff" stroke-width="4"/>`],
    ['tash', 'face', 'Grand moustache', 150, `<path d="M100 114C88 104 66 108 58 124 74 132 92 130 100 120 108 130 126 132 142 124 134 108 112 104 100 114Z" fill="#6b3a1e" ${S}/>`],
    ['ball', 'hand', 'Football', 80, `<circle cx="184" cy="130" r="20" fill="#fff" ${S}/><path d="M184 120l9 7-3 11h-12l-3-11Z" fill="#14213d"/>`],
    ['case', 'hand', 'Boss briefcase', 140, `<path d="M174 122v-8h20v8" fill="none" ${S}/><rect x="160" y="122" width="48" height="34" rx="6" fill="#9a5a2c" ${S}/><path d="M160 138h48" ${S}/>`],
    ['brain', 'hand', 'Brain balloon', 180, `<path d="M180 128C172 100 190 90 184 66" fill="none" ${S}/><path d="M184 66C160 68 152 46 164 36 162 18 184 12 190 22 206 16 218 34 210 44 214 60 198 68 184 66Z" fill="#ff9fc7" ${S}/><path d="M188 24v36M172 40q8 0 8 8M204 40q-8 0-8 8" fill="none" ${S}/>`],
    ['trophy', 'hand', 'Gold trophy', 350, `<path d="M166 92H204C204 122 196 126 185 126S166 122 166 92Z" fill="#fff1b8" ${S}/><path d="M166 98q-14 0-8 12 4 6 11 6M204 98q14 0 8 12-4 6-11 6M185 126v12M172 142h26" fill="none" ${S}/>`],
    ['stadium', 'bg', 'Stadium', 200, '#58b368'], ['space', 'bg', 'Outer space', 300, '#243b7a'], ['disco', 'bg', 'Disco', 400, '#c2368f']
  ].map(a => ({ id: a[0], slot: a[1], name: a[2], price: a[3], art: a[4] }));
  const deco = {
    stadium: `<path d="M0 210H220V150Q110 130 0 150Z" fill="#8fdb8f"/><path d="M110 138V210M0 182H220" stroke="#fff" stroke-width="4"/>`,
    space: [[20, 30], [60, 12], [196, 24], [30, 120], [204, 170], [14, 190], [170, 8]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#fff"/>`).join('') + '<circle cx="24" cy="72" r="13" fill="#f0a35e"/><ellipse cx="24" cy="72" rx="23" ry="5" fill="none" stroke="#fff" stroke-width="3"/>',
    disco: [['#ffc329', 10, 40], ['#12a99a', 70, 100], ['#fff', 150, 190]].map(p => `<path d="M110 -10 ${p[1]} 210H${p[2]}Z" fill="${p[0]}" opacity=".35"/>`).join('')
  };
  window.buddy = (wear = {}, mood = 'happy') => {
    const it = s => (ITEMS.find(i => i.id === wear[s]) || {}).art || '', bg = ITEMS.find(i => i.id === wear.bg);
    const mouth = { happy: 'M80 112Q100 134 120 112', wow: 'M90 114a10 12 0 1 0 20 0a10 12 0 1 0-20 0', oops: 'M84 122Q100 108 116 122' }[mood];
    return `<svg viewBox="0 -14 220 224" class="buddy" aria-hidden="true">${bg ? `<rect x="0" y="-14" width="220" height="224" rx="28" fill="${bg.art}"/><g>${deco[bg.id]}</g>` : ''}
      <path d="M82 158V192H68M118 158V192H132M42 112Q22 120 22 96M158 112Q174 118 178 128" fill="none" ${S} style="stroke-width:7"/>
      <circle cx="104" cy="104" r="62" fill="#d48a00" ${S}/><circle cx="100" cy="100" r="62" fill="#ffc329" ${S}/><circle cx="100" cy="100" r="49" fill="#ffd968" stroke="#e79f00" stroke-width="4"/>
      <circle cx="80" cy="94" r="7" fill="${INK}"/><circle cx="120" cy="94" r="7" fill="${INK}"/><circle cx="82" cy="91" r="2.5" fill="#fff"/><circle cx="122" cy="91" r="2.5" fill="#fff"/>
      <circle cx="66" cy="110" r="7" fill="#ff9d6b" opacity=".7"/><circle cx="134" cy="110" r="7" fill="#ff9d6b" opacity=".7"/>
      <path d="${mouth}" fill="none" ${S}/>${it('face')}${it('hat')}${it('hand')}</svg>`;
  };
  window.itemArt = i => i.slot === 'bg' ? `<svg viewBox="0 -14 220 224"><rect y="-14" width="220" height="224" rx="28" fill="${i.art}"/>${deco[i.id]}</svg>`
    : `<svg viewBox="${{ hat: '30 -16 146 92', face: '46 66 108 72', hand: { ball: '158 104 52 52', case: '154 106 60 56', trophy: '148 84 74 66' }[i.id] || '150 10 70 124' }[i.slot]}">${i.art}</svg>`;
})();
