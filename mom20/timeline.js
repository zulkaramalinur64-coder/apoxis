// All motion for DON'T WAKE MOM (20 s loop). state(t) -> shader uniforms + overlay metadata
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, S = (t, a, b) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), nrm = a => { const l = len(a) || 1; return a.map(v => v / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vm = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
function ik(a, b, l1, l2, pole) { let d = sub(b, a), D = len(d); const m = (l1 + l2) * .995; if (D > m) { b = add(a, d, m / D); d = sub(b, a); D = m; } D = Math.max(D, .05); const x = cl((l1 * l1 - l2 * l2 + D * D) / (2 * D), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), u = nrm(d); let q = sub(pole, u.map(v => v * dot(pole, u))); q = nrm(q); return [add(add(a, u, x), q, h), b]; }
const SC = [1, .80, 1.02];
// o: P pelvis, up, fwd, hands [L(-x side),R] world or null, feet, toes dirs, look (target point), roll, headUp
function build(o, s) {
  const up = nrm(o.up || [0, 1, 0]); let f = nrm(o.fwd || [0, 0, 1]); const r = nrm(crs(up, f)); f = crs(r, up);
  const L = (v, c) => add(add(add(c, r, v[0] * s), up, v[1] * s), f, v[2] * s);
  const P = o.P, C = L([0, .58, 0], P), H = add(L(o.headOff || [0, .60, .02], C), [0, 0, 0]);
  const sh = [L([-.20, .02, 0], C), L([.20, .02, 0], C)], J = [P, C, H], A = [], hands = (o.hl || [[-.35, -.55, .15], [.35, -.55, .15]]).map((h, i) => o.hw && o.hw[i] ? o.hw[i] : L(h, C));
  for (const i of [0, 1]) { const [e, h] = ik(sh[i], hands[i], .43 * s, .43 * s, add(add(r.map(v => v * (i ? .8 : -.8)), up, -.7), f, -.35)); A.push(e, h); }
  J.push(...A); const feet = o.F || [L([-.16, -.9, 0], P), L([.16, -.9, 0], P)];
  for (const i of [0, 1]) { const an = add(feet[i], [0, .10 * s, 0]); const [k, a] = ik(P, an, .47 * s, .47 * s, add(f, r, i ? .35 : -.35)); const td = nrm((o.toe && o.toe[i]) || [f[0] + (i ? .2 : -.2) * r[0], (o.tp && o.tp[i]) || 0, f[2] + (i ? .2 : -.2) * r[2]]); J.push(k, a, add(a, td, .20 * s)); }
  J.push(...sh); let hf = o.look ? nrm(sub(o.look, H)) : f, hu = nrm(o.hup || up); let hr = nrm(crs(hu, hf)); hu = crs(hf, hr); const R = o.roll || 0; const r2 = add(hr.map(v => v * Math.cos(R)), hu, Math.sin(R)); hu = crs(hf, r2);
  const c = J.reduce((a, b) => add(a, b), [0, 0, 0]).map(v => v / J.length); return { J, M: [...r2, ...hu, ...hf], B: [...c, Math.max(...J.map(j => len(sub(j, c)))) + .55 * s], C, H, s };
}
const foot = (k, x) => { const i = Math.min(11, 11 - k); return [x, i < 0 ? 0 : (i + 1) * .3, -(i + .5) * .5 + (i >= 11 ? -.0 : .04)]; };
// walk down (dir 1) at step progress p; tiptoe: lift height, crouch
function walk(p, x, s, o = {}) {
  const n = Math.floor(p), f = p - n, e = S(f, .12, .92), sw = (n + 1) & 1, F = []; const st = foot(n, x + (sw ? -.13 : .13) * s), a = foot(n - 1, x + (sw ? .13 : -.13) * s), b = foot(n + 1, x + (sw ? .13 : -.13) * s);
  if (n < 0) { a[1] = b[1] = st[1]; } const m = vm(a, b, e); m[1] = mix(a[1], b[1], S(f, .45, .95)) + (o.lift || .38) * s * Math.sin(Math.PI * S(f, .02, .98)); F[sw] = m; F[sw ^ 1] = st;
  const w = e, zc = mix(mix(a[2], st[2], .5), mix(st[2], b[2], .5), w), yc = mix(mix(a[1], st[1], .5), mix(st[1], b[1], .5), w); return { F, tp: sw ? [0, .5 * Math.sin(Math.PI * f)] : [.5 * Math.sin(Math.PI * f), 0], P: [x + (sw ? -.05 : .05) * Math.sin(Math.PI * f) * s, yc + (.80 - (o.crouch || .06) + .04 * Math.sin(Math.PI * f)) * s, zc], ph: f, sw };
}
const railP = z => [-1.72, 1.13 - .6 * z + .06, z];
function meta(t, cam, st) {
  const w = nrm(sub(cam.ta, cam.ro)), u = nrm(crs(w, [0, 1, 0])), v = crs(u, w), pr = p => { const d = sub(p, cam.ro), z = dot(d, w); return z < .2 ? null : [540 + 1080 * cam.foc * dot(d, u) / z, 960 - 1080 * cam.foc * dot(d, v) / z, 1080 * cam.foc / z]; }; return pr;
}
const VR = [-1.72, 1.60, .27];
const SHOT = [[0, 'wide'], [2.3, 'creep'], [5, 'door1'], [6.5, 'freeze'], [8.5, 'slide'], [10.75, 'vase'], [12.75, 'door2'], [14.3, 'gift'], [16.75, 'mom'], [18.5, 'run']];
function state(t) {
  let sh = 'wide', t0 = 0; for (const [a, n] of SHOT) if (t >= a) { sh = n; t0 = a; } const u = t - t0, sn = Math.sin;
  let B, L, M = null, cam, fB = [0, 0, 0, 1], fL = [0, 0, 0, 1], fM = [0, 0, 1, 1], mB = 0, mL = 0, mM = 1, lid = [0, 0, 0, 0], gk = .9 + .08 * sn(t * 6.2832 * .5), vP = VR, vA = 0, meter = 1, dl = 0, crk = [6, 0], ov = [];
  const prog = t < 2.3 ? 2 * cl((t - .45) / 1.85) : t < 5 ? 2 + 3 * cl((t - 2.3) / 2.2) : 5; const gl = [0, 1, 1.7];
  const blink = (o) => { const x = (t + o) % 2.3; return x < .12 ? .1 : 1; };
  const sneak = (p, x, s, k) => { const W = walk(p, x, s), a = W.ph; const sf = sn(6.2832 * p / 2); return { ...W, up: [.05 * sf, 1, .20], look: add(gl, [0, .5, 0]), roll: .06 * sf, hl: k ? [[-.30, .02 + .08 * sf, .42], [.30, .02 - .08 * sf, .42]] : [[-.34, .0 - .10 * sf, .38], [.34, .0 + .10 * sf, .38]] }; };
  B = sneak(prog, -.72, 1, 0); L = sneak(cl(prog - (t < 5 ? .0 : 0), 0, 5), .72, .8, 1);
  { // "shh" pose at the loop point
    const k = 1 - S(t, .15, .6); if (t < 1) { const w = build(B, 1); B.hl = [vm(B.hl[0], [-.3, -.45, .2], k), vm(B.hl[1], [.06, .36, .47], k)]; L.hl = [vm(L.hl[0], [-.2, .10, .40], k), vm(L.hl[1], [.2, .10, .40], k)]; } }
  const wide = { ro: [0, 2.35 + .06 * t, 10.6], ta: [0, 2.72, 0], foc: 2.28 };
  if (sh === 'wide') { cam = { ro: [0, 2.35, 10.6 - .12 * S(t, .1, 2.3)], ta: [0, 2.72, 0], foc: 2.28 + .05 * S(t, .1, 2.3) }; fB = [.0, -.3, .15, blink(1.3)]; fL = [0, -.3, -.1, 1.1 * blink(.2)]; }
  if (sh === 'creep') { const y = mix(3.15, 2.25, u / 2.7), z = mix(-4.75, -3.25, u / 2.7); cam = { ro: [.1, y + 1.05, z + 5.0], ta: [0, y + 1.22, z], foc: 1.75 }; fB = [0, -.4, .2, blink(.2)]; fL = [-.5 * sn(t * 2), -.3, -.2, blink(1.1)]; if (t > 4.5) { fB = [0, 0, -1, 1.35]; fL = [-.9, 0, -1, 1.35]; mB = 1; mL = 2; } }
  if (t > 4.46 && t < 8.5) crk = [6, Math.exp(-(t - 4.46) * 1.6)];
  if (sh === 'door1' || sh === 'door2') { cam = { ro: [.0, 5.05, -3.35 - .22 * u], ta: [0, 4.98, -7.4], foc: 1.42 }; }
  if (t > 4.5 && t < 8.5) meter = t < 5.2 ? 1 : t < 7 ? 1 + 2 * S(t, 5.2, 5.5) : 3 - 2 * S(t, 7, 7.5); if (sh === 'door1') dl = t > 5.6 && t < 6.15 ? .55 + .45 * Math.sign(sn(t * 40)) * .6 : 0;
  if (sh === 'freeze') { // silly frozen poses
    const wob = sn(t * 13) * .05 * (1 - S(t, 7.4, 7.7)), re = S(t, 7.35, 7.8); const pB = foot(5, -.72), pL = foot(5, .72);
    B = { P: [pB[0] + wob, pB[1] + .84 - .06 * re, pB[2]], up: [.18 * (1 - re) + wob * 2, 1, .05], F: [add(pB, [.05, 0, 0]), add(pB, vm([.42, .55, .10], [.26, 0, 0], re))], hl: [vm([-.62, .42 + wob * 3, .1], [-.32, -.45, .2], re), vm([.60, .20 - wob * 3, .1], [.05, .52, .30], re)], look: re < .6 ? [0, 3.6, 4] : [.72, 3.6, -2.4], roll: .12 * (1 - re) };
    L = { P: [pL[0] - wob * .6, pL[1] + .52, pL[2]], up: [-.05, 1, .35], F: [add(pL, [-.2, 0, 0]), add(pL, [.2, 0, 0])], hl: [vm([-.16, .42, .34], [-.35, -.3, .3], re), vm([.16, .42, .34], [.35, -.3, .3], re)], look: re < .6 ? [0, 3.4, 4] : [-.72, 4.0, -2.4], roll: -.05 };
    cam = { ro: [.1, 3.30, 1.75 - .16 * u], ta: [0, 3.42, -3.25], foc: 1.75 }; const e = t < 7.4; fB = e ? [.8 * Math.sign(sn(t * 5)), .5, -1, 1.35] : [.9, 0, -.3, blink(.4)]; fL = e ? [-.8 * Math.sign(sn(t * 5)), .5, -1, 1.35] : [-.9, 0, -.3, 1]; mB = e ? 1 : 3; mL = e ? 1 : 0; }
  if (sh === 'slide') {
    const z = mix(-3.6, .02, Math.pow(cl((u - .25) / 1.75), 1.7)), R = railP(z); const v = S(u, .25, 1), jig = .03 * sn(t * 30) * v;
    B = { P: add(R, [.02, .17 + jig, -.02]), up: [.06 * sn(t * 5), 1, -.30 + .25 * v], F: [add(R, [-.30, -.18, .42]), add(R, [.34, -.18, .46])], toe: [[-.2, .6, 1], [.2, .6, 1]], hl: [[-.45, .5 + .1 * sn(t * 14), .1], [.45, .5 - .1 * sn(t * 14), .1]], look: add(R, [.6, .9, 5]), roll: .1 * sn(t * 6) };
    if (u < .3) B.hl = [[-.2, -.5, .3], [.2, -.5, .3]]; fB = [.1, 0, -.2, 1.15]; mB = u > 1.75 ? 2 : 3; if (mB === 2) fB = [0, -.3, -1, 1.4];
    const cz = -3.9 + 1.25 * u, cy = 1.35 * 0 - .6 * cz, c = sn(t * 7); // belly crawl
    L = { P: [.02, cy + .46, cz], up: [.06 * c, -.42, .9], fwd: [0, -.9, -.42], hw: [[-.24, cy - .28 + .08 * Math.max(0, c), cz + .92 + .10 * c], [.30, cy - .28 + .08 * Math.max(0, -c), cz + .92 - .10 * c]], F: [[-.15, cy + .52, cz - .62 + .08 * c], [.22, cy + .52, cz - .62 - .08 * c]], toe: [[0, -.5, -1], [0, -.5, -1]], look: [-1.2, cy + .6, cz + 4], hup: [0, 1, .1], headOff: [0, .52, -.22] }; fL = [-.8, 0, -.6, 1.2]; mL = 4;
    cam = { ro: [mix(-.6, -.7, v), R[1] + .55, z + 4.6], ta: [-.82, R[1] + .30, z], foc: 1.62 }; if (z > -.35) { const k = S(z, -.35, .02); vA = -.5 * k; vP = add(VR, [-.02 * k, .03 * k, .10 * k]); } }
  if (sh === 'vase') { // slow motion fall, caught on the foot
    const k = cl(u / 1.05), hold = S(u, 1.05, 1.25), bob = hold * .025 * sn((u - 1.05) * 16) * Math.exp(-(u - 1.05) * 3); const end = [-1.10, .52, 2.72];
    vP = [mix(VR[0], end[0], k), VR[1] + .22 * sn(Math.PI * Math.min(1, k * 1.0)) * (1 - k) + (end[1] - VR[1]) * k * k + bob, mix(.4, end[2], k)]; vA = -.5 - 5.78 * S(k, 0, 1) * 1 + (k >= 1 ? .06 * sn(u * 14) * Math.exp(-(u - 1.05) * 2) : 0);
    const sx = mix(2.6, 0, 1 - Math.pow(1 - cl((u - .12) / .85), 3)); const P = [-.40 + sx, .17, 2.75];
    L = { P, up: [1, .22, 0], fwd: [0, 1, .12], F: [[-1.10 + sx, .16 + bob, 2.72], [-.62 + sx, .02, 3.12]], toe: [[-.55, .55, 0], [-1, .2, .3]], hw: [[.28 + sx, .10, 3.25], [.35 + sx, .10, 2.35]], look: [-1.1, .75, 3.6], hup: [.45, 1, 0], headOff: [0, .56, .14] }; fL = u < 1.05 ? [-.5, .2, 1, 1.1] : [-.6, .2, -.8, 1.2]; mL = u < 1.05 ? 1 : u < 1.5 ? 1 : 0;
    B = { P: [-.62, 1.32 + (u > 1.5 ? -.03 : .02 * sn(t * 20)), -.95], up: [0, 1, .22], F: [[-.80, .6, -.70], [-.42, .6, -.70]], hl: u < 1.45 ? [[-.40, .55, .05], [.40, .55, .05]] : [[-.3, -.4, .25], [.03, .35, .47]], look: vP }; fB = [0, -.5, -1, u < 1.45 ? 1.45 : .1]; mB = u < 1.45 ? 2 : 4;
    cam = { ro: [-.20, 1.25, 7.5 - .25 * u], ta: [-.24, 1.02, 2.3], foc: 1.72 }; }
  if (sh === 'door2') { meter = t < 12.95 ? 2 : t < 14 ? 2 + 3 * S(t, 12.95, 13.12) : 5 * (1 - S(t, 14, 14.15)); dl = t > 13.15 && t < 14 ? 1 : 0; }
  if (sh === 'gift' || sh === 'mom') {
    const mm = sh === 'mom', g = mm ? 9 : u, jump = mm ? S(u, .12, .3) : 0, hop = mm ? .22 * sn(Math.PI * cl((u - .12) / .35)) : 0, li = S(t, 15.95, 16.45), sq = .03 * Math.abs(sn(t * 7)) * (1 - S(t, 15.2, 15.5)); lid = [li * .75 + (mm ? .9 * S(u, 0, .2) : 0), .10 * sn(t * 9) * li * (mm ? 0 : 1) - (mm ? 1.0 * S(u, 0, .3) : 0), mm ? -.95 * S(u, 0, .35) * 0 : 0, mm ? -1.35 * S(u, 0, .3) : 0]; if (mm) { lid[0] = mix(1.6, -.0, S(u, .15, .55)) * 1 - .87 * S(u, .15, .55); lid[1] = -1.2 * S(u, 0, .4) * (1 - S(u, .4, .6)); lid[3] = -1.45 * S(u, 0, .4); }
    const hy = .97 + li * .75; const bx = -1.02 - .04 * jump, lx = 1.0 + .06 * jump;
    B = { P: [bx, .86 + sq + hop - .10 * (1 - li) * S(t, 15.4, 15.8), 1.62], up: [.16 * (1 - jump) - .16 * jump, 1, .12], fwd: [.75, 0, .75], F: [[bx - .10, hop, 1.50], [bx + .18, hop, 1.80]], look: mm ? [0, 2.2, 2.9] : [.3, 1.25 + li * .3, 3.6] };
    L = { P: [lx, .70 + sq + hop * 1.2 - .05 * (1 - li) * S(t, 15.4, 15.8), 1.66], up: [-.16 * (1 - jump) + .16 * jump, 1, .12], fwd: [-.75, 0, .75], F: [[lx - .16, hop * 1.2, 1.84], [lx + .10, hop * 1.2, 1.52]], look: mm ? [0, 2.2, 3.0] : [-.3, 1.25 + li * .3, 3.6] };
    if (!mm) { const r = S(t, 14.7, 15.2); B.hw = [vm([bx - .2, 1.25, 2.1], [-.64, hy, 2.05], r), vm([bx + .3, 1.35, 2.0], [-.62, hy, 1.45], r)]; L.hw = [vm([lx - .3, 1.10, 2.1], [.62, hy, 2.05], r), vm([lx + .1, 1.10, 2.1], [.64, hy, 1.50], r)]; fB = [.4, -.4, -.4, 1.15]; fL = [-.4, -.4, -.4, 1.2]; mB = mL = 3; if (t > 16.5) { mB = mL = 0; } gk = .9 + .9 * li; } else { B.hl = [[-.42, .42, .25], [.42, .42, .25]]; L.hl = [[-.42, .45, .25], [.42, .45, .25]]; const sk = .02 * sn(t * 45); B.P[0] += sk; L.P[0] -= sk; fB = fL = [0, .5, -1, 1.5]; mB = mL = 2; gk = 1.8 - .7 * S(u, .2, .8); }
    cam = { ro: [mm ? .0 : .25 - .1 * u, mm ? 1.75 : 1.65, mm ? 7.3 - .35 * S(u, 0, .4) : 6.9 - .16 * u], ta: [0, mm ? 1.55 : 1.25, 1.5], foc: mm ? 1.62 : 1.70 };
    if (mm) { cam.ro[0] += .03 * sn(t * 60) * Math.exp(-u * 5); cam.ro[1] += .03 * sn(t * 47) * Math.exp(-u * 5); }
  }
  if (sh === 'mom' || sh === 'run') { const d = sh === 'run' ? S(t, 18.95, 19.45) : 0, r = (sh === 'mom' ? S(t, 16.75, 17.0) + .08 * sn(Math.PI * cl((t - 16.95) / .25)) : 1) - d; const pt = S(t, 17.35, 17.55), sh2 = .04 * sn(t * 22) * pt;
    M = { P: [0, -1.55 + r * 2.62, 1.66], up: [0, 1, .04], hl: [vm([-.44, -.40, .12], [-.44, -.40, .12], 1), vm([.44, -.40, .12], [.80 + sh2, .74, .12], pt)], look: [0, 1.95, 7], F: [[-.1, -2, 1.7], [.1, -2, 1.7]], roll: .05 * sn(t * 9) * pt }; fM = [.7 * sn(t * 3), -.2, 1, 1]; mM = t > 17.2 && t < 18.3 ? (Math.floor(t * 9) % 2 ? 2 : 1) : 1; if (r < .02) M = null; }
  if (sh === 'run') {
    const k = cl(u / 1.05), run = (x, s, d) => { const p = Math.pow(cl((u - d) / 1.0), .85) * 14 - 2.4, z = mix(1.2, -5.75, cl((p + 2.4) / 14)), i = cl(-z / .5, 0, 11.99), y = z > 0 ? 0 : cl(-z * .6 + .15, 0, 3.6), c = p * 1.9, a = sn(c), b = Math.cos(c); return { P: [x, y + .84 * s + .08 * Math.abs(b), z], up: [0, 1, -.38], fwd: [0, 0, -1], F: [[x + .13 * s, y + .05 + .30 * Math.max(0, b), z - .36 * a], [x - .13 * s, y + .05 + .30 * Math.max(0, -b), z + .36 * a]], hl: [[-.36, -.10 - .25 * a, .28 * -a + .1], [.36, -.10 + .25 * a, .28 * a + .1]] }; };
    const tn = S(t, 19.5, 19.62), idle = (q) => q; if (tn < .5) { B = run(-.72, 1, 0); L = run(.72, .8, .05); if (u > 1.03) { B.P[2] = L.P[2] = -5.75; } } else { const s0 = state(0).raw; B = s0.B; L = s0.L; const h = .10 * sn(Math.PI * cl((t - 19.56) / .25)); B = { ...B, P: add(B.P, [0, -h, 0]) }; L = { ...L, P: add(L.P, [0, -h, 0]) }; }
    fB = [0, -.3, .15, 1]; fL = [0, -.3, -.1, 1.1]; cam = { ro: [0, 2.35, 10.6], ta: [0, 2.72, 0], foc: 2.28 };
    if (M) { M.hl[1] = [.80, .74, .12]; M.look = [0, 2.6, 0]; if (u > .45) M.look = [1.5, 1.9, 8]; mM = 0; fM = [0, 0, .4, 1]; } const c = S(t, 19.25, 19.6); const back = 1 - c; lid = [-.87 * back + .9 * sn(Math.PI * c), -.9 * sn(Math.PI * c) * .4, 0, -1.45 * back]; gk = mix(1.1, .9 + .08 * sn(t * Math.PI), c); }
  if (process.env.COVER) { // thumbnail pose: tiptoe, "shh", angry eyes in the gap of the box
    B = { P: [-1.13, .92, 1.75], up: [.10, 1, .10], fwd: [.35, 0, .95], F: [[-1.38, 0, 1.55], [-.98, .10, 1.95]], toe: [[-.2, 0, 1], [.2, -.45, 1]], hw: [[-1.62, 1.98, 2.05], [-.60, 1.62, 2.25]], look: [.1, 1.7, 6.5], roll: -.08 };
    L = { P: [1.12, .72, 1.85], up: [-.10, 1, .08], fwd: [-.35, 0, .95], F: [[.98, .08, 2.05], [1.34, 0, 1.65]], toe: [[-.2, -.45, 1], [.2, 0, 1]], hw: [[.70, 1.32, 2.35], [1.24, 1.50, 2.33]], look: [-.2, 1.5, 6.5], roll: .10 };
    M = { P: [0, -.17, 1.62], up: [0, 1, .02], hl: [[-.3, -.5, .1], [.3, -.5, .1]], look: [0, 1.0, 9], F: [[-.1, -2, 1.7], [.1, -2, 1.7]] }; lid = [.80, .16, 0, -.10]; gk = 1.0; meter = 5;
    fB = [.7, -.35, -.75, 1.35]; mB = 1; fL = [-.8, -.35, -1, 1.35]; mL = 2; fM = [0, .1, 1, 1.1]; vP = VR; cam = { ro: [0, 1.75, 8.1], ta: [0, 2.12, 1.5], foc: 1.80 }; }
  const raw = { B, L }; const cs = [build(B, 1), build(L, .8), M ? build(M, SC[2]) : build(B, 1)], pr = meta(t, cam);
  // overlays
  const Z = (a, b) => { for (let i = 0; i < 3; i++) { const q = ((t * .5 + i / 3) % 1); const p = pr([.55 + .6 * q + .08 * Math.sin(q * 9), 6.3 + 1.2 * q, -7.0]); if (p) ov.push({ k: 'z', x: p[0], y: p[1], s: p[2] * (.18 + .30 * q), a: Math.sin(Math.PI * q) }); } };
  if (['wide', 'run'].includes(sh) || (sh === 'door1' && (t < 5.35)) || (sh === 'door2' && t < 12.95)) Z(); { const p = pr([0, 5.02, -7.28]); if (['wide', 'run', 'door1', 'door2'].includes(sh)) ov.push({ k: 'sign', x: p[0], y: p[1], s: p[2] * .26 }); }
  const pop = (tx, p, a, b, s, c, r) => { if (t >= a && t < b) { const q = pr(p); ov.push({ k: 'pop', tx, x: q[0], y: q[1], s: s * (1 + .5 * Math.exp(-(t - a) * 12)), c, r, a: 1 - S(t, b - .15, b) }); } };
  pop('CREAK!', [-.35, 3.15 - .45, -2.7], 4.47, 5, 150, [255, 60, 50], 8); pop('CLINK!', [-1.05, 1.32, 2.8], 11.8, 12.35, 96, [120, 230, 255], -8);
  if (sh === 'mom' && t > 17.2) { const p = pr([0, 3.12, 1.7]); ov.push({ k: 'bub', tx: 'GO TO BED.', x: 540, y: p[1] - 40, s: 1 + .5 * Math.exp(-(t - 17.2) * 14), tip: p[1] + 60 }); }
  const gp = pr([0, .75 + .3 * cl(lid[0]), 1.7]);
  return { raw, u: { T: t, foc: cam.foc, gk, vA, meter, dl, momOn: M ? 1 : 0 }, v3: { ro: cam.ro, ta: cam.ta, vP }, crk, lid, J: cs.flatMap(c => c.J.flat()), HM: cs.flatMap(c => c.M), SC, BS: cs.flatMap(c => c.B), FA: [...fB, ...fL, ...fM], MO: [mB, mL, mM], meta: { g: gp || [540, 3000, 0], k: gk * (['door1', 'door2'].includes(sh) ? 0 : sh === 'gift' || sh === 'mom' ? 1 : .8), open: process.env.COVER ? .42 : sh === 'gift' ? S(t, 15.95, 16.45) : sh === 'mom' ? 1 - .7 * S(u, .1, .8) : 0, red: sh === 'door2' && meter > 3.5 ? 1 : 0, ov, flash: Math.max(0, 1 - Math.abs(t - 16.72) / .10) } };
}
module.exports = { state };
if (require.main === module) { const o = []; for (let i = 0; i < 600; i++) o.push(state(i / 30).meta); require('fs').writeFileSync(process.argv[2], JSON.stringify(o)); }
