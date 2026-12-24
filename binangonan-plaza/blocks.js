// Street-level detail for the buildings. Footprints and business names are
// from the map; wall and roof colours, windows, shopfronts and roof shapes are invented.
import * as THREE from './vendor/three.bundle.min.js';
import { mergeGeometries } from './vendor/three.bundle.min.js';

const mat = (color, side = THREE.FrontSide) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, side });
const WALLS = [0xd9cdb8, 0xc9d3d6, 0xe0d7c3, 0xc7b9a5, 0xd2c2b8, 0xbfc9b8].map((c) => mat(c));
const ROOFS = [0x93503c, 0x5d7560, 0x8b9095].map((c) => mat(c, THREE.DoubleSide));
const AWNINGS = [0x8e4a36, 0x3f6478, 0x57704a].map((c) => mat(c));
const FRAME = mat(0xeeeae0), GLASS = mat(0x3c5266), SHUTTER = mat(0x4a4d52);

function inside([x, z], pts) {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[j];
    if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) hit = !hit;
  }
  return hit;
}

function toSegment([x, z], [ax, az], [bx, bz]) {
  const dx = bx - ax, dz = bz - az;
  const t = THREE.MathUtils.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  return Math.hypot(x - ax - t * dx, z - az - t * dz);
}

// Walls of a footprint, each with its outward direction.
function edges(pts) {
  const area = pts.reduce((sum, [x, z], i) => {
    const [nx, nz] = pts[(i + 1) % pts.length];
    return sum + x * nz - nx * z;
  }, 0);
  return pts.map(([ax, az], i) => {
    const [bx, bz] = pts[(i + 1) % pts.length];
    const length = Math.hypot(bx - ax, bz - az) || 1;
    const s = area > 0 ? 1 : -1;
    const n = [(s * (bz - az)) / length, (-s * (bx - ax)) / length];
    const at = (d, out = 0) => [ax + ((bx - ax) * d) / length + n[0] * out, az + ((bz - az) * d) / length + n[1] * out];
    return { length, n, at, angle: Math.atan2(n[0], n[1]) };
  });
}

// Hip roof for a four-cornered footprint.
function hipRoof(pts, eave) {
  let [a, b, c, d] = pts.map(([x, z]) => new THREE.Vector3(x, eave, z));
  if (a.distanceTo(b) > b.distanceTo(c)) [a, b, c, d] = [b, c, d, a];
  const r1 = a.clone().lerp(b, 0.5), r2 = d.clone().lerp(c, 0.5);
  const inset = Math.min((a.distanceTo(b) * 0.45) / r1.distanceTo(r2), 0.45);
  const [p, q] = [r1.clone().lerp(r2, inset), r2.clone().lerp(r1, inset)];
  p.y = q.y = eave + 1.6;
  const geometry = new THREE.BufferGeometry().setFromPoints(
    [a, b, p, b, c, q, b, q, p, c, d, q, d, a, p, d, p, q]);
  geometry.computeVertexNormals();
  return geometry;
}

function sign(text, maxWidth) {
  const canvas = document.createElement('canvas');
  const font = '700 48px system-ui, sans-serif';
  const context = canvas.getContext('2d');
  context.font = font;
  canvas.width = Math.ceil(context.measureText(text).width) + 40;
  canvas.height = 72;
  context.font = font;
  context.fillStyle = '#23282f';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#fff';
  context.textBaseline = 'middle';
  context.fillText(text, 20, 38);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const width = Math.min(maxWidth, (0.9 * canvas.width) / canvas.height);
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, (width * canvas.height) / canvas.width),
    new THREE.MeshBasicMaterial({ map: texture }));
}

