/* One loop drives the page. Each frame it reads the scroll position, works out how far each
   section has travelled (0 to 1) and hands that number to the section's own function. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const part = (p, a, b) => clamp((p - a) / (b - a));           // progress inside a slice
const ease = t => t * t * (3 - 2 * t);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
let W = innerWidth, H = innerHeight, y = scrollY, speed = 0;

/* smooth wheel scrolling */
let lenis = null;
if (!calm && window.Lenis) lenis = new Lenis({ lerp: .09, anchors: true });

/* ---------- hero ---------- */
const mast = $('#mast');
mast.innerHTML = [...'CHANDAN'].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
const screens = [
  '<img src="img/s-waitlens.webp" alt="">',
  '<pre>$ raglens evaluate ...\n\n30 seconds in the source\n<mark>60</mark> seconds in the answer\n\npartially supported</pre>',
  '<img src="img/s-schoolradius.webp" alt="">',
  '<pre>$ piimask mask ticket.txt\n\nMy email is <mark>&lt;EMAIL_1&gt;</mark>\nand my postcode is\n<mark>&lt;UK_POSTCODE_1&gt;</mark></pre>',
  '<img src="img/s-rentlens.webp" alt="">'
];
$('#ring').innerHTML = screens.map(s => `<div class="s">${s}</div>`).join('');
const ringEls = $$('.s'), me = $('#me'), sun = $('#sun');
/* the ring must sit partly behind and partly in front of the portrait, so it shares its layer */
$('#ring').style.position = 'static';
let px = 0, py = 0, tx = 0, ty = 0;
if (mouse && !calm) addEventListener('pointermove', e => { tx = e.clientX / W - .5; ty = e.clientY / H - .5; });

function fitMast() {
  mast.style.fontSize = '100px'; mast.style.transform = '';
  const w = [...mast.children].reduce((n, c) => n + c.offsetWidth, 0), tall = W < H;
  mast.style.fontSize = 100 * (W * (tall ? .93 : .965)) / w + 'px';
  mast.style.transform = tall ? `scaleY(${W / H < .8 ? 1.5 : 1.2})` : '';
}
function hero(p, t) {
  px = mix(px, tx, .06); py = mix(py, ty, .06);
  const tall = W < H, out = ease(part(p, .12, .95));
  const base = sun.offsetWidth, cover = 2.3 * Math.hypot(W, H) / base;
  sun.style.transform = `translate(${px * -30}px,${py * -20}px) scale(${mix(1, cover, ease(part(p, .1, .92)))})`;
  me.style.transform = `translate(calc(-50% + ${px * 26}px),${out * H * .95 + py * 12}px) scale(${1 + out * .35})`;
  mast.style.letterSpacing = `${part(p, 0, .6) * .05}em`;
  const Rx = W * (tall ? .46 : .37) * (1 + out * 1.6), spin = t * .00022 + p * 3.4;
  ringEls.forEach((el, i) => {
    const a = spin + i / ringEls.length * Math.PI * 2, x = Math.sin(a), z = Math.cos(a);
    const k = mix(.52, tall ? 1 : 1.04, (z + 1) / 2);
    el.style.transform = `perspective(900px) translate(${x * Rx + px * 60 * z}px,${z * H * (tall ? .07 : .065)}px) scale(${k}) rotateY(${-x * 38}deg)`;
    el.style.zIndex = z > 0 ? 5 : 3;
    el.style.opacity = clamp(1.25 - out * 1.6);
  });
  for (const s of ['.hl', '.hr']) { const e = $(s); e.style.opacity = p > .02 ? 1 - part(p, .05, .3) : ''; e.style.pointerEvents = p > .3 ? 'none' : ''; if (p > .02) e.style.animation = 'none'; }
}

