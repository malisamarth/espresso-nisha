// The 3D version. The game itself (game.js) is unchanged: this draws 3D rooms behind it and
// follows the positions, faces and states the game already puts on the page.
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const app = document.querySelector('#app'), $ = s => document.querySelector(s);
const INK3 = '#17101a', OX = '#7a1726', WINE = '#a32a3d', WOOD = '#7d3a22', DARK = '#552015', NAVY = '#02315c', BLUSH = '#ffecef', PINK = '#f9c3cb', ROSE = '#e58a9b', BUTTER = '#ffcf6b';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- materials: three flat tones and a thick ink outline ---------- */
const ramp = new T.DataTexture(new Uint8Array([120, 120, 120, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 3, 1); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
const toon = o => new T.MeshToonMaterial({ gradientMap: ramp, ...o });
const PAINT = toon({ vertexColors: true }), INKM = new T.MeshBasicMaterial({ color: INK3, side: T.BackSide });
// Nisha gets gentler shadows than the furniture.
const softRamp = new T.DataTexture(new Uint8Array([205, 205, 205, 255, 236, 236, 236, 255, 255, 255, 255, 255]), 3, 1); softRamp.minFilter = softRamp.magFilter = T.NearestFilter; softRamp.needsUpdate = true;
const SOFT = new T.MeshToonMaterial({ gradientMap: softRamp, vertexColors: true }), SHARED = new Set([PAINT, INKM, SOFT]);
const flat = (c, o) => new T.MeshBasicMaterial({ color: c, ...o });

// Collects many shapes into one coloured mesh plus one outline mesh, so a whole person is two draws.
class Kit {
  constructor(line = .022) { this.line = line; this.p = []; this.n = []; this.c = []; this.h = []; }
  add(geo, color, x = 0, y = 0, z = 0, { r = [0, 0, 0], s = [1, 1, 1], line = this.line, order = 'XYZ' } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...r, order)), new T.Vector3(...s)));
    const P = g.attributes.position.array, N = g.attributes.normal.array, col = new T.Color(color), at = new Map();
    for (let i = 0; i < P.length; i += 3) {
      this.p.push(P[i], P[i + 1], P[i + 2]); this.n.push(N[i], N[i + 1], N[i + 2]); this.c.push(col.r, col.g, col.b);
      if (!line) continue;
      const k = Math.round(P[i] * 4e3) + ',' + Math.round(P[i + 1] * 4e3) + ',' + Math.round(P[i + 2] * 4e3), e = at.get(k) || at.set(k, []).get(k);
      if (!e.some(v => v[0] * N[i] + v[1] * N[i + 1] + v[2] * N[i + 2] > .995)) e.push([N[i], N[i + 1], N[i + 2]]);
      P.k = P.k || []; P.k.push(k);
    }
    if (line) {
      for (const [k, e] of at) { const v = [0, 1, 2].map(a => e.reduce((q, n) => q + n[a], 0)), l = Math.hypot(...v) || 1, u = v.map(a => a / l), d = Math.max(.5, Math.min(...e.map(n => n[0] * u[0] + n[1] * u[1] + n[2] * u[2]))); at.set(k, u.map(a => a * line / d)); }
      for (let i = 0; i < P.length; i += 3) { const d = at.get(P.k[i / 3]); this.h.push(P[i] + d[0], P[i + 1] + d[1], P[i + 2] + d[2]); }
    }
    return this;
  }
  box(w, h, d, x, y, z, c, o) { return this.add(new T.BoxGeometry(w, h, d), c, x, y, z, o); }
  rbox(w, h, d, rad, x, y, z, c, o) { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + rad, -b); s.lineTo(a - rad, -b); s.quadraticCurveTo(a, -b, a, -b + rad); s.lineTo(a, b - rad); s.quadraticCurveTo(a, b, a - rad, b); s.lineTo(-a + rad, b); s.quadraticCurveTo(-a, b, -a, b - rad); s.lineTo(-a, -b + rad); s.quadraticCurveTo(-a, -b, -a + rad, -b); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, -d / 2); return this.add(g, c, x, y, z, o); }
  ball(a, b, d, x, y, z, c, o = {}) { return this.add(new T.SphereGeometry(1, o.seg || 20, o.seg ? o.seg - 4 : 14), c, x, y, z, { ...o, s: [a, b, d] }); }
  cyl(r1, r2, h, x, y, z, c, o) { return this.add(new T.CylinderGeometry(r1, r2, h, 18), c, x, y, z, o); }
  pill(rad, len, x, y, z, c, o) { return this.add(new T.CapsuleGeometry(rad, len, 5, 12), c, x, y, z, o); }
  ring(rad, t, x, y, z, c, o) { return this.add(new T.TorusGeometry(rad, t, 6, 22), c, x, y, z, o); }
  tube(pts, rad, c, o) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 22, rad, 7), c, 0, 0, 0, o); }
  done(shadow = true, paint = PAINT) {
    const out = new T.Group(), g = new T.BufferGeometry(), set = (g, k, a) => g.setAttribute(k, new T.Float32BufferAttribute(a, 3));
    set(g, 'position', this.p); set(g, 'normal', this.n); set(g, 'color', this.c);
    const m = new T.Mesh(g, paint); m.castShadow = m.receiveShadow = shadow; out.add(m);
    if (this.h.length) { const h = new T.BufferGeometry(); set(h, 'position', this.h); out.add(new T.Mesh(h, INKM)); }
    return out;
  }
}
const starGeo = (() => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .48 : 1, a = Math.PI / 2 + i * Math.PI / 5; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false }); })();
const picture = (w, h, draw, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };

