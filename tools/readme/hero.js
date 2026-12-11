// The README's moving picture: the Ringmast4r top hat turns in front of one long table. Sheets fly in from both sides, each a
// file with a header of its own. On the way every sheet lets its header fall, and what is left lands in the table as new rows,
// under the one header the table keeps. Commas rise from the floor.
//
// The hat is the one from the Ringmast4r profile page (same proportions, measured from the brand photo of the hat). The table,
// the sheets and the commas are modelled here, in code. No real data is in the picture: the cells are bars of made-up lengths.
//
// Everything repeats after exactly one loop, so the last frame meets the first: the hat turns once, every sheet moves on to the
// place of the second one ahead, eight sheets land, and with each of them the table moves up by one row: eight rows, which is
// as many as its pattern has.
//
// The canvas is TRANSPARENT; render_hero.py adds the ground, the reflection, the glow and the type.
// window.renderFrame(phase, layer): 'solid' = hat, table and sheets; 'mirror' = the same, upside down under the floor;
// 'fx' = rings on the floor, the glow where a sheet has just landed, and the commas (hidden where something solid is in front).

import * as THREE from 'three';

const q = new URLSearchParams(location.search);
const W = +(q.get('w') || 1200), H = +(q.get('h') || 630);
const TAU = Math.PI * 2, ACCENT = 0x75273E, ROSE = 0xe2567f;
const FLOOR = -1.22;
const canvas = document.getElementById('hero');
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.setClearColor(0x000000, 0);
renderer.autoClear = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, W / H, 0.1, 100);
camera.position.set(0, 2.25, 9.3);
camera.lookAt(0, -0.42, 0);
camera.updateMatrixWorld();
const world = new THREE.Group(); scene.add(world);            // everything solid; mirrored for the reflection

// ---------- light: a dark room, a warm box above, wine-red strips left and right, a pale light from behind ----------
function stageEnv() {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.016, 0.011, 0.013), side: THREE.BackSide })));
  const card = (w, h, x, y, z, rgb, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  card(7, 7, 0, 11, 1, [1, 0.96, 0.90], 3.4);
  card(9, 2.2, 0, 3.2, 12, [1, 0.94, 0.88], 2.0);
  card(3, 6, -8, 2, 7, [1, 0.95, 0.94], 1.9);
  card(1.4, 12, 9, 1, 2, [1, 0.22, 0.46], 4.2);
  card(1.4, 12, -9, 1, -2, [0.95, 0.18, 0.40], 3.4);
  card(4, 8, 3, 3, -10, [1, 0.84, 0.89], 2.0);
  card(20, 6, 0, -9, 0, [0.10, 0.02, 0.05], 1);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.02).texture;
  pm.dispose();
  return tex;
}
scene.environment = stageEnv();
const key = new THREE.SpotLight(0xfff1dc, 80, 30, 0.5, 0.6, 1.2); key.position.set(0.5, 9, 3.5); key.target.position.set(0, 0, 0);
const rimR = new THREE.DirectionalLight(0xff5f8f, 1.7); rimR.position.set(5, 2, -4);
const rimW = new THREE.DirectionalLight(0xffe6ec, 1.4); rimW.position.set(-4, 4, -5);
scene.add(key, key.target, rimR, rimW);

const M = o => new THREE.MeshPhysicalMaterial(o);
const gold = M({ color: 0xd9a64e, metalness: 1, roughness: 0.28, envMapIntensity: 1.25 });
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- the hat (from the Ringmast4r profile page; crown base radius 1, brim at y = 0) ----------
const HAT_SCALE = 0.66, HAT_Y = -0.58;
const CH = 1.62, TOP = 1.245, BRIM = 1.5;
const rc = y => 1 + (TOP - 1) * Math.pow(Math.max(0, y) / CH, 1.35);
const spin = new THREE.Group(); world.add(spin);
const hat = new THREE.Group(); hat.scale.setScalar(HAT_SCALE); spin.add(hat);
const feltTop = M({ color: 0x070709, roughness: 0.85, sheen: 0.5, sheenColor: 0x24222a, sheenRoughness: 0.6, envMapIntensity: 0.6, side: THREE.DoubleSide });
const felt = M({ color: 0x0b0b0e, roughness: 0.78, sheen: 1, sheenColor: 0x4a4650, sheenRoughness: 0.45, envMapIntensity: 0.9, side: THREE.DoubleSide });
const satin = M({ color: 0xa00c14, roughness: 0.32, sheen: 0.5, sheenColor: 0xd83a3a, sheenRoughness: 0.35, clearcoat: 0.2, clearcoatRoughness: 0.3,
  anisotropy: 0.75, anisotropyRotation: Math.PI / 2, envMapIntensity: 0.75 });
