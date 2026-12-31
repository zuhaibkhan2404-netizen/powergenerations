{
const $ = id => document.getElementById(id), touch = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = $('view');
let gl; try { gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('load').textContent = 'This browser could not start 3D graphics. Turn on hardware acceleration or open the page in another browser.'; throw e; }
let pr = Math.min(devicePixelRatio || 1, touch ? 1.5 : 1.75); gl.setPixelRatio(pr); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.shadowMap.autoUpdate = true; gl.toneMapping = THREE.CustomToneMapping;
// Khronos neutral curve: leaves paint colours close to their swatches and only rolls off highlights
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping(vec3 color){color*=toneMappingExposure;float x=min(color.r,min(color.g,color.b));float o=x<.08?x-6.25*x*x:.04;color-=o;float p=max(color.r,max(color.g,color.b));if(p<.76)return color;float d=.24;float n=1.-d*d/(p+d-.76);color*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(color,vec3(n),g);}`);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(68, 1, .15, 900); cam.rotation.order = 'YXZ';

const G = {}; for (const k of ['shell', 'lid', 'ground', 'glass', 'furn', 'top', 'halo', 'glow']) scene.add(G[k] = new THREE.Group());
buildWalls(); buildFloors(); buildStair(); buildUpper(); buildOutside(); buildFurniture(); flush(G);

// doors
const leafGeo = new THREE.BoxGeometry(1, 1, 1), rank = r => !r ? 0 : r.floor === 'bath' ? 5 : /closet|dress|store|powder/.test(r.id) ? 4 : /kitchen/.test(r.id) ? 3 : /bed/.test(r.id) ? 2 : 1;
for (const d of DOORS) {
  const p = new THREE.Group(), L = d.b - d.a, m = d.k === 'm' ? mat('walnut') : d.k === 't' ? mat('frame') : mat('oak'), add = (w, h, t, mt, x, y, z, sh = true) => { const q = new THREE.Mesh(leafGeo, mt); q.scale.set(w, h, t); q.position.set(x, y, z); q.castShadow = sh; q.receiveShadow = true; p.add(q); };
  if (d.k === 't') { for (const x of [.13, L - .13]) add(.26, d.h, .12, m, x, d.h / 2, 0); for (const y of [.4, d.h - .15]) add(L, y < 1 ? .8 : .3, .12, m, L / 2, y, 0); add(L - .5, d.h - 1.1, .03, mat('glass'), L / 2, d.h / 2 + .25, 0, false); }
  else { add(L, d.h, .13, m, L / 2, d.h / 2 + .03, 0); for (const s of [-1, 1]) for (const [y, h] of [[1.7, 2.3], [4.95, 3.3]]) add(L - .8, h, .03, m, L / 2, y, s * .075); }
  for (const s of [-1, 1]) { add(.45, .06, .06, mat('brass'), L - .4, 3.3, s * .17, false); add(.12, .3, .05, mat('brass'), L - .22, 3.3, s * .09, false); }
  const mid = (d.a + d.b) / 2, A = d.V ? roomAt(d.w + 1.2, mid) : roomAt(mid, d.w + 1.2), B = d.V ? roomAt(d.w - .7, mid) : roomAt(mid, d.w - .7), dir = rank(A) >= rank(B) ? 1 : -1;
  const hinge = d.flip ? d.b : d.a, inn = d.k === 'm' ? -1 : dir; p.position.set(d.V ? d.w + .25 : hinge, d.y0, d.V ? hinge : d.w + .25); d.base = (d.V ? -UP : 0) + (d.flip ? Math.PI : 0); d.dir = (d.V ? inn : -inn) * (d.flip ? -1 : 1); if (d.V && d.k === 'm') d.dir *= -1; d.t = 0; d.x = d.V ? d.w + .25 : mid; d.z = d.V ? mid : d.w + .25; d.g = p; p.rotation.y = d.base; scene.add(p);
}
// ceiling fans
const fans = FANS.map(([x, z]) => { const f = new THREE.Group(), add = (g, m, y) => { const q = new THREE.Mesh(g, mat(m)); q.position.y = y; f.add(q); return q; }; add(new THREE.CylinderGeometry(.05, .05, 1.1, 8), 'brass', .75); add(new THREE.CylinderGeometry(.45, .35, .4, 20), 'brass', .1); for (let i = 0; i < 4; i++) { const b = add(new THREE.BoxGeometry(2.1, .04, .5), 'walnut', .1); b.position.set(Math.cos(i * UP) * 1.45, .1, Math.sin(i * UP) * 1.45); b.rotation.y = -i * UP; } f.position.set(x, H - 1.3, z); G.top.add(f); return f; });
// bed rooms with a fan get four small ceiling lights around it
for (const r of ROOMS) if (/bed/.test(r.id)) { const q = r.rects[0], mx = (q[2] - q[0]) * .27, mz = (q[3] - q[1]) * .27; for (const [x, z] of [[q[0] + mx, q[1] + mz], [q[2] - mx, q[1] + mz], [q[0] + mx, q[3] - mz], [q[2] - mx, q[3] - mz]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .06, 24), mat('@bulb', r.id)); c.position.set(x, H - .04, z); G.top.add(c); } }

// ---------- light
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({ side: 1, depthWrite: false, uniforms: { a: { value: hex('#fff') }, b: { value: hex('#fff') } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,pow(clamp(p.y*1.4+.06,0.,1.),.6)),1.);\n#include <colorspace_fragment>\n}' })); scene.add(sky);
const hemi = new THREE.HemisphereLight('#fff', '#fff', 1), sun = new THREE.DirectionalLight('#fff', 3); scene.add(hemi, sun, sun.target);
sun.target.position.set(37.5, 0, 60); sun.position.set(-50, 78, 132); sun.castShadow = true; sun.shadow.mapSize.setScalar(touch ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -78, right: 78, top: 78, bottom: -78, near: 10, far: 300 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .08; sun.shadow.autoUpdate = false;
{ // reflections: a small bright studio
  const s = new THREE.Scene(), add = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: hex(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: '#8d867c', side: 1 }))); add('#fff1dc', 5, 6, 6, 0, 5.8, .01); add('#dfeeff', 4, 5, 5, -9.8, 1, 2); add('#dfeeff', 3, 6, 4, 3, 1, 9.8); add('#6d5b4a', 1, 20, 20, 0, -5.9, .01);
  const p = new THREE.PMREMGenerator(gl); scene.environment = p.fromScene(s, .03).texture;
}
const SKY = {
  Day: { a: '#4f93cf', b: '#dcebf3', hs: '#fdf6ec', hg: '#c9b79f', h: 1.25, sc: '#fff0d8', s: 4.2, env: .42, lamp: .34, halo: .2, exp: .95, pos: [-50, 78, 132], glow: 0 },
  Evening: { a: '#3d4f7e', b: '#f2ab78', hs: '#ffd9bd', hg: '#8f7463', h: .62, sc: '#ff9a55', s: 2.4, env: .26, lamp: .75, halo: .42, exp: .92, pos: [-95, 34, 110], glow: .4 },
  Night: { a: '#060b1a', b: '#1c2a47', hs: '#aebcdc', hg: '#54483e', h: .24, sc: '#9db7e6', s: .35, env: .12, lamp: .9, halo: .5, exp: .98, pos: [-50, 90, 120], glow: .8 },
};
const refl = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), eye = new THREE.CubeCamera(.4, 60, refl); scene.add(eye); const mirrors = G.furn.children.filter(m => m.material === mat('mirror')); let reflIn = 0; mat('mirror').envMap = refl.texture;
scene.fog = new THREE.Fog('#fff', 190, 600);
const TONE = { Warm: '#ffdcb4', Neutral: '#fff0de', Cool: '#e4edff' };
const N = touch ? 3 : 5, pool = Array.from({ length: N }, () => { const l = new THREE.PointLight('#fff', 0, 46, 1.7); l.castShadow = true; l.shadow.mapSize.setScalar(touch ? 512 : 1024); l.shadow.bias = -.004; l.shadow.normalBias = .06; l.shadow.radius = 3; l.shadow.camera.near = .3; l.shadow.autoUpdate = false; l.position.set(0, -60, 0); scene.add(l); return { l, id: null, lv: 0 }; });

// ---------- state
const S = { mode: 'walk', time: 'Day', room: ROOMS[0], place: null };
const store = 'house3d-ground-v1'; let saved = {}; try { saved = JSON.parse(localStorage.getItem(store) || '{}'); } catch (e) { }
for (const r of ROOMS) { const s = (saved.rooms || {})[r.id] || {}; r.def = { paint: r.paint, accent: r.accent }; r.on = s.on !== false; r.tone = TONE[s.tone] ? s.tone : 'Warm'; r.lv = +s.lv || 100; if (/^#[0-9a-f]{6}$/i.test(s.paint)) r.paint = s.paint; if (/^#[0-9a-f]{6}$/i.test(s.accent)) r.accent = s.accent; }
if (SKY[saved.time]) S.time = saved.time;
const save = () => { try { localStorage.setItem(store, JSON.stringify({ time: S.time, rooms: Object.fromEntries(ROOMS.map(r => [r.id, { on: r.on, tone: r.tone, lv: r.lv, paint: r.paint, accent: r.accent }])) })); } catch (e) { } };
const RM = (k, r) => ROOMMAT[k + r.id];
function dress(r) { // apply a room's paint and lamp settings
  for (const [k, c] of [['@paint', r.paint], ['@accent', r.accent], ['@tile', r.accent]]) RM(k, r)?.color.set(c);
  const t = SKY[S.time], c = hex(TONE[r.tone]), v = r.on ? r.lv / 100 : 0;
  RM('@bulb', r)?.color.copy(r.on ? c.clone().lerp(hex('#fff'), .45).multiplyScalar(.5 + v * 1.1) : hex('#b9b4aa'));
  const h = RM('@halo', r); if (h) h.color.copy(c).multiplyScalar(t.halo * v); const g = RM('@glow', r); if (g) { g.color.copy(c).multiplyScalar(t.glow * v); g.visible = S.mode === 'model' && r.on && t.glow > 0; }
  const s = RM('@shade', r); if (s) { s.emissive.copy(c); s.emissiveIntensity = v * .85; }
}
function setTime(k) {
  S.time = k; const t = SKY[k]; sky.material.uniforms.a.value.set(t.a); sky.material.uniforms.b.value.set(t.b); scene.fog.color.set(t.b); reflIn = .6; hemi.color.set(t.hs); hemi.groundColor.set(t.hg); sun.color.set(t.sc); sun.intensity = t.s; sun.position.set(...t.pos); sun.shadow.needsUpdate = true;
  setMood(); ROOMS.forEach(dress); marks();
}
function setMood() { const t = SKY[S.time], m = S.mode === 'model'; hemi.intensity = t.h * (!m ? 1 : S.time === 'Night' ? 4 : S.time === 'Evening' ? 1.5 : 1); scene.fog.near = m ? 400 : 190; scene.fog.far = m ? 900 : 600; gl.toneMappingExposure = t.exp; for (const o of [...Object.values(MATS), ...Object.values(ROOMMAT)]) if (o.isMeshStandardMaterial) o.envMapIntensity = t.env * (o.metalness > .5 ? 1.9 : 1); }

// ---------- walking
const P = { x: 0, z: 0, y: 0, yaw: 0, pitch: -.06, still: 9, vx: 0, vz: 0 }, RAD = .62;
const inR = (q, x, z, e = 0) => x > q[0] - e && x < q[2] + e && z > q[1] - e && z < q[3] + e;
const PLOT = [.5, .5, 74.5, 119.5];
function push(x, z) { for (let k = 0; k < 3; k++) for (const q of SOLIDS) { if (!inR(q, x, z, RAD)) continue; const cx = Math.max(q[0], Math.min(x, q[2])), cz = Math.max(q[1], Math.min(z, q[3])), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); if (d >= RAD) continue; if (d > 1e-5) { x = cx + dx / d * RAD; z = cz + dz / d * RAD; } else { const m = [x - q[0], q[2] - x, z - q[1], q[3] - z], i = m.indexOf(Math.min(...m)); if (i === 0) x = q[0] - RAD; if (i === 1) x = q[2] + RAD; if (i === 2) z = q[1] - RAD; if (i === 3) z = q[3] + RAD; } } return [x, z]; }
const ok = (x, z) => inR(PLOT, x, z);
const floorY = levelAt;

// path finding on a half-foot grid
const C = .5, GW = 150, GH = 240, free = new Uint8Array(GW * GH);
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = (i + .5) * C, z = (j + .5) * C; free[j * GW + i] = inR(PLOT, x, z) && !(x > 36 && inR(STAIR, x, z)) && !SOLIDS.some(q => { const cx = Math.max(q[0], Math.min(x, q[2])), cz = Math.max(q[1], Math.min(z, q[3])); return Math.hypot(x - cx, z - cz) < RAD + .02; }) ? 1 : 0; }
const cell = (x, z) => { const i = Math.floor(x / C), j = Math.floor(z / C); return i >= 0 && j >= 0 && i < GW && j < GH ? j * GW + i : -1; };
function nearFree(x, z, max = 7) { let best = -1, bd = max; for (let k = 0; k < free.length; k++) if (free[k]) { const d = Math.hypot((k % GW + .5) * C - x, (Math.floor(k / GW) + .5) * C - z); if (d < bd) { bd = d; best = k; } } return best; }
function route(x0, z0, x1, z1) {
  const a = nearFree(x0, z0), b = nearFree(x1, z1); if (a < 0 || b < 0) return null;
  const g = new Float64Array(GW * GH).fill(1e9), from = new Int32Array(GW * GH).fill(-1), bx = b % GW, bz = Math.floor(b / GW), q = [[0, a]]; g[a] = 0;
  const up = (v) => { q.push(v); let i = q.length - 1; while (i) { const p = (i - 1) >> 1; if (q[p][0] <= q[i][0]) break;[q[p], q[i]] = [q[i], q[p]]; i = p; } }, down = () => { const t = q[0], l = q.pop(); if (q.length) { q[0] = l; let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= q.length) break; if (c + 1 < q.length && q[c + 1][0] < q[c][0]) c++; if (q[i][0] <= q[c][0]) break;[q[c], q[i]] = [q[i], q[c]]; i = c; } } return t; };
  while (q.length) { const c = down()[1]; if (c === b) break; const cx = c % GW, cz = Math.floor(c / GW); for (let dx = -1; dx < 2; dx++) for (let dz = -1; dz < 2; dz++) { if (!dx && !dz) continue; const n = (cz + dz) * GW + cx + dx; if (!free[n] || (dx && dz && (!free[cz * GW + cx + dx] || !free[(cz + dz) * GW + cx]))) continue; const v = g[c] + Math.hypot(dx, dz); if (v < g[n] - 1e-6) { g[n] = v; from[n] = c; up([v + Math.hypot(cx + dx - bx, cz + dz - bz), n]); } } }
  if (from[b] < 0 && a !== b) return null;
  const pts = []; for (let c = b; c >= 0; c = from[c]) pts.unshift([(c % GW + .5) * C, (Math.floor(c / GW) + .5) * C]);
  const see = (p, r) => { const n = Math.ceil(Math.hypot(p[0] - r[0], p[1] - r[1]) / .2); for (let i = 0; i <= n; i++) if (!free[cell(p[0] + (r[0] - p[0]) * i / n, p[1] + (r[1] - p[1]) * i / n)]) return false; return true; };
  const out = [pts[0]]; let i = 0; while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !see(pts[i], pts[j])) j--; out.push(pts[j]); i = j; } return out;
}
let path = null, tour = null;
const yawTo = (x, z, tx, tz) => Math.atan2(x - tx, z - tz), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function goTo(place, walk) {
  const [x, z, tx, tz] = place.spot; if (S.mode !== 'walk') setMode('walk');
  if (walk) { path = route(P.x, P.z, x, z); if (path) { path.end = yawTo(x, z, tx, tz); return; } }
  path = null; [P.x, P.z] = push(x, z); P.y = levelAt(P.x, P.z); P.yaw = yawTo(x, z, tx, tz); P.pitch = -.08; P.vx = P.vz = 0; P.still = 9; where(true); reflIn = .15; lamps(true);
}
const TOUR = ['entry', 'lounge', 'kitchen', 'store', 'dining', 'powder', 'drawing', 'bed4', 'closet4', 'bath4', 'lobby', 'bed3', 'dress3', 'bath3', 'bed2', 'closet2', 'bath2', 'bed1', 'closet1', 'bath1', 'bath1b', 'stair', 'rear', 'left', 'parking', 'guard', 'porch', 'lawn', 'right', 'court'], ALL = [...ROOMS, ...TERRACES], find = id => ALL.find(r => r.id === id);
function setTour(on) { tour = on ? { i: Math.max(-1, TOUR.indexOf((S.place || S.room).id) - 1), wait: 0, left: TOUR.length } : null; if (!on) path = null; $('tour').textContent = on ? 'Stop the tour' : 'Guided tour'; $('tour').setAttribute('aria-pressed', on); }
function stopAuto() { if (tour) setTour(false); path = null; }

const keys = {}; const KEY = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', ShiftLeft: 'run', ShiftRight: 'run' };
addEventListener('keydown', e => { const k = KEY[e.code]; if (!k || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey) return; e.preventDefault(); keys[k] = 1; quiet(); if (k !== 'run') stopAuto(); if (S.mode !== 'walk') setMode('walk'); });
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) keys[k] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });

// ---------- pointer: drag to look or orbit, click to walk or enter
const O = { yaw: .55, pitch: .82, d: 150, tx: 37.5, tz: 60 }, ptr = new Map(); let moved = 0, pinch = 0;
const ray = new THREE.Raycaster();
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; pinch = 0; cv.focus({ preventScroll: true }); });
cv.addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (S.mode === 'model') { if (pinch) O.d = Math.max(35, Math.min(260, O.d * pinch / d)); pan(dx / 2, dy / 2); } pinch = d; return; }
  if (S.mode === 'model') { if (e.shiftKey || e.buttons === 2) pan(dx, dy); else { O.yaw -= dx * .006; O.pitch = Math.max(.15, Math.min(1.54, O.pitch + dy * .005)); } }
  else { if (moved > 6 && tour) setTour(false); P.yaw += dx * .0042; P.pitch = Math.max(-1.35, Math.min(1.35, P.pitch + dy * .0036)); if (path) path.end = null; }
});
function pan(dx, dy) { const k = O.d * .0013, c = Math.cos(O.yaw), s = Math.sin(O.yaw); O.tx = Math.max(-10, Math.min(85, O.tx - (dx * c + dy * s) * k)); O.tz = Math.max(-10, Math.min(130, O.tz - (dy * c - dx * s) * k)); }
const quiet = () => { clearTimeout(quiet.t); quiet.t = setTimeout(() => { $('hint').style.opacity = 0; }, 2500); };
const up = e => { const had = ptr.delete(e.pointerId); quiet(); if (e.type === 'pointerup' && had && !ptr.size && moved < 7) tap(e); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); if (S.mode === 'model') O.d = Math.max(35, Math.min(260, O.d * (1 + Math.sign(e.deltaY) * .08))); else { cam.fov = Math.max(35, Math.min(80, cam.fov + Math.sign(e.deltaY) * 3)); cam.updateProjectionMatrix(); } }, { passive: false });
function tap(e) {
  const b = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam);
  const o = ray.ray.origin, d = ray.ray.direction; const fy = S.mode === 'model' ? 0 : P.y; let t = d.y < -.01 ? (fy - o.y) / d.y : 1e9;
  if (S.mode === 'model') { if (t > 1e8) return; const x = o.x + d.x * t, z = o.z + d.z * t, r = ALL.find(q => q.rects.some(k => inR(k, x, z, .4))); if (r) goTo(r); return; }
  const h = ray.intersectObjects(G.shell.children, false).find(q => q.point.y > P.y + .6); if (h && h.distance < t) t = Math.max(0, h.distance - 1.2); if (t > 1e8) return;
  if (tour) setTour(false); path = route(P.x, P.z, o.x + d.x * t, o.z + d.z * t);
}
// thumb stick
const stick = { x: 0, y: 0 }, sk = $('stick'), nub = sk.firstElementChild; const sm = e => { const b = sk.getBoundingClientRect(); let x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1; const l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; nub.style.transform = `translate(${stick.x * 30}px,${stick.y * 30}px)`; };
sk.addEventListener('pointerdown', e => { sk.setPointerCapture(e.pointerId); stopAuto(); sm(e); }); sk.addEventListener('pointermove', e => { if (sk.hasPointerCapture(e.pointerId)) sm(e); }); for (const k of ['pointerup', 'pointercancel']) sk.addEventListener(k, () => { stick.x = stick.y = 0; nub.style.transform = ''; });

// ---------- modes
function setMode(m) {
  S.mode = m; const w = m === 'walk'; if (!w) stopAuto(); G.lid.visible = G.top.visible = G.halo.visible = w; cam.near = w ? .15 : 2; cam.fov = w ? 68 : 40; cam.updateProjectionMatrix(); sun.shadow.needsUpdate = true; document.body.dataset.mode = m;
  $('walk').setAttribute('aria-pressed', w); $('model').setAttribute('aria-pressed', !w); if (!w) O.d = innerWidth < innerHeight ? 215 : 150; setMood(); ROOMS.forEach(dress); lamps(true); hint();
}
const hint = () => { $('hint').style.opacity = 1; $('hint').textContent = S.mode === 'model' ? 'Drag to turn, scroll or pinch to zoom. Tap a room to step inside.' : touch ? 'Drag to look, use the stick to walk, or tap the floor.' : 'Drag to look. Walk with W A S D or the arrow keys, or click the floor.'; };

// lamps: the nearest rooms get real shadow-casting lights, reassigned as you move
function lamps(now) {
  const t = SKY[S.time], c = [];
  if (S.mode === 'walk') for (const r of ROOMS) if (r.on) r.lights.forEach(([x, z], i) => { let d = Math.hypot(x - P.x, z - P.z); if (r !== S.room || S.place) d += 6; c.push({ k: r.id + i, r, x, z, d }); });
  if (S.mode === 'walk' && S.room && find('entry').on && S.time !== 'Day') for (const [x, z, i] of [[37, 96, 'p'], [16, 101, 'q']]) c.push({ k: 'out' + i, r: find('entry'), x, z, y: 9.3, d: Math.hypot(x - P.x, z - P.z) + (S.place ? 0 : 14) });
  c.sort((a, b) => a.d - b.d); const want = c.slice(0, N), keep = new Set();
  for (const w of want) { const p = pool.find(q => q.id === w.k); if (p) { p.r = w.r; keep.add(p); w.done = 1; } }
  for (const w of want) if (!w.done) { const p = pool.find(q => !keep.has(q)); p.id = w.k; p.r = w.r; p.lv = now ? 1 : 0; p.l.position.set(w.x, w.y || (w.r.id === 'guard' ? 5.2 : w.r.id === 'dining' ? 6.9 : w.r.id === 'entry' ? 9.4 : 8.2), w.z); p.l.shadow.needsUpdate = true; keep.add(p); }
  for (const p of pool) { if (!keep.has(p)) { p.id = null; p.r = null; } if (now && p.r) p.lv = 1; }
}
function lampLevels(dt) { const t = SKY[S.time]; for (const p of pool) { p.lv += ((p.r ? 1 : 0) - p.lv) * Math.min(1, dt * 7); if (p.r) { p.l.color.set(TONE[p.r.tone]); const q = p.r.rects[0], a = (q[2] - q[0]) * (q[3] - q[1]); p.l.intensity = p.lv * t.lamp * p.r.lv / 100 * (52 + Math.min(150, a * .42)); } else p.l.intensity = 0; } }

// ---------- plan
const NS = 'http://www.w3.org/2000/svg', plan = $('plan'); let me;
{
  const el = (n, a, p = plan) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
  for (const r of ALL) { const g = el('g', { class: 'rm', 'data-id': r.id }); el('title', {}, g).textContent = r.name; for (const [a, b, c, d] of r.rects) el('rect', { x: a - .25, y: b - .25, width: c - a + .5, height: d - b + .5 }, g); g.addEventListener('click', () => { stopAuto(); goTo(r); }); }
  let red = ''; for (const [ax, w, a, b, ops] of [...WALLS, ['H', 0, 0, 75, []], ['V', 0, 10, 120, []], ['V', 74.5, 0, 120, []], ['H', 119.5, 0, 75, [[7.6, 18.9], [20.1, 24.1]]], ['V', 52, 0, 10, []], ['H', 10, 0, 5.5, []], ['H', 111.5, 0, 5.6, [[2.5, 5]]], ['V', 6.5, 113, 120, []]]) { let s = a; const c = w + .25, L = (p, q) => red += ax === 'V' ? `M${c} ${p}V${q}` : `M${p} ${c}H${q}`; for (const [o0, o1] of ops) { if (o0 > s) L(s, o0); s = o1; } if (b > s) L(s, b); } el('path', { d: red, class: 'wl' });
  let st = ''; for (let i = 0; i < 11; i++) st += `M${i < 4 ? 31.5 : 36.5} ${23.35 - i * .835}H41.5`; st += 'M36.5 15V23.35M32.5 97L36.5 101H41.5M31.3 97L36.3 102H41.5M30.1 97L36 102.8H41.5'; el('path', { d: st, class: 'st' }); me = el('g', { class: 'me' }); el('path', { d: 'M0 0L-5 -9A10.3 10.3 0 0 1 5 -9Z', class: 'cone' }, me); el('circle', { r: 1.7 }, me);
}

// ---------- panel
const sel = $('room'); for (const apt of new Set(ALL.map(r => r.apt))) { const g = document.createElement('optgroup'); g.label = apt; for (const r of ALL) if (r.apt === apt) g.append(new Option(r.name, r.id)); sel.append(g); }
sel.addEventListener('change', () => { stopAuto(); goTo(find(sel.value)); cv.focus({ preventScroll: true }); });
for (const [id, k] of [['wall', 'paint'], ['feature', 'accent']]) { for (const [n, c] of PAINTS) { const b = document.createElement('button'); b.className = 'sw'; b.style.background = c; b.dataset.c = c; b.title = n; b.setAttribute('aria-label', n); b.addEventListener('click', () => paint(k, c)); $(id).append(b); } const i = document.createElement('input'); i.type = 'color'; i.id = id + '-custom'; i.setAttribute('aria-label', 'Custom colour'); i.title = 'Custom colour'; i.addEventListener('input', () => paint(k, i.value)); $(id).append(i); }
function paint(k, c) { const r = S.room; r[k] = c; if (k === 'paint' && !r.side && r.floor !== 'bath') r.accent = c; dress(r); marks(); save(); reflIn = .4; }
const seg = (id, list, f) => { for (const k of list) { const b = document.createElement('button'); b.textContent = k; b.dataset.k = k; b.addEventListener('click', () => { f(k); marks(); save(); }); $(id).append(b); } };
seg('time', Object.keys(SKY), setTime); seg('tone', Object.keys(TONE), k => { S.room.tone = k; dress(S.room); });
$('lamp').addEventListener('click', () => { S.room.on = !S.room.on; dress(S.room); lamps(); marks(); save(); });
$('all').addEventListener('click', () => { const on = !ROOMS.every(r => r.on); ROOMS.forEach(r => { r.on = on; dress(r); }); lamps(); marks(); save(); });
$('level').addEventListener('input', e => { S.room.lv = +e.target.value; dress(S.room); marks(); save(); });
$('reset').addEventListener('click', () => { Object.assign(S.room, S.room.def, { on: true, tone: 'Warm', lv: 100 }); dress(S.room); lamps(); marks(); save(); });
$('walk').addEventListener('click', () => setMode('walk')); $('model').addEventListener('click', () => setMode('model')); $('tour').addEventListener('click', () => { if (S.mode !== 'walk') setMode('walk'); setTour(!tour); });
$('edit').addEventListener('click', () => { const o = document.body.classList.toggle('open'); $('edit').setAttribute('aria-expanded', o); });
function marks() {
  const r = S.room; for (const [id, k] of [['wall', 'paint'], ['feature', 'accent']]) { for (const b of $(id).querySelectorAll('.sw')) b.setAttribute('aria-pressed', b.dataset.c === r[k]); $(id + '-custom').value = r[k]; }
  for (const b of $('time').children) b.setAttribute('aria-pressed', b.dataset.k === S.time); for (const b of $('tone').children) b.setAttribute('aria-pressed', b.dataset.k === r.tone);
  $('lamp').textContent = r.on ? 'On' : 'Off'; $('lamp').setAttribute('aria-pressed', r.on); $('level').value = r.lv; $('all').textContent = ROOMS.every(q => q.on) ? 'Switch the whole house off' : 'Switch the whole house on';
  $('featlab').textContent = r.floor === 'bath' ? 'Tiles' : 'Feature wall'; $('featrow').hidden = !r.side && r.floor !== 'bath'; $('for').textContent = r.name;
}
let lastPlace;
function where(force) {
  const t = TERRACES.find(q => q.rects.some(k => inR(k, P.x, P.z, .3))), r = roomAt(P.x, P.z); if (r) { if (r !== S.room) { S.room = r; marks(); reflIn = .25; } } S.place = t || null; const p = t || S.room; if (p === lastPlace && !force) return; lastPlace = p;
  $('name').textContent = p.name; $('size').textContent = p.size; sel.value = p.id; for (const g of plan.querySelectorAll('.rm')) g.classList.toggle('on', g.dataset.id === p.id);
}

// ---------- loop
const ro = new ResizeObserver(() => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }); ro.observe(cv);
let last = 0, tick = 0, slow = 0, frames = 0, bob = 0;
function step(dt) {
  let f = (keys.f ? 1 : 0) - (keys.b ? 1 : 0) - stick.y, s = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + stick.x; P.yaw += ((keys.tl ? 1 : 0) - (keys.tr ? 1 : 0)) * dt * 1.9;
  const sp = keys.run ? 13 : 7.5; let wx, wz;
  if (path && !f && !s) {
    const p = path[0]; if (!p) { if (path.end != null) { const d = wrap(path.end - P.yaw); P.yaw += d * Math.min(1, dt * 3); P.pitch += (-.08 - P.pitch) * dt * 3; if (Math.abs(d) < .02) path = null; } else path = null; wx = wz = 0; }
    else { const dx = p[0] - P.x, dz = p[1] - P.z, d = Math.hypot(dx, dz); if (d < .35) { path.shift(); path.stuck = 0; } path.stuck = (path.stuck || 0) + dt; if (path.stuck > 9) path = null; const v = tour ? 6 : 8.5; wx = dx / (d || 1) * v; wz = dz / (d || 1) * v; if (path && path.end !== null) P.yaw += wrap(yawTo(P.x, P.z, p[0], p[1]) - P.yaw) * Math.min(1, dt * 3.2); }
  } else { if (f || s) path = null; const l = Math.max(1, Math.hypot(f, s)); f /= l; s /= l; const c = Math.cos(P.yaw), n = Math.sin(P.yaw); wx = (-n * f + c * s) * sp; wz = (-c * f - n * s) * sp; }
  const k = Math.min(1, dt * 11); P.vx += (wx - P.vx) * k; P.vz += (wz - P.vz) * k; const nx = P.x + P.vx * dt, nz = P.z + P.vz * dt;
  let q = push(nx, nz); if (!ok(...q)) { q = push(nx, P.z); if (!ok(...q)) q = push(P.x, nz); if (!ok(...q)) q = [P.x, P.z]; }
  [P.x, P.z] = q; P.still = Math.hypot(P.vx, P.vz) > .6 ? 0 : P.still + dt; P.y += (floorY(P.x, P.z) - P.y) * Math.min(1, dt * 14); const v = Math.hypot(P.vx, P.vz); bob += v * dt * 1.15;
  cam.position.set(P.x, P.y + 5.35 + (calm ? 0 : Math.sin(bob) * .035 * Math.min(1, v / 6)), P.z); cam.rotation.set(P.pitch, P.yaw, 0);
  if (tour && !path) { tour.wait += dt; if (tour.i >= 0) P.yaw += Math.sin(tour.wait * 1.1) * dt * .16; if (tour.wait > (tour.i < 0 ? .1 : 3)) { tour.wait = 0; tour.i = (tour.i + 1) % TOUR.length; if (tour.left-- <= 0) setTour(false); else goTo(find(TOUR[tour.i]), true); } }
}
function frame(now) {
  const raw = (now - last) / 1000; last = now; const dt = Math.min(.05, raw || .016);
  if (S.mode === 'walk') step(dt); else { cam.position.set(O.tx + Math.sin(O.yaw) * Math.cos(O.pitch) * O.d, Math.sin(O.pitch) * O.d, O.tz + Math.cos(O.yaw) * Math.cos(O.pitch) * O.d); cam.lookAt(O.tx, 0, O.tz); }
  for (const d of DOORS) { const near = S.mode === 'walk' && Math.abs(P.y - d.y0) < 2 && Math.hypot(d.x - P.x, d.z - P.z) < (P.still > .8 ? 1.3 : 4.6) ? 1 : 0; if (Math.abs(near - d.t) > .002) { d.t += (near - d.t) * Math.min(1, dt * 5); if (Math.abs(near - d.t) < .01) { d.t = near; for (const p of pool) if (p.r && Math.hypot(p.l.position.x - d.x, p.l.position.z - d.z) < 22) p.l.shadow.needsUpdate = true; } d.g.rotation.y = d.base + d.dir * d.t * 1.62; } }
  if (!calm) for (const f of fans) f.rotation.y += dt * 4.2;
  if ((tick += dt) > .2) { tick = 0; if (S.mode === 'walk') { where(); lamps(); } }
  lampLevels(dt); if (reflIn > 0 && S.mode === 'walk' && (reflIn -= dt) <= 0) { const [a, b, c, d] = S.room.rects[0]; eye.position.set((a + c) / 2, 5 + S.room.y, (b + d) / 2); for (const m of mirrors) m.visible = false; eye.update(gl, scene); for (const m of mirrors) m.visible = true; } me.setAttribute('transform', `translate(${P.x} ${P.z}) rotate(${-P.yaw * 57.2958})`); sky.position.copy(cam.position); gl.render(scene, cam);
  if (++frames > 20 && raw < .5) { slow = slow * .95 + raw * .05; if (frames > 80 && slow > .034 && pr > .75) { pr = Math.max(.75, pr * .8); gl.setPixelRatio(pr); gl.setSize(cv.clientWidth, cv.clientHeight, false); frames = 0; slow = 0; } }
  requestAnimationFrame(frame);
}
setTime(S.time); setMode('walk'); goTo(ROOMS[0]); marks(); $('load').remove(); requestAnimationFrame(frame);
window.house = { S, P, O, goTo, find, route, setMode, setTime, setTour, ALL, SOLIDS, free, nearFree, scene, gl, keys, get path() { return path; } };
}