// `buildings` are {pts, height, name}; `prism` makes a solid from a footprint.
export function detailBlocks(buildings, { roads, places }, prism) {
  const group = new THREE.Group();
  const merged = new Map();
  const batch = (material, geometry) => {
    if (!merged.has(material)) merged.set(material, []);
    merged.get(material).push(geometry.index ? geometry.toNonIndexed() : geometry);
  };
  const boxes = new Map(); // repeated window and shopfront parts, drawn instanced
  const part = (material, [x, z], y, angle, w, h, d) => {
    if (!boxes.has(material)) boxes.set(material, []);
    boxes.get(material).push(new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle),
      new THREE.Vector3(w, h, d)));
  };
  const segments = roads.filter((r) => r.kind !== 'footway').flatMap((r) => r.pts.slice(1).map((q, i) => [r.pts[i], q]));
  const toStreet = (p) => segments.reduce((best, [a, b]) => Math.min(best, toSegment(p, a, b)), Infinity);
  // Bounding boxes rule out most buildings before the slower polygon test.
  const bounds = buildings.map(({ pts }) => {
    const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
    return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  });
  const covered = ([x, z]) => buildings.some((b, i) => {
    const [minX, maxX, minZ, maxZ] = bounds[i];
    return x >= minX && x <= maxX && z >= minZ && z <= maxZ && inside([x, z], b.pts);
  });

  // A wall is visible if the space just outside it is not another building.
  const open = (edge) => !covered(edge.at(edge.length / 2, 0.4));

  const shells = buildings.map((building, i) => {
    const { pts, height } = building;
    const walls = edges(pts).filter((e) => e.length >= 2.5 && open(e));
    const front = walls.filter((e) => toStreet(e.at(e.length / 2)) < 9);
    batch(WALLS[(i * 5) % WALLS.length], prism(pts, height));
    const roof = ROOFS[(i * 7) % ROOFS.length];
    if (pts.length === 4) batch(roof, hipRoof(pts, height));
    else batch(roof, prism(pts, 0.35, height));

    for (const edge of walls) {
      const count = Math.floor((edge.length - 0.4) / 2.6);
      const gap = edge.length / (count || 1);
      const shop = front.includes(edge);
      for (let k = 0; k < count; k++) {
        const d = gap * (k + 0.5);
        for (let floor = 0; floor < Math.floor(height / 3); floor++) {
          if (floor === 0 && shop) {
            part(SHUTTER, edge.at(d, 0.08), 1.2, edge.angle, Math.min(gap - 0.4, 2.4), 2.4, 0.08);
          } else {
            part(FRAME, edge.at(d, 0.06), floor * 3 + 1.7, edge.angle, 1.4, 1.3, 0.06);
            part(GLASS, edge.at(d, 0.09), floor * 3 + 1.7, edge.angle, 1.2, 1.1, 0.04);
          }
        }
      }
      if (shop && count) {
        part(AWNINGS[i % AWNINGS.length], edge.at(edge.length / 2, 0.45), 2.7, edge.angle, edge.length - 0.2, 0.12, 0.9);
      }
    }
    return { ...building, walls, front, signs: building.name ? [building.name] : [] };
  });

  // Attach each mapped business point to the building it sits in or beside.
  for (const { name, pt } of places) {
    const host = shells.find((s) => inside(pt, s.pts))
      ?? shells.find((s) => s.walls.some((e) => toSegment(pt, e.at(0), e.at(e.length)) < 3));
    if (host && !host.signs.includes(name)) host.signs.push(name);
  }
  for (const { signs, walls, front, height } of shells) {
    if (!signs.length) continue;
    // Signs go on the longest street-facing wall, or the longest visible one.
    const edge = [...(front.length ? front : walls)].sort((a, b) => b.length - a.length)[0];
    if (!edge) continue;
    signs.forEach((name, i) => {
      const slot = edge.length / signs.length;
      const mesh = sign(name, slot - 0.3);
      const [x, z] = edge.at(slot * (i + 0.5), 0.95);
      mesh.position.set(x, Math.min(3.4, height - 0.5), z);
      mesh.rotation.y = edge.angle;
      group.add(mesh);
    });
  }

  for (const [material, geometries] of merged) {
    // Prisms carry texture coordinates and roofs do not; drop them so they can merge.
    geometries.forEach((g) => g.deleteAttribute('uv'));
    const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  const cube = new THREE.BoxGeometry(1, 1, 1), panel = new THREE.PlaneGeometry(1, 1);
  for (const [material, matrices] of boxes) {
    const shape = AWNINGS.includes(material) ? cube : panel;
    const mesh = new THREE.InstancedMesh(shape, material, matrices.length);
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}