const goldCord = M({ color: 0xc89a4c, metalness: 0.85, roughness: 0.45, envMapIntensity: 1.1 });
const socket = M({ color: 0x050403, roughness: 0.6 });

function crown() {
  const pts = [];
  for (let i = 0; i <= 60; i++) { const y = -0.02 + (CH - 0.05 + 0.02) * i / 60; pts.push(new THREE.Vector2(rc(y), y)); }
  const f = 0.05, cx = rc(CH) - f, cy = CH - f;
  for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(cx + f * Math.cos(a), cy + f * Math.sin(a))); }
  const lid = [new THREE.Vector2(cx, CH)];
  for (let i = 1; i <= 12; i++) { const r = cx * (1 - i / 12); lid.push(new THREE.Vector2(r, CH + 0.012 * Math.sin(i / 12 * Math.PI / 2))); }
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 192), felt), new THREE.Mesh(new THREE.LatheGeometry(lid, 192), feltTop));
  return g;
}
const brimTop = r => 0.16 * Math.pow((r - 0.96) / (BRIM - 0.96), 2.6);
function brim() {
  const pts = [];
  for (let i = 0; i <= 40; i++) { const r = 0.96 + (BRIM - 0.96) * i / 40; pts.push(new THREE.Vector2(r, brimTop(r))); }
  const lip = 0.024, ly = brimTop(BRIM) - lip;
  for (let i = 1; i < 12; i++) { const a = Math.PI / 2 - i / 12 * Math.PI; pts.push(new THREE.Vector2(BRIM + lip * Math.cos(a), ly + lip * Math.sin(a))); }
  for (let i = 0; i <= 40; i++) { const r = BRIM - (BRIM - 0.96) * i / 40; pts.push(new THREE.Vector2(r, brimTop(r) - 2 * lip)); }
  pts.push(pts[0].clone());
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 192), felt);
}
const PHI = 60 * Math.PI / 180;
function bandShape(y0, y1) {
  const rr = rc((y0 + y1) / 2), Sx = PHI * rr, rcorner = Math.min(0.11, (y1 - y0) / 2);
  const clip = s => {
    const e = Math.abs(s) - (Sx - rcorner);
    if (e <= 0) return [y0, y1];
    const dy = rcorner - Math.sqrt(Math.max(0, rcorner * rcorner - e * e));
    return [y0 + dy, y1 - dy];
  };
  return { rr, Sx, rcorner, clip };
}
function band(y0, y1) {
  const { rr, Sx, clip } = bandShape(y0, y1);
  const NU = 160, NV = 20, P = [], UV = [], I = [];
  for (let i = 0; i <= NU; i++) {
    const s = -Sx + 2 * Sx * i / NU, phi = s / rr;
    const [a, b] = clip(s * 0.999);
    const end = Math.min(1, (Sx - Math.abs(s)) / 0.12);
    for (let j = 0; j <= NV; j++) {
      const v = j / NV, y = a + (b - a) * v;
      const r = rc(y) + 0.008 + 0.022 * Math.sin(Math.PI * v) * Math.sqrt(end);
      P.push(r * Math.sin(phi), y, r * Math.cos(phi)); UV.push(i / NU, v);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setIndex(I); g.computeVertexNormals();
  return new THREE.Mesh(g, satin);
}
function rope(y0, y1) {
  const { rr, Sx, rcorner } = bandShape(y0, y1);
  const pad = 0.02, outline = [];
  const X = Sx + pad, Y0 = y0 - pad, Y1 = y1 + pad, R = rcorner + pad;
  const seg = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) outline.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n]); };
  const arc = (cx, cy, a0, n) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI / 2; outline.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } };
  seg(-X + R, Y0, X - R, Y0, 300); arc(X - R, Y0 + R, -Math.PI / 2, 30);
  seg(X, Y0 + R, X, Y1 - R, 30); arc(X - R, Y1 - R, 0, 30);
  seg(X - R, Y1, -X + R, Y1, 300); arc(-X + R, Y1 - R, Math.PI / 2, 30);
  seg(-X, Y1 - R, -X, Y0 + R, 30); arc(-X + R, Y0 + R, Math.PI, 30);
  const rho = 0.013, lift = 0.02;
  const pos = outline.map(([s, y]) => { const phi = s / rr, r = rc(y) + lift; return V(r * Math.sin(phi), y, r * Math.cos(phi)); });
  const n = pos.length, group = new THREE.Group();
  let len = 0; for (let i = 0; i < n; i++) len += pos[i].distanceTo(pos[(i + 1) % n]);
  const twists = Math.round(len / 0.055);
  for (let k = 0; k < 3; k++) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const p = pos[i], t = pos[(i + 1) % n].clone().sub(pos[(i - 1 + n) % n]).normalize();
      const out = V(p.x, 0, p.z).normalize();
      const nrm = out.clone().sub(t.clone().multiplyScalar(out.dot(t))).normalize();
      const bin = V().crossVectors(t, nrm);
      const th = i / n * twists * TAU + k * TAU / 3;
      pts.push(p.clone().addScaledVector(nrm, rho * Math.cos(th)).addScaledVector(bin, rho * Math.sin(th)));
    }
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), Math.round(n * 1.6), rho * 0.95, 6, true), gold));
  }
  return group;
}
function skull() {
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); };
  const ball = new THREE.SphereGeometry(1, 24, 16), box = new THREE.BoxGeometry(1, 1, 1);
  add(ball, gold, 0, 0.012, 0, 0.05, 0.054, 0.028);
  add(ball, gold, -0.024, -0.012, 0.01, 0.02, 0.018, 0.018); add(ball, gold, 0.024, -0.012, 0.01, 0.02, 0.018, 0.018);
  add(box, gold, 0, -0.034, 0.006, 0.034, 0.02, 0.022);
  add(ball, socket, -0.019, 0.002, 0.024, 0.017, 0.019, 0.01); add(ball, socket, 0.019, 0.002, 0.024, 0.017, 0.019, 0.01);
  add(ball, socket, 0, -0.018, 0.026, 0.007, 0.01, 0.006);
  add(box, socket, 0, -0.033, 0.0175, 0.03, 0.0028, 0.002);
  for (let i = -2; i <= 2; i++) add(box, socket, i * 0.0066, -0.033, 0.0175, 0.0016, 0.015, 0.002);
  return g;
}
function fringe() {
  const rng = mulberry32(5), P = [], N = [], I = [];
  for (let k = 0; k < 300; k++) {
    const phi = rng() * TAU, r = 0.99 + rng() * 0.02, L = 0.2 + rng() * 0.34, dphi = (rng() - 0.5) * 0.6, pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6, rr = r + L * t, ph = phi + dphi * t * t + (rng() - 0.5) * 0.03;
      pts.push(V(rr * Math.sin(ph), brimTop(Math.min(rr, BRIM)) + 0.012 + 0.03 * Math.sin(t * Math.PI) * rng() + (i === 0 ? 0.03 : 0), rr * Math.cos(ph)));
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0055 + rng() * 0.003, 5, false);
    const base = P.length / 3;
    P.push(...geo.attributes.position.array); N.push(...geo.attributes.normal.array);
    for (const x of geo.index.array) I.push(base + x);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  return new THREE.Mesh(g, goldCord);
}
function buildHat() {
  hat.add(crown(), brim());
  for (const [y0, y1] of [[1.14, 1.4], [0.7, 0.96], [0.26, 0.52]]) {
    hat.add(band(y0, y1), rope(y0, y1));
    const { rr, Sx } = bandShape(y0, y1), ym = (y0 + y1) / 2;
    for (const side of [-1, 1]) {
      const phi = side * (Sx - 0.15) / rr, r = rc(ym) + 0.055;
      const s = skull(); s.position.set(r * Math.sin(phi), ym, r * Math.cos(phi)); s.rotation.y = phi * 0.35; s.scale.setScalar(2.0);
      hat.add(s);
    }
  }
  hat.add(fringe());
}

