// Furniture library. Every piece is built around its back edge: x is centred, z = 0 is the
// back and the piece faces +z. Pieces return parts through `bx` (boxes) and `cy` (cylinders).
const UP = Math.PI / 2;
const cyc = (c) => 'fab' + c;

function makeFurniture(K) {
  const { bx, cy, sphere, cone, plane, wavy } = K;
  const legs = (w, d, h, z, m, r = .06) => { for (const a of [-1, 1]) for (const b of [0, 1]) cy(r, r * .7, h, m, a * (w / 2 - .15), h / 2, z + .15 + b * (d - .3)); };

  const F = {
    rug(o) { bx(o.w, .05, o.d, cyc(o.c), 0, .025, 0, .02); bx(o.w - .7, .012, o.d - .7, cyc(o.c2 || '#efe7da'), 0, .054, 0, 0); bx(o.w - 1, .012, o.d - 1, cyc(o.c), 0, .062, 0, 0); },

    lampTable(o = {}) { // small table lamp, origin at its base
      const y = o.y || 0, z = o.z || .8, x = o.x || 0;
      cy(.22, .26, .06, 'brass', x, y + .03, z); sphere(.2, 'ceramic', x, y + .27, z); cy(.03, .03, .4, 'brass', x, y + .6, z);
      cone(.27, .4, .55, 'shade', x, y + 1.0, z); K.halo(2.6, x, y + 1.2, .03);
    },
    nightstand(o) {
      bx(1.6, 1.15, 1.35, o.wood, 0, 1.05, .72, .04); bx(1.48, .46, .05, o.wood2 || o.wood, 0, 1.32, 1.41, .02); bx(1.48, .46, .05, o.wood2 || o.wood, 0, .8, 1.41, .02);
      for (const y of [1.32, .8]) bx(.4, .04, .06, 'brass', 0, y, 1.46, 0);
      legs(1.6, 1.35, .48, .05, 'brass', .04); F.lampTable({ y: 1.63, z: .65 });
    },
    bed(o) {
      const w = o.w || 6.2, L = 6.9, c = o.c || '#8b9aa6';
      bx(w + .3, .75, L, o.wood, 0, .62, L / 2 + .2, .05); bx(w - .6, .28, L - .8, 'dark', 0, .14, L / 2 + .2, 0);
      const n = 5, pw = (w + .7) / n; for (let i = 0; i < n; i++) bx(pw - .04, 3.4, .38, cyc(o.head || c), -(w + .7) / 2 + pw * (i + .5), 2.3, .2, .14);
      bx(w, .75, L - .4, cyc('#f3efe8'), 0, 1.3, L / 2 + .3, .16);
      bx(w + .22, .62, L - 2.5, cyc('#f6f2ea'), 0, 1.47, L / 2 + 1.5, .2);       // duvet
      bx(w + .26, .16, 1.0, cyc('#ffffff'), 0, 1.76, 2.65, .07);
      bx(w + .34, .5, 2.1, cyc(c), 0, 1.6, L - .75, .16);                         // throw
      for (const s of [-1, 1]) {
        bx(w * .43, .5, 1.25, cyc('#fbf8f2'), s * w * .24, 1.95, .95, .22, -.42);
        bx(w * .36, .45, 1.0, cyc(c), s * w * .23, 2.02, 1.5, .2, -.55);
      }
      bx(1.7, .38, .8, cyc(o.c2 || '#c9a36b'), 0, 2.0, 2.0, .17, -.5);
    },
    bench(o) { bx(o.w || 4.6, .45, 1.5, cyc(o.c), 0, 1.3, .75, .14); legs(o.w || 4.6, 1.5, 1.1, 0, 'brass'); },
    wardrobe(o) {
      const n = o.n || Math.max(2, Math.round(o.w / 1.75)), h = o.h || 8, d = o.d || 2, dw = o.w / n;
      bx(o.w, h, d - .1, o.wood, 0, h / 2, (d - .1) / 2, .02); bx(o.w - .1, .25, d - .25, 'dark', 0, .12, d / 2 - .05, 0);
      for (let i = 0; i < n; i++) {
        const x = -o.w / 2 + dw * (i + .5), mir = o.mirror && i === (n >> 1);
        bx(dw - .05, h - .45, .08, mir ? 'mirror' : (o.front || o.wood), x, h / 2 + .13, d - .06, .015);
        if (!mir) bx(.05, 1.6, .08, 'brass', x + (i % 2 ? -1 : 1) * (dw / 2 - .18), 3.9, d + .02, .01);
      }
    },
    dresser(o) {
      const w = o.w || 4;
      bx(w, 2.1, 1.5, o.wood, 0, 1.4, .75, .04); legs(w, 1.5, .4, 0, 'brass');
      for (const r of [0, 1, 2]) for (const s of [-1, 1]) { bx(w / 2 - .1, .6, .05, o.front || o.wood, s * w / 4, .75 + r * .66, 1.52, .02); sphere(.05, 'brass', s * w / 4, .75 + r * .66, 1.58); }
      cy(1.25, 1.25, .08, 'brass', 0, 4.6, .06, UP); cy(1.18, 1.18, .1, 'mirror', 0, 4.6, .07, UP);
      F.vase({ x: -w / 2 + .5, y: 2.46, z: .7, c: '#b5583a' });
    },
    vase(o) { cone(.1, .2, .5, cyc(o.c || '#d7cdbd'), o.x, o.y + .25, o.z); for (let i = 0; i < 6; i++) sphere(.13, i % 2 ? 'leaf' : 'leaf2', o.x + Math.cos(i * 1.05) * .17, o.y + .72 + (i % 3) * .12, o.z + Math.sin(i * 1.05) * .17); },
    plant(o) {
      const h = o.h || 4.6; cone(.62, .45, 1.2, cyc(o.c || '#e6ded2'), 0, .6, .7); cy(.56, .56, .06, 'soil', 0, 1.17, .7);
      for (let i = 0; i < 15; i++) { const a = i * 2.4, r = .25 + (i % 4) * .13, y = 1.4 + (h - 1.7) * (i / 15); K.leaf(.6 + (i % 3) * .18, i % 2 ? 'leaf' : 'leaf2', Math.cos(a) * r, y + .4, .7 + Math.sin(a) * r, a, .5 + (i % 5) * .13); }
      cy(.05, .08, h - 1.6, 'bark', 0, 1 + (h - 1.6) / 2, .7);
    },
    tv(o) {
      const w = o.w || 5, y = o.y || 4.4, uw = o.unit || w + 2;
      if (o.panel) { const n = Math.round(uw / .5); bx(uw, H - .6, .08, o.wood, 0, (H - .6) / 2 + .15, .04, 0); for (let i = 0; i < n; i++) bx(.2, H - .6, .16, o.wood, -uw / 2 + (i + .5) * uw / n, (H - .6) / 2 + .15, .14, 0); }
      const z = o.panel ? .24 : 0;
      bx(w, w * .57, .13, 'black', 0, y, z + .12, .02); plane(w - .12, w * .57 - .12, 'screen', 0, y, z + .19);
      bx(uw, 1.05, 1.4, o.front || 'lacquer', 0, 1.1, .75, .03); bx(uw, .06, 1.45, o.wood, 0, 1.66, .75, .01);
      const k = Math.round(uw / 1.8); for (let i = 0; i < k; i++) bx(uw / k - .06, .92, .05, o.front || 'lacquer', -uw / 2 + (i + .5) * uw / k, 1.1, 1.46, .01);
      bx(uw - .6, .04, .05, 'strip', 0, .54, .9, 0); F.vase({ x: uw / 2 - .5, y: 1.69, z: .8, c: '#6f7f77' });
      bx(1.1, .14, .8, cyc('#a34f3c'), -uw / 2 + .8, 1.76, .8, .01); bx(.95, .12, .7, cyc('#e8dcc8'), -uw / 2 + .8, 1.89, .8, .01);
    },
    sofa(o) {
      const w = o.w || 7.2, d = 3.1, n = o.n || 3, sw = (w - 1.3) / n, c = cyc(o.c);
      bx(w, .75, d, c, 0, .82, d / 2, .13); bx(w, 2.0, .75, c, 0, 1.7, .4, .22);
      for (const s of [-1, 1]) bx(.68, 1.5, d, c, s * (w / 2 - .34), 1.2, d / 2, .2);
      for (let i = 0; i < n; i++) { const x = -(n - 1) / 2 * sw + i * sw; bx(sw - .04, .55, d - .85, c, x, 1.42, d / 2 + .4, .17); bx(sw - .1, 1.3, .55, c, x, 2.2, .95, .22, -.17); }
      if (o.chaise) { const x = o.chaise * (w / 2 - sw / 2 - .3); bx(sw + .7, .75, 5.6, c, x, .82, 2.8, .13); bx(sw + .55, .55, 4.6, c, x, 1.42, 3.2, .17); }
      const cs = o.cush || ['#d9a441', '#f0e8da', '#b5583a'];
      cs.forEach((q, i) => bx(1.35, 1.3, .42, cyc(q), (i / (cs.length - 1) - .5) * (w - 2.6), 2.35, 1.42, .2, -.3));
      legs(w, d, .45, 0, 'dark');
    },
    armchair(o) {
      const c = cyc(o.c); bx(2.7, .6, 2.6, c, 0, 1.15, 1.4, .2); bx(2.7, 2.1, .6, c, 0, 2.0, .35, .26, -.1); bx(1.9, .42, 2, c, 0, 1.55, 1.6, .18);
      for (const s of [-1, 1]) bx(.45, 1.15, 2.5, c, s * 1.18, 1.6, 1.35, .2); legs(2.5, 2.5, .9, .1, o.wood || 'walnut', .08); bx(1.4, 1.1, .4, cyc(o.cush || '#f0e8da'), 0, 2.3, .85, .19, -.25);
    },
    coffee(o) { // centred
      cy(1.9, 1.9, .12, 'marbleTop', 0, 1.32, 0); cy(.9, 1.2, 1.2, o.wood || 'walnut', 0, .62, 0); cy(1.15, 1.15, .1, o.wood || 'walnut', 2.1, 1.0, 1.0); for (const a of [0, 2.1, 4.2]) cy(.05, .05, 1, 'brass', 2.1 + Math.cos(a) * .85, .5, 1 + Math.sin(a) * .85);
      bx(1.1, .1, .8, cyc('#33526b'), -.5, 1.44, .3, .01); bx(.95, .1, .7, cyc('#ead9bd'), -.5, 1.54, .3, .01); F.vase({ x: .7, y: 1.38, z: -.4, c: '#eee6d8' }); cy(.4, .25, .14, 'brass', 2.1, 1.12, 1.0);
    },
    side(o) { cy(.75, .75, .08, 'marbleTop', 0, 1.75, .8); cy(.06, .06, 1.7, 'brass', 0, .87, .8); cy(.5, .55, .06, 'brass', 0, .03, .8); F.lampTable({ y: 1.79, z: .8 }); },
    floorlamp() { cy(.5, .55, .08, 'brass', 0, .04, .7); cy(.045, .045, 5, 'brass', 0, 2.5, .7); cone(.55, .75, .95, 'shade', 0, 5.3, .7); K.halo(5, 0, 5.6, .03); },
    chair(o) { // dining chair, faces +z, centred on its seat
      bx(1.5, .28, 1.45, cyc(o.c), 0, 1.5, 0, .12); bx(1.45, 1.7, .22, cyc(o.c), 0, 2.45, -.66, .1, -.12);
      for (const a of [-1, 1]) for (const b of [-1, 1]) cy(.065, .04, 1.38, o.wood, a * .6, .69, b * .55);
    },
    dining(o) { // centred, long side on x
      const L = o.L || 7.5, W = 3.6; bx(L, .16, W, o.top || 'marbleTop', 0, 2.45, 0, .05); bx(L - .5, .12, W - .5, o.wood, 0, 2.32, 0, .02);
      for (const s of [-1, 1]) { bx(.3, 2.2, 2.1, o.wood, s * (L / 2 - 1.3), 1.15, 0, .05); bx(.6, .12, 2.6, o.wood, s * (L / 2 - 1.3), .06, 0, .03); }
      const n = o.n || 3; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (L - 1) / n; K.sub(x, 0, s * 2.35, s > 0 ? Math.PI : 0, () => F.chair(o)); cy(.48, .4, .05, 'ceramic', x, 2.56, s * 1.2); cy(.33, .3, .05, cyc(o.c), x, 2.6, s * 1.2); K.sub(x + .62, 0, s * .95, 0, () => { cy(.12, .04, .22, 'glass', 0, 2.8, 0); cy(.015, .1, .2, 'glass', 0, 2.62, 0); }); }
      for (const s of [-1, 1]) K.sub(s * (L / 2 + .75), 0, 0, -s * UP, () => F.chair(o));
      bx(L * .62, .02, 1, cyc('#efe7da'), 0, 2.54, 0, 0); F.vase({ x: 0, y: 2.55, z: 0, c: '#b5583a' }); for (const s of [-1, 1]) { cy(.09, .12, .5, 'brass', s * 1, 2.8, 0); cy(.05, .05, .4, 'candle', s * 1, 3.2, 0); }
    },
    sideboard(o) { const w = o.w || 6; bx(w, 2, 1.4, o.wood, 0, 1.55, .72, .03); legs(w, 1.4, .55, 0, 'brass'); const n = 4; for (let i = 0; i < n; i++) { bx(w / n - .06, 1.85, .05, o.front || o.wood, -w / 2 + (i + .5) * w / n, 1.55, 1.44, .02); sphere(.05, 'brass', -w / 2 + (i + .5) * w / n + .5, 1.6, 1.5); } K.sub(-w / 2 + .8, 0, 0, 0, () => F.lampTable({ y: 2.56, z: .7 })); F.vase({ x: w / 2 - .7, y: 2.56, z: .7, c: '#33526b' }); cy(.55, .3, .2, 'brass', .3, 2.66, .7); },
    desk(o) { bx(o.w || 4, .12, 1.8, o.wood, 0, 2.5, .9, .02); for (const s of [-1, 1]) bx(.1, 2.45, 1.7, o.wood, s * ((o.w || 4) / 2 - .1), 1.22, .9, .01); bx(1.2, .5, 1.6, o.front || 'lacquer', (o.w || 4) / 2 - .8, 2.15, .9, .02); bx(1.5, .95, .06, 'black', -.3, 3.35, .5, .02, -.1); plane(1.4, .85, 'screen', -.3, 3.35, .545); bx(.1, .5, .1, 'black', -.3, 2.8, .42, 0); bx(1.3, .04, .45, 'lacquer', -.3, 2.58, 1.2, .01); K.sub(-.2, 0, 2.6, Math.PI, () => F.chair({ c: o.c || '#33526b', wood: 'dark' })); },
    shelves(o) { const w = o.w || 5, d = 1.2, h = 7; for (const s of [-1, 1]) bx(.1, h, d, o.wood, s * w / 2, h / 2, d / 2, 0); for (let i = 0; i < 6; i++) { const y = .3 + i * 1.32; bx(w, .09, d, o.wood, 0, y, d / 2, 0); if (i < 5) for (let j = 0; j < 6; j++) { const c = ['#d9c8a8', '#b5583a', '#e8e2d6', '#6d8a5f', '#cf9a3a', '#8aa3ab'][(i * 2 + j) % 6], hh = .5 + ((i + j * 3) % 4) * .13; if ((i + j) % 3) cy(.24, .24, hh, cyc(c), -w / 2 + (j + .6) * w / 6.4, y + .05 + hh / 2, d / 2); else bx(.56, hh, .8, cyc(c), -w / 2 + (j + .6) * w / 6.4, y + .05 + hh / 2, d / 2, .03); } } },
    console(o) { bx(o.w || 4.5, .12, 1.15, o.wood, 0, 2.7, .6, .02); for (const s of [-1, 1]) { bx(.08, 2.7, .08, 'brass', s * 2, 1.35, .15, 0); bx(.08, 2.7, .08, 'brass', s * 2, 1.35, 1.05, 0); bx(.08, .08, .95, 'brass', s * 2, .2, .6, 0); } cy(1.3, 1.3, .08, 'brass', 0, 5, .06, UP); cy(1.22, 1.22, .1, 'mirror', 0, 5, .07, UP); F.lampTable({ x: -1.6, y: 2.76, z: .6 }); F.vase({ x: 1.5, y: 2.76, z: .6, c: '#b5583a' }); },

    // Kitchen
    counter(o) { // w along x, depth 2
      const w = o.w, d = o.d || 2; bx(w, .3, d - .3, 'dark', 0, .15, (d - .3) / 2, 0); bx(w, 2.45, d - .1, o.front, 0, 1.52, (d - .1) / 2, 0); bx(w + (o.lip || 0), .13, d + .06, o.top || 'counterTop', 0, 2.81, d / 2 + .02, .02);
      const n = Math.max(1, Math.round(w / 1.8)); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * w / n; bx(w / n - .05, 2.35, .05, o.front, x, 1.52, d - .07, .015); bx(w / n * .6, .04, .06, 'brass', x, 2.45, d - .01, 0); }
      if (!o.nosplash) bx(w, 1.65, .04, 'splash', 0, 3.7, .03, 0);
    },
    uppers(o) { const w = o.w, n = Math.max(1, Math.round(w / 1.7)); bx(w, 2.7, 1.1, o.front, 0, 5.9, .56, 0); for (let i = 0; i < n; i++) { bx(w / n - .05, 2.62, .05, o.front, -w / 2 + (i + .5) * w / n, 5.9, 1.13, .015); } bx(w - .2, .04, .12, 'strip', 0, 4.53, .85, 0); },
    hob() { bx(2.4, .04, 1.6, 'black', 0, 2.9, 1.05, .01); for (const a of [-.65, .65]) for (const b of [-.4, .4]) { cy(.28, .28, .06, 'steel', a, 2.94, 1.05 + b); cy(.16, .16, .1, 'dark', a, 2.96, 1.05 + b); } cone(.5, .42, .5, 'steel', -.65, 3.22, .7); bx(2.4, .35, 1.5, 'steel', 0, 5.3, .8, .03); bx(1, 4.2, .9, 'steel', 0, 7.6, .5, .02); bx(1.6, .02, .3, 'strip', 0, 5.11, .8, 0); },
    sink() { bx(2, .06, 1.35, 'steel', 0, 2.88, 1.05, .02); bx(1.75, .03, 1.1, 'dark', 0, 2.92, 1.05, 0); cy(.05, .05, .9, 'steel', 0, 3.3, .3); cy(.04, .04, .7, 'steel', 0, 3.75, .6, UP); },
    fridge() { bx(2.7, 6.1, 2.3, 'steel', 0, 3.1, 1.15, .06); bx(2.66, 3.6, .1, 'steel', 0, 4.3, 2.36, .03); bx(2.66, 2.3, .1, 'steel', 0, 1.3, 2.36, .03); bx(.07, 2, .1, 'dark', -1.1, 4.1, 2.46, .02); bx(.07, 1.2, .1, 'dark', -1.1, 1.6, 2.46, .02); },
    washer() { bx(2, 2.75, 1.95, 'lacquer', 0, 1.4, 1, .05); cy(.68, .68, .08, 'steel', 0, 1.35, 1.99, UP); cy(.54, .54, .1, 'black', 0, 1.35, 2.0, UP); bx(1.9, .35, .03, 'steel', 0, 2.5, 1.98, 0); },
    jars() { for (let i = 0; i < 4; i++) cy(.17, .17, .4 + i * .08, i % 2 ? 'glass' : 'ceramic', -.7 + i * .42, 3.08 + i * .04, .5); bx(.9, .7, .6, 'steel', 1.4, 3.22, .5, .06); },

    // Bathroom
    wc() { bx(1.4, 1.3, .65, 'ceramic', 0, 1.85, .34, .08); bx(.95, 1.1, 1.3, 'ceramic', 0, .55, .75, .14); K.oval(.72, .95, .42, 'ceramic', 0, 1.22, 1.4); K.oval(.74, .97, .1, 'lacquer', 0, 1.47, 1.4); cy(.12, .12, .05, 'steel', 0, 2.52, .34); },
    vanity(o) {
      const w = o.w || 3.4; bx(w, 1.5, 1.6, o.wood, 0, 1.85, .82, .03); bx(w - .1, .7, .04, o.wood, 0, 2.2, 1.64, .01); bx(w - .1, .6, .04, o.wood, 0, 1.5, 1.64, .01); bx(w, .1, 1.7, 'marbleTop', 0, 2.65, .85, .02);
      K.oval(.75, .5, .4, 'ceramic', 0, 2.88, .9); K.oval(.62, .38, .03, 'dark', 0, 3.08, .9); cy(.045, .045, .85, 'brass', 0, 3.1, .25); cy(.035, .035, .55, 'brass', 0, 3.5, .5, UP);
      bx(w - .06, 3.14, .05, 'brass', 0, 5.4, .035, 0); bx(w - .2, 3, .06, 'mirror', 0, 5.4, .06, 0); bx(w - .1, .1, .12, 'strip', 0, 7, .1, 0); K.halo(4.4, 0, 6.6, .02); cy(.12, .1, .45, 'glass', w / 2 - .4, 2.92, .6);
      cy(.03, .03, 1.7, 'brass', w / 2 + 1, 4, .25, 0, UP); bx(1.3, 1.7, .12, cyc(o.c || '#e8e0d2'), w / 2 + 1, 3.2, .26, .05);
    },
    shower(o) { // w × d glass box, back on the wall
      const { w, d } = o; bx(w, .22, d, 'ceramic', 0, .11, d / 2, .03); cy(.18, .18, .03, 'steel', 0, .23, d / 2);
      const g = o.glass || 'F'; if (g.includes('F')) { bx(w, 6.6, .05, 'glass', 0, 3.5, d, 0); bx(w, .08, .08, 'brass', 0, 6.8, d, 0); }
      if (g.includes('L')) { bx(.05, 6.6, d, 'glass', -w / 2, 3.5, d / 2, 0); bx(.08, .08, d, 'brass', -w / 2, 6.8, d / 2, 0); }
      if (g.includes('R')) { bx(.05, 6.6, d, 'glass', w / 2, 3.5, d / 2, 0); bx(.08, .08, d, 'brass', w / 2, 6.8, d / 2, 0); }
      cy(.04, .04, 3.8, 'brass', 0, 5.4, .14); cy(.035, .035, 1.2, 'brass', 0, 7.3, .7, UP); cy(.5, .5, .06, 'brass', 0, 7.22, 1.25); bx(.5, .2, .15, 'brass', 0, 3.6, .15, .03);
    },
    tub(o) { const w = o.w || 5.4; bx(w, 1.75, 2.5, 'ceramic', 0, .88, 1.27, .2); bx(w - .55, .05, 1.95, 'water', 0, 1.74, 1.27, .02); cy(.05, .05, .9, 'brass', w / 2 - .35, 2.2, .3); cy(.04, .04, .6, 'brass', w / 2 - .35, 2.6, .55, UP); bx(1.0, .1, 2.5, 'walnut', -.4, 1.84, 1.27, .02); cy(.12, .12, .3, 'candle', -.4, 2.04, .9); },
    bathmat(o) { bx(2.6, .07, 1.6, cyc(o.c || '#d8cdbb'), 0, .035, 0, .03); },

    // Wall and ceiling pieces
    art(o) { const w = o.w || 2.6, h = o.h || 3.2, y = o.y || 5.6; bx(w, h, .1, o.wood || 'dark', 0, y, .05, .01); plane(w - .18, h - .18, 'art' + (o.k || 0), 0, y, .105); },
    ac() { bx(3.2, 1, .72, 'lacquer', 0, 8.7, .37, .12); bx(2.8, .06, .3, 'steel', 0, 8.23, .5, 0); },
    disc(o) { cy(o.r || .85, o.r || .85, .22, 'bulb', 0, H - .13, 0); cy((o.r || .85) + .07, (o.r || .85) + .07, .16, 'brass', 0, H - .08, 0); },
    pendants(o) { const n = o.n || 3; bx(n * 1.7, .1, .35, 'brass', 0, H - .06, 0, .01); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 1.6; cy(.015, .015, 3, 'black', x, H - 1.6, 0); cone(.12, .5, .6, 'brass', x, H - 3.35, 0); sphere(.24, 'bulb', x, H - 3.68, 0); } },
    chandelier(o) { const y = o.y || 7.6, s = o.s || 1, c = o.drop || H; cy(.03, .03, c - y, 'brass', 0, (c + y) / 2, 0); cy(.35, .35, .1, 'brass', 0, c - .05, 0); for (const [r, dy, n] of [[1.7 * s, 0, 12], [1.05 * s, .75 * s, 8]]) { K.ring(r, .05, 'brass', y + dy); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; sphere(.13 * s, 'bulb', Math.cos(a) * r, y + dy + .16, Math.sin(a) * r); cy(.02, .02, .45 * s, 'glass', Math.cos(a) * r, y + dy - .28, Math.sin(a) * r); } } },
    tray(o) { // dropped ceiling border with a light cove
      const { w, d } = o, b = 1.5, y = H - .3; for (const s of [-1, 1]) { bx(w, .6, b, 'ceil', 0, y, s * (d / 2 - b / 2), 0); bx(b, .6, d - 2 * b, 'ceil', s * (w / 2 - b / 2), y, 0, 0); bx(w - 2 * b, .1, .06, 'strip', 0, y + .16, s * (d / 2 - b - .04), 0); bx(.06, .1, d - 2 * b, 'strip', s * (w / 2 - b - .04), y + .16, 0, 0); }
      const spots = (L, f) => { const n = Math.max(2, Math.round(L / 3.4)); for (let i = 0; i < n; i++) f(-L / 2 + (i + .5) * L / n); };
      for (const s of [-1, 1]) { spots(w - 1, x => cy(.17, .17, .03, 'bulb', x, H - .61, s * (d / 2 - b / 2))); spots(d - 2 * b, z => cy(.17, .17, .03, 'bulb', s * (w / 2 - b / 2), H - .61, z)); }
    },
    curtains(o) { const w = o.w + 1.6, h = o.h || 8.6; cy(.05, .05, w + .4, 'brass', 0, h, .3, 0, UP); for (const s of [-1, 1]) wavy(w * .2, h - .15, cyc(o.c), s * (w / 2 - w * .1), .1, .3); },
    outdoor(o) { bx(4.4, .35, 2.1, 'rattan', 0, 1.0, 1.1, .08); bx(4.4, 1.5, .3, 'rattan', 0, 1.6, .2, .08, -.12); for (const s of [-1, 1]) bx(.3, 1.1, 2.1, 'rattan', s * 2.1, 1.2, 1.1, .08); for (const s of [-1, 1]) { bx(1.9, .4, 1.8, cyc(o.c), s * .98, 1.35, 1.2, .15); bx(1.8, 1, .4, cyc(o.c), s * .98, 2.0, .5, .17, -.2); } legs(4.2, 2, .85, .1, 'rattan'); },
    closet(o) { // open walk-in unit: carcass, shelf, rail with clothes, drawers
      const w = o.w, d = o.d || 1.9, n = Math.max(1, Math.round(w / 3)), b = w / n, cs = ['#c98f6b', '#33526b', '#e8e2d6', '#6d8a5f', '#7a3e33', '#8aa3ab', '#d9c8a8', '#2b2b28', '#b5583a', '#cfc4b2'];
      bx(w, 8, .06, o.wood, 0, 4, .03, 0); for (let i = 0; i <= n; i++) bx(.1, 8, d, o.wood, -w / 2 + .05 + i * (w - .1) / n, 4, d / 2, 0); for (const y of [.15, 7, 7.95]) bx(w, .1, d, o.wood, 0, y, d / 2, 0);
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + b * (i + .5); bx(b - .2, .05, .08, 'strip', x, 6.88, d - .15, 0); for (let j = 0; j < 3; j++) bx(b * .27, .45 + (j % 2) * .2, d * .7, cyc(cs[(i * 3 + j + 3) % 10]), x + (j - 1) * b * .3, 7.3 + (j % 2) * .1, d / 2, .05);
        if (i % 3 === 1) for (let q = 0; q < 5; q++) { bx(b - .1, .08, d - .1, o.wood, x, 1.3 + q * 1.15, d / 2, 0); for (let j = 0; j < 3; j++) bx(b * .25, .3, d * .65, cyc(cs[(q * 2 + j + i) % 10]), x + (j - 1) * b * .3, 1.5 + q * 1.15, d / 2, .05); }
        else { cy(.04, .04, b - .1, 'brass', x, 6.5, d / 2, 0, UP); const m = Math.floor((b - .4) / .24); for (let j = 0; j < m; j++) if ((j * 7 + i) % 9) bx(.13, 2.9 + ((j * 5 + i) % 4) * .3, d * .72, cyc(cs[(j * 3 + i * 2) % 10]), x - (m - 1) / 2 * .24 + j * .24, 4.85 - ((j * 5 + i) % 4) * .15, d / 2, .05); for (const y of [.65, 1.55]) { bx(b - .14, .82, d - .1, o.front || 'lacquer', x, y, d / 2 + .04, .02); bx(.6, .05, .06, 'brass', x, y + .2, d + .03, 0); } }
      }
    },
    pouf(o) { cy(1.1, 1, 1.25, cyc(o.c), 0, .68, 0); cy(1.02, 1.02, .08, 'brass', 0, .06, 0); },
    island(o) { const { w, d } = o; bx(w - .3, .3, d - .3, 'dark', 0, .15, 0, 0); bx(w - .1, 2.5, d - .1, o.front, 0, 1.53, 0, .02); bx(w + .2, .16, d + .2, 'counterTop', 0, 2.86, 0, .03); for (const s of [-1, 1]) K.sub(s * w * .24, 0, d / 2 + .9, 0, () => { cy(.62, .62, .2, cyc(o.c), 0, 2.1, 0); cy(.06, .06, 2, 'brass', 0, 1, 0); cy(.6, .65, .06, 'brass', 0, .03, 0); }); cone(.7, .4, .3, 'ceramic', .4, 3.1, 0); for (let i = 0; i < 5; i++) sphere(.22, cyc(i % 2 ? '#cf9a3a' : '#b5583a'), .4 + Math.cos(i * 1.26) * .32, 3.32, Math.sin(i * 1.26) * .32); F.vase({ x: -1.4, y: 2.94, z: 0, c: '#eee6d8' }); },
    cot(o) { bx(2.8, .3, 6.3, 'walnut', 0, 1.1, 3.2, .04); legs(2.8, 6.3, 1, 0, 'walnut'); bx(2.7, .5, 6.1, cyc('#f3efe8'), 0, 1.45, 3.2, .14); bx(2.8, .2, 3.6, cyc(o.c), 0, 1.68, 4.4, .08); bx(1.9, .4, 1, cyc('#ffffff'), 0, 1.85, .7, .15); },
    walllamp() { bx(.4, 1, .3, 'frame', 0, 6.4, .16, .02); bx(.28, .7, .34, 'bulb', 0, 6.4, .2, .02); K.halo(2.4, 0, 6.4, .5); },
    shrub(o) { const s = o.s || 1; sphere(.9 * s, 'leaf', 0, .7 * s, 0); sphere(.7 * s, 'leaf2', .6 * s, .55 * s, .2); sphere(.6 * s, 'leaf', -.6 * s, .5 * s, -.1); },
    car(o) { // centred, nose to +z
      const c = 'car'; bx(6, 1.5, 14.6, c, 0, 1.75, 0, .4); bx(5.7, .7, 14.8, 'dark', 0, 1.05, 0, .2); bx(5.1, 1.7, 7.4, 'darkglass', 0, 3.2, -1, .6); bx(4.7, .2, 5.4, c, 0, 4.06, -1.1, .09); for (const z of [1.9, -1.2, -4.2]) for (const s of [-1, 1]) bx(.12, 1.5, .25, c, s * 2.5, 3.2, z, .03);
      for (const s of [-1, 1]) for (const z of [4.6, -4.6]) { cy(1.12, 1.12, .7, 'dark', s * 2.7, 1.12, z, 0, UP); cy(.7, .7, .74, 'steel', s * 2.7, 1.12, z, 0, UP); }
      for (const s of [-1, 1]) { bx(1.2, .4, .2, 'lacquer', s * 2.1, 2, 7.28, .05); bx(1.2, .35, .2, cyc('#a02c22'), s * 2.1, 2.1, -7.28, .05); bx(.5, .4, .3, c, s * 3.05, 2.9, 2.3, .08); } bx(2.4, .5, .2, 'black', 0, 1.8, 7.28, .04);
    },
  };
  return F;
}