/* ---------- statement and arch ---------- */
const words = $('#words'); words.innerHTML = words.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
const wordEls = $$('#words span'), field = $('#field'), me2 = $('#me2'), stats = $$('.stat');
function say(p) {
  const n = wordEls.length, q = part(p, .02, .4) * (n + 3);
  wordEls.forEach((w, i) => w.style.opacity = mix(.14, 1, clamp((q - i) / 3)));
  words.style.transform = `translateY(${-part(p, .42, .58) * 60 - clamp(secs.say.getBoundingClientRect().top / H) * H * .56}px)`; words.style.opacity = 1 - part(p, .44, .56);
  const f = ease(part(p, .46, .74)), tall = W < H;
  const aw = Math.min(tall ? W * .56 : 400, H * (H < 680 ? .3 : .46)), ah = Math.min(aw * 1.42, H * (tall ? .5 : .74));
  document.documentElement.style.setProperty('--aw', aw + 'px'); document.documentElement.style.setProperty('--ah', ah + 'px');
  const ix = (W - aw) / 2 * f, iy = (H - ah) / 2 * f, r = aw / 2 * f, r2 = 26 * f;
  field.style.clipPath = `inset(${iy}px ${ix}px ${iy}px ${ix}px round ${r}px ${r}px ${r2}px ${r2}px)`;
  const mh = ah * .94, rise = ease(part(p, .56, .8));
  me2.style.width = mh * me2.naturalWidth / (me2.naturalHeight || 1) + 'px';
  me2.style.top = H - iy - mh * rise + mh * .1 * (1 - rise) + 'px'; me2.style.transform = `translateX(-50%) scale(${mix(1.12, 1, rise)})`;
  stats.forEach((s, i) => {
    const a = ease(part(p, .7 + i * .035, .84 + i * .035)); s.style.opacity = a;
    s.style.transform = `translate(${(i % 2 ? 1 : -1) * (1 - a) * 60}px,${(1 - a) * 20}px)`;
    /* the count runs on time, not on scroll, so a visitor who stops here never reads a half-counted figure */
    if (a > 0 && !s.seen) s.seen = performance.now();
    if (s.done || !s.seen) return;
    const b = s.firstElementChild, to = +b.dataset.to, k = calm ? 1 : clamp((performance.now() - s.seen) / 800), dec = to % 1 ? 1 : 0;
    b.textContent = (to * (1 - (1 - k) ** 3)).toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (b.dataset.unit || '');
    s.done = k === 1;
  });
}

/* ---------- moving words ---------- */
const rows = $$('.row'), lists = [['Python', 'FastAPI', 'RAG', 'AWS Bedrock', 'Azure OpenAI', 'MCP'], ['Snowflake', 'Databricks', 'Azure SQL', 'pandas', 'Power BI', 'GitHub Actions']];
rows.forEach((r, i) => { const one = lists[i].map(w => `<span>${w}</span>`).join(''); r.innerHTML = one + one + one; });
let drift = [0, 0];
function strip() {
  rows.forEach((r, i) => {
    const span = r.scrollWidth / 3; drift[i] += (i ? -1 : 1) * (calm ? 0 : 1.1 + Math.abs(speed) * .32);
    const x = ((drift[i] % span) + span) % span;
    r.style.transform = `translate3d(${x - span * (i ? 1 : 1.6)}px,0,0) skewX(${clamp(-speed * .22, -9, 9)}deg)`;
  });
}

/* ---------- project cards ---------- */
const cards = $$('.card');
const wait = [58.9, 59.1, 58.9, 58.8, 59.1, 59.7, 59.7, 60.9, 61.5, 61.2, 60.9, 61.7, 61.7, 61.6, 61.4, 61.4, 62.5, 65.2, 64.9, 65.5, 65.8, 65.3, 65.2, 65.9, 65.8];
const X = i => 14 + i * 23.4, Y = v => 330 - (v - 58) * 33;
$('#wl').innerHTML = `<path d="M${wait.map((v, i) => X(i) + ' ' + Y(v)).join('L')}" pathLength="1" fill="none" stroke="#ffb71b" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="1 1" id="wp"/>
  ${[17, 20, 23].map(i => `<circle class="rg" cx="${X(i)}" cy="${Y(wait[i])}" r="8" fill="#2136f0" stroke="#fff" stroke-width="4"/>`).join('')}
  <circle data-dot="#ffb71b" cx="${X(23)}" cy="${Y(65.9)}" r="13" fill="none"/>
  <text x="4" y="${Y(58.9) + 52}" font-size="38" font-weight="800" fill="#fff">58.9%</text><text x="4" y="${Y(58.9) + 78}" font-size="19" fill="#fff">October 2024</text>
  <text x="${X(23) + 20}" y="8" font-size="60" font-weight="850" text-anchor="end" fill="#ffb71b" id="wn">65.9%</text><text x="${X(23) + 20}" y="35" font-size="19" text-anchor="end" fill="#fff">September 2026</text>`;