/* ---------- people (1 unit = 100 of the drawn ones), feet at 0, looking at you ---------- */
const HEAD = [.41, .34, .36], HY = .83;
const onFace = (x, y, out = 1) => { const u = x / HEAD[0], v = y / HEAD[1]; return HEAD[2] * Math.sqrt(Math.max(0, 1 - u * u - v * v)) * out; };
function hairCap(k, c, by = 1.07, [rx, ry, rz] = HEAD, y = HY, fringe = 5) {
  k.add(new T.SphereGeometry(1, 24, 12, 0, 6.2832, 0, 1.5), c, 0, y + ry * .06, -rz * .04, { s: [rx * by, ry * by, rz * by], r: [-.42, 0, 0] });
  // pointed locks that hang from the hairline and hug the forehead
  for (let i = 0; i < fringe; i++) { const a = (i / (fringe - 1) - .5) * 2.3, len = ry * (.62 + (i % 2) * .14 + Math.abs(a) * .16), v = .52 - Math.abs(a) * .1, q = Math.sqrt(1 - v * v) * by * .985; k.add(new T.ConeGeometry(rx * 2.5 / fringe * .62, len, 10), c, Math.sin(a) * rx * q, y + ry * v - len * .12, Math.cos(a) * rz * q, { r: [Math.PI - .42, a, 0], order: 'YXZ', s: [1, 1, .42], line: k.line * .6 }); }
}
const HAIR3 = {
  short: (k, c) => hairCap(k, c),
  bob: (k, c) => { k.ball(.45, .4, .36, 0, .76, -.12, c); hairCap(k, c); },
  long: (k, c) => { k.ball(.45, .4, .34, 0, .78, -.13, c); k.pill(.3, .32, 0, .5, -.24, c, { s: [1.25, 1, .6] }); hairCap(k, c); },
  bun: (k, c) => { hairCap(k, c); k.ball(.15, .14, .15, 0, 1.25, -.08, c); },
  pony: (k, c) => { hairCap(k, c); k.pill(.12, .3, .16, .74, -.44, c, { r: [-.35, 0, .2] }); },
  curls: (k, c) => { k.ball(.43, .36, .34, 0, .88, -.1, c); for (let i = 0; i < 13; i++) { const a = i / 12 * Math.PI * 1.5 - Math.PI * .25; k.ball(.145, .145, .145, Math.cos(a) * .41, .88 + Math.sin(a) * .33, i % 2 ? .06 : -.06, c, { seg: 12 }); } for (let i = 0; i < 5; i++) k.ball(.13, .12, .12, (i - 2) * .145, 1.08 - Math.abs(i - 2) * .035, .25, c, { seg: 12 }); },
  hijab: (k, c) => { k.ball(.46, .42, .4, 0, .85, -.085, c); k.add(new T.CylinderGeometry(.2, .36, .26, 20), c, 0, .49, -.02, { s: [1, 1, .85] }); k.ring(.35, .05, 0, .83, .17, c, { s: [1.03, .9, 1], line: .014 }); },
  beanie: (k, c) => { k.ball(.43, .32, .32, 0, .76, -.13, '#3a2320'); k.add(new T.SphereGeometry(1, 24, 10, 0, 6.2832, 0, 1.5), c, 0, .92, -.02, { s: [.43, .35, .39], r: [-.12, 0, 0] }); k.ring(.4, .055, 0, .95, -.02, c, { r: [1.45, 0, 0], s: [1.02, .93, 1.2] }); k.ball(.085, .085, .085, 0, 1.31, -.05, '#ffffff'); },
  bald: (k, c) => { k.ball(.1, .11, .12, -.4, .83, -.07, c); k.ball(.1, .11, .12, .4, .83, -.07, c); for (const s of [-1, 1]) k.ball(.12, .05, .05, s * .09, .7, .36, c, { r: [0, 0, -s * .25] }); },
};
function person3(l, book) {
  const k = new Kit(), g = new T.Group(), skin = l.skin;
  for (const s of [-1, 1]) {
    k.cyl(.075, .08, .16, s * .1, .1, 0, l.pants || '#2a2230'); k.ball(.1, .06, .14, s * .1, .045, .04, l.shoe || OX);
    book ? k.pill(.062, .2, s * .2, .36, .13, l.top, { r: [-1, 0, s * -.35] }) : k.pill(.068, .2, s * .27, .34, .02, l.top, { r: [0, 0, s * .3] });
  }
  k.cyl(.17, .26, .4, 0, .34, 0, l.top).cyl(.262, .268, .06, 0, .175, 0, l.trim || '#fff', { line: .012 });
  k.ball(...HEAD, 0, HY, 0, skin); HAIR3[l.style](k, l.hair);
  for (const s of [-1, 1]) k.ball(.06, .035, .015, s * .25, HY - .12, onFace(.25, -.12) + .004, '#ff9dac', { line: 0 });
  if (l.glasses) { for (const s of [-1, 1]) k.ring(.1, .014, s * .135, HY - .03, .37, INK3, { line: 0, r: [0, s * .22, 0] }); k.box(.07, .018, .02, 0, HY - .02, .385, INK3, { line: 0 }); }
  if (book) for (const s of [-1, 1]) k.box(.22, .26, .025, s * .105, .42, .33, OX, { r: [-.45, s * -.28, 0] }).box(.19, .23, .02, s * .1, .425, .318, '#fff', { r: [-.45, s * -.28, 0], line: 0 });
  g.add(k.done());
  const e = new Kit(0); for (const s of [-1, 1]) e.ball(.048, .068, .022, s * .135, 0, onFace(.135, -.03) + .008, INK3).ball(.017, .018, .01, s * .135 + .012, .027, onFace(.135, 0) + .03, '#fff'); const eyes = e.done(false); eyes.position.y = HY - .035; g.add(eyes);
  const mz = onFace(0, -.17) + .012, mouth = { n: new Kit(0).box(.07, .018, .02, 0, HY - .16, mz, INK3), happy: new Kit(.012).add(new T.CircleGeometry(.07, 14, Math.PI, Math.PI), OX, 0, HY - .135, mz + .012, { r: [.35, 0, 0], line: 0 }).tube([[-.075, HY - .133, mz], [0, HY - .13, mz + .015], [.075, HY - .133, mz]], .009, INK3, { line: 0 }), cross: new Kit(0).tube([[-.06, HY - .18, mz], [0, HY - .145, mz + .012], [.06, HY - .18, mz]], .011, INK3) };
  for (const s of [-1, 1]) mouth.cross.box(.13, .022, .02, s * .14, HY + .07, onFace(.14, .07) + .012, INK3, { r: [0, 0, s * .35] });
  for (const m in mouth) { mouth[m] = mouth[m].done(false); g.add(mouth[m]); }
  g.userData = { eyes, mouth, seed: Math.random() * 9 };
  return g;
}

