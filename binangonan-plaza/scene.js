import * as THREE from './vendor/three.bundle.min.js';
import { OrbitControls, mergeGeometries } from './vendor/three.bundle.min.js';
import { detailBlocks } from './blocks.js';

const map = await (await fetch('map-data.json')).json();
// Buildings this close to the middle of Ynares Plaza get windows, roofs and shopfronts.
const DETAIL_RADIUS = 100;

// Church dimensions that the map does not give. All estimates.
const CHURCH = {
  facadeWidth: 20.5, tier1: 8, tier2: 6.5, pediment: 4.5,
  towerWidth: 6.8, naveHeight: 10, baseHeight: 6,
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbcd6ea);
scene.fog = new THREE.Fog(0xbcd6ea, 300, 650);

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.5, 900);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x6b6a55, 1.4));
const sun = new THREE.DirectionalLight(0xfff2da, 2.2);
sun.position.set(-60, 130, 100);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, far: 450 });
sun.shadow.bias = -0.0005;
scene.add(sun);

const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.92 });
const M = {
  stone: mat(0xcdbd9c), trim: mat(0xe6dbc2), dark: mat(0x5a3d2b), roof: mat(0x8e4a36),
  glass: mat(0x35536b), ground: mat(0x8f9a6e), paving: mat(0xc9c2b4), path: mat(0xa9a092),
  road: mat(0x55575b), trunk: mat(0x6e4f33), leaf: mat(0x4f7d3a), metal: mat(0x33363a),
  block: mat(0xd8d4cc), school: mat(0xd9c7a3), retail: mat(0xc7ccd1), rooftop: mat(0x8d8a86),
  campus: mat(0xaaa58f), court: mat(0x6f8f7c), canopy: mat(0x6e8796),
};
M.canopy.side = THREE.DoubleSide;
M.canopy.emissive.set(0x2a353c); // keeps the underside from going black