const wp = $('#wp'), wn = $('#wn'), rg = $$('.rg');
const school = [[.741,-.501,3],[-.463,.222,3],[-.417,.138,3],[-.653,-.648,2],[-.058,.28,2],[.585,.721,3],[.586,.655,3],[-.037,-.433,2],[.367,-.517,3],[-.047,-.832,3],[.13,.233,3],[.156,.857,3],[-.35,-.213,3],[-.246,.395,3],[-.714,.457,3],[.083,-.672,3],[.022,.65,3],[.622,.69,3],[.342,-.923,3],[.138,-.881,2],[.049,-.721,3],[.017,-.712,3],[-.427,.071,2],[.736,.033,2],[.07,-.517,2],[-.553,-.717,2],[-.335,.646,3],[.602,.677,3],[-.131,-.81,2],[-.473,-.57,3],[-.573,-.601,3],[-.515,-.721,2],[.482,.786,3],[.563,.626,3]];
$('#sr').innerHTML = `<g transform="translate(300 220)"><circle id="sc" r="210" fill="#fff" fill-opacity=".5"/><circle id="sw" r="210" fill="none" stroke="#140c3b" stroke-width="3"/>
  ${school.map(([a, b, s]) => `<circle class="hit" data-r="${Math.hypot(a, b)}" cx="${a * 210}" cy="${b * 210}" r="${s < 3 ? 9 : 7}" fill="${s < 3 ? '#140c3b' : '#fff'}" stroke="#140c3b" stroke-width="3"/>`).join('')}
  <circle data-dot="#2136f0" r="15" fill="none"/><text x="0" y="-26" font-size="17" font-weight="700" text-anchor="middle" fill="#140c3b">School</text></g>`;
const sc = $('#sc'), sw = $('#sw'), hits = $$('.hit'), rl = $('#rl'), verdict = $('.verdict'), mark = $('.quote mark');
function projects() {
  cards.forEach((c, i) => {
    const box = c.getBoundingClientRect(), nxt = cards[i + 1] || $('.duo'), q = clamp(1 - nxt.getBoundingClientRect().top / H);
    const inner = c.firstElementChild, e = clamp(1 - box.top / H);           // e: how far the card has come in
    if (!calm) inner.style.transform = `translateY(${(1 - ease(e)) * 40}px) scale(${mix(.94, 1, ease(e)) - q * .09}) rotateX(${q * -7}deg)`;
    inner.style.setProperty('--dim', q * .55);
    c.dataset.e = e;
  });
  const [a, b, c] = cards.map(k => calm ? 1 : +k.dataset.e);
  const d = ease(part(a, .45, 1)); wp.setAttribute('stroke-dasharray', `${d} 1`); wn.textContent = mix(58.9, 65.9, d).toFixed(1) + '%';
  rg.forEach((r, i) => r.setAttribute('r', 8 * ease(part(d, .7 + i * .1, .8 + i * .1))));
  const w = ease(part(b, .4, 1)); sw.setAttribute('r', 210 * w); sc.setAttribute('r', 210 * w);
  hits.forEach(h => { const k = ease(clamp((w - h.dataset.r * .92) * 9)); h.style.opacity = k; h.setAttribute('r', (h.getAttribute('fill') === '#fff' ? 7 : 9) * (k ? mix(2.2, 1, k) : 0)); });
  mark.style.setProperty('--m', ease(part(c, .72, .95))); verdict.style.setProperty('--v', ease(part(c, .86, 1)));
}
/* cards taller than the screen stick by their lower edge, so nothing is cut off */
const stick = () => cards.forEach(c => c.style.top = Math.min(0, H - c.offsetHeight) + 'px');

