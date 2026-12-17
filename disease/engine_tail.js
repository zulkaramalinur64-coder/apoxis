// ---------- монтаж ----------
const SC = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12];
const TRANS = ['slab', 'iris', 'zoom', 'glitch', 'push', 'slab', 'zoom', 'iris', 'push', 'glitch', 'slab', 'iris'];
const START = SC.map((_, i) => i === 0 ? 0 : P[i].s - 0.2);
const TD = 0.42;
function sceneAt(t) { let i = 0; for (let k = 0; k < START.length; k++) if (t >= START[k]) i = k; return i; }
function drawTo(buf, i, t) { ctx = buf.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.save(); SC[i](t); ctx.restore(); }

function composite(i, t) {
  const p = eio(seg(t, START[i], START[i] + TD));
  const type = TRANS[(i - 1) % TRANS.length];
  ctx = mctx; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const A = BUF_A, B = BUF_B;
  if (type === 'slab') {
    ctx.drawImage(A, 0, 0);
    const x = lerp(-W * 1.3, W * .1, p);
    save(() => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + W * 1.4, 0); ctx.lineTo(x + W * 1.0, H); ctx.lineTo(x - 400, H); ctx.closePath(); ctx.clip(); ctx.drawImage(B, 0, 0); });
    ctx.beginPath(); ctx.moveTo(x + W * 1.4, 0); ctx.lineTo(x + W * 1.0, H); st(36, C.lime);
  } else if (type === 'iris') {
    ctx.drawImage(A, 0, 0);
    const R = p * 1200; save(() => { circ(540, 960, R); ctx.clip(); ctx.drawImage(B, 0, 0); }); circ(540, 960, R); st(30, C.coral);
  } else if (type === 'zoom') {
    save(() => { ctx.globalAlpha = 1 - p; ctx.translate(540, 960); ctx.scale(1 + p * .8, 1 + p * .8); ctx.drawImage(A, -540, -960); });
    save(() => { ctx.globalAlpha = p; ctx.translate(540, 960); ctx.scale(.7 + .3 * p, .7 + .3 * p); ctx.drawImage(B, -540, -960); });
  } else if (type === 'push') {
    ctx.drawImage(A, 0, -H * p); ctx.drawImage(B, 0, H * (1 - p));
    ctx.fillStyle = C.lime; ctx.fillRect(0, H * (1 - p) - 14, W, 14);
  } else { // glitch
    const r = rng(Math.floor(t * 60)); const n = 24, sh = H / n;
    for (let j = 0; j < n; j++) { const useB = r() < p; const off = (r() - .5) * 160 * Math.sin(p * PI); ctx.drawImage(useB ? B : A, 0, j * sh, W, sh, off, j * sh, W, sh); }
    if (p > .1 && p < .9) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .25 * Math.sin(p * PI); ctx.drawImage(B, 14, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  }
}

// субтитры: слова появляются по одному
const HL = { 'ТРЁХСТАХ': C.coral, 'ТРИСТА': C.coral, 'ПЯТЬСОТ': C.coral, 'ВСЁ.': C.coral, 'ЗНАКОМО?': C.cyan, 'ПРОВАЛ.': C.coral, 'ТЕСТ.': C.lime, 'ЦЕПЛЯЕТ.': C.coral, 'ПЕРВЫХ': C.lime, 'СЕКУНДАХ.': C.lime, 'ТРЁХ': C.lime, 'ХУКОВ.': C.lime, 'ОДНУ': C.gold, 'ИДЕЮ': C.gold, 'ТРИ': C.lime, 'ВОПРОСОМ.': C.cyan, 'РЕЗУЛЬТАТОМ.': C.lime, 'СТРАННЫМ': C.coral, 'РАЗНЫЕ': C.cyan, 'ДНИ.': C.cyan, 'АНАЛИТИКУ.': C.lime, 'ДВЕ': C.lime, 'ЦИФРЫ:': C.lime, 'СРЕДНЕЕ': C.lime, 'ДОСМОТРЕЛИ': C.lime, 'ВЫШЕ': C.gold, 'РАБОТАЕТ.': C.lime, 'ГАДАТЬ': C.coral, 'ПРОВЕРЯТЬ.': C.lime, 'СОХРАНИ,': C.lime, 'ДЕСЯТЬ': C.gold, 'ХУКОВ,': C.gold };
function chunksOf(i) {
  const p = P[i]; const words = p.text.toUpperCase().split(/\s+/).filter(w => w !== '—');
  // время каждого слова
  let times;
  if (p.words) times = p.words.map(w => w[0]);
  else { let acc = 0; const total = words.reduce((m, w) => m + w.length + 1, 0); times = words.map(w => { const tt = p.s + (p.e - p.s) * acc / total; acc += w.length + 1; return tt; }); }
  const out = []; let cur = []; let len = 0;
  words.forEach((w, k) => { if (cur.length && (len + w.length > 20 || cur.length >= 3)) { out.push(cur); cur = []; len = 0; } cur.push([w, times[k] ?? p.s]); len += w.length + 1; if (/[.?!:,]$/.test(w) && len > 8) { out.push(cur); cur = []; len = 0; } });
  if (cur.length) out.push(cur); return out;
}
const CHUNKS = P.map((_, i) => chunksOf(i));
function captions(t) {
  let ch = null, endT = 0;
  for (let i = 0; i < P.length; i++) {
    const cs = CHUNKS[i];
    for (let k = 0; k < cs.length; k++) { const s0 = cs[k][0][1] - .05; const e0 = k + 1 < cs.length ? cs[k + 1][0][1] - .05 : P[i].e + .35; if (t >= s0 && t < e0) { ch = cs[k]; endT = e0; } }
  }
  if (!ch) return;
  const size = 82; font(size, 900);
  const sp = tw(' ', size);
  const widths = ch.map(([w]) => tw(w, size));
  let total = widths.reduce((a, b) => a + b, 0) + sp * (ch.length - 1);
  const scale = total > 980 ? 980 / total : 1;
  let x = 540 - total * scale / 2;
  save(() => {
    ctx.translate(0, 1700);
    ch.forEach(([w, wt0], k) => {
      const k1 = seg(t, wt0 - .05, wt0 + .12); if (k1 <= 0) { x += (widths[k] + sp) * scale; return; }
      const cx = x + widths[k] * scale / 2; const col = HL[w] || '#fff';
      save(() => {
        ctx.translate(cx, 0); const s = scale * (.6 + .4 * back(k1)); ctx.scale(s, s);
        if (HL[w]) { const pw = widths[k] + 30; rr(-pw / 2, -54, pw, 104, 22); ctx.fillStyle = col; ctx.globalAlpha = .18; ctx.fill(); ctx.globalAlpha = 1; }
        ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6;
        text(w, 0, 0, size, col, { lw: 14, stroke: '#0b0818' });
      });
      x += (widths[k] + sp) * scale;
    });
  });
}