/* ---------- Nisha, from her portrait (about 4 units tall) ---------- */
const PLAID = () => picture(128, 128, c => { c.fillStyle = '#0b4f8c'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#053a6b'; c.fillRect(0, 0, 128, 30); c.fillRect(0, 0, 30, 128); c.strokeStyle = '#7fb2dc'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 78); c.lineTo(128, 78); c.moveTo(78, 0); c.lineTo(78, 128); c.stroke(); }, 6, 2);
// Her face is painted, then wrapped onto the front of the head. look: open, shut (a blink) or glad.
const FACE = { phi: 1.15, top: 1.2, tall: 1.15 };
const face = look => picture(1024, 512, c => {
  const oval = (x, y, a, b, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
  c.lineCap = c.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const x = 512 + s * 196, y = 205;
    const g = c.createRadialGradient(x + s * 70, y + 118, 4, x + s * 70, y + 118, 74); g.addColorStop(0, '#ff8fa6dd'); g.addColorStop(.55, '#ff9fb299'); g.addColorStop(1, '#ffb3c100'); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
    c.strokeStyle = '#2a0f14';
    if (look === 'open') {
      oval(x, y, 68, 90, '#2a0f14'); oval(x, y + 5, 58, 79, '#8c1c2e');
      c.save(); c.beginPath(); c.ellipse(x, y + 5, 58, 79, 0, 0, 7); c.clip(); const i = c.createLinearGradient(0, y - 75, 0, y + 85); i.addColorStop(0, '#4d0c19'); i.addColorStop(.45, '#94203a'); i.addColorStop(1, '#f0788c'); c.fillStyle = i; c.fillRect(x - 70, y - 90, 140, 190); oval(x, y + 2, 27, 38, '#380810'); oval(x, y + 62, 34, 17, '#ffb3bfaa'); c.restore();
      oval(x - 20, y - 34, 23, 27, '#fff'); oval(x + 23, y + 30, 11, 13, '#fff'); oval(x - 24, y + 34, 5, 6, '#ffffffcc');
      c.lineWidth = 15; c.beginPath(); c.ellipse(x, y + 4, 69, 92, 0, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); c.lineWidth = 11; c.beginPath(); c.moveTo(x + s * 58, y - 46); c.quadraticCurveTo(x + s * 76, y - 54, x + s * 88, y - 72); c.stroke();
    } else { c.lineWidth = 16; c.beginPath(); if (look === 'glad') c.ellipse(x, y + 42, 58, 62, 0, Math.PI * 1.08, Math.PI * 1.92); else c.ellipse(x, y - 8, 58, 40, 0, Math.PI * .08, Math.PI * .92); c.stroke(); }
    c.strokeStyle = '#6b3020'; c.lineWidth = 9; c.beginPath(); c.ellipse(x - s * 4, y - 92, 40, 20, 0, Math.PI * 1.2, Math.PI * 1.8); c.stroke();
  }
  c.strokeStyle = '#4a1220'; c.lineWidth = 9;
  if (look === 'glad') { c.fillStyle = '#a32a3d'; c.beginPath(); c.moveTo(474, 318); c.quadraticCurveTo(512, 332, 550, 318); c.quadraticCurveTo(544, 374, 512, 374); c.quadraticCurveTo(480, 374, 474, 318); c.fill(); c.save(); c.clip(); oval(512, 372, 24, 16, '#ff9fae'); c.restore(); c.stroke(); }
  else { c.beginPath(); c.moveTo(482, 322); c.quadraticCurveTo(497, 345, 512, 327); c.quadraticCurveTo(527, 345, 542, 322); c.stroke(); }
});
// A tube that swells and tapers, for pigtails.
function swell(pts, rad) { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), N = 30, R = 14, g = new T.TubeGeometry(c, N, 1, R), P = g.attributes.position; for (let i = 0; i <= N; i++) { const o = c.getPointAt(i / N), r = rad(i / N); for (let j = 0; j <= R; j++) { const k = i * (R + 1) + j; P.setXYZ(k, o.x + (P.getX(k) - o.x) * r, o.y + (P.getY(k) - o.y) * r, o.z + (P.getZ(k) - o.z) * r); } } return g; }
function nisha3() {
  const g = new T.Group(), L = .036, k = new Kit(L), SK = '#fff0ef', H = [1.3, 1.1, 1.12], y = 2.45, HR = '#6b2d1a', made = q => q.done(true, SOFT);
  for (const s of [-1, 1]) {
    k.cyl(.15, .15, .4, s * .22, .36, 0, SK); k.ball(.22, .17, .3, s * .235, .17, .07, '#3a3742'); k.ball(.225, .06, .305, s * .235, .07, .07, '#fff', { line: .02 }); k.box(.16, .03, .12, s * .235, .315, .17, '#fff', { r: [.5, 0, 0], line: 0 });
    k.pill(.115, .36, s * .56, 1.06, .1, SK, { r: [-.25, 0, s * .5] });
    k.ball(.36, .36, .2, s * .93, y + .84, -.1, SK, { r: [0, 0, -s * .5] }); k.ball(.21, .21, .09, s * .94, y + .84, .07, '#ffc2cc', { r: [0, 0, -s * .5], line: 0 });
  }
  k.cyl(.43, .47, .24, 0, .64, 0, '#2c2833').cyl(.3, .38, .2, 0, 1.44, 0, SK);
  k.ball(...H, 0, y, 0, SK, { seg: 36 }); k.ball(1.3, 1.02, .95, 0, y + .06, -.3, HR, { seg: 30 });
  k.add(new T.SphereGeometry(1, 36, 16, 0, 6.2832, 0, 1.42), HR, 0, y + .07, -.05, { s: [H[0] * 1.06, H[1] * 1.07, H[2] * 1.07], r: [-.5, 0, 0] });
  // a soft fringe: rounded locks, longest at the sides
  [[-1.12, .78, .3], [-.78, .6, .33], [-.4, .5, .33], [0, .54, .32], [.4, .46, .33], [.78, .6, .33], [1.12, .78, .3]].forEach(([a, len, w]) => { const v = .6 - Math.abs(a) * .14, q = Math.sqrt(1 - v * v) * 1.045; k.add(new T.LatheGeometry(new T.SplineCurve([[.001, -.5], [.42, -.26], [.86, .08], [.95, .3], [.6, .55], [.001, .66]].map(p => new T.Vector2(p[0] * w, p[1] * len))).getPoints(20), 18), HR, Math.sin(a) * H[0] * q, y + H[1] * v - len * .16, Math.cos(a) * H[2] * q, { r: [-.42, a, 0], order: 'YXZ', s: [1, 1, .34], line: L * .6 }); });
  const shine = Array.from({ length: 9 }, (_, i) => { const a = -.95 + i * .095, v = .82 + Math.sin(i / 8 * Math.PI) * .1; return [Math.sin(a) * Math.cos(v) * H[0] * 1.07, y + .07 + Math.sin(v) * H[1] * 1.08, -.04 + Math.cos(a) * Math.cos(v) * H[2] * 1.08]; }); k.add(swell(shine, p => .012 + Math.sin(p * Math.PI) * .035), '#c07f63', 0, 0, 0, { line: 0 });
  g.add(made(k));
  const top = new T.Mesh(new T.CylinderGeometry(.37, .47, .64, 28), new T.MeshToonMaterial({ map: PLAID(), gradientMap: softRamp })); top.position.y = 1.06; top.castShadow = true; g.add(top, new Kit(L).cyl(.37, .47, .64, 0, 1.06, 0, NAVY).done().children[1]);
  const looks = { open: face('open'), shut: face('shut'), glad: face('glad') }, skin = new T.Mesh(new T.SphereGeometry(1, 40, 24, Math.PI / 2 - FACE.phi, FACE.phi * 2, FACE.top, FACE.tall), flat('#fff', { map: looks.open, transparent: true, depthWrite: false }));
  skin.scale.set(H[0] * 1.008, H[1] * 1.008, H[2] * 1.008); skin.position.y = y; g.add(skin);
  const tails = [-1, 1].map(s => { const t = new Kit(L), o = new T.Group(); t.add(swell([[0, 0, 0], [s * .3, -.18, .02], [s * .44, -.66, .06], [s * .34, -1.12, .12], [s * .08, -1.34, .18], [s * -.02, -1.2, .22]], p => .1 + Math.sin(Math.min(1, p * 1.18) ** .8 * Math.PI) * .25 * (1 - p * .25) - p * .08), HR); for (const q of [-1, 1]) t.ball(.25, .165, .09, q * .21, .07, .17, '#fff', { r: [0, 0, q * .5], line: .03 }); t.ball(.09, .09, .09, 0, .03, .23, '#ffdfe4', { line: .024 }); o.add(made(t)); o.position.set(s * 1.25, y - .34, .22); g.add(o); return o; });
  const pom = new T.Group(); pom.add(made(new Kit(L).tube([[0, 0, 0], [.16, .25, 0], [.02, .5, 0], [-.22, .48, 0]], .032, INK3, { line: 0 }).ball(.23, .23, .23, -.42, .55, 0, '#ffe1e6'))); pom.position.set(.05, y + 1.12, 0); g.add(pom);
  g.userData = { seed: 2, tails, pom, skin, looks, show(n) { if (skin.material.map !== looks[n]) { skin.material.map = looks[n]; } } };
  return g;
}

/* ---------- furniture ---------- */
function chair3() { const k = new Kit(); k.rbox(.72, .98, .2, .22, 0, .58, -.2, OX).rbox(.8, .3, .5, .07, 0, .24, .08, WINE).box(.56, .1, .46, 0, .42, .1, '#b93a4e'); for (const s of [-1, 1]) k.rbox(.18, .5, .56, .08, s * .42, .33, .08, WINE).cyl(.035, .03, .12, s * .38, .04, .28, DARK); return k.done(); }
function oven3(c) { const k = new Kit(); k.rbox(.92, .8, .6, .1, 0, .4, 0, c).box(.92, .025, .02, 0, .6, .31, INK3, { line: 0 }); for (const x of [-.3, -.14]) k.cyl(.05, .05, .05, x, .7, .32, '#fff', { r: [1.57, 0, 0] }); k.box(.28, .08, .03, .2, .7, .31, INK3, { line: 0 }); k.pill(.022, .46, 0, .53, .36, '#dfe6ee', { r: [0, 0, 1.57] }); const g = k.done(), glass = new T.Mesh(new T.PlaneGeometry(.7, .36), flat('#2a1512')); glass.position.set(0, .28, .315); g.add(glass); g.userData.glass = glass; return g; }
function machine3() { const k = new Kit(); k.rbox(.84, .26, .56, .08, 0, .7, 0, '#0b4a80').box(.66, .42, .3, 0, .38, -.12, NAVY).box(.86, .1, .6, 0, .07, .02, '#dfe6ee').cyl(.055, .055, .05, -.24, .71, .3, '#fff', { r: [1.57, 0, 0] }).cyl(.13, .15, .07, 0, .54, .14, '#dfe6ee').pill(.03, .2, .2, .53, .2, DARK, { r: [0, 0, 1.57] }); for (const s of [-1, 0, 1]) k.cyl(.08, .06, .1, s * .22, .9, 0, BLUSH); const g = k.done(), glass = new T.Mesh(new T.BoxGeometry(.2, .04, .03), flat('#8c7480')); glass.position.set(.16, .72, .3); const pour = new Kit(0); for (const s of [-1, 1]) pour.cyl(.018, .018, .34, s * .05, .33, .14, '#6b2a14'); const p = pour.done(false); g.add(glass, p); g.userData = { glass, pour: p }; return g; }
function cat3() { const k = new Kit(.02), C = '#f5e3d2', B = '#c98a5c'; k.ball(.2, .17, .15, .03, .16, 0, C).ball(.15, .13, .13, -.1, .37, .04, C); for (const s of [-1, 1]) k.add(new T.ConeGeometry(.055, .11, 4), B, -.1 + s * .085, .5, .03, { r: [0, 0, -s * .2] }).ball(.014, .02, .01, -.1 + s * .05, .385, .168, INK3, { line: 0 }); k.ball(.018, .012, .01, -.1, .35, .175, '#e58a9b', { line: 0 }); k.tube([[.18, .1, .06], [.32, .06, .1], [.35, -.1, .12], [.28, -.2, .12]], .032, B); return k.done(); }

/* ---------- rooms: w is always 3.75, floor at 0, front edge at z 0 ---------- */
const W = 3.75, EYE = 5;
const SHELF = ['#7a1726', '#f9c3cb', '#e58a9b', '#ffecef', '#c9543f', '#2f6ea8', '#ffcf6b', '#a32a3d'];
function shell(sc, r, wall, floor, top, W = 3.75, sides = true) {
  const add = (geo, m, x, y, z, ry = 0, rx = 0) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); q.receiveShadow = true; sc.add(q); return q; };
  add(new T.PlaneGeometry(W, top), wall(W, top), 0, top / 2, -r.D); if (sides) for (const s of [-1, 1]) add(new T.PlaneGeometry(r.D, top), wall(r.D, top), s * W / 2, top / 2, -r.D / 2, -s * Math.PI / 2);
  add(new T.PlaneGeometry(W, r.D), floor(W, r.D), 0, 0, -r.D / 2, 0, -Math.PI / 2);
  const k = new Kit(0); for (const s of [-1, 1]) k.box(.035, top, .035, s * W / 2, top / 2, -r.D, INK3).box(.035, .035, r.D, s * W / 2, .01, -r.D / 2, INK3); k.box(W, .035, .035, 0, .01, -r.D, INK3); sc.add(k.done(false));
}
const drops = (sc, n, x, y, w, h, z, top) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.BoxGeometry(.014, .14, .01), flat('#dff0ff')); m.rotation.z = -.25; m.userData = { x: x - w / 2 + (i * .37 % 1) * w, o: i * .61 % 1, y, h, z, top }; g.add(m); } sc.add(g); return g; };

