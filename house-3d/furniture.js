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
      bx(w - .2, 3, .06, 'mirror', 0, 5.4, .06, .01); bx(w - .1, .1, .12, 'strip', 0, 7, .1, 0); K.halo(4.4, 0, 6.6, .02); cy(.12, .1, .45, 'glass', w / 2 - .4, 2.92, .6);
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
    chandelier(o) { const y = o.y || 7.6, s = o.s || 1; cy(.03, .03, H - y, 'brass', 0, (H + y) / 2, 0); cy(.35, .35, .1, 'brass', 0, H - .05, 0); for (const [r, dy, n] of [[1.7 * s, 0, 12], [1.05 * s, .75 * s, 8]]) { K.ring(r, .05, 'brass', y + dy); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; sphere(.13 * s, 'bulb', Math.cos(a) * r, y + dy + .16, Math.sin(a) * r); cy(.02, .02, .45 * s, 'glass', Math.cos(a) * r, y + dy - .28, Math.sin(a) * r); } } },
    tray(o) { // dropped ceiling border with a light cove
      const { w, d } = o, b = 1.5, y = H - .3; for (const s of [-1, 1]) { bx(w, .6, b, 'ceil', 0, y, s * (d / 2 - b / 2), 0); bx(b, .6, d - 2 * b, 'ceil', s * (w / 2 - b / 2), y, 0, 0); bx(w - 2 * b, .1, .06, 'strip', 0, y + .16, s * (d / 2 - b - .04), 0); bx(.06, .1, d - 2 * b, 'strip', s * (w / 2 - b - .04), y + .16, 0, 0); }
      const spots = (L, f) => { const n = Math.max(2, Math.round(L / 3.4)); for (let i = 0; i < n; i++) f(-L / 2 + (i + .5) * L / n); };
      for (const s of [-1, 1]) { spots(w - 1, x => cy(.17, .17, .03, 'bulb', x, H - .61, s * (d / 2 - b / 2))); spots(d - 2 * b, z => cy(.17, .17, .03, 'bulb', s * (w / 2 - b / 2), H - .61, z)); }
    },
    curtains(o) { const w = o.w + 1.6, h = o.h || 8.6; cy(.05, .05, w + .4, 'brass', 0, h, .3, 0, UP); for (const s of [-1, 1]) wavy(w * .2, h - .15, cyc(o.c), s * (w / 2 - w * .1), .1, .3); },
    outdoor(o) { bx(4.4, .35, 2.1, 'rattan', 0, 1.0, 1.1, .08); bx(4.4, 1.5, .3, 'rattan', 0, 1.6, .2, .08, -.12); for (const s of [-1, 1]) bx(.3, 1.1, 2.1, 'rattan', s * 2.1, 1.2, 1.1, .08); for (const s of [-1, 1]) { bx(1.9, .4, 1.8, cyc(o.c), s * .98, 1.35, 1.2, .15); bx(1.8, 1, .4, cyc(o.c), s * .98, 2.0, .5, .17, -.2); } legs(4.2, 2, .85, .1, 'rattan'); },
  };
  return F;
}