function progressBar(t) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, 0, W, 10); ctx.fillStyle = C.lime; ctx.fillRect(0, 0, W * t / DUR, 10); }

window.renderFrame = function (t) {
  const i = sceneAt(t);
  const inTrans = i > 0 && t < START[i] + TD;
  if (inTrans) { drawTo(BUF_A, i - 1, t); drawTo(BUF_B, i, t); composite(i, t); }
  else { drawTo(BUF_A, i, t); ctx = mctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(BUF_A, 0, 0); }
  ctx = mctx;
  // виньетка
  ctx.fillStyle = rg(540, 960, 600, 1300, ['rgba(0,0,0,0)', 'rgba(0,0,0,.45)']); ctx.fillRect(0, 0, W, H);
  captions(t);
  progressBar(t);
  // затемнение в самом конце
  if (t > DUR - .4) { ctx.fillStyle = `rgba(0,0,0,${seg(t, DUR - .4, DUR)})`; ctx.fillRect(0, 0, W, H); }
};
// события для звука
window.getCues = function () {
  const c = { dur: DUR, trans: START.slice(1), types: TRANS, pops: [], stamps: [], counters: [], whoosh: [], errors: [], wins: [], confetti: [] };
  c.counters.push([.15, 1.25]); c.glass = [1.25];
  c.stamps.push(1.25, wt(3, 'тест'));
  c.whoosh.push(0.02);
  ['снимаешь', 'стараешься', 'выкладываешь'].forEach(w => c.pops.push(wt(1, w)));
  ['триста', 'пятьсот'].forEach(w => c.whoosh.push(wt(1, w)));
  c.errors.push(1.45, wt(1, 'и всё'), wt(4, 'не цепляет'), wt(11, 'гадать') + .2);
  c.pops.push(wt(1, 'триста'), wt(1, 'пятьсот'), wt(2, 'тогда'), wt(3, 'провал'), wt(5, 'первых'), wt(5, 'секундах'), wt(6, 'правило'), wt(6, 'трёх'));
  for (let j = 0; j < 12; j++) c.pops.push(wt(4, 'первым') + j * .05);
  ['одну идею', 'первое', 'второе', 'третье'].forEach(w => c.pops.push(wt(7, w)));
  [0, 1, 2].forEach(j => c.whoosh.push(P[8].s + .3 + j * .35));
  ['не на просмотры', 'среднее', 'досмотрели'].forEach(w => c.pops.push(wt(9, w)));
  c.counters.push([P[10].s, P[10].s + 1.6]);
  c.wins.push(wt(10, 'работает'), wt(11, 'проверять'));
  for (let j = 0; j < 5; j++) c.pops.push(wt(10, 'забираешь') + j * .14);
  c.wins.push(wt(12, 'сохрани'));
  c.whoosh.push(wt(12, 'в следующем'));
  c.confetti.push(wt(3, 'тест'), wt(10, 'работает'), wt(12, 'в следующем') + .2);
  return c;
};
window.ready = document.fonts.load('900 50px Mont').then(() => document.fonts.load('50px Russo'));