// Everything placed in the house: [piece, room, x, z, facing, options]. Facing N/S/E/W is the way the piece looks.
const PLACE = (() => {
  const out = [], P = (...a) => out.push(a);
  const bed = (room, x, z, f, o, side = o.w / 2 + 1.15) => { // bed, two night stands, a rug and a picture
    P('bed', room, x, z, f, o); const v = f === 'N' || f === 'S';
    for (const s of [-1, 1]) P('nightstand', room, x + (v ? s * side : 0), z + (v ? 0 : s * side), f, o);
    const k = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] }[f]; P('rug', room, x + k[0] * 5.6, z + k[1] * 5.6, f, { w: o.w + 3, d: 6, c: o.rug }); P('art', room, x, z, f, { w: 3.6, h: 2.2, y: 6.2, k: o.k });
  };
  const fan = (room, x, z) => P('FAN', room, x, z, 'S', {}), disc = (room, x, z, r = .75) => P('disc', room, x, z, 'S', { r, top: 1 });

  // Entrance, lounge, lobby
  P('rug', 'entry', 37, 85, 'E', { w: 8, d: 4.6, c: '#8d6b52' }); P('console', 'entry', 32.52, 87.4, 'E', { wood: 'walnut' }); P('plant', 'entry', 40.6, 91.7, 'N', { h: 6, c: '#b5583a' }); P('art', 'entry', 41.48, 87.4, 'W', { w: 3.4, h: 4.2, y: 5.6, k: 3 }); P('chandelier', 'entry', 37, 84.6, 'S', { y: 11, s: 1.45, drop: 21, top: 1 });
  P('tv', 'lounge', 20, 77.46, 'N', { w: 6.8, unit: 10.5, panel: 1, wood: 'walnut' }); P('rug', 'lounge', 20, 67.2, 'S', { w: 14.5, d: 11, c: '#c9bda6' }); P('coffee', 'lounge', 19.6, 67.6, 'S', { wood: 'walnut' });
  P('sofa', 'lounge', 20, 59.6, 'S', { w: 11, n: 4, c: '#8f8676', chaise: -1, cush: ['#d9a441', '#4f6b5c', '#f0e8da', '#b5583a'] });
  P('armchair', 'lounge', 28.6, 65.4, 'W', { c: '#4f6b5c' }); P('armchair', 'lounge', 28.6, 69.4, 'W', { c: '#4f6b5c' }); P('floorlamp', 'lounge', 27.4, 59.4, 'S'); P('side', 'lounge', 13.4, 59.8, 'S', {});
  P('sideboard', 'lounge', 22, 54.52, 'S', { w: 7, wood: 'walnut' }); P('art', 'lounge', 22, 54.52, 'S', { w: 5.5, h: 2.8, y: 6.3, k: 1 }); P('shelves', 'lounge', 13.2, 54.52, 'S', { w: 5.6, wood: 'oak' }); P('ac', 'lounge', 28.6, 54.52, 'S');
  P('console', 'lounge', 41.48, 59, 'W', { wood: 'walnut' }); P('plant', 'lounge', 40.4, 73.3, 'W', { h: 5.6, c: '#b5583a' }); P('plant', 'lounge', 28.8, 77.3, 'N', { h: 6 }); P('plant', 'lounge', 9.3, 55.4, 'E', { h: 5 });
  P('tray', 'lounge', 25.25, 66, 'S', { w: 32.4, d: 22.9, top: 1 }); fan('lounge', 19.8, 66.4); disc('lounge', 33.6, 66, 1.1); for (const z of [57.4, 71.6]) P('curtains', 'lounge', 9.03, z, 'E', { w: z < 60 ? 1.6 : 1.4, c: '#e6dccb' });
  P('rug', 'lobby', 36.5, 42, 'E', { w: 19, d: 4, c: '#a9684e' }); P('console', 'lobby', 41.48, 43.6, 'W', { wood: 'oak' }); P('bench', 'lobby', 31.52, 34, 'E', { w: 5, c: '#4f6b5c' }); P('art', 'lobby', 31.52, 34, 'E', { w: 4.4, h: 3, y: 5.9, k: 5 }); P('art', 'lobby', 31.52, 48.6, 'E', { w: 3, h: 3.8, y: 5.6, k: 2 }); P('plant', 'lobby', 33, 29.1, 'S', { h: 5.4 }); P('plant', 'lobby', 31.7, 46.2, 'E', { h: 4.4, c: '#33526b' });
  for (const z of [34.6, 41.4, 47.6]) disc('lobby', 36.5, z, .8); disc('stair', 36.5, 26, .9); P('plant', 'stair', 32.7, 28.4, 'N', { h: 4 });

  // Drawing room and dining
  P('sofa', 'drawing', 68.95, 92.5, 'W', { w: 10, n: 4, c: '#e2d8c8', cush: ['#2f4a63', '#c79a3b', '#dfe4e6', '#2f4a63'] }); P('sofa', 'drawing', 61.2, 83.53, 'S', { w: 8, n: 3, c: '#e2d8c8', cush: ['#c79a3b', '#2f4a63', '#c79a3b'] }); P('rug', 'drawing', 61, 92.5, 'S', { w: 12, d: 10, c: '#7f8f9c' }); P('coffee', 'drawing', 60.4, 92.6, 'S', { wood: 'walnut' });
  for (const z of [90.2, 95.2]) P('armchair', 'drawing', 53.4, z, 'E', { c: '#2f4a63', cush: '#c79a3b' }); P('side', 'drawing', 67.4, 84.4, 'S', {}); P('tv', 'drawing', 42.03, 89.6, 'E', { w: 6, unit: 9, panel: 1, wood: 'walnut' });
  P('art', 'drawing', 68.97, 92.5, 'W', { w: 6, h: 2.8, y: 6, k: 9 }); P('art', 'drawing', 61.2, 83.52, 'S', { w: 4.4, h: 2.8, y: 6, k: 0 }); P('plant', 'drawing', 67.8, 101.2, 'N', { h: 6 }); P('plant', 'drawing', 55.4, 101.3, 'N', { h: 5, c: '#2f4a63' }); P('floorlamp', 'drawing', 68.9, 99, 'W');
  P('curtains', 'drawing', 48.33, 101.48, 'N', { w: 7.6, c: '#dccfb8' }); P('curtains', 'drawing', 62.58, 101.48, 'N', { w: 7.6, c: '#dccfb8' }); P('tray', 'drawing', 55.5, 92.5, 'S', { w: 26.9, d: 17.9, top: 1 }); P('chandelier', 'drawing', 61, 92.5, 'S', { y: 7.9, s: 1, top: 1 }); disc('drawing', 48.6, 92.5, 1); P('ac', 'drawing', 56, 83.52, 'S');
  P('dining', 'dining', 51.5, 77, 'S', { L: 8, wood: 'walnut', c: '#c98f6b' }); P('rug', 'dining', 51.5, 77, 'S', { w: 11.6, d: 7.8, c: '#b8a98f' }); P('chandelier', 'dining', 51.5, 77, 'S', { y: 7.1, s: .9, top: 1 }); P('sideboard', 'dining', 53, 70.53, 'S', { w: 6.4, wood: 'walnut' }); P('art', 'dining', 53, 70.53, 'S', { w: 4.4, h: 2.8, y: 6.3, k: 3 }); P('plant', 'dining', 58.4, 82.9, 'N', { h: 5.4 }); P('art', 'dining', 59.48, 74.6, 'W', { w: 2.8, h: 3.4, k: 4 });

  // Kitchen, dirty kitchen, powder room
  const fr = 'cabGreen';
  P('counter', 'kitchen', 50, 54.53, 'S', { w: 15.96, front: fr }); P('counter', 'kitchen', 42.02, 59.98, 'E', { w: 6.9, front: fr }); P('counter', 'kitchen', 57.98, 60.2, 'W', { w: 7.4, front: fr }); P('fridge', 'kitchen', 57.98, 65.2, 'W');
  P('hob', 'kitchen', 50, 54.53, 'S'); P('sink', 'kitchen', 57.98, 60.4, 'W'); P('uppers', 'kitchen', 45.4, 54.53, 'S', { w: 6.7, front: fr }); P('uppers', 'kitchen', 54.6, 54.53, 'S', { w: 6.7, front: fr }); P('jars', 'kitchen', 46, 54.53, 'S'); P('jars', 'kitchen', 42.02, 60.2, 'E'); P('art', 'kitchen', 42.02, 60, 'E', { w: 3.4, h: 2.4, y: 6.2, k: 4 });
  P('island', 'kitchen', 50, 63.5, 'E', { w: 5.5, d: 3.5, front: 'walnut', c: '#c98f6b' }); P('pendants', 'kitchen', 50, 63.5, 'E', { n: 3, top: 1 }); disc('kitchen', 45, 67, .7); disc('kitchen', 55, 67, .7);
  P('counter', 'store', 68.98, 73.48, 'W', { w: 7.96, front: 'lacquer', nosplash: 1 }); P('counter', 'store', 63.5, 77.48, 'N', { w: 6.96, front: 'lacquer' }); P('hob', 'store', 63.4, 77.48, 'N'); P('sink', 'store', 68.98, 73.8, 'W'); P('washer', 'store', 60.03, 73.4, 'E'); disc('store', 64.2, 71.6, .7); P('jars', 'store', 68.98, 70.9, 'W');
  P('vanity', 'powder', 64.6, 82.98, 'N', { wood: 'walnut', w: 3.4, c: '#7d4f5e' }); P('wc', 'powder', 68.96, 79.5, 'W'); P('bathmat', 'powder', 64.4, 80, 'S', { c: '#d8cdbb' }); disc('powder', 64.4, 80.3, .65);

  // Master suite
  bed('bed1', 6.02, 37, 'E', { w: 6.8, wood: 'walnut', c: '#5d7d98', head: '#c9b79c', k: 5, rug: '#aeb9c0' }); for (const x of [11, 26]) P('wardrobe', 'bed1', x, 21.02, 'S', { w: 9.96, wood: 'walnut', front: 'lacquer', mirror: x > 20 });
  P('tv', 'bed1', 30.98, 33.4, 'W', { w: 5.6, unit: 7.6, wood: 'walnut' }); P('sofa', 'bed1', 15, 53.96, 'N', { w: 7.4, n: 3, c: '#c9b79c', cush: ['#5d7d98', '#c9a36b', '#5d7d98'] }); P('rug', 'bed1', 15, 49, 'S', { w: 10, d: 7, c: '#d5cbb9' }); P('coffee', 'bed1', 15, 48.2, 'S', { wood: 'walnut' }); for (const x of [12.8, 17]) P('armchair', 'bed1', x, 42.6, 'S', { c: '#5d7d98' });
  P('dresser', 'bed1', 25.4, 53.96, 'N', { w: 4.6, wood: 'walnut' }); P('desk', 'bed1', 30.98, 47.6, 'W', { w: 4.4, wood: 'walnut', c: '#c9b79c' }); P('plant', 'bed1', 8, 53.8, 'N', { h: 5.6 }); P('plant', 'bed1', 30.8, 26.2, 'W', { h: 5, c: '#33526b' }); for (const z of [27.9, 45.9]) P('curtains', 'bed1', 6.03, z, 'E', { w: 6, c: '#e9dfce' }); P('ac', 'bed1', 30.98, 38, 'W'); fan('bed1', 18.5, 37.5);
  P('closet', 'closet1', 18.5, 10.52, 'S', { w: 7.96, wood: 'walnut' }); P('closet', 'closet1', 14.52, 14.45, 'E', { w: 3.6, d: 1.6, wood: 'walnut' }); P('closet', 'closet1', 22.48, 14.45, 'W', { w: 3.6, d: 1.6, wood: 'walnut' }); disc('closet1', 18.5, 15.6, .7);
  P('tub', 'bath1', 6.02, 14, 'E', { w: 6.6 }); P('vanity', 'bath1', 10.3, 20.48, 'N', { wood: 'walnut', w: 3.6 }); P('wc', 'bath1', 12.7, 10.55, 'S'); P('bathmat', 'bath1', 9.8, 14.4, 'E', { c: '#8d9a9c' }); disc('bath1', 10, 15.2);
  P('shower', 'bath1b', 29.45, 10.53, 'S', { w: 3, d: 4.6, glass: 'FL' }); P('vanity', 'bath1b', 28.6, 20.48, 'N', { wood: 'oak', w: 3.8 }); P('wc', 'bath1b', 24.4, 10.55, 'S'); P('bathmat', 'bath1b', 28.8, 16.4, 'S', { c: '#c98f6b' }); disc('bath1b', 27, 15.2);

  // Rear bedroom suite
  bed('bed2', 60.4, 37.48, 'N', { w: 6.6, wood: 'oak', c: '#a8604f', head: '#b8a88f', k: 6, c2: '#e8d6b8', rug: '#d8c6b0' }); P('tv', 'bed2', 61.4, 17.52, 'S', { w: 5.2, unit: 7, wood: 'oak' }); P('sofa', 'bed2', 42.03, 26, 'E', { w: 7.2, n: 3, c: '#b8a88f', cush: ['#a8604f', '#e8d6b8', '#a8604f'] }); P('rug', 'bed2', 47.4, 26, 'S', { w: 8, d: 8, c: '#cdb9a2' }); P('coffee', 'bed2', 47.6, 25.6, 'S', { wood: 'oak' }); P('armchair', 'bed2', 53.8, 26, 'W', { c: '#7a3e33' });
  P('desk', 'bed2', 49, 37.48, 'N', { w: 4.6, wood: 'oak', c: '#a8604f' }); P('art', 'bed2', 42.02, 26, 'E', { w: 4.4, h: 2.8, y: 6, k: 3 }); P('plant', 'bed2', 43.2, 17.6, 'S', { h: 5 }); P('plant', 'bed2', 67.8, 17.6, 'S', { h: 4.6 }); for (const z of [22.25, 32.75]) P('curtains', 'bed2', 68.97, z, 'W', { w: 6, c: '#e6dac6' }); P('ac', 'bed2', 49, 17.52, 'S'); fan('bed2', 57.6, 27.4);
  P('closet', 'closet2', 50.2, 10.52, 'S', { w: 11.5, wood: 'oak' }); P('closet', 'closet2', 42.02, 14.8, 'E', { w: 4.3, d: 2.2, wood: 'oak' }); P('pouf', 'closet2', 47.6, 15.2, 'S', { c: '#a8604f' }); disc('closet2', 50, 14.4, .7);
  P('tub', 'bath2', 68.97, 13.75, 'W', { w: 6.4 }); P('vanity', 'bath2', 60, 10.53, 'S', { wood: 'walnut', w: 4 }); P('wc', 'bath2', 63.6, 16.96, 'N'); P('bathmat', 'bath2', 65.3, 13.6, 'E', { c: '#50688a' }); disc('bath2', 62.6, 13.7);

  // Middle bedroom suite
  bed('bed3', 56.6, 38.03, 'S', { w: 6.4, wood: 'walnut', c: '#4c8a86', head: '#d8cfc0', k: 2, rug: '#bccac6' }); P('wardrobe', 'bed3', 42.02, 44.25, 'E', { w: 12.4, wood: 'walnut', front: 'lacquer', mirror: 1 }); P('tv', 'bed3', 54, 53.97, 'N', { w: 4.8, unit: 6.4, wood: 'walnut' }); P('armchair', 'bed3', 65.8, 38.6, 'S', { c: '#2f6b68' });
  P('desk', 'bed3', 65.4, 53.97, 'N', { w: 4.4, wood: 'walnut', c: '#4c8a86' }); P('plant', 'bed3', 48.4, 38.1, 'S', { h: 5 }); P('curtains', 'bed3', 68.97, 46, 'W', { w: 7.6, c: '#e3ddcc' }); P('ac', 'bed3', 49, 53.97, 'N'); fan('bed3', 56.6, 46.4);
  P('closet', 'dress3', 64.57, 56.75, 'W', { w: 4.4, wood: 'walnut' }); disc('dress3', 60.8, 56.8, .5);
  P('shower', 'bath3', 67.05, 54.53, 'S', { w: 3.86, d: 4.4 }); P('vanity', 'bath3', 63.4, 65.98, 'N', { wood: 'oak', w: 4, c: '#7d9a76' }); P('wc', 'bath3', 68.96, 63.8, 'W'); P('bathmat', 'bath3', 66.8, 60.4, 'S', { c: '#a9b89a' }); disc('bath3', 63.6, 62.4);

  // Front bedroom suite
  P('wardrobe', 'bed4', 23.25, 78.02, 'S', { w: 17.4, wood: 'walnut', mirror: 1 }); bed('bed4', 14.52, 90.2, 'E', { w: 6.2, wood: 'walnut', c: '#8a5f75', head: '#cdbba6', k: 8, rug: '#cbbdb6' }); P('tv', 'bed4', 31.98, 89.6, 'W', { w: 4.8, unit: 6.4, wood: 'walnut' }); P('armchair', 'bed4', 29.6, 95.8, 'N', { c: '#6a4256' }); P('curtains', 'bed4', 23.25, 96.48, 'N', { w: 7.6, c: '#e6d8cf' }); P('ac', 'bed4', 31.98, 93.6, 'W'); fan('bed4', 23.2, 88);
  P('closet', 'closet4', 6.02, 81, 'E', { w: 5.9, wood: 'walnut' }); P('closet', 'closet4', 10.95, 78.02, 'S', { w: 5.9, wood: 'walnut' }); disc('closet4', 10.6, 81.6, .6);
  P('tub', 'bath4', 10, 96.48, 'N', { w: 7.6 }); P('vanity', 'bath4', 13.98, 89.6, 'W', { wood: 'oak', w: 3.4, c: '#3f7c83' }); P('wc', 'bath4', 6.04, 87.4, 'E'); P('bathmat', 'bath4', 9.6, 92.6, 'S', { c: '#3f7c83' }); disc('bath4', 10, 90);

  // Outdoors
  P('cot', 'guard', 2, 119.45, 'N', { c: '#6d8a5f' }); P('side', 'guard', 6.4, 118.2, 'W', {}); disc('guard', 3.6, 115.4, .6);
  P('car', 'parking', 13.2, 105.6, 'S', {}); P('plant', 'parking', 30, 98, 'S', { h: 5, c: '#b5583a' }); P('outdoor', 'lawn', 58, 107, 'S', { c: '#e9e1d2' }); P('outdoor', 'lawn', 64.4, 112, 'W', { c: '#e9e1d2' }); P('plant', 'porch', 40.4, 92.4, 'S', { h: 5 }); P('plant', 'porch', 33.5, 92.4, 'S', { h: 5 });
  for (const x of [33.3, 40.7]) P('walllamp', 'entry', x, 92.27, 'S'); P('walllamp', 'bed4', 17, 97.02, 'S'); P('walllamp', 'drawing', 55.5, 102.02, 'S'); P('walllamp', 'stair', 37.2, 9.98, 'N'); P('walllamp', 'lounge', 8.48, 77, 'W');
  for (let i = 0; i < 13; i++) P('shrub', 'lawn', 34 + i * 3.2, 118.4, 'S', { s: 1 + (i % 3) * .15 }); for (let i = 0; i < 5; i++) P('shrub', 'lawn', 73.4, 104 + i * 2.7, 'S', { s: 1 }); for (let i = 0; i < 4; i++) P('plant', 'rear', 14 + i * 5.5, 1, 'S', { h: 4 + (i % 2), c: i % 2 ? '#b5583a' : '#e6ded2' }); P('bench', 'rear', 43, 1, 'S', { w: 5, c: '#a9b89a' }); for (const z of [30, 50, 80]) P('shrub', 'right', 73.6, z, 'S', { s: .8 });
  P('plant', 'court', 54, 1, 'S', { h: 4.4 }); P('plant', 'left', 1, 62, 'E', { h: 4.6 }); P('plant', 'left', 1, 70, 'E', { h: 4, c: '#b5583a' });
  return out;
})();
