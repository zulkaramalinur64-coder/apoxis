// channel avatar: V=0 cyan band on red sunburst, V=1 New Year version (Santa hat, night blue)
const { add, stand, projector, pack } = require(__dirname + '/../stage3d/rig.js');
function state() {
  const V = +(process.env.V || 0), cam = { ro: [0, 1.72, 4.6], ta: [V ? .04 : -.02, V ? 1.93 : 1.80, 0], foc: V ? 2.45 : 2.75 };
  const c = stand([0, 0, 0], [.10, 0, 1], 1, { up: [.07, 1, .05], hup: [-.10, 1, 0], hw: [[-.34, 1.40, .95], [.42, 1.36, .62]], look: [-.12, 1.74, 6] });
  const pk = pack([c, null, null, null], [1, 1, 1, 1], [{ f: [0, 0, .85, 1.12], m: 3 }, {}, {}, {}]);
  return { u: { T: 0, ro: cam.ro, ta: cam.ta, foc: cam.foc, roll: 0, J: pk.J, HM: pk.HM, SC: [1, 1, 1, 1], BS: pk.BS, FA: pk.FA, MO: pk.MO, BC: [.01, .72, .78, .55, .42, .30, .45, .75, .95, 1, .5, .03], momI: 9, beard: 0, ST: [V, 0, 0, 0], SB: [0, 0, 0, 0], deer: 0, lid: 0, GF: [0, -9, 0, 0], GQ: [0, 0, 0, 0], DG: [0, -9, 0, 0], DR: [0, 0, 0, 0], DH: 0,
    L1: [-1.6, 2.6, 2.0], C1: V ? [.5, .4, .3] : [1.3, .55, .25], L2: [1.6, 1.4, -.6], C2: [.5, 1.6, 2.2], KC: [.80, .78, .82], B0: V ? [.008, .03, .11] : [.17, .002, .008], B1: V ? [.03, .14, .38] : [.62, .03, .02] },
    meta: { g: [540, -3000, 100], k: 0, open: 0, red: 0, ov: [], flash: 0, dark: 0, conf: null, snow: V ? .35 : 0, wind: .05 } };
}
module.exports = { state };
if (require.main === module) require('fs').writeFileSync(process.argv[2], JSON.stringify([state().meta]));