// Outside the window: the sea, the Sea Link, the Gateway of India, and a black and yellow taxi.
function mumbai(r, sc, night, ww, wh, sill, z) {
  const g = new T.Group(), rect = (w, h, x, y, d, c, to = g, a = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), flat(c)); m.position.set(x, y, z + d); m.rotation.z = a; to.add(m); return m; }, line = (x1, y1, x2, y2, t, d, c) => rect(Math.hypot(x2 - x1, y2 - y1), t, (x1 + x2) / 2, (y1 + y2) / 2, d, c, g, Math.atan2(y2 - y1, x2 - x1));
  const base = sill + wh * .17, rad = ww / 2;
  [.1, .2, .13, .26, .16, .3, .2, .24, .12, .18].forEach((h, i) => rect(ww / 10 + .004, h * wh, -rad + ww / 10 * (i + .5), base + h * wh / 2, .014, '#1d4f7d'));
  rect(ww, wh * .17, 0, sill + wh * .085, .016, '#3f86b0'); for (let i = 0; i < 5; i++) rect(ww * .13, .007, -rad * .7 + i * ww * .18, sill + wh * (.11 + i % 2 * .035), .017, '#9fd0e6');
  const tx = -rad * .62, ty = base + wh * .36; line(-rad, base + .01, 0, base + .01, .014, .02, '#f2f7fa'); for (const q of [-1, 1]) { line(tx + q * .045, base - .02, tx, ty, .016, .021, '#f2f7fa'); for (let i = 1; i < 5; i++) line(tx, ty - i * .012, tx + q * i * rad * .1, base + .015, .005, .02, '#f2f7fa'); }
  const gw = ww * .31, gh = wh * .3, gx = rad * .6, gate = (o, c, d) => { const s = new T.Shape(), a = gw / 2 + o, t = gh + o, n = gw * .15 - o; s.moveTo(-a, -o); s.lineTo(-a, t); s.lineTo(a, t); s.lineTo(a, -o); s.lineTo(n, -o); s.lineTo(n, gh * .45); s.absarc(0, gh * .45, n, 0, Math.PI); s.lineTo(-n, -o); const m = new T.Mesh(new T.ShapeGeometry(s, 10), flat(c)); m.position.set(gx, base - .02, z + d); g.add(m); };
  const tower = (o, c, d) => [-.44, -.2, .2, .44].forEach(q => { rect(gw * .1 + o * 2, gh * .26 + o * 2, gx + q * gw, base - .02 + gh * 1.1, d, c); const m = new T.Mesh(new T.CircleGeometry(gw * .07 + o, 10), flat(c)); m.position.set(gx + q * gw, base - .02 + gh * 1.25, z + d); g.add(m); });
  tower(.012, INK3, .022); gate(.012, INK3, .0225); tower(0, '#dcab78', .023); gate(0, '#dcab78', .0235); rect(gw, .012, gx, base - .02 + gh * .82, .024, '#a87445'); for (const q of [-1, 1]) rect(gw * .1, gh * .3, gx + q * gw * .34, base - .02 + gh * .32, .024, '#a87445');
  rect(ww, wh * .065, 0, sill + wh * .032, .026, '#4a4552'); sc.add(g);
  // the lights along Marine Drive come on at night
  for (let i = 0; i < 15; i++) { const m = new T.Mesh(new T.CircleGeometry(.011, 8), flat('#ffdf8a')); m.position.set(-rad + ww * (i + .5) / 15, sill + wh * (.085 + Math.sin(i / 14 * Math.PI) * .035), z + .027); night.add(m); }
  const edge = [new T.Plane(new T.Vector3(1, 0, 0), rad), new T.Plane(new T.Vector3(-1, 0, 0), rad)], cab = new T.Group(), part = (geo, c, x, y, d) => { const m = new T.Mesh(geo, flat(c, { clippingPlanes: edge })); m.position.set(x, y, d); cab.add(m); };
  part(new T.PlaneGeometry(.215, .075), INK3, 0, .045, 0); part(new T.PlaneGeometry(.125, .065), INK3, -.005, .1, 0); part(new T.PlaneGeometry(.195, .055), '#26222b', 0, .045, .001); part(new T.PlaneGeometry(.105, .05), '#ffcf3f', -.005, .1, .001); for (const q of [-1, 1]) { part(new T.PlaneGeometry(.04, .03), '#cfe9f5', -.005 + q * .024, .095, .002); part(new T.CircleGeometry(.025, 12), INK3, q * .06, .015, .002); part(new T.CircleGeometry(.011, 10), '#cfc8cf', q * .06, .015, .003); } part(new T.CircleGeometry(.01, 8), '#fff3b8', .093, .05, .002);
  cab.scale.setScalar(ww); cab.position.set(0, sill + wh * .012, z + .03); sc.add(cab); r.cab = { o: cab, far: rad + .2 };
}