// ---------- what a table looks like here: seven columns, and in every cell a bar. No letters, no numbers, nobody's data ----------
const COLS = [0.11, 0.14, 0.19, 0.22, 0.08, 0.13, 0.13], RIGHT = [true, false, false, false, true, true, true];
function drawRows(g, x0, y0, w, rowH, rows, rnd, o = {}) {
  const ink = o.ink || 'rgba(244,228,235,0.66)', first = o.first || 'rgba(238,104,146,0.95)', rule = o.rule || 'rgba(255,255,255,0.10)';
  for (let r = 0; r < rows; r++) {
    let x = x0;
    COLS.forEach((c, k) => {
      const cw = c * w, pad = cw * 0.10, len = (cw - 2 * pad) * (0.42 + 0.55 * rnd()), bh = rowH * 0.30;
      g.fillStyle = k === 0 ? first : ink;
      g.beginPath(); g.roundRect(RIGHT[k] ? x + cw - pad - len : x + pad, y0 + r * rowH + (rowH - bh) / 2, len, bh, bh / 2); g.fill();
      x += cw;
    });
    g.fillStyle = rule; g.fillRect(x0, y0 + (r + 1) * rowH - 1, w, 2);
  }
  let x = x0; g.fillStyle = rule;
  for (const c of COLS.slice(0, -1)) { x += c * w; g.fillRect(x - 1, y0, 2, rows * rowH); }
}
function texture(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (o.inside) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; }     // seen from inside a round wall a picture is the wrong way round
  return t;
}
function headerBars(g, x0, y0, w, h) {
  let x = x0; g.fillStyle = 'rgba(255,255,255,0.96)';
  COLS.forEach((c, k) => {
    const cw = c * w, pad = cw * 0.10, len = (cw - 2 * pad) * [0.86, 0.5, 0.58, 0.46, 0.7, 0.92, 0.62][k], bh = h * 0.30;
    g.beginPath(); g.roundRect(x + pad, y0 + (h - bh) / 2, len, bh, bh / 2); g.fill();
    x += cw;
  });
}