// Ground polygons that stop the walking camera.
const colliders = [];
function collide(pts) {
  const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
  colliders.push({ pts, minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) });
}
const square = (x, z, r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
const unclosed = (pts) => {
  const [a, b] = [pts[0], pts[pts.length - 1]];
  return a[0] === b[0] && a[1] === b[1] ? pts.slice(0, -1) : pts;
};
// Vertical prism from a ground polygon of [x, z] points.
function prism(pts, height, y = 0) {
  const shape = new THREE.Shape(unclosed(pts).map(([x, z]) => new THREE.Vector2(x, -z)));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
  return geometry.rotateX(-Math.PI / 2).translate(0, y, 0);
}
const centre = (pts) => unclosed(pts).reduce(
  (c, [x, z], _, all) => [c[0] + x / all.length, c[1] + z / all.length], [0, 0]);

function add(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
// Many shapes sharing a material, drawn as one mesh.
function addMerged(parent, geometries, material) {
  if (geometries.length) add(parent, mergeGeometries(geometries), material, 0, 0, 0);
}
// Box positioned by the centre of its base.
const box = (parent, w, h, d, material, x, y, z) =>
  add(parent, new THREE.BoxGeometry(w, h, d), material, x, y + h / 2, z);
function archShape(width, height) {
  const r = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(-r, height - r);
  shape.absarc(0, height - r, r, Math.PI, 0, true);
  shape.lineTo(r, 0);
  return shape;
}
function arch(parent, width, height, material, x, y, z, rotY = 0) {
  const mesh = add(parent, new THREE.ExtrudeGeometry(archShape(width, height), { depth: 0.25, bevelEnabled: false }), material, x, y, z);
  mesh.rotation.y = rotY;
  return mesh;
}
function gable(width, height, depth) {
  const shape = new THREE.Shape([
    new THREE.Vector2(-width / 2, 0), new THREE.Vector2(width / 2, 0), new THREE.Vector2(0, height),
  ]);
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
}

function buildChurch(c, site) {
  const g = new THREE.Group();
  g.position.set(site.position[0], 0, site.position[1]);
  g.rotation.y = site.rotationY;
  const W = c.facadeWidth, H1 = c.tier1, H2 = c.tier2, H = H1 + H2;
  const half = site.frontWidth / 2;
  const fx = -half + W / 2; // facade centre; the tower takes the rest of the front
  const front = new THREE.Group();
  front.position.x = fx;
  g.add(front);

  // Two-tier facade, front face at z = 0.
  box(front, W, H, 1.6, M.stone, 0, 0, -0.8);
  for (const y of [0, H1, H]) box(front, W + 0.4, 0.45, 2.2, M.trim, 0, y, -0.8);

  // Four pilasters per tier.
  for (const x of [-W / 2 + 0.6, -W / 6, W / 6, W / 2 - 0.6]) {
    box(front, 0.8, H1 - 0.45, 0.35, M.trim, x, 0.45, 0.15);
    box(front, 0.65, H2 - 0.45, 0.3, M.trim, x, H1 + 0.45, 0.12);
  }

  // Arched main door and flanking windows.
  arch(front, 4.6, 6.2, M.trim, 0, 0, -0.1);
  arch(front, 3.8, 5.7, M.dark, 0, 0, -0.02);
  for (const x of [-W / 3, 0, W / 3]) {
    arch(front, 2, 3.2, M.trim, x, H1 + 1.4, -0.12);
    arch(front, 1.4, 2.8, M.glass, x, H1 + 1.6, -0.04);
  }

  // Triangular pediment with rose window.
  add(front, gable(W, c.pediment, 1.4), M.stone, 0, H + 0.45, -1.5);
  const roseY = H + 0.45 + c.pediment * 0.36;
  add(front, new THREE.TorusGeometry(1.05, 0.18, 10, 32), M.trim, 0, roseY, -0.05);
  add(front, new THREE.CircleGeometry(1, 32), M.glass, 0, roseY, -0.06);
  for (let i = 0; i < 4; i++) {
    add(front, new THREE.BoxGeometry(2, 0.1, 0.1), M.trim, 0, roseY, -0.03).rotation.z = (i * Math.PI) / 4;
  }
  const peak = H + 0.45 + c.pediment;
  box(front, 0.2, 1.6, 0.2, M.metal, 0, peak - 0.1, -0.8);
  box(front, 0.9, 0.2, 0.2, M.metal, 0, peak + 0.9, -0.8);

  // Walls follow the mapped outline; the front is set back behind the facade.
  add(g, prism(site.local.map(([x, z]) => [x, Math.min(z, -1.6)]), c.baseHeight), M.stone, 0, 0, 0);
  const naveLength = -site.local[1][1];
  box(g, W - 0.4, c.naveHeight, naveLength - 1.6, M.stone, fx, 0, -(naveLength + 1.6) / 2);
  add(g, gable(W + 0.6, 4.2, naveLength - 1.6), M.roof, fx, c.naveHeight, -naveLength);
  const [rearRight, rearLeft] = [site.local[3], site.local[4]];
  const rearWidth = rearRight[0] - rearLeft[0], rearLength = -rearLeft[1] - naveLength;
  add(g, gable(rearWidth, 3, rearLength), M.roof, (rearRight[0] + rearLeft[0]) / 2, c.baseHeight, rearLeft[1]);
  for (let z = -7; z > -naveLength + 2; z -= 6.5) {
    arch(g, 1.4, 3.2, M.glass, -half - 0.02, 1.8, z, Math.PI / 2);
    arch(g, 1.2, 2.4, M.glass, fx + W / 2 - 0.42, 6.8, z, Math.PI / 2);
  }
  collide(site.outline);

  // Bell tower: square base, three octagonal tiers, dome and cross.
  const T = c.towerWidth, tx = half - T / 2, tz = -T / 2;
  box(g, T, H1, T, M.stone, tx, 0, tz);
  box(g, T + 0.5, 0.45, T + 0.5, M.trim, tx, H1, tz);
  let y = H1 + 0.45;
  [[0.5, 4.8], [0.43, 4.2], [0.36, 3.6]].forEach(([k, h]) => {
    const r = T * k;
    add(g, new THREE.CylinderGeometry(r, r, h, 8), M.stone, tx, y + h / 2, tz).rotation.y = Math.PI / 8;
    const face = r * Math.cos(Math.PI / 8) - 0.18;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      arch(g, r * 0.45, h * 0.55, M.dark, tx + Math.sin(a) * face, y + h * 0.2, tz + Math.cos(a) * face, a);
    }
    y += h;
    add(g, new THREE.CylinderGeometry(r + 0.25, r + 0.25, 0.4, 8), M.trim, tx, y + 0.2, tz).rotation.y = Math.PI / 8;
    y += 0.4;
  });
  const dome = T * 0.34;
  add(g, new THREE.SphereGeometry(dome, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.roof, tx, y, tz);
  box(g, 0.18, 1.5, 0.18, M.metal, tx, y + dome - 0.1, tz);
  box(g, 0.8, 0.18, 0.18, M.metal, tx, y + dome + 0.8, tz);

  // Link wall and St. Ursula statue between facade and tower, second level.
  const link = site.frontWidth - W - T, nx = fx + W / 2 + link / 2;
  box(g, link, H1 + 3.6, 1, M.stone, nx, 0, -1.1);
  arch(g, 1.1, 2.4, M.dark, nx, H1 + 0.6, -0.75);
  add(g, new THREE.ConeGeometry(0.32, 1.3, 12), M.trim, nx, H1 + 1.25, -0.4);
  add(g, new THREE.SphereGeometry(0.2, 12, 8), M.trim, nx, H1 + 2, -0.4);

  // Entrance steps.
  [[7, 1.5], [6, 0.9]].forEach(([w, d], i) => box(g, w, 0.15, d, M.paving, fx, i * 0.15, d / 2));
  g.userData.facadeX = fx;
  return g;
}

const ROAD_WIDTH = { secondary: 9, tertiary: 7, residential: 5, unclassified: 5, service: 3.5, footway: 1.8 };

// Flat ribbon along a street centre line, with rounded joints.
function ribbon(pts, width, height) {
  const parts = [];
  pts.forEach(([x, z], i) => {
    parts.push(new THREE.CylinderGeometry(width / 2, width / 2, height, 12).translate(x, height / 2, z).toNonIndexed());
    if (!i) return;
    const [px, pz] = pts[i - 1];
    parts.push(new THREE.BoxGeometry(Math.hypot(x - px, z - pz), height, width)
      .rotateY(-Math.atan2(z - pz, x - px))
      .translate((x + px) / 2, height / 2, (z + pz) / 2).toNonIndexed());
  });
  return parts;
}

function post(parent, x, z, height) {
  add(parent, new THREE.CylinderGeometry(0.22, 0.22, height, 8), M.metal, x, height / 2, z);
  collide(square(x, z, 0.3));
}

// Covered court: arched roof on posts over a four-cornered footprint.
function court(parent, { pts }) {
  let [a, b, c, d] = pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
  if (a.distanceTo(b) > b.distanceTo(c)) [a, b, c, d] = [b, c, d, a];
  // a-b and d-c are now the short ends; a-d and b-c the long sides.
  const eave = 7, rise = 3.5;
  const at = (u, v) => a.clone().lerp(d, u).lerp(b.clone().lerp(c, u), v).setY(eave + rise * Math.sin(Math.PI * v));
  const roof = new THREE.PlaneGeometry(1, 1, 1, 16);
  const position = roof.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const p = at(position.getX(i) + 0.5, position.getY(i) + 0.5);
    position.setXYZ(i, p.x, p.y, p.z);
  }
  roof.computeVertexNormals();
  add(parent, roof, M.canopy, 0, 0, 0);
  add(parent, prism(pts, 0.18), M.court, 0, 0, 0);
  for (let i = 0; i <= 4; i++) {
    for (const v of [0, 1]) post(parent, at(i / 4, v).x, at(i / 4, v).z, eave);
  }
}

// Ynares Plaza: a stage at one end and a basketball court on the rest of the floor.
// The stage is at the J. P. Rizal Avenue (west) end. Its look and every size here are guesses.
function plazaFittings(parent, { pts }) {
  let [a, b, c, d] = pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
  if (a.distanceTo(b) > b.distanceTo(c)) [a, b, c, d] = [b, c, d, a];
  const west = a.clone().lerp(b, 0.5), east = d.clone().lerp(c, 0.5);
  const length = west.distanceTo(east), width = a.distanceTo(b);
  const g = new THREE.Group(); // origin mid west end, +z running to the east end
  g.position.copy(west);
  g.rotation.y = Math.atan2(east.x - west.x, east.z - west.z);
  parent.add(g);

  const w = width - 4;
  box(g, w, 1.2, 5, M.path, 0, 0, 3);
  box(g, w, 5.5, 0.4, M.trim, 0, 0, 0.5);
  box(g, w * 0.5, 3.6, 0.2, M.school, 0, 1.6, 0.75);
  box(g, w * 0.6, 0.8, 0.5, M.roof, 0, 5.5, 0.5);
  for (const x of [-w / 2 + 0.3, -w / 4 - 0.6, w / 4 + 0.6, w / 2 - 0.3]) box(g, 0.6, 5.5, 0.6, M.stone, x, 0, 0.7);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) box(g, 1.8, 1.2 - i * 0.3, 0.4, M.paving, s * (w / 2 - 1.2), 0, 5.7 + i * 0.4);
  }
  g.updateMatrixWorld();
  collide([[-w / 2, 0.2], [w / 2, 0.2], [w / 2, 5.5], [-w / 2, 5.5]].map(([x, z]) => {
    const p = g.localToWorld(new THREE.Vector3(x, 0, z));
    return [p.x, p.z];
  }));

  const mid = (length + 6) / 2;
  const line = (lw, ld, x, z) => box(g, lw, 0.02, ld, M.trim, x, 0.18, z);
  for (const s of [-1, 1]) {
    line(0.12, 28, s * 7.5, mid);
    line(15, 0.12, 0, mid + s * 14);
    const z = mid + s * 13;
    add(g, new THREE.CylinderGeometry(0.12, 0.12, 3.4, 8), M.metal, 0, 1.7, z + s * 0.6);
    box(g, 1.8, 1.05, 0.08, M.trim, 0, 2.9, z + s * 0.2);
    add(g, new THREE.TorusGeometry(0.23, 0.03, 8, 24), M.roof, 0, 3.05, z - s * 0.12).rotation.x = Math.PI / 2;
  }
  line(15, 0.12, 0, mid);
  add(g, new THREE.TorusGeometry(1.8, 0.06, 4, 48), M.trim, 0, 0.19, mid).rotation.x = Math.PI / 2;
  parent.userData.stage = g;
  parent.userData.courtLength = length;
}