// Everything placed in the house: [piece, room, x, z, facing, options]. Facing N/S/E/W is the way the piece looks.
const PLACE = (() => {
  const out = [], P = (...a) => out.push(a);
  const bed = (room, x, z, f, o, side = o.w ? o.w / 2 + 1.15 : 4.2) => { // bed, two night stands and a rug
    P('bed', room, x, z, f, o); const v = f === 'N' || f === 'S';
    for (const s of [-1, 1]) P('nightstand', room, x + (v ? s * side : 0), z + (v ? 0 : s * side), f, o);
    const k = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] }[f]; P('rug', room, x + k[0] * 5.6, z + k[1] * 5.6, f, { w: (o.w || 6.2) + 3, d: 6, c: o.rug || '#cfc4b2', soft: 1 });
    P('art', room, x, z, f, { w: 3.6, h: 2.2, y: 6.2, k: o.k || 0 });
  };
  const fan = (room, x, z) => P('FAN', room, x, z, 'S', {});

  // ---- Left apartment
  P('sofa', 'a-lounge', 19.05, 54, 'E', { w: 10, n: 4, c: '#8f8676', chaise: -1, cush: ['#d9a441', '#4f6b5c', '#f0e8da', '#b5583a'] });
  P('rug', 'a-lounge', 27, 54, 'S', { w: 9.5, d: 10, c: '#c9bda6', soft: 1 }); P('coffee', 'a-lounge', 27, 54.5, 'S', { wood: 'walnut' });
  P('tv', 'a-lounge', 36.45, 54, 'W', { w: 6.2, unit: 9.5, panel: 1, wood: 'walnut' });
  P('armchair', 'a-lounge', 29.2, 62.3, 'N', { c: '#4f6b5c' }); P('armchair', 'a-lounge', 25.4, 62.3, 'N', { c: '#4f6b5c' });
  P('side', 'a-lounge', 19.05, 60.1, 'E', {}); P('console', 'a-lounge', 36.45, 67.5, 'W', { wood: 'walnut' });
  P('plant', 'a-lounge', 36.4, 61, 'W', { h: 6 }); P('plant', 'a-lounge', 36.3, 74.3, 'W', { h: 5.4, c: '#b5583a' });
  P('art', 'a-lounge', 19.02, 54, 'E', { w: 5.5, h: 2.8, y: 5.9, k: 1 }); P('art', 'a-lounge', 28, 73.48, 'N', { w: 3, h: 3.6, k: 2 }); P('floorlamp', 'a-lounge', 19.1, 47.4, 'E');
  P('tray', 'a-lounge', 27.75, 59.5, 'S', { w: 17.4, d: 27.9, top: 1 }); P('disc', 'a-lounge', 28, 66, 'S', { r: 1.1, top: 1 }); fan('a-lounge', 27.6, 53.5); P('ac', 'a-lounge', 24.6, 73.48, 'N');
  P('dining', 'a-dining', 30.2, 37.5, 'E', { L: 7.6, wood: 'walnut', c: '#c98f6b' }); P('rug', 'a-dining', 30.2, 37.5, 'E', { w: 11, d: 7.6, c: '#b8a98f', soft: 1 }); P('pendants', 'a-dining', 30.2, 37.5, 'E', { n: 3, top: 1 });
  P('sideboard', 'a-dining', 24.52, 37.5, 'E', { wood: 'walnut' }); P('art', 'a-dining', 24.52, 37.5, 'E', { w: 4.4, h: 2.8, y: 6.3, k: 3 }); P('art', 'a-dining', 36.47, 37.5, 'W', { w: 3, h: 3.8, k: 4 }); P('plant', 'a-dining', 25.4, 29.1, 'S', { h: 5.4 });

  bed('a-bed1', 14.52, 19.6, 'E', { w: 6.2, wood: 'walnut', c: '#5d7d98', head: '#c9b79c', k: 5, rug: '#aeb9c0' });
  P('wardrobe', 'a-bed1', 19.3, 28.48, 'N', { w: 9, wood: 'walnut', front: 'lacquer', mirror: 1 }); P('tv', 'a-bed1', 30.98, 17.6, 'W', { w: 4.4, unit: 6, wood: 'walnut' });
  P('armchair', 'a-bed1', 26.3, 10.9, 'S', { c: '#d9a441' }); P('plant', 'a-bed1', 29.6, 10.7, 'S', { h: 5 }); P('curtains', 'a-bed1', 22.78, 10.55, 'S', { w: 7.3, c: '#e9dfce' }); P('ac', 'a-bed1', 30.98, 21, 'W'); fan('a-bed1', 23, 19.5);
  P('shower', 'a-bath1', 8.1, 19.23, 'N', { w: 4.1, d: 3.3, glass: 'FL' }); P('wc', 'a-bath1', 12.2, 19.2, 'N'); P('vanity', 'a-bath1', 6.02, 13.3, 'E', { wood: 'walnut', w: 3.2 }); P('bathmat', 'a-bath1', 8.8, 14.7, 'S', {}); P('disc', 'a-bath1', 10, 14.3, 'S', { r: .7, top: 1 });
  P('tub', 'a-bath2', 9.4, 19.78, 'S', { w: 6.2 }); P('vanity', 'a-bath2', 13.98, 24.1, 'W', { wood: 'oak', w: 2.8 }); P('wc', 'a-bath2', 13.95, 27.4, 'W'); P('bathmat', 'a-bath2', 9.4, 23.2, 'S', { c: '#c98f6b' }); P('disc', 'a-bath2', 10, 24.5, 'S', { r: .7, top: 1 });
  bed('a-bed2', 14.6, 29.02, 'S', { w: 6.2, wood: 'oak', c: '#c57a5e', head: '#8d8478', k: 6, c2: '#4f6b5c', rug: '#d9cbb5' });
  P('wardrobe', 'a-bed2', 23.97, 35, 'W', { w: 10, wood: 'oak', front: 'lacquer' }); P('tv', 'a-bed2', 13.6, 44.98, 'N', { w: 4.6, unit: 6.4, wood: 'oak' }); P('armchair', 'a-bed2', 7.9, 43.8, 'N', { c: '#8f8676' }); P('plant', 'a-bed2', 6.1, 31.4, 'E', { h: 4.4 });
  P('curtains', 'a-bed2', 6.02, 36.6, 'E', { w: 7, c: '#ddd0ba' }); P('ac', 'a-bed2', 18.6, 44.98, 'N'); fan('a-bed2', 14.6, 38);

  const kit = (r, m, front, front2) => { // m mirrors x for the right-hand apartment
    const X = x => m ? 74.99 - x : x, E = m ? 'E' : 'W', W = m ? 'W' : 'E', kr = r + '-kitchen', st = r + '-store';
    P('counter', kr, X(16), 54.53, 'S', { w: 5, front }); P('counter', kr, X(18.48), 58.76, E, { w: 4.45, front }); P('hob', kr, X(18.48), 58.9, E);
    P('counter', kr, X(13.5), 65.99, 'N', { w: 9.98, front: front2 }); P('sink', kr, X(11), 65.99, 'N'); P('jars', kr, X(15), 65.99, 'N'); P('uppers', kr, X(14.6), 65.99, 'N', { w: 7.7, front });
    P('uppers', kr, X(16), 54.53, 'S', { w: 4.9, front }); P('jars', kr, X(16), 54.53, 'S'); P('fridge', kr, X(8.53), 56, W); P('disc', kr, X(12.6), 60.3, 'S', { r: .8, top: 1 });
    P('counter', st, X(13.5), 45.53, 'S', { w: 9.98, front: 'lacquer' }); P('counter', st, X(8.52), 49.2, W, { w: 3.6, front: 'lacquer', nosplash: 1 }); P('hob', st, X(13.4), 45.53, 'S'); P('sink', st, X(8.52), 48.8, W);
    P('uppers', st, X(16.8), 45.53, 'S', { w: 3.3, front: 'lacquer' }); P('shelves', st, X(18.48), 51.2, E, { w: 4.6, wood: 'oak' }); P('washer', st, X(17.3), 45.6, 'S'); P('disc', st, X(13.4), 50.3, 'S', { r: .7, top: 1 });
  };
  kit('a', 0, 'cabGreen', 'oak'); kit('b', 1, 'cabBlue', 'walnut');

  bed('a-bed3', 6.02, 76, 'E', { w: 5.2, wood: 'oak', c: '#7f9a72', head: '#d8ccb6', k: 7, rug: '#d5d3c0' }, 3.55);
  P('wardrobe', 'a-bed3', 18.48, 77.6, 'W', { w: 8.4, wood: 'oak', front: 'lacquer', mirror: 1 }); P('desk', 'a-bed3', 10.6, 66.54, 'S', { wood: 'oak', c: '#6d8a5f' });
  P('curtains', 'a-bed3', 6.02, 70.27, 'E', { w: 2.6, c: '#e8e4d2' }); P('curtains', 'a-bed3', 6.02, 81.7, 'E', { w: 1.6, c: '#e8e4d2' }); P('ac', 'a-bed3', 9, 83.49, 'N'); fan('a-bed3', 12.6, 75.3);
  P('shower', 'a-bath3', 18.48, 87, 'W', { w: 5.95, d: 2 }); P('vanity', 'a-bath3', 11, 84.04, 'S', { wood: 'walnut' }); P('wc', 'a-bath3', 8.6, 89.97, 'N'); P('bathmat', 'a-bath3', 13.4, 87.2, 'E', { c: '#8d9a9c' }); P('disc', 'a-bath3', 11.5, 87, 'S', { r: .7, top: 1 });
  P('tub', 'a-bath4', 6.02, 93.5, 'E', { w: 5.7 }); P('vanity', 'a-bath4', 13.8, 90.53, 'S', { wood: 'oak', c: '#3f7c83' }); P('wc', 'a-bath4', 11.6, 96.48, 'N'); P('bathmat', 'a-bath4', 9.7, 93.4, 'E', { c: '#3f7c83' }); P('disc', 'a-bath4', 12, 93.4, 'S', { r: .7, top: 1 });
  bed('a-bed4', 19.03, 84.2, 'E', { w: 6.2, wood: 'walnut', c: '#8a5f75', head: '#cdbba6', k: 8, rug: '#cbbdb6' });
  P('wardrobe', 'a-bed4', 27.74, 74.02, 'S', { w: 8.4, wood: 'walnut', mirror: 1 }); P('tv', 'a-bed4', 31.98, 84.2, 'W', { w: 4.8, unit: 6.6, wood: 'walnut' }); P('armchair', 'a-bed4', 31.7, 92.6, 'W', { c: '#6a4256' }); P('plant', 'a-bed4', 24, 95.9, 'N', { h: 4 });
  P('curtains', 'a-bed4', 26.9, 96.48, 'N', { w: 8, c: '#e6d8cf' }); P('ac', 'a-bed4', 31.98, 79, 'W'); fan('a-bed4', 25.8, 85);

  // ---- Right apartment
  P('sofa', 'b-lounge', 55.95, 54, 'W', { w: 10, n: 4, c: '#5c6f80', chaise: 1, cush: ['#f0e8da', '#c79a3b', '#dfe4e6', '#33526b'] });
  P('rug', 'b-lounge', 47.4, 54, 'S', { w: 10, d: 10, c: '#b9c0c2', soft: 1 }); P('coffee', 'b-lounge', 47, 54.5, 'S', { wood: 'oak' });
  P('tv', 'b-lounge', 37.02, 54, 'E', { w: 6.6, unit: 10, panel: 1, wood: 'oak' });
  P('armchair', 'b-lounge', 45.2, 62.3, 'N', { c: '#c79a3b', wood: 'oak' }); P('armchair', 'b-lounge', 49, 62.3, 'N', { c: '#c79a3b', wood: 'oak' }); P('side', 'b-lounge', 55.95, 60.1, 'W', {});
  P('console', 'b-lounge', 37.02, 67.5, 'E', { wood: 'oak' }); P('plant', 'b-lounge', 37.1, 61, 'E', { h: 6 }); P('plant', 'b-lounge', 37.1, 74.3, 'E', { h: 5.4, c: '#33526b' });
  P('art', 'b-lounge', 55.97, 54, 'W', { w: 5.5, h: 2.8, y: 5.9, k: 9 }); P('art', 'b-lounge', 46.6, 73.48, 'N', { w: 3, h: 3.6, k: 10 }); P('floorlamp', 'b-lounge', 55.9, 47.4, 'W'); P('ac', 'b-lounge', 50, 73.48, 'N');
  P('tray', 'b-lounge', 46.5, 59.5, 'S', { w: 18.9, d: 27.9, top: 1 }); P('disc', 'b-lounge', 46.8, 66, 'S', { r: 1.1, top: 1 }); fan('b-lounge', 46.8, 53.5);
  P('dining', 'b-dining', 44.6, 37.5, 'E', { L: 7.6, wood: 'oak', c: '#5c6f80', top: 'oak' }); P('rug', 'b-dining', 44.6, 37.5, 'E', { w: 11, d: 7.6, c: '#c2b99f', soft: 1 }); P('chandelier', 'b-dining', 44.6, 37.5, 'S', { y: 7.1, s: .85, top: 1 });
  P('sideboard', 'b-dining', 50.46, 37.5, 'W', { wood: 'oak' }); P('art', 'b-dining', 50.46, 37.5, 'W', { w: 4.4, h: 2.8, y: 6.3, k: 11 }); P('art', 'b-dining', 37.02, 37.5, 'E', { w: 3, h: 3.8, k: 1 }); P('plant', 'b-dining', 49.4, 29.1, 'S', { h: 5.4 });

  bed('b-bed1', 59.97, 19.6, 'W', { w: 6.6, wood: 'oak', c: '#a8604f', head: '#b8a88f', k: 3, c2: '#e8d6b8', rug: '#d8c6b0' }, 4.4);
  P('wardrobe', 'b-bed1', 54.2, 28.48, 'N', { w: 10, wood: 'oak', mirror: 1 }); P('tv', 'b-bed1', 42.03, 17.6, 'E', { w: 4.8, unit: 6.4, wood: 'oak' }); P('armchair', 'b-bed1', 47.3, 10.9, 'S', { c: '#7a3e33' }); P('plant', 'b-bed1', 43.6, 10.7, 'S', { h: 5 });
  P('curtains', 'b-bed1', 52.2, 10.55, 'S', { w: 7.3, c: '#e6dac6' }); P('ac', 'b-bed1', 42.03, 21, 'E'); fan('b-bed1', 51, 19.5);
  P('shower', 'b-bath1', 66.9, 19.23, 'N', { w: 4.1, d: 3.3, glass: 'FR' }); P('wc', 'b-bath1', 62.6, 19.2, 'N'); P('vanity', 'b-bath1', 68.96, 13.3, 'W', { wood: 'oak', w: 3.2 }); P('bathmat', 'b-bath1', 66, 14.7, 'S', { c: '#a9b89a' }); P('disc', 'b-bath1', 65, 14.3, 'S', { r: .7, top: 1 });
  P('tub', 'b-bath2', 65.4, 19.78, 'S', { w: 6.2 }); P('vanity', 'b-bath2', 60.52, 24.1, 'E', { wood: 'walnut', w: 2.8 }); P('wc', 'b-bath2', 60.55, 27.4, 'E'); P('bathmat', 'b-bath2', 65.4, 23.2, 'S', { c: '#50688a' }); P('disc', 'b-bath2', 65, 24.5, 'S', { r: .7, top: 1 });
  bed('b-bed2', 60.3, 29.02, 'S', { w: 6.2, wood: 'walnut', c: '#4c8a86', head: '#d8cfc0', k: 2, rug: '#bccac6' });
  P('wardrobe', 'b-bed2', 51.02, 36.9, 'E', { w: 15.6, d: 1.5, wood: 'walnut', front: 'lacquer', mirror: 1 }); P('tv', 'b-bed2', 61, 44.98, 'N', { w: 4.6, unit: 6.4, wood: 'walnut' }); P('armchair', 'b-bed2', 67.1, 43.8, 'N', { c: '#2f6b68' }); P('plant', 'b-bed2', 68.9, 31.4, 'W', { h: 4.4 });
  P('curtains', 'b-bed2', 68.96, 37.1, 'W', { w: 8, c: '#e3ddcc' }); P('ac', 'b-bed2', 65.6, 44.98, 'N'); fan('b-bed2', 60.3, 38);
  bed('b-bed3', 68.96, 73, 'W', { w: 5.2, wood: 'walnut', c: '#e0a27c', head: '#c7ab8e', k: 6, c2: '#33526b', rug: '#e0d0bc' }, 3.55);
  P('wardrobe', 'b-bed3', 56.53, 76.2, 'E', { w: 8.4, wood: 'walnut', front: 'lacquer' }); P('desk', 'b-bed3', 65.6, 82.98, 'N', { wood: 'walnut', c: '#d98a5b', w: 3.6 });
  P('curtains', 'b-bed3', 68.96, 80.7, 'W', { w: 3, c: '#f0e2cd' }); P('ac', 'b-bed3', 65, 66.54, 'S'); fan('b-bed3', 62.4, 75.3);
  P('shower', 'b-bath3', 56.52, 86.6, 'E', { w: 6.2, d: 2 }); P('vanity', 'b-bath3', 64.4, 83.54, 'S', { wood: 'oak' }); P('wc', 'b-bath3', 66.6, 89.72, 'N'); P('bathmat', 'b-bath3', 61.2, 87.2, 'E', { c: '#b8745a' }); P('disc', 'b-bath3', 63.4, 86.6, 'S', { r: .7, top: 1 });
  P('tub', 'b-bath4', 68.96, 93.9, 'W', { w: 6.4 }); P('vanity', 'b-bath4', 61.4, 90.28, 'S', { wood: 'walnut', w: 4 }); P('wc', 'b-bath4', 63.6, 97.48, 'N'); P('bathmat', 'b-bath4', 65, 93.9, 'E', { c: '#474f57' }); P('disc', 'b-bath4', 63, 93.6, 'S', { r: .7, top: 1 });
  bed('b-bed4', 42.03, 87, 'E', { w: 6.8, wood: 'walnut', c: '#5f7362', head: '#cfc3ae', k: 4, rug: '#c5c5b4' }, 4.5);
  P('wardrobe', 'b-bed4', 46.74, 74.02, 'S', { w: 9.4, wood: 'walnut', mirror: 1 }); P('tv', 'b-bed4', 55.97, 87, 'W', { w: 5.4, unit: 7, wood: 'walnut' }); P('armchair', 'b-bed4', 43.9, 100.6, 'N', { c: '#3c4a3f' }); P('side', 'b-bed4', 47, 100.7, 'N', {}); P('armchair', 'b-bed4', 50.2, 100.6, 'N', { c: '#3c4a3f' }); P('plant', 'b-bed4', 42.1, 95, 'E', { h: 5 });
  P('curtains', 'b-bed4', 49, 101.48, 'N', { w: 8, c: '#dcd6c6' }); P('ac', 'b-bed4', 55.97, 81, 'W'); fan('b-bed4', 49, 84); P('disc', 'b-bed4', 49, 94.5, 'S', { r: .9, top: 1 });

  // ---- Shared and outdoors
  P('disc', 'stair', 36.5, 25.9, 'S', { r: .9, hi: 1, top: 1 }); P('chandelier', 'void', 37, 84.8, 'S', { y: 5, s: 1.35, top: 1 });
  P('outdoor', 'a-front', 24, 97.6, 'S', { c: '#e9e1d2' }); P('plant', 'a-front', 4.6, 104.9, 'N', { h: 5 }); P('plant', 'a-front', 14, 97.2, 'S', { h: 4.6, c: '#b5583a' });
  P('outdoor', 'b-front', 65, 98.6, 'S', { c: '#cfd8d8' }); P('plant', 'b-front', 70.4, 104.9, 'N', { h: 5 }); P('plant', 'a-side', 7.8, 64.8, 'W', { h: 4 }); P('plant', 'b-side', 67.2, 64.8, 'E', { h: 4 });
  return out;
})();
