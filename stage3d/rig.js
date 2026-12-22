// Shared rig for the glossy 3D stickmen: IK, body builder, gaits, projection, uniform packing
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, S = (t, a, b) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), nrm = a => { const l = len(a) || 1; return a.map(v => v / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vm = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
function ik(a, b, l1, l2, pole) { let d = sub(b, a), D = len(d); const m = (l1 + l2) * .995; if (D > m) { b = add(a, d, m / D); d = sub(b, a); D = m; } D = Math.max(D, .05); const x = cl((l1 * l1 - l2 * l2 + D * D) / (2 * D), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), u = nrm(d); let q = sub(pole, u.map(v => v * dot(pole, u))); q = nrm(q); return [add(add(a, u, x), q, h), b]; }
// o: P pelvis, up, fwd, hands [L(-x side),R] world or null, feet, toes dirs, look (target point), roll, headUp
function build(o, s) {
  const up = nrm(o.up || [0, 1, 0]); let f = nrm(o.fwd || [0, 0, 1]); const r = nrm(crs(up, f)); f = crs(r, up);
  const L = (v, c) => add(add(add(c, r, v[0] * s), up, v[1] * s), f, v[2] * s);
  const P = o.P, C = L([0, .58, 0], P), H = add(L(o.headOff || [0, .60, .02], C), [0, 0, 0]);
  const sh = [L([-.20, .02, 0], C), L([.20, .02, 0], C)], J = [P, C, H], A = [], hands = [0, 1].map(i => o.hw && o.hw[i] ? o.hw[i] : L((o.hl && o.hl[i]) || [i ? .35 : -.35, -.55, .15], C));
  for (const i of [0, 1]) { const [e, h] = ik(sh[i], hands[i], .43 * s, .43 * s, add(add(r.map(v => v * (i ? .8 : -.8)), up, -.7), f, -.35)); A.push(e, h); }
  J.push(...A); const feet = o.F || [L([-.16, -.9, 0], P), L([.16, -.9, 0], P)];
  for (const i of [0, 1]) { const an = add(feet[i], [0, .10 * s, 0]); const [k, a] = ik(P, an, .47 * s, .47 * s, add(f, r, i ? .35 : -.35)); const td = nrm((o.toe && o.toe[i]) || [f[0] + (i ? .2 : -.2) * r[0], (o.tp && o.tp[i]) || 0, f[2] + (i ? .2 : -.2) * r[2]]); J.push(k, a, add(a, td, .20 * s)); }
  J.push(...sh); let hf = o.look ? nrm(sub(o.look, H)) : f, hu = nrm(o.hup || up); let hr = nrm(crs(hu, hf)); hu = crs(hf, hr); const R = o.roll || 0; const r2 = add(hr.map(v => v * Math.cos(R)), hu, Math.sin(R)); hu = crs(hf, r2);
  const c = J.reduce((a, b) => add(a, b), [0, 0, 0]).map(v => v / J.length); return { J, M: [...r2, ...hu, ...hf], B: [...c, Math.max(...J.map(j => len(sub(j, c)))) + .55 * s], C, H, s };
}

const rotY = (v, a) => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
// flat-ground gait: pos on the floor, dir unit vector, phase in rad
function gait(pos, dir, ph, s, o = {}) {
  const d = nrm(dir), r = [d[2], 0, -d[0]], a = (o.amp || .36) * s, lf = (o.lift || .26) * s, sn = Math.sin(ph), cs = Math.cos(ph), f = (k, sg) => add(add(add(pos, r, sg * .13 * s), d, a * k * (sg > 0 ? 1 : -1)), [0, 1, 0], lf * Math.max(0, sg > 0 ? cs : -cs));
  const aa = o.arm === undefined ? .30 : o.arm; return { P: add(pos, [0, ((o.h || .85) + .05 * Math.abs(cs)) * s, 0]), up: add([0, 1, 0], d, o.lean === undefined ? .28 : o.lean), fwd: d, F: [f(sn, -1), f(sn, 1)], hl: o.hl || [[-.34, -.12 + aa * .5 * sn, .10 + aa * sn], [.34, -.12 - aa * .5 * sn, .10 - aa * sn]], look: o.look, roll: o.roll || 0 };
}
function stand(pos, fwd, s, o = {}) { const d = nrm(fwd), r = [d[2], 0, -d[0]], w = (o.w || .16) * s; return { P: add(add(pos, [0, (o.h || .90) * s, 0]), r, (o.sh || 0) * s), up: o.up || [0, 1, .03], fwd: d, F: o.F || [add(pos, r, -w), add(pos, r, w)], hl: o.hl || [[-.30, -.56, .12], [.30, -.56, .12]], hw: o.hw, look: o.look, roll: o.roll || 0 }; }
function projector(cam) { const w = nrm(sub(cam.ta, cam.ro)), u = nrm(crs(w, [0, 1, 0])), v = crs(u, w), R = cam.roll || 0, c = Math.cos(R), s = Math.sin(R); return p => { const d = sub(p, cam.ro), z = dot(d, w); if (z < .2) return null; const k = 1080 * cam.foc / z, x = dot(d, u), y = dot(d, v); return [540 + k * x, 960 - k * y, k]; }; }
const HID = { J: Array(15).fill([0, -50, 0]), M: [1, 0, 0, 0, 1, 0, 0, 0, 1], B: [0, -50, 0, -1] };
function pack(chars, SC, face) { const cs = [0, 1, 2, 3].map(i => chars[i] ? build(chars[i], SC[i]) : HID); return { cs, J: cs.flatMap(c => c.J.flat()), HM: cs.flatMap(c => c.M), BS: cs.flatMap(c => c.B), FA: [0, 1, 2, 3].flatMap(i => (face[i] && face[i].f) || [0, 0, 0, 1]), MO: [0, 1, 2, 3].map(i => (face[i] && face[i].m) || 0) }; }
module.exports = { cl, mix, S, add, sub, dot, len, nrm, crs, vm, ik, build, gait, stand, projector, pack, rotY };