function buildSurroundings() {
  const g = new THREE.Group();
  const roads = map.roads.flatMap((r) =>
    ribbon(r.pts, ROAD_WIDTH[r.kind] ?? 4, r.kind === 'footway' ? 0.17 : 0.14));
  addMerged(g, roads, M.road);
  const ground = { campus: [M.campus, 0.04], plaza: [M.paving, 0.08], churchyard: [M.path, 0.1] };
  for (const area of map.areas) add(g, prism(area.pts, ground[area.kind][1]), ground[area.kind][0], 0, 0, 0);

  const walls = { plain: [], school: [], retail: [] }, tops = [], nearby = [];
  const plaza = centre(map.courts.find((c) => c.name === 'Ynares Plaza').pts);
  for (const b of map.buildings) {
    const height = b.levels ? b.levels * 3 : b.kind === 'school' ? 9 : b.kind === 'retail' ? 7 : 6;
    const [x, z] = centre(b.pts);
    if (Math.hypot(x - plaza[0], z - plaza[1]) <= DETAIL_RADIUS) {
      nearby.push({ pts: unclosed(b.pts), height, name: /School/.test(b.name ?? '') ? undefined : b.name });
      collide(unclosed(b.pts));
      continue;
    }
    walls[b.kind ?? 'plain'].push(prism(b.pts, height));
    tops.push(prism(b.pts, 0.3, height));
    collide(unclosed(b.pts));
  }
  addMerged(g, walls.plain, M.block);
  addMerged(g, walls.school, M.school);
  addMerged(g, walls.retail, M.retail);
  addMerged(g, tops, M.rooftop);
  g.add(detailBlocks(nearby, map, prism));
  g.userData.detailed = nearby.length;

  for (const r of map.roofs) {
    add(g, prism(r.pts, 0.3, 5), M.canopy, 0, 0, 0);
    for (const [x, z] of unclosed(r.pts)) post(g, x, z, 5);
  }
  for (const c of map.courts) court(g, c);
  plazaFittings(g, map.courts.find((c) => c.name === 'Ynares Plaza'));
  return g;
}

