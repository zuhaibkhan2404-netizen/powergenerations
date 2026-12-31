// Builds the house: walls, openings, floors, stair, exterior and furniture, merged per room and material.
const hex = (c) => new THREE.Color(c);
const roomAt = (x, z) => ROOMS.find(r => r.rects.some(q => x > q[0] && x < q[2] && z > q[1] && z < q[3]));
const rectAt = (r, x, z) => r.rects.find(q => x > q[0] && x < q[2] && z > q[1] && z < q[3]);

// ---------- textures, all drawn here
function canvasTex(w, h, draw, rep = 1, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const TEX = {
  planks: canvasTex(1024, 1024, (g, w) => { // 6 ft square, 0.6 ft boards
    const n = 10, bw = w / n; for (let i = 0; i < n; i++) { let y = -rnd() * 500; while (y < w) { const L = 380 + rnd() * 300, v = 205 + rnd() * 45; g.fillStyle = `rgb(${v},${v - 5},${v - 10})`; g.fillRect(i * bw, y, bw, L); g.save(); g.beginPath(); g.rect(i * bw, y, bw, L); g.clip(); for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(90,60,35,${.05 + rnd() * .1})`; g.lineWidth = .6 + rnd() * 1.6; const x = i * bw + rnd() * bw, a = rnd() * 8; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + a, y + L * .3, x - a, y + L * .6, x + a * .4, y + L); g.stroke(); } g.restore(); g.fillStyle = 'rgba(50,30,15,.55)'; g.fillRect(i * bw, y, bw, 1.6); y += L; } g.fillStyle = 'rgba(50,30,15,.5)'; g.fillRect(i * bw, 0, 1.6, w); }
  }, 1 / 6),
  grain: canvasTex(512, 512, (g, w) => { g.fillStyle = '#efe9e2'; g.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(80,50,25,${.04 + rnd() * .12})`; g.lineWidth = .5 + rnd() * 2; const x = rnd() * w, a = rnd() * 16 - 8; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + a, w * .3, x - a, w * .7, x, w); g.stroke(); } }, 1 / 3),
  marble: canvasTex(1024, 1024, (g, w) => { // 5 ft square, 2.5 ft slabs
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const s = w / 2; g.save(); g.beginPath(); g.rect(a * s, b * s, s, s); g.clip(); const v = 238 + rnd() * 10; g.fillStyle = `rgb(${v},${v - 4},${v - 11})`; g.fillRect(a * s, b * s, s, s); for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(${150 + rnd() * 40},${130 + rnd() * 30},105,${.05 + rnd() * .15})`; g.lineWidth = .6 + rnd() * 4; let x = a * s + rnd() * s, y = b * s - 20; g.beginPath(); g.moveTo(x, y); while (y < (b + 1) * s + 20) { x += rnd() * 90 - 30; y += 30 + rnd() * 50; g.lineTo(x, y); } g.stroke(); } g.restore(); }
    g.strokeStyle = 'rgba(140,125,105,.6)'; g.lineWidth = 2.5; for (const q of [0, w / 2]) { g.strokeRect(q, -5, 0, w + 10); g.strokeRect(-5, q, w + 10, 0); }
  }, 1 / 5),
  tile: canvasTex(512, 512, (g, w) => { for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const v = 232 + rnd() * 16; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(a * 128, b * 128, 128, 128); } g.strokeStyle = 'rgba(120,120,115,.75)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, w); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, 1 / 4),
  brick: canvasTex(512, 512, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); for (let r = 0; r < 8; r++) for (let i = -1; i < 4; i++) { const v = 220 + rnd() * 34; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * 128 + (r % 2) * 64 + 2, r * 64 + 2, 124, 60); } }, 1 / 3),
  cloth: canvasTex(256, 256, (g, w) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 4) for (let x = 0; x < w; x += 4) { const v = 205 + rnd() * 50; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x + (y / 4 % 2) * 2, y, 2, 3); } }, 1.2),
  grass: canvasTex(512, 512, (g, w) => { g.fillStyle = '#76904f'; g.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { g.fillStyle = `hsla(${78 + rnd() * 24},${30 + rnd() * 20}%,${26 + rnd() * 26}%,.5)`; g.fillRect(rnd() * w, rnd() * w, 2, 5); } }, 1 / 9),
  paver: canvasTex(512, 512, (g, w) => { for (let a = 0; a < 8; a++) for (let b = 0; b < 16; b++) { const v = 176 + rnd() * 34; g.fillStyle = `rgb(${v + 6},${v},${v - 9})`; g.fillRect(a * 64 + (b % 2) * 32 + 1, b * 32 + 1, 62, 30); } }, 1 / 6),
  halo: canvasTex(128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.42)'); q.addColorStop(.7, 'rgba(255,255,255,.1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = '#000'; g.fillRect(0, 0, w, w); g.fillStyle = q; g.fillRect(0, 0, w, w); }),
  screen: canvasTex(512, 300, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#24466b'); s.addColorStop(.5, '#e59a6a'); s.addColorStop(.62, '#f7d59b'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#fff3d0'; g.beginPath(); g.arc(340, 160, 20, 0, 7); g.fill();[['#7a5a78', 170, 50], ['#4d3f5f', 200, 38], ['#241f38', 235, 26]].forEach(([c, y, a], k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .013 + k * 2) * a * .6 + Math.sin(x * .04 + k) * a * .3); g.lineTo(w, h); g.fill(); }); }),
};
const ART = [['#e8dcc6', '#b5583a', '#2f4a63', '#d9a441'], ['#ece4d6', '#4f6b5c', '#d9a441', '#2b2b28'], ['#dfe4e2', '#2f6b68', '#c98f6b', '#f4efe4'], ['#f0e6d4', '#33526b', '#b5583a', '#8aa3ab'], ['#d9cdb8', '#6d8a5f', '#3f5c4b', '#efe7da'], ['#e6e9ea', '#2f4a63', '#8aa3ab', '#d9a441']];
const artTex = (k) => canvasTex(320, 320, (g, w) => {
  const p = ART[k % 6]; seed = 99 + k * 31; g.fillStyle = '#faf7f0'; g.fillRect(0, 0, w, w); g.fillStyle = p[0]; g.fillRect(18, 18, w - 36, w - 36); g.save(); g.beginPath(); g.rect(18, 18, w - 36, w - 36); g.clip();
  if (k % 3 === 0) { g.fillStyle = p[3]; g.beginPath(); g.arc(210, 110, 52, 0, 7); g.fill(); g.fillStyle = p[1]; g.beginPath(); g.moveTo(0, 320); g.quadraticCurveTo(120, 90, 330, 260); g.lineTo(330, 330); g.fill(); g.fillStyle = p[2]; g.beginPath(); g.moveTo(0, 330); g.quadraticCurveTo(210, 170, 330, 300); g.lineTo(330, 340); g.fill(); }
  else if (k % 3 === 1) { for (let i = 0; i < 4; i++) { g.fillStyle = p[1 + i % 3]; g.beginPath(); g.ellipse(80 + i * 55, 230 - i * 42, 60 - i * 6, 34 + i * 7, i * .6, 0, 7); g.fill(); } g.strokeStyle = p[2]; g.lineWidth = 4; g.beginPath(); g.moveTo(60, 300); g.bezierCurveTo(120, 60, 200, 330, 270, 40); g.stroke(); }
  else { for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; g.strokeStyle = p[1]; g.fillStyle = p[1 + i % 2]; g.lineWidth = 3; g.beginPath(); g.moveTo(160, 310); g.quadraticCurveTo(160 + a * 40, 180, 160 + a * 100, 90 + Math.abs(a) * 60); g.stroke(); g.beginPath(); g.ellipse(160 + a * 100, 90 + Math.abs(a) * 60, 20, 42, a, 0, 7); g.fill(); } }
  g.restore();
});

// ---------- materials
const MATS = {}, ROOMMAT = {};
const std = (o) => new THREE.MeshStandardMaterial(o);
// Soft corner shading for walls, floors and ceilings: each vertex knows its distance to the four edges of its face.
function edgeShade(m) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 edge; varying vec4 vEdge;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEdge = edge;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vEdge;').replace('#include <color_fragment>', '#include <color_fragment>\nvec4 e4 = 1.0 - 0.17*exp(-max(vEdge,0.0)/1.5) - 0.17*exp(-max(vEdge,0.0)/0.35);\ndiffuseColor.rgb *= e4.x*e4.y*e4.z*e4.w;');
  };
  m.customProgramCacheKey = () => 'edge'; return m;
}
const DEFS = {
  oak: { color: '#c79f6d', map: TEX.grain, roughness: .5 }, walnut: { color: '#7c5238', map: TEX.grain, roughness: .45 }, dark: { color: '#2b2724', roughness: .6 }, bark: { color: '#6d5138', roughness: .9 }, soil: { color: '#3b2c22', roughness: 1 },
  lacquer: { color: '#f3f0ea', roughness: .32 }, cabGreen: { color: '#5f7a68', roughness: .42 }, cabBlue: { color: '#3d5a73', roughness: .42 }, brass: { color: '#c9a262', roughness: .28, metalness: .9 }, steel: { color: '#c4c7c9', roughness: .3, metalness: .85 }, black: { color: '#121314', roughness: .18 },
  ceramic: { color: '#fbfaf7', roughness: .12 }, marbleTop: { color: '#f3efe8', map: TEX.marble, roughness: .15 }, counterTop: { color: '#e9e4da', map: TEX.marble, roughness: .16 }, splash: { color: '#f3efe6', map: TEX.brick, roughness: .2 },
  leaf: { color: '#4f7a3d', roughness: .65, side: 2 }, leaf2: { color: '#6f9a4e', roughness: .65, side: 2 }, rattan: { color: '#a9814f', roughness: .8 }, water: { color: '#a9d3d8', roughness: .05 }, candle: { color: '#f6ead2', roughness: .6 }, trim: { color: '#f7f4ee', roughness: .5 }, ceil: { color: '#f8f6f1', roughness: .9 },
  out: { color: '#efe8db', roughness: .9 }, out2: { color: '#b98a63', roughness: .85, map: TEX.brick }, conc: { color: '#d3ccc0', roughness: .9 }, roof: { color: '#cbb79c', roughness: .95, map: TEX.tile }, frame: { color: '#3a3532', roughness: .45, metalness: .3 }, step: { color: '#e6ded0', map: TEX.marble, roughness: .25 }, thresh: { color: '#d9d0c1', roughness: .3 },
  terrace: { color: '#c9a383', map: TEX.tile, roughness: .6 }, paver: { color: '#fff', map: TEX.paver, roughness: .9 }, grass: { color: '#fff', map: TEX.grass, roughness: 1 }, road: { color: '#5d5f61', roughness: .95 }, darkglass: { color: '#33414a', roughness: .08, metalness: .4 },
  glass: { color: '#dff0f2', roughness: .04, transparent: true, opacity: .17, depthWrite: false, side: 2 }, pane: { color: '#d3e8ee', roughness: .03, transparent: true, opacity: .13, depthWrite: false },
};
function mat(key, room) {
  if (key.startsWith('@')) { // per-room material
    const k = key + room; if (ROOMMAT[k]) return ROOMMAT[k]; const r = ROOMS.find(q => q.id === room); let m;
    if (key === '@paint') m = edgeShade(std({ color: r.paint, roughness: .88 }));
    if (key === '@accent') m = edgeShade(std({ color: r.accent, roughness: .85 }));
    if (key === '@tile') m = edgeShade(std({ color: r.accent, map: TEX.brick, roughness: .22 }));
    if (key === '@floor') m = edgeShade(std({ oak: { color: '#d3a97a', map: TEX.planks, roughness: .42 }, walnut: { color: '#a0714e', map: TEX.planks, roughness: .4 }, marble: { color: '#fbf6ee', map: TEX.marble, roughness: .16 }, tile: { color: '#e4ddd0', map: TEX.tile, roughness: .3 }, bath: { color: '#cfd0cc', map: TEX.tile, roughness: .3 } }[r.floor]));
    if (key === '@bulb') m = new THREE.MeshBasicMaterial({ color: '#fff' });
    if (key === '@halo') m = new THREE.MeshBasicMaterial({ map: TEX.halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    if (key === '@glow') m = new THREE.MeshBasicMaterial({ map: TEX.halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, visible: false });
    if (key === '@shade') m = std({ color: '#f5ead6', roughness: .9, emissive: '#ffcf8f', emissiveIntensity: 1, side: 2 });
    return ROOMMAT[k] = m;
  }
  if (MATS[key]) return MATS[key];
  if (key.startsWith('fab')) return MATS[key] = std({ color: key.slice(3), map: TEX.cloth, roughness: .95, side: 2 });
  if (key.startsWith('art')) return MATS[key] = std({ map: artTex(+key.slice(3)), roughness: .7 });
  if (key === 'screen') return MATS[key] = new THREE.MeshBasicMaterial({ map: TEX.screen, color: '#c9c9c9' });
  if (key === 'mirror') return MATS[key] = new THREE.MeshBasicMaterial({ color: '#e3eae9' }); // main.js gives it a live reflection
  if (key === 'ceiling') return MATS[key] = edgeShade(std(DEFS.ceil));
  return MATS[key] = std(DEFS[key]);
}

// ---------- merged geometry, one bucket per layer, room and material
const BUCKET = new Map();
function bucket(layer, room, key) { const k = layer + '|' + room + '|' + key; let b = BUCKET.get(k); if (!b) BUCKET.set(k, b = { layer, room, key, p: [], n: [], u: [], e: [], i: [] }); return b; }
function quad(b, A, B, C, D, n, uv, e) { // counter-clockwise seen from the normal
  const o = b.p.length / 3; b.p.push(...A, ...B, ...C, ...D); for (let k = 0; k < 4; k++) b.n.push(...n); b.u.push(...uv);
  if (e) b.e.push(...e); else for (let k = 0; k < 16; k++) b.e.push(99); b.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
}
function boxQ(layer, room, key, x0, y0, z0, x1, y1, z1, faces = 'NSEWTB') {
  const b = bucket(layer, room, key), f = c => faces.includes(c);
  if (f('S')) quad(b, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], [x0, y0, x1, y0, x1, y1, x0, y1]);
  if (f('N')) quad(b, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], [x1, y0, x0, y0, x0, y1, x1, y1]);
  if (f('E')) quad(b, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], [z1, y0, z0, y0, z0, y1, z1, y1]);
  if (f('W')) quad(b, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], [z0, y0, z1, y0, z1, y1, z0, y1]);
  if (f('T')) quad(b, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], [x0, z1, x1, z1, x1, z0, x0, z0]);
  if (f('B')) quad(b, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], [x0, z0, x1, z0, x1, z1, x0, z1]);
}

const SOLIDS = []; // [x0,z0,x1,z1] things you cannot walk through
const DOORS = [];
const far = 99;
const inWall = (x, z) => WALLS.some(([ax, w, a, b]) => ax === 'V' ? x > w && x < w + .5 && z > a && z < b : z > w && z < w + .5 && x > a && x < b);

function wallFace(V, side, w, a, b, y0, y1, base) { // one painted face of a wall piece
  const off = side > 0 ? w + .5 : w, mid = (a + b) / 2, px = V ? off + side * .3 : mid, pz = V ? mid : off + side * .3;
  const r = y0 >= 0 && y0 < H ? roomAt(px, pz) : null;
  let key = 'out', room = '', e;
  if (r && r.floor) {
    const q = rectAt(r, px, pz), s0 = V ? q[1] : q[0], s1 = V ? q[3] : q[2], faceSide = V ? (side > 0 ? 'W' : 'E') : (side > 0 ? 'N' : 'S');
    room = r.id; const o0 = r.open.includes(V ? 'N' : '') && V, o1 = V && r.open.includes('S');
    key = r.floor === 'bath' ? (y0 < 7 ? '@tile' : '@paint') : (r.side === faceSide ? '@accent' : '@paint');
    const E = (s, y) => [o0 ? far : s - s0, o1 ? far : s1 - s, y, H - y];
    e = (l) => l.flatMap(([s, y]) => E(s, y));
  } else if (r) { key = 'trim'; }
  else if (inWall(V ? off + side * .05 : mid, V ? mid : off + side * .05)) return; // buried where two walls meet
  if (r) { if (inWall(V ? off + side * .1 : a - .03, V ? a - .03 : off + side * .1)) a -= .04; if (inWall(V ? off + side * .1 : b + .03, V ? b + .03 : off + side * .1)) b += .04; } // tuck ends into the next wall
  const k = bucket('shell', room, key), A = side > 0 === V ? b : a, B = side > 0 === V ? a : b;
  const P = (s, y) => V ? [off, y, s] : [s, y, off], pts = [[A, y0], [B, y0], [B, y1], [A, y1]];
  quad(k, P(...pts[0]), P(...pts[1]), P(...pts[2]), P(...pts[3]), V ? [side, 0, 0] : [0, 0, side], pts.flat(), e && e(pts));
  // skirting
  if (r && r.floor && r.floor !== 'bath' && y0 === 0) { const t = .07; V ? boxQ('shell', '', 'trim', side > 0 ? off : off - t, 0, a, side > 0 ? off + t : off, .38, b, 'NSEWT') : boxQ('shell', '', 'trim', a, 0, side > 0 ? off : off - t, b, .38, side > 0 ? off + t : off, 'NSEWT'); }
}
function wallPiece(V, w, a, b, y0, y1) {
  const cuts = new Set([a, b]);
  for (const r of ROOMS) for (const q of r.rects) if (V ? q[0] < w + 1 && q[2] > w - .5 : q[1] < w + 1 && q[3] > w - .5) for (const s of V ? [q[1], q[3]] : [q[0], q[2]]) if (s > a + .02 && s < b - .02) cuts.add(s);
  const c = [...cuts].sort((p, q) => p - q), ys = y0 < 7 && y1 > 7 ? [y0, 7, y1] : [y0, y1];
  for (let i = 0; i < c.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) for (const s of [-1, 1]) wallFace(V, s, w, c[i], c[i + 1], ys[j], ys[j + 1]);
  const full = y0 === 0 && y1 === H, e = s => full && !inWall(V ? w + .25 : s, V ? s : w + .25), f = (e(a - .03) ? (V ? 'N' : 'W') : '') + (e(b + .03) ? (V ? 'S' : 'E') : '') + 'TB';
  V ? boxQ('shell', '', 'trim', w, y0, a, w + .5, y1, b, f) : boxQ('shell', '', 'trim', a, y0, w, b, y1, w + .5, f);
}
const span = (V, w, t0, t1, a, b, y0, y1, key, layer = 'shell', room = '') => V ? boxQ(layer, room, key, w + t0, y0, a, w + t1, y1, b) : boxQ(layer, room, key, a, y0, w + t0, b, y1, w + t1);

function buildWalls() {
  const sill = { w: 2.6, v: 5.4, g: .1 }, head = { w: 7.6, v: 7.6, g: 8.4, d: DOOR, m: 7.6, t: 7.6 };
  for (const [ax, w, a, b, ops, out] of WALLS) {
    const V = ax === 'V'; let s = a;
    for (const [o0, o1, k] of ops) {
      if (o0 > s) { wallPiece(V, w, s, o0, 0, H); SOLIDS.push(V ? [w, s, w + .5, o0] : [s, w, o0, w + .5]); } s = o1;
      const hd = head[k]; wallPiece(V, w, o0, o1, hd, H); if (sill[k]) { wallPiece(V, w, o0, o1, 0, sill[k]); SOLIDS.push(V ? [w, o0, w + .5, o1] : [o0, w, o1, w + .5]); }
      const f = .12;
      if ('wvg'.includes(k)) {
        const y0 = sill[k]; for (const z of [o0, o1 - f]) span(V, w, .12, .38, z, z + f, y0, hd, 'frame'); for (const y of [y0, hd - f]) span(V, w, .12, .38, o0, o1, y, y + f, 'frame');
        const n = Math.max(1, Math.round((o1 - o0) / 2.6)); for (let i = 1; i < n; i++) { const m = o0 + (o1 - o0) * i / n; span(V, w, .16, .34, m - .06, m + .06, y0, hd, 'frame'); }
        span(V, w, .24, .26, o0 + f, o1 - f, y0 + f, hd - f, 'pane', 'glass');
        if (k === 'w') { const mid = V ? [w, (o0 + o1) / 2] : [(o0 + o1) / 2, w]; const inS = roomAt(mid[0] + (V ? .9 : 0), mid[1] + (V ? 0 : .9)) ? 1 : -1; span(V, w, inS > 0 ? .4 : -.25, inS > 0 ? .75 : .1, o0 - .15, o1 + .15, y0 - .1, y0 + .02, 'marbleTop'); }
      } else {
        for (const z of [o0 - .22, o1 - .06]) span(V, w, -.07, .57, z, z + .28, 0, hd + .2, k === 'm' ? 'walnut' : 'trim'); span(V, w, -.07, .57, o0, o1, hd - .06, hd + .22, k === 'm' ? 'walnut' : 'trim');
        DOORS.push({ V, w, a: o0 + .06, b: o1 - .06, h: hd - .08, k });
      }
      if (out && 'wvt'.includes(k)) { // sunshade over the outside of the opening, as dashed on the drawing
        const m = (o0 + o1) / 2, pos = V ? !roomAt(w + 1, m) : !roomAt(m, w + 1); if (k !== 't') span(V, w, pos ? .5 : -1.5, pos ? 2 : 0, o0 - .7, o1 + .7, hd + .1, hd + .38, 'trim');
      }
    }
    if (b > s) { wallPiece(V, w, s, b, 0, H); SOLIDS.push(V ? [w, s, w + .5, b] : [s, w, b, w + .5]); }
    if (out) { // the storey below, a plain shell, and the roof parapet
      const pos = V ? !roomAt(w + 1, (a + b) / 2) : !roomAt((a + b) / 2, w + 1), t = pos ? .5 : 0;
      span(V, w, 0, .5, a, b, LOW, 0, 'out'); span(V, w, -.08, .58, a - .08, b + .08, -.75, -.02, 'trim'); if (!(V && w === 31 || w === 7.51 || V && w === 41.5)) { span(V, w, 0, .5, a, b, H, H + 3, 'out', 'lid'); span(V, w, -.12, .62, a - .1, b + .1, H + 3, H + 3.2, 'trim', 'lid'); }
      for (const [o0, o1, k] of ops) if (k !== 'v') { span(V, w, t - .04, t + .06, o0, o1, LOW + (k === 't' ? .2 : 3), LOW + 7.6, 'darkglass'); for (const m of [o0, (o0 + o1) / 2, o1]) span(V, w, t - .05, t + .12, m - .07, m + .07, LOW + (k === 't' ? .2 : 3), LOW + 7.6, 'frame'); }
    }
  }
  for (const [x0, z0, x1, z1] of COLUMNS) boxQ('shell', '', 'out', x0, LOW, z0, x1, H, z1);
  SOLIDS.push([31.2, 104.7, 32.5, 106]);
}

function buildFloors() {
  for (const r of ROOMS) for (const q of r.rects) {
    const [x0, z0, x1, z1] = q, E = (x, z) => [x - x0, x1 - x, r.open.includes('N') ? far : z - z0, r.open.includes('S') ? far : z1 - z], c = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
    if (r.floor) { const zz = r.id === 'stair' ? 23.5 : z0, cc = c.map(([x, z]) => [x, Math.max(z, zz)]); quad(bucket('shell', r.id, '@floor'), ...cc.map(([x, z]) => [x, .005, z]), [0, 1, 0], cc.flat(), cc.flatMap(p => E(...p))); }
    const cc = r.id === 'stair' ? c.map(([x, z]) => [x, Math.max(z, 23.5)]) : c; quad(bucket('lid', '', 'ceiling'), ...cc.slice().reverse().map(([x, z]) => [x, H - .005, z]), [0, -1, 0], cc.flat(), cc.slice().reverse().flatMap(p => E(...p)));
    if (r.floor) { const m = Math.min(x1 - x0, 20), p = 1.0; quad(bucket('glow', r.id, '@glow'), [x0, .09, z1], [x1, .09, z1], [x1, .09, z0], [x0, .09, z0], [0, 1, 0], [.18, .18, .82, .18, .82, .82, .18, .82]); }
  }
  for (const [a, b, c, d] of SLABS) { boxQ('shell', '', 'thresh', a, -.6, b, c, 0, d); boxQ('lid', '', 'roof', a, H, b, c, H + .55, d); }
  boxQ('lid', '', 'roof', 32.3, H, 78, 41.7, H + .55, 92.2);
  // stair head room above the roof
  boxQ('lid', '', 'out', 31, H, 7.51, 31.5, 19, 29); boxQ('lid', '', 'out', 41.5, H, 7.51, 42, 19, 29); boxQ('lid', '', 'out', 31, H, 7.51, 42, 19, 8.01); boxQ('lid', '', 'out', 31, H + .5, 28.5, 42, 19, 29); boxQ('lid', '', 'trim', 30.4, 19, 6.9, 42.6, 19.5, 29.6);
  for (const t of TERRACES) for (const [a, b, c, d] of t.rects) boxQ('shell', '', 'terrace', a, -.55, b, c, -.02, d);
  const roofs = [[3.2, 96.9, 32.5, 106], [3.2, 95.08, 5.5, 97], [54.52, 101.9, 71.5, 106], [56.5, 98, 71.5, 102], [69.4, 96, 71.5, 98.1], [4, 44.12, 5.5, 67.69], [5.4, 45.5, 8, 66.01], [69.49, 44.12, 71, 67.69], [66.9, 45.5, 69.6, 66.01]];
  for (const [a, b, c, d] of roofs) boxQ('lid', '', 'trim', a, H - .1, b, c, H + .45, d);
  boxQ('lid', '', 'out', 0, H - .9, 105.4, 32.5, H + 1.1, 106); boxQ('lid', '', 'out', 54.5, H - .9, 105.4, 75, H + 1.1, 106); // front beams, carried to the plot edge columns
  for (const [x0, z0, x1, z1] of RAILS) {
    const V = x0 === x1, L = V ? z1 - z0 : x1 - x0, a = V ? z0 : x0, w = (V ? x0 : z0) - .05, n = Math.ceil(L / .42);
    span(V, w, -.06, .16, a, a + L, 3.3, 3.45, 'walnut'); span(V, w, 0, .1, a, a + L, .3, .4, 'frame'); for (let i = 0; i <= n; i++) { const s = a + i * L / n; span(V, w, .02, .08, s - .03, s + .03, 0, 3.3, 'frame'); }
    SOLIDS.push(V ? [x0 - .1, z0, x0 + .1, z1] : [x0, z0 - .1, x1, z0 + .1]);
  }
}

function buildStair() {
  const n = 11, rise = 5.5 / n, run = 10.5 / n;
  for (let i = 0; i < n; i++) {
    const z1 = 23.5 - i * run, z0 = z1 - run;
    boxQ('shell', '', 'step', 31.5, -rise * (i + 1) - .5, z0, 36.3, -rise * (i + 1), z1 + .08);            // down, left flight
    boxQ('shell', '', 'step', 36.7, rise * i - .15, z0, 41.5, rise * (i + 1), z1 + .08);                    // up, right flight
    boxQ('shell', '', 'step', 36.7, -11 + rise * i - .15, z0, 41.5, -11 + rise * (i + 1), z1 + .08);        // from the ground floor
    boxQ('lid', '', 'step', 31.5, 11 - rise * (i + 1) - .5, z0, 36.3, 11 - rise * i, z1 + .08);             // on to the roof
    for (const [x, y] of [[36.42, -rise * (i + 1)], [36.58, rise * (i + 1)]]) boxQ('shell', '', 'frame', x - .03, y, (z0 + z1) / 2 - .03, x + .03, y + 3, (z0 + z1) / 2 + .03);
  }
  boxQ('shell', '', 'step', 31.5, -6, 8.01, 41.5, -5.5, 13.05); boxQ('shell', '', 'step', 31.5, 5, 8.01, 41.5, 5.5, 13.05);
  for (const s of [-1, 1]) { const b = bucket('shell', '', 'walnut'), x0 = 36.5 + s * .08 - .07, x1 = x0 + .14; quad(b, [x0, 3.1, 23.5], [x1, 3.1, 23.5], [x1, 3.1 + s * 5.5, 13], [x0, 3.1 + s * 5.5, 13], [0, 1, 0], [0, 0, 1, 0, 1, 9, 0, 9]); quad(b, [x0, 2.95, 23.5], [x0, 3.1, 23.5], [x0, 3.1 + s * 5.5, 13], [x0, 2.95 + s * 5.5, 13], [-1, 0, 0], [0, 0, 1, 0, 1, 9, 0, 9]); quad(b, [x1, 3.1, 23.5], [x1, 2.95, 23.5], [x1, 2.95 + s * 5.5, 13], [x1, 3.1 + s * 5.5, 13], [1, 0, 0], [0, 0, 1, 0, 1, 9, 0, 9]); }
  SOLIDS.push([36.3, 8, 36.7, 23.5]);
  // walls and floors of the storey below that show through the stair well and the void
  for (const q of [[31, 7.5, 31.5, 29], [41.5, 7.5, 42, 29], [31, 28.5, 42, 29], [32, 77.5, 32.5, 92.2], [41.5, 77.5, 42, 92.2], [32, 77.5, 42, 78]]) boxQ('shell', '', 'trim', q[0], LOW, q[1], q[2], -.01, q[3]);
  boxQ('shell', '', 'step', 31.5, LOW - .3, 7.5, 41.5, LOW + .02, 28.5); boxQ('shell', '', 'step', 32.4, LOW - .3, 78, 41.6, LOW + .02, 92);
}

function buildOutside() {
  boxQ('ground', '', 'grass', -560, LOW - 1, -500, 640, LOW - .35, 620); boxQ('ground', '', 'paver', 0, LOW - 1, 0, 75, LOW - .02, 120); boxQ('ground', '', 'road', -560, LOW - 1, 124, 640, LOW - .2, 150); boxQ('ground', '', 'conc', -560, LOW - 1, 120.5, 640, LOW - .1, 124);
  for (let i = 0; i < 60; i++) boxQ('ground', '', 'trim', -400 + i * 14, LOW - .2, 136.7, -393 + i * 14, LOW - .18, 137.2, 'T');
  boxQ('ground', '', 'grass', 2, LOW - .02, 110, 28, LOW + .35, 119); boxQ('ground', '', 'grass', 47, LOW - .02, 110, 73, LOW + .35, 119);
  for (const q of [[-.5, -.5, 0, 120.5], [75, -.5, 75.5, 120.5], [0, -.5, 75, 0], [0, 120, 10, 120.5], [24, 120, 51, 120.5], [65, 120, 75, 120.5]]) { boxQ('ground', '', 'out', q[0], LOW - 1, q[1], q[2], LOW + 6, q[3]); boxQ('ground', '', 'trim', q[0] - .1, LOW + 6, q[1] - .1, q[2] + .1, LOW + 6.25, q[3] + .1); }
  for (const [x, w] of [[10, 14], [51, 14]]) for (let i = 0; i <= w * 2; i++) boxQ('ground', '', 'frame', x + i / 2 - .06, LOW, 120.2, x + i / 2 + .06, LOW + 5.6, 120.32);
  // a simple street around the plot, for the views from windows and terraces
  cur.room = ''; cur.layer = 'ground'; seed = 41;
  const tree = (x, z, s) => { K.cy(.35 * s, .55 * s, 9 * s, 'bark', x, LOW + 4.5 * s, z); for (let i = 0; i < 7; i++) K.sphere(Math.round((2.6 + (i % 3) * .7) * s * 2) / 2, i % 2 ? 'leaf' : 'leaf2', x + Math.cos(i * 2.4) * 2.3 * s, LOW + (10.5 + (i % 4) * 1.5) * s, z + Math.sin(i * 2.4) * 2.3 * s); };
  for (let i = 0; i < 9; i++) { tree(-120 + i * 34 + rnd() * 8, 157 + rnd() * 3, .9 + rnd() * .4); if (i < 8) tree(-130 + i * 38 + rnd() * 9, -26 - rnd() * 14, 1 + rnd() * .5); }
  tree(8, 114, .75); tree(67, 114, .75);
  const house = (x, z, w, d, h, m) => { boxQ('ground', '', m, x, LOW - .5, z, x + w, LOW + h, z + d); boxQ('ground', '', 'trim', x - 1, LOW + h, z - 1, x + w + 1, LOW + h + 1, z + d + 1); for (let y = 3; y + 6 < h; y += 11) { for (let a = 5; a < w - 6; a += 11) for (const q of [z - .1, z + d - .1]) boxQ('ground', '', 'darkglass', x + a, LOW + y, q, x + a + 5.5, LOW + y + 5, q + .2); for (let a = 5; a < d - 6; a += 12) for (const q of [x - .1, x + w - .1]) boxQ('ground', '', 'darkglass', q, LOW + y, z + a, q + .2, LOW + y + 5, z + a + 5); } };
  [[-170, 178, 58, 60, 22, 'out2'], [-92, 182, 64, 60, 33, 'conc'], [-8, 176, 60, 60, 23, 'trim'], [72, 184, 62, 60, 33, 'out2'], [156, 178, 60, 60, 22, 'conc'], [-104, 14, 62, 84, 22, 'conc'], [-190, 20, 60, 80, 33, 'trim'], [118, 12, 62, 86, 23, 'out2'], [204, 20, 60, 80, 33, 'conc'], [-90, -120, 60, 66, 22, 'trim'], [0, -124, 66, 66, 33, 'out2'], [88, -120, 60, 66, 22, 'conc']].forEach(a => house(...a));
}

// ---------- furniture kit: draws shapes through a transform into the buckets
const geoCache = new Map();
function rbox(r, w, h, d) { // rounded box
  const s = r > .09 ? 2 : 1, n = s * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), p = g.attributes.position, q = g.attributes.normal, v = new THREE.Vector3(), m = new THREE.Vector3(), hs = .5 / n;
  r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); m.set(v.x - Math.sign(v.x) * hs, v.y - Math.sign(v.y) * hs, v.z - Math.sign(v.z) * hs); const sx = Math.sign(v.x), sy = Math.sign(v.y), sz = Math.sign(v.z); m.set(Math.abs(v.x) < .4999 && Math.abs(m.x) < hs * 1.01 * 0 ? 0 : m.x, m.y, m.z); m.normalize(); p.setXYZ(i, (w / 2 - r) * sx + m.x * r, (h / 2 - r) * sy + m.y * r, (d / 2 - r) * sz + m.z * r); q.setXYZ(i, m.x, m.y, m.z); }
  return g;
}
const stack = [new THREE.Matrix4()], cur = { room: '', layer: 'shell' }, bb = [];
const tmpM = new THREE.Matrix4(), tmpE = new THREE.Euler(), vv = new THREE.Vector3(), nn = new THREE.Vector3(), nm = new THREE.Matrix3();
const ROOMKEYS = { bulb: '@bulb', strip: '@bulb', shade: '@shade', halo: '@halo' };
function emit(geo, m, x, y, z, rx = 0, rz = 0, ry = 0) {
  const M = tmpM.makeRotationFromEuler(tmpE.set(rx, ry, rz, 'YXZ')).setPosition(x, y, z).premultiply(stack[stack.length - 1]); nm.getNormalMatrix(M);
  const layer = m === 'glass' ? 'glass' : m === 'halo' ? 'halo' : cur.layer, b = bucket(layer, cur.room, ROOMKEYS[m] || m), o = b.p.length / 3, P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, keep = m === 'halo' || m === 'screen' || m.startsWith('art');
  for (let i = 0; i < P.count; i++) {
    const lx = P.getX(i), ly = P.getY(i), lz = P.getZ(i), ax = Math.abs(N.getX(i)), ay = Math.abs(N.getY(i)), az = Math.abs(N.getZ(i));
    vv.set(lx, ly, lz).applyMatrix4(M); nn.set(N.getX(i), N.getY(i), N.getZ(i)).applyMatrix3(nm).normalize(); b.p.push(vv.x, vv.y, vv.z); b.n.push(nn.x, nn.y, nn.z);
    if (keep) b.u.push(U.getX(i), U.getY(i)); else ax > ay && ax > az ? b.u.push(lz, ly) : ay > az ? b.u.push(lz, lx) : b.u.push(lx, ly);
    if (vv.y > .3 && vv.y < 2.3) bb.push(vv.x, vv.z);
  }
  if (geo.index) for (const i of geo.index.array) b.i.push(o + i); else for (let i = 0; i < P.count; i++) b.i.push(o + i);
}
const cached = (k, f) => { let g = geoCache.get(k); if (!g) geoCache.set(k, g = f()); return g; };
const K = {
  bx(w, h, d, m, x, y, z, r = 0, rx = 0) { emit(cached(['b', w, h, d, r].join(), () => r && Math.min(w, h, d) > .03 ? rbox(r, w, h, d) : new THREE.BoxGeometry(w, h, d)), m, x, y, z, rx); },
  cy(a, b, h, m, x, y, z, rx = 0, rz = 0) { emit(cached(['c', a, b, h].join(), () => new THREE.CylinderGeometry(a, b, h, Math.max(a, b) > .3 ? 28 : 10)), m, x, y, z, rx, rz); },
  cone(a, b, h, m, x, y, z) { emit(cached(['o', a, b, h].join(), () => new THREE.CylinderGeometry(a, b, h, 22, 1, m === 'shade' || m === 'brass')), m, x, y, z); },
  sphere(r, m, x, y, z) { emit(cached('s' + r, () => new THREE.SphereGeometry(r, 12, 9)), m, x, y, z); },
  oval(a, b, h, m, x, y, z) { emit(cached(['v', a, b, h].join(), () => { const g = new THREE.CylinderGeometry(1, .82, h, 28); g.scale(a, 1, b); return g; }), m, x, y, z); },
  ring(r, t, m, y) { emit(cached('r' + r, () => { const g = new THREE.TorusGeometry(r, t, 8, 40); g.rotateX(UP); return g; }), m, 0, y, 0); },
  plane(w, h, m, x, y, z) { emit(cached(['p', w, h].join(), () => new THREE.PlaneGeometry(w, h)), m, x, y, z); },
  leaf(s, m, x, y, z, a, t) { emit(cached('l' + s, () => { const g = new THREE.PlaneGeometry(s * .55, s * 1.7, 4, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / (s * 1.7) + .5; p.setXYZ(i, p.getX(i) * Math.sin(Math.PI * Math.min(.98, v * .93 + .05)) , v * s * 1.7, Math.pow(v, 2) * s * .55 - Math.abs(p.getX(i)) * .4); } g.computeVertexNormals(); return g; }), m, x, y, z, t, 0, a); },
  wavy(w, h, m, x, y0, z) { emit(cached(['w', w, h].join(), () => { const g = new THREE.PlaneGeometry(w, h, 40, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w + .5) * 34) * .13); g.computeVertexNormals(); return g; }), m, x, y0 + h / 2, z); },
  halo(s, x, y, z) { emit(cached('h' + s, () => new THREE.PlaneGeometry(s, s)), 'halo', x, y, z); },
  sub(x, y, z, ry, f) { stack.push(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z).premultiply(stack[stack.length - 1])); f(); stack.pop(); },
};
const FACE = { S: 0, E: UP, N: Math.PI, W: -UP }, FANS = [];
function buildFurniture() {
  const F = makeFurniture(K), through = new Set(['rug', 'art', 'curtains', 'ac', 'bathmat', 'disc', 'pendants', 'chandelier', 'tray', 'uppers', 'jars']);
  for (const [kind, room, x, z, f, o] of PLACE) {
    if (kind === 'FAN') { FANS.push([x, z]); continue; }
    cur.room = room; cur.layer = o && o.top ? 'top' : 'furn'; bb.length = 0;
    K.sub(x, 0, z, FACE[f], () => F[kind](o || {}));
    if (!through.has(kind) && bb.length) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < bb.length; i += 2) { a = Math.min(a, bb[i]); c = Math.max(c, bb[i]); b = Math.min(b, bb[i + 1]); d = Math.max(d, bb[i + 1]); } SOLIDS.push([a, b, c, d]); }
  }
}

function flush(groups) {
  for (const b of BUCKET.values()) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); if (b.e.length) g.setAttribute('edge', new THREE.Float32BufferAttribute(b.e, 4)); g.setIndex(b.i);
    const m = new THREE.Mesh(g, mat(b.key, b.room)), soft = /glass|halo|glow/.test(b.layer) || /@bulb|@shade|pane|glass/.test(b.key);
    m.castShadow = !soft && b.layer !== 'top' && b.key !== 'ceiling' && !(b.layer === 'ground' && b.key !== 'out'); m.receiveShadow = !soft; m.renderOrder = soft ? 2 : 0; m.userData = b.room ? { room: b.room } : {}; groups[b.layer].add(m);
  }
  BUCKET.clear(); geoCache.clear();
}
