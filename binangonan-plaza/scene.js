import * as THREE from './vendor/three.bundle.min.js';
import { OrbitControls, PointerLockControls } from './vendor/three.bundle.min.js';

const layout = await (await fetch('layout.json')).json();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbcd6ea);
scene.fog = new THREE.Fog(0xbcd6ea, 140, 320);

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 600);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x6b6a55, 1.4));
const sun = new THREE.DirectionalLight(0xfff2da, 2.2);
sun.position.set(40, 80, 60);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, far: 250 });
sun.shadow.bias = -0.0005;
scene.add(sun);

const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.92 });
const M = {
  stone: mat(0xcdbd9c), trim: mat(0xe6dbc2), dark: mat(0x5a3d2b), roof: mat(0x8e4a36),
  glass: mat(0x35536b), ground: mat(0x8f9a6e), paving: mat(0xc9c2b4), path: mat(0xa9a092),
  road: mat(0x55575b), trunk: mat(0x6e4f33), leaf: mat(0x4f7d3a), metal: mat(0x33363a),
  wood: mat(0x8a6038), block: mat(0xd8d4cc),
};

// Footprints that stop the walking camera, tagged with the group they belong to.
const colliders = [];

function add(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
// Box positioned by the centre of its base.
const box = (parent, w, h, d, material, x, y, z) =>
  add(parent, new THREE.BoxGeometry(w, h, d), material, x, y + h / 2, z);
const collide = (group, x, z, w, d) =>
  colliders.push({ group, minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
// Flat slab on the ground; `lift` orders overlapping slabs.
const slab = (parent, { x, z, width, depth }, material, lift) =>
  box(parent, width, lift, depth, material, x, 0, z);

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

function buildChurch(c) {
  const g = new THREE.Group();
  const W = c.facadeWidth, H1 = c.facadeTier1Height, H2 = c.facadeTier2Height, H = H1 + H2;

  // Two-tier facade, front face at z = 0.
  box(g, W, H, 1.6, M.stone, 0, 0, -0.8);
  for (const y of [0, H1, H]) box(g, W + 0.8, 0.45, 2.2, M.trim, 0, y, -0.8);

  // Four pilasters per tier.
  for (const x of [-W / 2 + 0.6, -W / 6, W / 6, W / 2 - 0.6]) {
    box(g, 0.8, H1 - 0.45, 0.35, M.trim, x, 0.45, 0.15);
    box(g, 0.65, H2 - 0.45, 0.3, M.trim, x, H1 + 0.45, 0.12);
  }

  // Arched main door and flanking windows.
  arch(g, 4.2, 5.8, M.trim, 0, 0, -0.1);
  arch(g, 3.4, 5.3, M.dark, 0, 0, -0.02);
  for (const x of [-W / 3, 0, W / 3]) {
    arch(g, 2, 3.2, M.trim, x, H1 + 1.4, -0.12);
    arch(g, 1.4, 2.8, M.glass, x, H1 + 1.6, -0.04);
  }

  // Triangular pediment with rose window.
  add(g, gable(W, c.pedimentHeight, 1.4), M.stone, 0, H + 0.45, -1.5);
  const roseY = H + 0.45 + c.pedimentHeight * 0.36;
  add(g, new THREE.TorusGeometry(1.05, 0.18, 10, 32), M.trim, 0, roseY, -0.05);
  add(g, new THREE.CircleGeometry(1, 32), M.glass, 0, roseY, -0.06);
  for (let i = 0; i < 4; i++) {
    add(g, new THREE.BoxGeometry(2, 0.1, 0.1), M.trim, 0, roseY, -0.03).rotation.z = (i * Math.PI) / 4;
  }
  const peak = H + 0.45 + c.pedimentHeight;
  box(g, 0.2, 1.6, 0.2, M.metal, 0, peak - 0.1, -0.8);
  box(g, 0.9, 0.2, 0.2, M.metal, 0, peak + 0.9, -0.8);

  // Nave and gabled roof behind the facade.
  const naveZ = -1.6 - c.naveLength / 2;
  box(g, c.naveWidth, c.naveHeight, c.naveLength, M.stone, 0, 0, naveZ);
  add(g, gable(c.naveWidth + 1, 4.2, c.naveLength), M.roof, 0, c.naveHeight, -1.6 - c.naveLength);
  for (let z = -7; z > -c.naveLength; z -= 7) {
    for (const s of [-1, 1]) arch(g, 1.4, 3.4, M.glass, s * (c.naveWidth / 2 + (s < 0 ? 0.02 : -0.2)), 3.5, z, Math.PI / 2);
  }
  collide(g, 0, -(c.naveLength + 1.6) / 2, W, c.naveLength + 1.6);

  // Bell tower: square base, three octagonal tiers, dome and cross.
  const T = c.towerWidth, tx = c.towerSide * (W / 2 + 1.4 + T / 2), tz = -T / 2;
  box(g, T, H1, T, M.stone, tx, 0, tz);
  box(g, T + 0.5, 0.45, T + 0.5, M.trim, tx, H1, tz);
  collide(g, tx, tz, T, T);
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
  const nx = c.towerSide * (W / 2 + 0.7);
  box(g, 1.4, H1 + 3.6, 1, M.stone, nx, 0, -1.1);
  arch(g, 1.1, 2.4, M.dark, nx, H1 + 0.6, -0.75);
  add(g, new THREE.ConeGeometry(0.32, 1.3, 12), M.trim, nx, H1 + 1.25, -0.4);
  add(g, new THREE.SphereGeometry(0.2, 12, 8), M.trim, nx, H1 + 2, -0.4);
  collide(g, nx, -1.1, 1.4, 1);

  // Entrance steps.
  [[7, 1.5], [6, 0.9]].forEach(([w, d], i) => box(g, w, 0.15, d, M.paving, 0, i * 0.15, d / 2));
  return g;
}

function buildPlaceholders(p) {
  const g = new THREE.Group();
  p.roads.forEach((r, i) => slab(g, r, M.road, 0.05 + i * 0.002));
  slab(g, p.plaza, M.paving, 0.1);
  p.paths.forEach((path, i) => slab(g, path, M.path, 0.12 + i * 0.002));

  for (const [x, z] of p.trees) {
    add(g, new THREE.CylinderGeometry(0.25, 0.4, 3, 8), M.trunk, x, 1.5, z);
    add(g, new THREE.IcosahedronGeometry(2.4, 1), M.leaf, x, 4.4, z);
    collide(g, x, z, 0.8, 0.8);
  }
  for (const [x, z, deg] of p.benches) {
    const bench = new THREE.Group();
    bench.position.set(x, 0, z);
    bench.rotation.y = THREE.MathUtils.degToRad(deg);
    box(bench, 2, 0.12, 0.55, M.wood, 0, 0.45, 0);
    box(bench, 2, 0.5, 0.1, M.wood, 0, 0.65, -0.28);
    for (const s of [-0.8, 0.8]) box(bench, 0.1, 0.45, 0.5, M.metal, s, 0, 0);
    g.add(bench);
  }
  for (const [x, z] of p.lamps) {
    add(g, new THREE.CylinderGeometry(0.07, 0.1, 4, 8), M.metal, x, 2, z);
    add(g, new THREE.SphereGeometry(0.25, 12, 8), M.trim, x, 4.1, z);
    collide(g, x, z, 0.3, 0.3);
  }
  for (const b of p.buildings) {
    box(g, b.width, b.height, b.depth, M.block, b.x, 0, b.z);
    box(g, b.width + 0.6, 0.4, b.depth + 0.6, M.path, b.x, b.height, b.z);
    collide(g, b.x, b.z, b.width, b.depth);
  }
  return g;
}

box(scene, 400, 0.1, 400, M.ground, 0, -0.1, 0);
const church = buildChurch(layout.church);
const placeholders = buildPlaceholders(layout.placeholders);
scene.add(church, placeholders);

const orbit = new OrbitControls(camera, renderer.domElement);
orbit.maxPolarAngle = Math.PI / 2 - 0.05;
orbit.minDistance = 8;
orbit.maxDistance = 200;

const walk = new PointerLockControls(camera, renderer.domElement);
const keys = new Set();
const help = document.getElementById('help');

function overview() {
  walk.unlock();
  orbit.enabled = true;
  // Pull back on narrow screens so the whole facade stays in view.
  const k = Math.max(1, 1.2 / camera.aspect);
  camera.position.set(-32 * k, 24 * k, 8 + 56 * k);
  orbit.target.set(3, 8, 8);
  orbit.update();
  help.textContent = 'Drag to rotate, scroll to zoom.';
}
function startWalk() {
  orbit.enabled = false;
  camera.position.set(0, 1.65, 42);
  camera.lookAt(0, 6, 0);
  camera.updateMatrix(); // movement reads the matrix, which otherwise waits for a render
  walk.lock();
  help.textContent = 'WASD or arrows to move, Shift to run, Esc to release the mouse.';
}

document.getElementById('orbit').onclick = overview;
const walkButton = document.getElementById('walk');
walkButton.onclick = (e) => { e.target.blur(); startWalk(); };
// Walking needs a mouse and keyboard.
if (matchMedia('(pointer: coarse)').matches) walkButton.hidden = true;
walk.addEventListener('unlock', () => keys.clear());
renderer.domElement.addEventListener('click', () => { if (!orbit.enabled) walk.lock(); });
document.getElementById('placeholders').onchange = (e) => { placeholders.visible = e.target.checked; };
addEventListener('keydown', (e) => keys.add(e.code));
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const blocked = (x, z) => colliders.some((c) =>
  c.group.visible && x > c.minX - 0.4 && x < c.maxX + 0.4 && z > c.minZ - 0.4 && z < c.maxZ + 0.4);

function move(dt) {
  const down = (...codes) => codes.some((c) => keys.has(c));
  const forward = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown');
  const right = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
  if (!forward && !right) return;
  const step = ((down('ShiftLeft', 'ShiftRight') ? 12 : 5) * dt) / Math.hypot(forward, right);
  const before = camera.position.clone();
  walk.moveForward(forward * step);
  walk.moveRight(right * step);
  // Resolve each axis separately so the camera slides along walls.
  if (blocked(camera.position.x, before.z)) camera.position.x = before.x;
  if (blocked(camera.position.x, camera.position.z)) camera.position.z = before.z;
}

overview();
const timer = new THREE.Timer();
renderer.setAnimationLoop((time) => {
  timer.update(time);
  if (walk.isLocked) move(Math.min(timer.getDelta(), 0.05));
  renderer.render(scene, camera);
});

// Handle for automated checks.
window.plaza = { camera, church, placeholders, blocked, startWalk, move, keys };