function label(text, x, y, z, height) {
  const canvas = document.createElement('canvas');
  const font = '600 44px system-ui, sans-serif';
  const context = canvas.getContext('2d');
  context.font = font;
  canvas.width = Math.ceil(context.measureText(text).width) + 36;
  canvas.height = 68;
  context.font = font;
  context.fillStyle = 'rgba(20, 24, 30, .82)';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#fff';
  context.textBaseline = 'middle';
  context.fillText(text, 18, 36);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, fog: false }));
  sprite.scale.set((height * canvas.width) / canvas.height, height, 1);
  sprite.position.set(x, y, z);
  return sprite;
}

function buildLabels() {
  const g = new THREE.Group();
  const [cx, cz] = centre(map.church.outline);
  g.add(label('Santa Ursula Parish Church', cx, 30, cz, 4));
  g.add(label('Ynares Plaza (covered court)', ...(([x, z]) => [x, 15, z])(centre(map.courts.find((c) => c.name === 'Ynares Plaza').pts)), 4));
  for (const item of [...map.areas, ...map.buildings]) {
    if (!/College|School/.test(item.name ?? '')) continue;
    const [x, z] = centre(item.pts);
    g.add(label(item.name, x, 14, z, 2.8));
  }
  for (const name of ['J. P. Rizal Avenue', 'M. L. Quezon Street', 'M. H. del Pilar Street', 'Paterno Street', 'Zamora Street', 'Lopez Jaena Street']) {
    // Label each street at its mapped point closest to the church.
    const points = map.roads.filter((r) => r.name === name).flatMap((r) => r.pts);
    if (!points.length) continue;
    const [x, z] = points.reduce((best, p) => (Math.hypot(...p) < Math.hypot(...best) ? p : best));
    g.add(label(name, x, 9, z, 2.2));
  }
  return g;
}