/* small tiles: tilt with the mouse, and two tiny demos */
if (mouse && !calm) $$('.tile').forEach(t => {
  t.addEventListener('pointermove', e => { const r = t.getBoundingClientRect(); t.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 9}deg) rotateX(${((e.clientY - r.top) / r.height - .5) * -9}deg)`; });
  t.addEventListener('pointerleave', () => t.style.transform = '');
});
const demo = $$('#demo span'); let masked = false;
setInterval(() => { if (document.hidden) return; masked = !masked; demo.forEach(s => { s.textContent = masked ? s.dataset.b : s.dataset.a; s.classList.toggle('off', masked); }); }, 2200);

/* ---------- skills you can throw ---------- */
const pit = $('#pit'), skills = ['Python', 'SQL', 'RAG', 'MCP', 'FastAPI', 'AWS Bedrock', 'Azure OpenAI', 'Databricks', 'Snowflake', 'Azure SQL', 'Data Factory', 'Purview', 'pandas', 'Power BI', 'Tableau', 'Git', 'GitHub Actions', 'JavaScript', 'Java', 'pytest', 'Embeddings', 'OpenSearch', 'LLM evaluation'];
const paint = [['#2136f0', '#fff'], ['#ffb71b', '#140c3b'], ['#140c3b', '#fff'], ['#b9f5d8', '#140c3b']];
let balls = [], PW = 0, PH = 0, dropped = false, held = null;
function fillPit() {
  PW = pit.clientWidth; PH = pit.clientHeight;
  const unit = clamp(Math.sqrt(PW * PH / skills.length) * .37, 33, 74);
  if (!balls.length) balls = skills.map((s, i) => { const el = document.createElement('div'); el.className = 'ball'; el.textContent = s; const [bg, fg] = paint[(i * 7 + (i >> 2)) % 4]; el.style.background = bg; el.style.color = fg; pit.append(el); return { el, s, x: 0, y: -999, vx: 0, vy: 0, a: 0, va: 0 }; });
  balls.forEach((b, i) => { b.r = unit * (b.s.length > 9 ? 1.16 : b.s.length < 5 ? .86 : 1) * (i < 3 ? 1.22 : 1); b.el.style.width = b.el.style.height = b.r * 2 + 'px';
    const longest = Math.max(...b.s.split(' ').map(w => w.length)); b.el.style.fontSize = Math.min(b.r * .42, b.r * 2.85 / longest) + 'px'; });
}
function drop() { dropped = true; balls.forEach((b, i) => { b.x = b.r + (i * 137.5 % 100) / 100 * (PW - 2 * b.r); b.y = -b.r - i * 62; b.vx = (i % 5 - 2) * .8; b.vy = 0; }); if (calm) for (let k = 0; k < 900; k++) step(); }
function step() {
  for (const b of balls) { if (b === held) continue; b.vy += .42; b.vx *= .995; b.x += b.vx; b.y += b.vy; b.a += b.va; b.va *= .98; }
  for (let it = 0; it < 4; it++) {
    for (let i = 0; i < balls.length; i++) { const a = balls[i];
      for (let j = i + 1; j < balls.length; j++) { const b = balls[j], dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r, d2 = dx * dx + dy * dy;
        if (d2 >= m * m || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, o = (m - d) * .5, ma = a === held ? 0 : b === held ? 2 : 1, mb = b === held ? 0 : a === held ? 2 : 1;
        a.x -= nx * o * ma; a.y -= ny * o * ma; b.x += nx * o * mb; b.y += ny * o * mb;
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rel < 0) { const k = rel * (rel < -1.2 ? .72 : .5); a.vx += nx * k * ma; a.vy += ny * k * ma; b.vx -= nx * k * mb; b.vy -= ny * k * mb; }
      } }
    for (const b of balls) { if (b === held) continue;
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .55; } if (b.x > PW - b.r) { b.x = PW - b.r; b.vx = -Math.abs(b.vx) * .55; }
      if (b.y > PH - b.r) { b.y = PH - b.r; b.vy = b.vy > 1.4 ? -b.vy * .42 : 0; b.vx *= .97; b.va = b.vx / b.r * .6; } }
  }
  for (const b of balls) if (Math.abs(b.a) > .28) b.a = Math.sign(b.a) * .28;
}
let last = 0, over = 0;
function pitTick(t) {
  const r = pit.getBoundingClientRect(); if (r.top > H * .8 || r.bottom < 0) { last = t; return; }
  if (!dropped) drop();
  if (!calm || held) { over = Math.min(over + (t - last), 50); while (over >= 16.6) { step(); over -= 16.6; } } last = t;
  for (const b of balls) b.el.style.transform = `translate(${b.x - b.r}px,${b.y - b.r}px) rotate(${b.a}rad)`;
}
pit.addEventListener('pointerdown', e => { const b = balls.find(k => k.el === e.target); if (!b) return; held = b; b.el.setPointerCapture(e.pointerId); b.el.style.zIndex = 5; const r = pit.getBoundingClientRect(); b.ox = e.clientX - r.left - b.x; b.oy = e.clientY - r.top - b.y; b.vx = b.vy = 0; e.preventDefault(); });
pit.addEventListener('pointermove', e => { if (!held) return; const r = pit.getBoundingClientRect(), nx = clamp(e.clientX - r.left - held.ox, held.r, PW - held.r), ny = clamp(e.clientY - r.top - held.oy, held.r, PH - held.r); held.vx = mix(held.vx, nx - held.x, .5); held.vy = mix(held.vy, ny - held.y, .5); held.x = nx; held.y = ny; });
const let_go = () => { if (!held) return; held.vx = clamp(held.vx, -34, 34); held.vy = clamp(held.vy, -34, 34); held.el.style.zIndex = ''; held = null; };
addEventListener('pointerup', let_go); addEventListener('pointercancel', let_go);

/* ---------- year dial ---------- */
const stops = $$('.stop'), years = [2021, 2022, 2023, 2024, 2025, 2026, 2027], ticks = $('#ticks'), arc = $('#arc');
ticks.innerHTML = Array.from({ length: 72 }, (_, i) => { const a = i * 5 * Math.PI / 180, l = i % 12 ? 14 : 34; return `<line x1="${Math.sin(a) * 196}" y1="${-Math.cos(a) * 196}" x2="${Math.sin(a) * (196 - l)}" y2="${-Math.cos(a) * (196 - l)}" stroke="#140c3b" stroke-width="${i % 12 ? 2 : 5}" opacity="${i % 12 ? .35 : 1}"/>`; }).join('') + '<circle data-dot="#2136f0" cx="0" cy="-222" r="19" fill="none"/>';
$('#yr').innerHTML = '<span>20</span><span><i id="y1"><b>2</b></i></span><span><i id="y2">' + years.map(v => `<b>${v % 10}</b>`).join('') + '</i></span>';
stops.forEach(s => [...s.querySelectorAll('h3,.when,li')].forEach((e, i) => e.style.setProperty('--n', i)));
let nowYear = 0;
function path() {
  const mid = H * (W < 760 ? .62 : .58), box = $('#stops').getBoundingClientRect(), p = clamp((mid - box.top) / box.height);
  let k = 0; stops.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < mid) k = i; if (r.top < H * .86) s.classList.add('on'); });
  const yv = +stops[k].dataset.y;
  if (yv !== nowYear) { nowYear = yv; $('#y2').style.transform = `translateY(${-(yv - 2021)}em)`; }
  $('#rf').style.transform = `scaleX(${p})`; $('#rk').style.left = p * 100 + '%'; ticks.setAttribute('transform', `rotate(${p * 360})`); arc.setAttribute('stroke-dasharray', `${Math.max(p, .0001)} 1`);
}

/* ---------- giant name ---------- */
const giant = $('#giant');
giant.innerHTML = [...'CHANDAN'].map(c => `<span>${c}</span>`).join('') + '<i class="at" data-dot="#ffb71b" style="width:.17em;height:.17em;margin-left:.04em"></i>';
const gl = $$('#giant span');
function fitGiant() { giant.style.fontSize = '100px'; const w = [...giant.children].reduce((n, c) => n + c.offsetWidth + 2, 6); giant.style.fontSize = 100 * W * .95 / w + 'px'; }
function end() {
  const r = giant.getBoundingClientRect(), p = clamp((H * 1.02 - r.top) / Math.max(1, Math.min(r.height * 1.25, H * .7)));
  gl.forEach((s, i) => { const e = ease(clamp(p * 1.9 - i * .13)); s.style.transform = `translateY(${(1 - e) * 105}%) scaleY(${mix(.35, 1, e)})`; });
}

/* ---------- the travelling dot ---------- */
/* It rests on each [data-dot] mark in turn. Between two marks it follows a curve. */
const dot = $('#dot'), marks = $$('[data-dot]'), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const order = [...marks].sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1);
function travel() {
  const s = order.map(m => { const r = m.getBoundingClientRect(); return !r.width ? null : { x: r.left + r.width / 2, y: r.top + r.height / 2, d: Math.max(r.width, 6), c: rgb(m.dataset.dot) }; }).filter(Boolean);
  const line = H * .62; let i = -1; s.forEach((m, k) => { if (m.y <= line) i = k; });
  if (i < 0) { dot.style.opacity = clamp((H - s[0].y) / (H * .38) * 3); return put(s[0].x, s[0].y, s[0].d, s[0].c); }
  dot.style.opacity = 1;
  const a = s[i], b = s[i + 1]; if (!b) return put(a.x, a.y, a.d, a.c);
  const left = document.documentElement.scrollHeight - H - y, far = i + 2 === s.length ? left : b.y - line;   // the last mark never reaches the line, so use the page's end
  const t = ease(clamp(1 - far / (H * .52)));
  put(mix(a.x, b.x, t) + Math.sin(t * Math.PI) * W * .12 * (i % 2 ? 1 : -1), mix(clamp(a.y, -60, H + 60), b.y, t), mix(a.d, b.d, t) * (1 + Math.sin(t * Math.PI) * .5), a.c.map((v, k) => Math.round(mix(v, b.c[k], t))));
}
function put(x, y, d, c) { dot.style.transform = `translate(${x - d / 2}px,${y - d / 2}px) scale(${d / 100})`; dot.style.background = `rgb(${c})`; }

/* ---------- small things ---------- */
if (mouse && !calm) $$('.btn').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; }); b.addEventListener('pointerleave', () => b.style.transform = ''); });
const calEl = $('#cal i'), nav = $('#nav');

/* ---------- the loop ---------- */
const secs = { hero: $('#hero'), say: $('#say') };
const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - H)); };
const near = el => { const r = el.getBoundingClientRect(); return r.bottom > -H * .3 && r.top < H * 1.3; };
let ph = calm ? 0 : -1, psay = 0, lastY = scrollY, navY = scrollY;
function frame(t) {
  if (lenis) lenis.raf(t);
  y = scrollY; speed = mix(speed, y - lastY, .16); lastY = y;
  const smooth = lenis && mouse ? 1 : .22;                       // phones: soften the steps of touch scrolling
  const h = prog(secs.hero), s = prog(secs.say); ph = ph < 0 ? h : mix(ph, h, smooth); psay = mix(psay, s, smooth);
  if (near(secs.hero)) hero(ph, calm ? 2600 : t);
  if (near(secs.say)) say(calm ? 1 : psay);
  if (near($('#strip'))) strip();
  if (near($('#projects'))) projects();
  if (near(calEl)) calEl.style.setProperty('--w', ease(part(1 - calEl.getBoundingClientRect().top / H, .12, .6)) * 100 + '%');
  if (near($('#skills'))) pitTick(t);
  if (near($('#path'))) path();
  if (near($('#contact'))) end();
  travel();
  if (Math.abs(y - navY) > 8) { nav.classList.toggle('up', y > navY && y > H * .5); navY = y; }
  requestAnimationFrame(frame);
}
function size() { W = document.documentElement.clientWidth; H = innerHeight; fitMast(); fitGiant(); stick(); fillPit(); }
let w0 = 0; addEventListener('resize', () => { if (Math.abs(innerWidth - w0) > 2 || Math.abs(innerHeight - H) > 140) { w0 = innerWidth; size(); } });
w0 = innerWidth; size(); document.fonts?.ready.then(size); addEventListener('load', size);
requestAnimationFrame(frame);
window.__site = { ready: true };
}