// ---------- the one table: a tall wall that curves round behind the hat. One header at the top, and rows that move up under it ----------
const WALL_R = 3.05, WALL_A = 1.2, WALL_TOP = 1.36, HEAD_H = 0.24, ROW_H = 0.16, PATTERN = 8;
const onWall = (a, y, r = WALL_R) => V(r * Math.sin(a), y, -r * Math.cos(a));     // a = 0 is straight behind the hat, positive to the right
let rowsTex, rowsAt;
function buildWall() {
  const rowsH = WALL_TOP - HEAD_H - FLOOR, rnd = mulberry32(11);
  rowsTex = texture(2048, 64 * PATTERN, (g, w, h) => { g.fillStyle = '#060304'; g.fillRect(0, 0, w, h); drawRows(g, 0, 0, w, 64, PATTERN, rnd); }, { inside: true });
  rowsTex.wrapT = THREE.RepeatWrapping;
  rowsTex.repeat.y = rowsH / (PATTERN * ROW_H);
  rowsAt = (1 - rowsH / ROW_H % 1) % 1 / PATTERN;            // so that a row line sits right under the header
  const headTex = texture(2048, 128, (g, w, h) => {
    const fill = g.createLinearGradient(0, 0, 0, h); fill.addColorStop(0, '#b23a63'); fill.addColorStop(1, '#75273E');
    g.fillStyle = fill; g.fillRect(0, 0, w, h); headerBars(g, 0, 0, w, h);
    g.fillStyle = '#ffc2d6'; g.fillRect(0, h - 6, w, 6);
  }, { inside: true });
  const arc = (h, tex, k, y) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(WALL_R, WALL_R, h, 200, 1, true, Math.PI - WALL_A, 2 * WALL_A),
      M({ color: 0x0b0609, roughness: 0.42, metalness: 0.1, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: k, envMapIntensity: 0.55, side: THREE.DoubleSide }));
    m.position.y = y; world.add(m);
  };
  arc(rowsH, rowsTex, 0.66, FLOOR + rowsH / 2);
  arc(HEAD_H, headTex, 1.30, WALL_TOP - HEAD_H / 2);
  const rail = (y, r) => {
    const pts = []; for (let i = 0; i <= 80; i++) pts.push(onWall(-WALL_A + 2 * WALL_A * i / 80, y, WALL_R - 0.004));
    world.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, r, 8, false), gold));
  };
  rail(WALL_TOP + 0.02, 0.024); rail(FLOOR + 0.02, 0.02);
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, WALL_TOP - FLOOR + 0.05, 12), gold);
    post.position.copy(onWall(side * WALL_A, (WALL_TOP + FLOOR) / 2 + 0.02, WALL_R - 0.004)); world.add(post);
  }
}