box(scene, 800, 0.1, 800, M.ground, 0, -0.1, 0);
const church = buildChurch(CHURCH, map.church);
const surroundings = buildSurroundings();
const labels = buildLabels();
scene.add(church, surroundings, labels);
church.updateMatrixWorld();

const orbit = new OrbitControls(camera, renderer.domElement);
orbit.maxPolarAngle = Math.PI / 2 - 0.05;
orbit.minDistance = 8;
orbit.maxDistance = 380;

// Walking: drag to look, keys or on-screen arrows to move. No mouse capture, so it
// also works on touch screens and inside embedded previews.
camera.rotation.order = 'YXZ';
let walking = false;
const keys = new Set();
const help = document.getElementById('help');
const pad = document.getElementById('pad');
const canvas = renderer.domElement;

// Optional mouse lock: the mouse turns the view without holding a button.
const lockButton = document.getElementById('lock');
const canLock = 'requestPointerLock' in canvas && matchMedia('(any-pointer: fine)').matches;
const locked = () => document.pointerLockElement === canvas;
const WALK_HELP = 'Drag to look around. Move with WASD, the arrow keys or the on-screen arrows. Shift runs.';

function turn(dx, dy) {
  camera.rotation.y += dx;
  camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x + dy, -1.2, 1.2);
}
function lockRefused() {
  help.textContent = 'Mouse lock is not available here. Drag to look instead.';
}
async function toggleLock() {
  if (locked()) return document.exitPointerLock();
  try {
    await canvas.requestPointerLock();
  } catch {
    lockRefused();
  }
}

function setWalking(on) {
  walking = on;
  orbit.enabled = !on;
  pad.hidden = !on;
  // Only offered where there is a mouse to lock.
  lockButton.hidden = !on || !canLock;
  if (!on && locked()) document.exitPointerLock();
  keys.clear();
  document.body.classList.toggle('walking', on);
}
function overview() {
  setWalking(false);
  // Pull back on narrow screens so the whole court stays in view.
  const k = THREE.MathUtils.clamp(1.2 / camera.aspect, 1, 1.6);
  // A tall screen only has room for the court; a wide one also takes in the church.
  if (camera.aspect < 1) orbit.target.set(-52, 2, 14);
  else orbit.target.set(-36, 2, 8);
  camera.position.set(-8, 40, 74).multiplyScalar(k).add(orbit.target);
  orbit.update();
  help.textContent = 'Drag to rotate, scroll or pinch to zoom.';
}
function startWalk() {
  setWalking(true);
  // Inside the far end of the court, facing the stage.
  const { stage, courtLength } = surroundings.userData;
  camera.position.copy(stage.localToWorld(new THREE.Vector3(4.5, 1.65, courtLength - 3)));
  camera.lookAt(stage.localToWorld(new THREE.Vector3(0, 3.5, 0)));
  help.textContent = WALK_HELP;
}