function buildLoft(r, sc) {
  const top = r.top, z = -r.D, by = {}, add = (n, o) => { sc.add(o); (by[n] = by[n] || []).push(o); return o; };
  shell(sc, r, (w, h) => toon({ map: picture(64, 64, c => { c.fillStyle = '#0d4678'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#125085'; c.fillRect(0, 0, 18, 64); }, w * 2.6, 1) }), (w, d) => toon({ map: picture(128, 128, c => { c.fillStyle = '#8a4327'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#7d3a22'; c.fillRect(0, 64, 128, 64); c.fillStyle = '#4a1c12'; c.fillRect(0, 0, 128, 5); c.fillRect(0, 64, 128, 5); c.fillRect(20, 0, 4, 64); c.fillRect(84, 64, 4, 64); }, w * .7, d * 1.6) }), top);
  // the arched window
  const ww = W * .29, wh = Math.min(top * .66, ww * 1.45), sill = Math.min(top * (top > 3 ? .5 : .3), top - wh - .05), rad = ww / 2, sy = sill + wh - rad, arch = x => sy + Math.sqrt(Math.max(0, rad * rad - x * x));
  const s = new T.Shape(); s.moveTo(-rad, sill); s.lineTo(rad, sill); s.lineTo(rad, sy); s.absarc(0, sy, rad, 0, Math.PI); s.lineTo(-rad, sill);
  const sky = new T.Mesh(new T.ShapeGeometry(s, 20), flat('#bfe0f2')); sky.position.z = z + .01; sc.add(sky); r.sky = sky.material;
  const moon = new T.Group(); moon.add(new T.Mesh(new T.CircleGeometry(.1, 20), flat('#fff3cf'))); moon.children[0].position.set(rad * .45, sy + rad * .3, z + .02); [[-.6, .1], [-.3, .5], [.1, -.1], [-.7, -.3]].forEach(([a, b]) => { const q = new T.Mesh(new T.CircleGeometry(.014, 8), flat('#fff')); q.position.set(a * rad, sy + b * rad, z + .02); moon.add(q); }); sc.add(moon); r.moon = moon;
  const k = new Kit(.02); mumbai(r, sc, moon, ww, wh, sill, z);
  k.tube(Array.from({ length: 15 }, (_, i) => { const a = Math.PI * i / 14; return [Math.cos(a) * rad, sy + Math.sin(a) * rad, z + .05]; }), .03, WOOD); for (const q of [-1, 1]) k.box(.06, sy - sill, .07, q * rad, (sy + sill) / 2, z + .05, WOOD);
  k.box(.035, wh, .05, 0, sill + wh / 2, z + .05, WOOD, { line: .01 }).box(ww, .035, .05, 0, sill + wh * .48, z + .05, WOOD, { line: .01 }).box(ww + .25, .07, .26, 0, sill - .03, z + .13, WOOD);
  for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) k.pill(.06, Math.max(.1, wh * .86), q * (rad + .03 + i * .075), sill + wh * .5, z + .12 + i % 2 * .03, WINE, { r: [0, 0, q * .03] }); k.ball(.15, .05, .08, q * (rad + .1), sill + wh * .34, z + .16, BUTTER); }
  k.add(new T.CylinderGeometry(1.15, 1.15, .02, 40), ROSE, 0, .012, -r.D * .5, { s: [1, 1, r.D * .36] }).add(new T.CylinderGeometry(1, 1, .02, 40), '#f3aab8', 0, .02, -r.D * .5, { s: [1, 1, r.D * .31], line: 0 });
  // bookshelves, full of little books
  const sw = W / 2 - rad - .33, rows = Math.max(3, Math.round(top / .44)), rh = top / rows, n = rows * 2 * Math.floor(sw / .075), bk = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), toon({}), n), bl = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), INKM, n), m = new T.Matrix4(), c = new T.Color(); let j = 0, seed = 77; const rd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const q of [-1, 1]) { const cx = q * (W / 2 - sw / 2 - .02); k.box(sw, top, .03, cx, top / 2, z + .03, '#3a140d', { line: 0 }); for (const e of [-1, 1]) k.box(.05, top, .26, cx + e * sw / 2, top / 2, z + .14, WOOD, { line: .012 });
    for (let i = 0; i < rows; i++) { const y = i * rh; k.box(sw, .045, .27, cx, y + .03, z + .14, WOOD, { line: .012 }); for (let x = -sw / 2 + .07; x < sw / 2 - .06;) { const w = .05 + rd() * .035, h = rh * (.5 + rd() * .3); if (rd() > .1 && j < n) { const px = cx + x + w / 2, d = .17 + rd() * .03; bk.setMatrixAt(j, m.makeScale(w * .86, h, d).setPosition(px, y + .05 + h / 2, z + .14)); bl.setMatrixAt(j, m.makeScale(w * .86 + .018, h + .018, d + .018).setPosition(px, y + .05 + h / 2, z + .14)); bk.setColorAt(j, c.set(SHELF[rd() * 8 | 0])); j++; } x += w; } } }
  bk.count = bl.count = j; bk.castShadow = true; sc.add(bk, bl, k.done());
  // things that appear as the shop grows
  const wire = [], bulbs = new T.Group(), yy = top - .16; for (let i = 0; i <= 12; i++) { const x = -W / 2 + W * i / 12, y = yy - Math.abs(Math.sin(i * Math.PI / 4)) * .13; wire.push([x, y, z + .42]); const b = new T.Mesh(new T.SphereGeometry(.04, 10, 8), flat('#ffdf8a')), o = new T.Mesh(new T.SphereGeometry(.053, 10, 8), INKM); b.position.set(x, y - .05, z + .42); o.position.copy(b.position); if (i % 12) bulbs.add(b, o); } add('lights', new Kit(0).tube(wire, .01, INK3).done(false)); add('lights', bulbs);
  const pl = new Kit(.016), pz = z + .5; pl.cyl(.12, .09, .18, 0, .09, 0, ROSE); for (let i = 0; i < 9; i++) { const a = i * .7; pl.ball(.05, .2, .02, Math.cos(a) * .1, .34 + i % 3 * .05, Math.sin(a) * .08, i % 2 ? '#3f8a5a' : '#4f9d6b', { r: [Math.sin(a) * .5, 0, -Math.cos(a) * .6] }); } const plant = pl.done(); plant.position.set(-rad - .2, 0, pz); add('plants', plant);
  const rc = new Kit(.018); rc.box(.36, .3, .28, 0, .15, 0, DARK).cyl(.13, .13, .02, 0, .32, 0, '#2a2230').tube([[.1, .32, 0], [.15, .5, 0], [.05, .6, .05]], .018, INK3).add(new T.ConeGeometry(.17, .24, 16, 1, true), BUTTER, -.03, .66, .1, { r: [-1.9, 0, .2] }).ball(.1, .1, .03, -.03, .67, .12, '#c98a2c', { line: 0 }); const rec = rc.done(); rec.position.set(rad + .24, 0, pz); add('record', rec);
  const cat = cat3(); cat.position.set(-.05, sill + .01, z + .15); cat.scale.setScalar(Math.min(1, ww / 1.1)); add('cat', cat); r.cat = cat;
  r.halos = []; for (const q of [-1, 1]) { const lp = new Kit(.016), x = q * (rad + .25), y = sill + wh * .72; lp.cyl(.05, .1, .15, 0, .05, .1, BUTTER).tube([[0, -.12, 0], [0, -.1, .1], [0, 0, .1]], .014, INK3, { line: 0 }); const o = lp.done(); o.position.set(x, y, z + .14); add('lamp', o); const h = new T.Mesh(new T.CircleGeometry(.34, 24), flat('#ffdf8a', { transparent: true, opacity: .15, depthWrite: false })); h.position.set(x, y, z + .32); add('lamp', h); r.halos.push(h.material); }
  const ex = new Kit(.014), ez = z + .55; [-1, 1].forEach(q => ['#2f6ea8', '#c9543f', '#ffcf6b', '#3f8a5a', '#e58a9b'].forEach((c, i) => ex.box(.32 - i * .02, .075, .22, q * (W / 2 - .24) + (i % 2 ? .03 : 0), .04 + i * .078, ez, c, { r: [0, i * .2, 0] }))); add('exam', ex.done());
  const beam = new T.Group(); for (const q of [-1, 1]) { const g = new T.BufferGeometry(), a = q < 0 ? [-rad, -.06] : [.06, rad]; g.setAttribute('position', new T.Float32BufferAttribute([a[0], sill + wh * .8, z + .06, a[1], sill + wh * .8, z + .06, a[1] * 1.5 + q * .5, .03, -.3, a[0], sill + wh * .8, z + .06, a[1] * 1.5 + q * .5, .03, -.3, a[0] * 1.5 + q * .5, .03, -.3], 3)); beam.add(new T.Mesh(g, flat('#fff3b8', { transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false }))); } add('slow', beam); r.beam = beam;
  r.drops = add('rain', drops(sc, 16, 0, sill, ww * .94, wh, z + .035, arch)); return by;
}
function buildShop(r, sc) {
  const top = r.top, z = -r.D, by = {}, add = (n, o) => { sc.add(o); (by[n] = by[n] || []).push(o); return o; };
  shell(sc, r, (w, h) => toon({ map: picture(64, 64, c => { c.fillStyle = '#ffdfe3'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#f7b9c4'; c.lineWidth = 4; c.strokeRect(0, 0, 64, 64); }, w * 4.4, h * 4.4) }), (w, d) => toon({ map: picture(128, 128, c => { c.fillStyle = '#f4b3bd'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#ffecef'; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64); }, w * 1.3, d * 1.3) }), top);
  const k = new Kit(.018), wy = .62; k.box(W, wy, .05, 0, wy / 2, z + .03, WINE).box(W, .07, .1, 0, wy, z + .05, OX); for (const s of [-1, 1]) k.box(.05, wy, r.D, s * (W / 2 - .03), wy / 2, z / 2, WINE).box(.1, .07, r.D, s * (W / 2 - .05), wy, z / 2, OX); for (let i = 1; i < 12; i++) k.box(.02, wy - .08, .02, -W / 2 + i * W / 12, wy / 2, z + .06, OX, { line: 0 });
  // shelf and jars
  const sy = Math.min(top - .45, 1.72), sx = -W / 2 + .58; k.box(.98, .06, .28, sx, sy, z + .15, DARK);[['#ffcf6b', .2], ['#e5506a', .26], ['#ffffff', .18], ['#f5e3d2', .22]].forEach(([c, h], i) => k.cyl(.085, .085, h, sx - .34 + i * .225, sy + .03 + h / 2, z + .15, c).cyl(.09, .09, .05, sx - .34 + i * .225, sy + .05 + h, z + .15, OX));
  // the door
  const dx = W / 2 - .42, dh = Math.min(top - .38, 1.56); k.rbox(.68, dh, .08, .05, dx, dh / 2, z + .07, NAVY).ball(.035, .035, .035, dx - .25, dh * .42, z + .14, BUTTER); const gl = new T.Mesh(new T.PlaneGeometry(.46, dh * .46), flat('#bfe0f2')); gl.position.set(dx, dh * .69, z + .117); sc.add(gl); r.sky = gl.material; k.box(.46, .03, .02, dx, dh * .69, z + .125, INK3, { line: 0 }).box(.03, dh * .46, .02, dx, dh * .69, z + .125, INK3, { line: 0 }); k.box(.6, .02, .3, dx, .012, z + .28, '#c9543f', { line: .012 });
  sc.add(k.done());
  const gold = new Kit(.018).box(W, .08, .11, 0, wy, z + .055, BUTTER); for (const s of [-1, 1]) gold.box(.11, .08, r.D, s * (W / 2 - .055), wy, z / 2, BUTTER); add('r8', gold.done());
  for (let i = 0; i < 4; i++) { const s = new Kit(.18).add(starGeo, BUTTER).done(); s.scale.setScalar(.075); s.position.set(dx - .27 + i * .18, dh + .14, z + .06); add('r' + (5 + i), s); }
  const ba = new Kit(.016); ba.cyl(.19, .14, .17, 0, 0, 0, '#c98a5c').ring(.17, .014, 0, .1, 0, INK3, { line: 0, s: [1, 1.3, 1] }); for (let i = 0; i < 3; i++) ba.ball(.08, .06, .08, (i - 1) * .1, .1, .02, '#e89a48'); const bo = ba.done(); bo.position.set(sx - .22, sy - .27, z + .2); add('basket', bo);
  const ti = new Kit(.016); ti.cyl(.14, .14, .05, 0, 0, 0, BUTTER, { r: [1.57, 0, 0] }).cyl(.1, .1, .055, 0, 0, .006, '#fff', { r: [1.57, 0, 0], line: 0 }).box(.015, .08, .01, 0, .03, .04, INK3, { line: 0 }).box(.05, .015, .01, .02, 0, .04, INK3, { line: 0 }); const to = ti.done(); to.position.set(sx + .24, sy - .2, z + .16); add('timer', to);
  const fl = new Kit(.01), cs = ['#e5506a', '#ffcf6b', '#2f6ea8', '#ffffff', '#3f8a5a'], tri = new T.CylinderGeometry(.1, .1, .012, 3), fz = z * .45; for (let i = 0; i < 17; i++) { const x = -W / 2 + .1 + i * W / 17, y = top - .12 - Math.abs(Math.sin(i * Math.PI / 5.6)) * .1; fl.add(tri, cs[i % 5], x, y, fz, { r: [1.57, 0, 0], s: [1, 1, 1.1] }); } add('fest', fl.done());
  // marigold garlands along the back wall and over the door
  const mg = new Kit(.008), bud = (x, y, d, i) => mg.ball(.036, .036, .034, x, y, d, i % 3 ? '#f28c28' : '#ffcf3f', { seg: 9 }); for (let i = 0; i < 52; i++) { const x = -W / 2 + .05 + i * (W - .1) / 51; bud(x, top - .14 - Math.abs(Math.sin(i * Math.PI / 8.5)) * .16, z + .06, i); } for (let i = 0; i < 9; i++) bud(dx - .32 + i * .08, dh + .01 - Math.sin(i / 8 * Math.PI) * .07, z + .16, i); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) bud(dx + q * .33, dh - .06 - i * .068, z + .16, i); add('fest', mg.done());
  const um = new Kit(.014); um.cyl(.12, .1, .3, 0, .15, 0, '#8d8792').add(new T.ConeGeometry(.07, .5, 8), '#e5506a', 0, .48, 0, { r: [Math.PI, 0, .1] }).tube([[.03, .7, 0], [.04, .86, 0], [.1, .88, 0], [.12, .82, 0]], .014, INK3, { line: 0 }); const uo = um.done(); uo.position.set(dx - .52, 0, z + .25); add('rain', uo);
  const pu = new Kit(0); pu.cyl(.3, .3, .006, .9, .01, -.5, '#9fd0ea', { s: [1, 1, .5] }).cyl(.2, .2, .006, .1, .01, -.3, '#9fd0ea', { s: [1, 1, .5] }); add('rain', pu.done(false)); r.drops = add('rain', drops(sc, 7, dx, dh * .47, .42, dh * .44, z + .121)); return by;
}
function buildKitchen(r, sc) {
  shell(sc, r, (w, h) => toon({ map: picture(64, 64, c => { c.fillStyle = '#6b2a1a'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#4a1a10'; c.lineWidth = 4; c.strokeRect(0, 0, 64, 64); }, w * 2.6, h * 2.6) }), (w, d) => toon({ map: picture(128, 128, c => { c.fillStyle = '#b5663f'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#a65a36'; c.fillRect(0, 50, 128, 40); c.fillStyle = '#7d3a22'; c.fillRect(0, 0, 128, 5); }, 1, d * .8) }), r.top, W * 2); return {};
}

/* ---------- drawing ---------- */
const ROOMS = [{ sel: '.front', make: buildLoft, D: 2.1 }, { sel: '#loft', make: buildLoft, D: 1.5 }, { sel: '#shop', make: buildShop, D: 1.5 }, { sel: '#club .stage', make: buildLoft, D: 4.6 }, { sel: '#kitchen', make: buildKitchen, D: 3.4, lit: 1 }];
function start() {
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true }); gl.domElement.id = 'c3'; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.setScissorTest(true); gl.localClippingEnabled = true; app.prepend(gl.domElement); app.classList.add('three');
  let W0 = 0, H0 = 0, dpr = 1, ex = 0, ey = 0, tx = 0, ty = 0, seen = 0;
  addEventListener('pointermove', e => { const b = app.getBoundingClientRect(); tx = T.MathUtils.clamp((e.clientX - b.left) / b.width * 2 - 1, -1, 1) * .75; ty = T.MathUtils.clamp((e.clientY - b.top) / b.height * 2 - 1, -1, 1) * -.25; seen = performance.now(); });
  const chairs = new Map(), skyAt = { t: 0 };
  function prep(r, w, h) {
    const H = h / (w / W); if (r.sc && Math.abs(r.H - H) < .015) return;
    r.sun?.dispose(); r.live?.forEach(free); r.sc?.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material && !SHARED.has(o.material)) { o.material.map?.dispose(); o.material.dispose(); } });
    r.H = H; r.ey = H / 2 + 1.1; const f = (EYE + r.D) / EYE; r.top = Math.max(H, r.ey + (H - r.ey) * f) + .5;
    const sc = r.sc = new T.Scene(); r.top -= .45; r.by = r.make(r, sc); r.top += .45; r.live = new Map();
    r.amb = new T.HemisphereLight('#ffffff', '#ffe3e0', 1.75); r.sun = new T.DirectionalLight('#fff6ea', 2); r.sun.position.set(-2.2, H + 2.6, 3.6); r.sun.target.position.set(0, H * .3, -r.D * .5); r.sun.castShadow = true; const c = r.sun.shadow.camera, q = Math.max(W, H, r.D) * .75; c.left = -q; c.right = q; c.top = q; c.bottom = -q; c.near = .1; c.far = 16; r.sun.shadow.mapSize.set(1024, 1024); r.sun.shadow.normalBias = .025; r.sun.shadow.radius = 2; sc.add(r.amb, r.sun, r.sun.target);
    r.cam = r.cam || new T.PerspectiveCamera();
  }
  // Stand a model on the floor exactly where the page has its element.
  function stand(r, o, b, x, foot, size) { const S = b.width / W, sx = (x - b.left) / S - W / 2, sy = Math.max(.01, (b.bottom - foot) / S), z = -EYE * sy / (r.ey - sy), f = (EYE - z) / EYE; o.position.set(sx * f, 0, Math.max(z, -r.D + .3)); o.scale.setScalar(size / S * f); return f; }
  function follow(r, el, key, make) { let o = r.live.get(el); if (o && o.userData.key !== key) { r.sc.remove(o); free(o); o = null; } if (!o) { o = make(); o.userData.key = key; r.live.set(el, o); r.sc.add(o); } o.userData.on = true; return o; }
  const free = o => { for (const n in o.userData.looks || {}) o.userData.looks[n].dispose(); o.traverse(m => { m.geometry?.dispose(); if (m.material && !SHARED.has(m.material)) { m.material.map?.dispose(); m.material.dispose(); } }); };
  const turn = (o, a, dt) => o.rotation.y += (a - o.rotation.y) * Math.min(1, dt * 9);
  let last = performance.now(), jump = 0;
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000), t = now / 1000; last = now; if (document.hidden) return;
    const A = app.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    const aw = app.clientWidth, ah = app.clientHeight, ox = A.left + app.clientLeft, oy = A.top;
    if (aw !== W0 || ah !== H0 || d !== dpr) { W0 = aw; H0 = ah; dpr = d; gl.setPixelRatio(d); gl.setSize(aw, ah); }
    const idle = now - seen > 2500 && !calm; ex += ((idle ? Math.sin(t * .45) * .35 : tx) - ex) * Math.min(1, dt * 3); ey += ((idle ? 0 : ty) - ey) * Math.min(1, dt * 3);
    gl.setScissor(0, 0, aw, ah); gl.setClearColor(0, 0); gl.clear();
    const night = app.classList.contains('night');
    for (const r of ROOMS) {
      const el = $(r.sel), b = el?.getBoundingClientRect(); if (!b || b.width < 2 || b.height < 30 || (r.sel === '#kitchen' && !el.offsetParent)) continue;
      prep(r, b.width, b.height);
      for (const n in r.by) for (const o of r.by[n]) o.visible = app.classList.contains('has-' + n);
      const sk = el.querySelector('.sky'); if (sk && r.sky && now - (r.skyT || -1e9) > 250) { r.skyT = now; r.sky.color.setStyle(getComputedStyle(sk).fill); if (app.classList.contains('has-rain')) r.sky.color.lerp(new T.Color('#7f8b96'), .6); }
      const dim = night && r.make === buildLoft ? 1 : night && !r.lit ? .5 : 0; r.amb.intensity += (1.75 - dim * .55 - r.amb.intensity) * .08; r.sun.intensity += (2 - dim * .6 - r.sun.intensity) * .08; r.sun.color.lerp(new T.Color(dim ? '#ffd9a0' : '#fff6ea'), .08);
      if (r.moon) r.moon.visible = night; if (r.halos) for (const h of r.halos) h.opacity = night ? .42 : .14; if (r.beam) { r.beam.visible &&= !night; r.beam.children.forEach(m => m.material.opacity = .2 + Math.sin(t) * .06); }
      if (r.cab) { const p = calm ? .5 : t / 11 % 1; r.cab.o.position.x = (p * 2.4 - 1.2) * r.cab.far; r.cab.o.visible = !calm || p === .5; }
      if (r.cat) r.cat.rotation.z = Math.sin(t * 1.3) * .03;
      if (r.drops?.visible) for (const m of r.drops.children) { const u = m.userData, p = (u.o + (calm ? 0 : t * 1.3)) % 1, y = u.y + u.h * (1 - p); m.position.set(u.x + p * -.06, y, u.z); m.visible = y > u.y + .07 && y + .08 < (u.top ? u.top(m.position.x) : u.y + u.h); }
      for (const o of r.live.values()) o.userData.on = false;
      const S = b.width / W;
      el.querySelectorAll('.seat').forEach(s => { const q = s.getBoundingClientRect(); stand(r, follow(r, s, 'chair', chair3), b, q.left + q.width / 2, q.bottom - q.height * .09, q.width * 1.02); });
      el.querySelectorAll('.person[data-look]').forEach(p => {
        const key = p.dataset.look + (p.dataset.book || ''), o = follow(r, p, key, () => person3(JSON.parse(p.dataset.look), p.dataset.book)), u = o.userData, q = p.getBoundingClientRect(), seat = p.closest('.seat'), host = p.closest('[data-mood]'), cust = p.closest('.cust'), gst = p.closest('.gst');
        const f = stand(r, o, b, q.left + q.width / 2, q.top + q.height * .95, q.width), walk = cust?.classList.contains('walk') || cust?.classList.contains('out'), talk = gst?.classList.contains('talk');
        if (seat) { o.position.y = .2 * o.scale.x; o.position.z += .12; } else o.position.y = walk ? Math.abs(Math.sin(t * 11 + u.seed)) * .07 : talk ? Math.abs(Math.sin(t * 5)) * .07 * f : 0;
        o.rotation.z = walk ? Math.sin(t * 11 + u.seed) * .07 : 0; const br = 1 + (calm ? 0 : Math.sin(t * 2.2 + u.seed) * .01); o.scale.y *= br;
        turn(o, cust?.classList.contains('out') ? 1.2 : walk ? -1.1 : gst ? (gst.classList.contains('flip') ? .5 : -.5) : seat ? 0 : -.42, dt);
        const mood = host?.dataset.mood || 'n'; for (const m in u.mouth) u.mouth[m].visible = m === (u.mouth[mood] ? mood : 'n'); u.eyes.scale.y = (t + u.seed) % 4.6 < .13 ? .12 : 1;
      });
      const me = r.sel === '#shop' ? $('#nisha') : el.querySelector(':scope>img'); if (me) {
        const q = me.getBoundingClientRect(), o = follow(r, me, 'nisha', nisha3), hop = me.classList.contains('hop'); jump = r.sel === '#shop' ? (hop ? Math.min(1, jump + dt * 2.9) : 0) : jump;
        stand(r, o, b, q.left + q.width / 2, q.bottom - q.height * .05, q.width * .262); if (r.sel === '#shop') o.position.y = .2 + Math.sin(jump * Math.PI) * .16; o.scale.y *= 1 + (calm ? 0 : Math.sin(t * 2) * .012);
        turn(o, r.sel === '#shop' ? .45 : r.sel === '.front' ? .3 + Math.sin(t * .6) * .25 : Math.sin(t * .8) * .3, dt); const u = o.userData, sway = calm ? 0 : 1; u.show(jump > 0 && r.sel === '#shop' || (r.sel !== '#shop' && t % 9 > 7.2) ? 'glad' : t % 4.4 < .13 ? 'shut' : 'open'); u.tails.forEach((a, i) => a.rotation.z = Math.sin(t * 1.9 + i) * .05 * sway + (i ? 1 : -1) * Math.sin(jump * Math.PI) * .3); u.pom.rotation.z = Math.sin(t * 2.3) * .09 * sway;
      }
      const ct = r.sel === '#shop' && $('#counter'); if (ct) { const q = ct.getBoundingClientRect(), w = q.width / S, h = q.height / S, o = follow(r, ct, 'c' + w.toFixed(2) + h.toFixed(2), () => { const k = new Kit(.02); k.box(w + .2, h, .3, -.1, h / 2, 0, OX).box(w + .3, .07, .42, -.1, h + .03, 0, BLUSH); for (let i = 0; i < 4; i++) k.box(.025, h * .7, .01, -w / 2 + .1 + i * w / 4, h / 2, .155, '#5c0f1b', { line: 0 }); k.cyl(.1, .12, .03, w * .22, h + .09, 0, '#fff').ball(.06, .05, .06, w * .22, h + .14, 0, '#dd9a55'); return k.done(); }); o.position.set(-W / 2 + w / 2, 0, -.18); }
      el.querySelectorAll('.st').forEach(s => {
        const q = s.querySelector('svg').getBoundingClientRect(), i = +s.dataset.i, bar = s.classList.contains('brew'), o = follow(r, s, 'st', () => bar ? machine3() : oven3([PINK, BUTTER, ROSE][i % 3])), u = o.userData, size = Math.min(q.width, q.height / .92), has = c => s.classList.contains(c);
        stand(r, o, b, q.left + q.width / 2, q.top + q.height / 2 + size * .46, size * 1.04); if (has('gold') && !calm) o.position.y = Math.abs(Math.sin(t * 7)) * .12;
        u.glass.material.color.set(bar ? (has('gold') ? '#8dffb0' : has('on') ? BUTTER : '#8c7480') : has('gold') ? '#ffb347' : has('on') || has('done') ? '#e0692f' : '#2a1512'); if (u.pour) u.pour.visible = has('on');
      });
      for (const [k, o] of r.live) if (!o.userData.on) { r.sc.remove(o); free(o); r.live.delete(k); }
      // An off-centre lens keeps the front of the room lined up with the page however the view leans.
      const c = r.cam, X = ex, Y = r.ey + ey, n = .1, q = n / EYE; c.position.set(X, Y, EYE); c.projectionMatrix.makePerspective((-W / 2 - X) * q, (W / 2 - X) * q, (r.H - Y) * q, -Y * q, n, 40); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld();
      const vx = b.left - ox, vy = ah - (b.bottom - oy); gl.setViewport(vx, vy, b.width, b.height); gl.setScissor(vx, vy, b.width, b.height); gl.clearDepth(); gl.render(r.sc, c);
    }
  }
  gl.autoClear = false; requestAnimationFrame(frame); window.scene3d = { gl, ROOMS, frame };
}
try { start(); } catch (e) { console.warn('3D is not available here, showing the drawn version.', e); app.classList.remove('three'); $('#c3')?.remove(); }