// ---------- the files: sheets on four ways in, two from each side. Each brings a header, lets it fall, and lands as rows ----------
const SW = 0.62, SH = 0.44, CHIP = SH * 0.2, EACH = 6, STEP = 2, DROP = 0.60, FALL = 0.10, GLOW = 0.30;
// where a way starts (out of the picture), two points it passes, the place on the wall where it ends, and how far behind the others it runs
const WAYS = [
  { via: [[-4.4, 0.60, 3.3], [-3.0, 0.40, 1.3], [-2.5, 0.02, -0.7]], at: -0.70, y: -0.38, lag: 0 },
  { via: [[-5.0, 1.30, 1.0], [-3.7, 1.12, -0.1], [-2.75, 0.80, -0.75]], at: -1.065, y: 0.42, lag: 0.5 },
  { via: [[4.4, 0.95, 3.1], [3.0, 0.72, 1.25], [2.45, 0.40, -0.75]], at: 0.73, y: 0.02, lag: 0.25 },
  { via: [[5.0, 0.25, 1.3], [3.7, 0.08, 0.1], [2.8, -0.30, -0.75]], at: 1.05, y: -0.62, lag: 0.75 },
];
let sheets, chips;
function buildSheets() {
  const rnd = mulberry32(23);
  const sheetTex = texture(512, 364, (g, w, h) => {
    g.fillStyle = '#1c0c14'; g.fillRect(0, 0, w, h);
    drawRows(g, 8, 8, w - 16, (h - 16) / 5, 5, rnd, { ink: 'rgba(250,236,242,0.86)', rule: 'rgba(255,255,255,0.14)' });
    g.strokeStyle = 'rgba(244,128,166,0.95)'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  });
  const chipTex = texture(512, 74, (g, w, h) => {
    const fill = g.createLinearGradient(0, 0, 0, h); fill.addColorStop(0, '#d2466f'); fill.addColorStop(1, '#8a2c49');
    g.fillStyle = fill; g.fillRect(0, 0, w, h); headerBars(g, 8, 0, w - 16, h);
    g.strokeStyle = 'rgba(255,190,212,0.95)'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  });
  const flashTex = texture(512, 364, (g, w, h) => {
    g.fillStyle = 'rgba(226,86,127,0.30)'; g.fillRect(0, 0, w, h);
    drawRows(g, 8, 8, w - 16, (h - 16) / 5, 5, mulberry32(23), { ink: 'rgba(255,255,255,0.95)', first: 'rgba(255,170,196,1)', rule: 'rgba(255,255,255,0.20)' });
    g.strokeStyle = 'rgba(255,200,218,1)'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  }, { inside: true });
  const n = WAYS.length * EACH;
  sheets = new THREE.InstancedMesh(new THREE.BoxGeometry(SW, SH, 0.014),
    M({ color: 0x0c0609, roughness: 0.30, clearcoat: 1, clearcoatRoughness: 0.15, emissive: 0xffffff, emissiveMap: sheetTex, emissiveIntensity: 1.0, envMapIntensity: 1.0 }), n);
  chips = new THREE.InstancedMesh(new THREE.BoxGeometry(SW, CHIP, 0.022),
    M({ color: 0x2a0c18, roughness: 0.35, clearcoat: 0.6, emissive: 0xffffff, emissiveMap: chipTex, emissiveIntensity: 1.25, envMapIntensity: 0.9 }), n);
  sheets.frustumCulled = chips.frustumCulled = false; world.add(sheets, chips);
  for (const w of WAYS) {
    w.end = onWall(w.at, w.y, WALL_R - 0.03);
    w.curve = new THREE.CatmullRomCurve3([...w.via.map(p => V(...p)), w.end], false, 'centripetal');
    w.yaw0 = Math.sign(w.at) * -0.55;                         // out there the sheet faces the middle of the picture; on the wall it lies flat on it
    const turn = SW / WALL_R;
    w.flash = new THREE.Mesh(new THREE.CylinderGeometry(WALL_R - 0.02, WALL_R - 0.02, SH, 16, 1, true, Math.PI - w.at - turn / 2, turn),
      new THREE.MeshBasicMaterial({ map: flashTex, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    fx.add(w.flash);
  }
}
const at = new THREE.Object3D(), fell = new THREE.Object3D(), ease = t => t * t * (3 - 2 * t);
// how many rows the table has moved up: one for every sheet that has landed, in the first third of the time until the next lands.
// In a loop as many sheets land as the table's pattern has rows (PATTERN): only then does the last frame meet the first.
const LANDINGS = WAYS.length * STEP;
if (LANDINGS !== PATTERN) throw new Error('the loop would not close: ' + LANDINGS + ' sheets land, the pattern has ' + PATTERN + ' rows');
const rowsUp = p => { const x = p * LANDINGS, k = Math.floor(x); return k + ease(Math.min(1, (x - k) / 0.34)); };
function setSheets(p) {
  WAYS.forEach((w, k) => {
    for (let i = 0; i < EACH; i++) {
      const t = ((i + STEP * p + w.lag) % EACH) / EACH, n = k * EACH + i, free = (1 - t) ** 2.2;
      at.position.copy(w.curve.getPointAt(t));
      at.rotation.set(0.30 * Math.sin(TAU * (2 * t + k / 4)) * free, w.yaw0 + (-w.at - w.yaw0) * ease(t) + Math.sign(w.at) * TAU * free, 0.34 * Math.sin(TAU * (3 * t + k / 3)) * free, 'YXZ');
      at.scale.setScalar(1); at.updateMatrix(); sheets.setMatrixAt(n, at.matrix);
      const u = (t - DROP) / FALL;                             // the header: on the sheet, then falling away from it, then gone
      fell.position.set(0, SH / 2 - CHIP / 2, 0); fell.rotation.set(0, 0, 0); fell.scale.setScalar(u >= 1 ? 0 : 1);
      if (u > 0 && u < 1) {
        fell.position.set(-Math.sign(w.at) * 0.22 * u, SH / 2 - CHIP / 2 - 0.10 * u - 1.25 * u * u, 0.05 + 0.28 * u);
        fell.rotation.set(2.6 * u, 0.5 * u, -Math.sign(w.at) * 1.7 * u); fell.scale.setScalar(1 - u ** 3);
      }
      fell.updateMatrix(); chips.setMatrixAt(n, fell.matrix.premultiply(at.matrix));
    }
    const age = ((STEP * p + w.lag) % 1) / STEP;               // parts of a loop since a sheet of this way last landed
    w.flash.position.y = w.y + ROW_H * (rowsUp(p) - rowsUp(p - age));     // the new rows move up with the table
    w.flash.material.opacity = age < GLOW ? (1 - age / GLOW) ** 1.5 : 0;
  });
  sheets.instanceMatrix.needsUpdate = true; chips.instanceMatrix.needsUpdate = true;
}

// ---------- fx: rings on the floor, commas rising from it ----------
const fx = new THREE.Group(); scene.add(fx);
const ringMat = (c, o) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }); m.toneMapped = false; return m; };
const flat = (r0, r1, mat, y) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 200), mat); m.rotation.x = -Math.PI / 2; m.position.y = FLOOR + y; fx.add(m); return m; };
flat(2.80, 2.845, ringMat(ROSE, 0.85), 0.002); flat(2.93, 2.943, ringMat(0xffffff, 0.22), 0.002);
const rings = [0, 1 / 3, 2 / 3].map(off => ({ m: flat(0.986, 1, ringMat(ROSE, 0), 0.003), off }));
function comma() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.shadowColor = 'rgba(255,255,255,.9)'; g.shadowBlur = 7; g.fillStyle = '#fff';
  g.beginPath(); g.arc(33, 25, 10.5, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(43.2, 23); g.quadraticCurveTo(45, 44, 25, 55); g.quadraticCurveTo(36, 43, 33.5, 32); g.closePath(); g.fill();
  return new THREE.CanvasTexture(c);
}
const SPARKS = 200, hot = new THREE.Color(0xfff0f4), mid = new THREE.Color(ROSE), cold = new THREE.Color(ACCENT), tint = new THREE.Color();
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3)); sparkGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SPARKS * 4), 4));
const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ size: 0.32, map: comma(), transparent: true, depthWrite: false, toneMapped: false, vertexColors: true }));   // three.js counts point sizes as if the lens were 90 degrees wide
sparks.frustumCulled = false; fx.add(sparks);
const rnd = mulberry32(41), seeds = Array.from({ length: SPARKS }, () => [rnd(), rnd(), rnd(), rnd(), rnd()]);
function setSparks(p) {
  const v = V();
  seeds.forEach((s, i) => {                                      // born and gone within the loop, once or twice
    const t = (p * (1 + Math.floor(s[4] * 2)) + s[0]) % 1, a = s[1] * TAU, r = 1.2 + 2.3 * s[2];
    v.set(Math.sin(a) * r + 0.10 * Math.sin(TAU * (t * 2 + s[0])), FLOOR + t * (0.7 + 1.9 * s[3]), Math.cos(a) * r * 0.8);
    const age = 0.2 + 0.8 * t, alpha = 0.85 * Math.min(1, t * 8) * (1 - t) ** 1.1;
    tint.copy(hot).lerp(mid, Math.min(1, age * 2.2)).lerp(cold, Math.max(0, age * 1.6 - 0.6));
    sparkGeo.attributes.position.setXYZ(i, v.x, v.y, v.z); sparkGeo.attributes.color.setXYZW(i, tint.r, tint.g, tint.b, alpha);
  });
  sparkGeo.attributes.position.needsUpdate = true; sparkGeo.attributes.color.needsUpdate = true;
}