document.getElementById('orbit').onclick = overview;
document.getElementById('walk').onclick = (e) => { e.target.blur(); startWalk(); };

let look = null;
canvas.addEventListener('pointerdown', (e) => {
  if (!walking || locked()) return;
  look = { id: e.pointerId, x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!walking || locked() || look?.id !== e.pointerId) return;
  turn((e.clientX - look.x) * 0.005, (e.clientY - look.y) * 0.005);
  Object.assign(look, { x: e.clientX, y: e.clientY });
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { look = null; });

lockButton.onclick = () => { lockButton.blur(); toggleLock(); };
document.addEventListener('mousemove', (e) => {
  // A locked mouse works like a game: move right to look right, up to look up.
  if (walking && locked()) turn(-e.movementX * 0.0025, -e.movementY * 0.0025);
});
document.addEventListener('pointerlockchange', () => {
  look = null;
  if (!locked()) keys.clear();
  lockButton.textContent = locked() ? 'Unlock mouse (L)' : 'Lock mouse (L)';
  if (walking) help.textContent = locked() ? 'Mouse locked. Move with WASD or the arrow keys. Press Esc or L to release.' : WALK_HELP;
});
document.addEventListener('pointerlockerror', lockRefused);

for (const button of pad.querySelectorAll('button')) {
  const code = button.dataset.key;
  button.addEventListener('pointerdown', (e) => { button.setPointerCapture(e.pointerId); keys.add(code); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, () => keys.delete(code));
  }
  button.addEventListener('contextmenu', (e) => e.preventDefault());
}
document.getElementById('labels').onchange = (e) => { labels.visible = e.target.checked; };
addEventListener('keydown', (e) => {
  if (walking && e.code.startsWith('Arrow')) e.preventDefault();
  if (walking && canLock && e.code === 'KeyL' && !e.repeat) toggleLock();
  keys.add(e.code);
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

function inside(x, z, { pts, minX, maxX, minZ, maxZ }) {
  if (x < minX || x > maxX || z < minZ || z > maxZ) return false;
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[j];
    if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) hit = !hit;
  }
  return hit;
}
// Test a few points around the camera so it keeps a short distance from walls.
const blocked = (x, z) => [[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]].some(([dx, dz]) =>
  colliders.some((c) => inside(x + dx, z + dz, c)));

function move(dt) {
  const down = (...codes) => codes.some((c) => keys.has(c));
  const forward = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown');
  const right = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
  if (!forward && !right) return;
  const step = ((down('ShiftLeft', 'ShiftRight') ? 12 : 5) * dt) / Math.hypot(forward, right);
  const before = camera.position.clone();
  const sin = Math.sin(camera.rotation.y), cos = Math.cos(camera.rotation.y);
  camera.position.x += (right * cos - forward * sin) * step;
  camera.position.z += (-right * sin - forward * cos) * step;
  // Resolve each axis separately so the camera slides along walls.
  if (blocked(camera.position.x, before.z)) camera.position.x = before.x;
  if (blocked(camera.position.x, camera.position.z)) camera.position.z = before.z;
}

overview();
// Keep the viewer's place if the hosted preview reloads with a new version.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ walking, position: camera.position.toArray(), rotation: [camera.rotation.x, camera.rotation.y] }));
function restore(saved) {
  if (!saved?.walking) return;
  startWalk();
  camera.position.fromArray(saved.position);
  camera.rotation.set(saved.rotation[0], saved.rotation[1], 0);
}
if (hot?.ready) hot.ready(restore);
else restore(hot?.data);

const timer = new THREE.Timer();
renderer.setAnimationLoop((time) => {
  timer.update(time);
  if (walking) move(Math.min(timer.getDelta(), 0.05));
  renderer.render(scene, camera);
});

// Handle for automated checks.
window.plaza = { camera, renderer, church, surroundings, blocked, startWalk, move, keys };