function setPhase(p) {
  spin.position.set(0, HAT_Y + 0.022 * Math.sin(p * TAU * 2), 0);
  spin.rotation.set(0, TAU * p - 0.62 * Math.sin(TAU * p), 0);      // one turn, slow while face-on
  rowsTex.offset.y = rowsAt - rowsUp(p) / PATTERN;                  // one row up for every sheet that lands
  setSheets(p);
  for (const r of rings) { const t = (p + r.off) % 1; r.m.scale.setScalar(1.9 + t * 1.6); r.m.material.opacity = Math.pow(1 - t, 1.5) * 0.7 * Math.min(1, t * 8); }
  setSparks(p);
}

const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
window.renderFrame = (p, layer = 'solid') => {
  setPhase(p); renderer.clear();
  if (layer === 'fx') {
    fx.visible = false; world.visible = true; scene.overrideMaterial = depthOnly; renderer.render(scene, camera); scene.overrideMaterial = null;
    fx.visible = true; world.visible = false; renderer.render(scene, camera); world.visible = true;
  } else {
    const upside = layer === 'mirror'; fx.visible = false;
    world.scale.y = upside ? -1 : 1; world.position.y = upside ? 2 * FLOOR : 0; world.updateMatrixWorld(true);
    renderer.render(scene, camera);
    world.scale.y = 1; world.position.y = 0; world.updateMatrixWorld(true);
  }
  return canvas.toDataURL('image/png');
};
window.floorY = () => { const v = V(0, FLOOR, 0).project(camera); return (1 - v.y) / 2 * H; };
window.glInfo = () => { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); };

try {
  buildHat(); buildWall(); buildSheets();
  if (q.get('only') === 'hat') for (const o of world.children) o.visible = o === spin;     // the hat alone, for the strip at the README's foot
  setPhase(0); document.body.dataset.ready = '1';
}
catch (e) { document.body.dataset.error = String(e && e.stack || e); }
