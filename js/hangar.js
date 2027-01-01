import * as THREE from 'three';

const V3 = THREE.Vector3;

export function createHangar(g, center, floorY, org) {
  const root = new THREE.Group(), parts = [], boxes = new Map(), unitBox = new THREE.BoxGeometry(1, 1, 1);
  const mat = (color, roughness = .72, metalness = .12, emissive = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity: .5 });
  const concrete = mat(0x3b4547, .9), wall = mat(0x60696b, .82), roof = mat(0x303a3e, .76, .32), steel = mat(0x252e32, .55, .65), yellow = mat(0xd49a28, .58, .24), glass = mat(0x5a8791, .27, .25, 0x294a55), lampMat = mat(0xffd69a, .3, .1, 0xffc978);
  const add = (mesh, x, y, z, material, shadow = true) => { mesh.position.set(x, y, z); mesh.material = material; mesh.castShadow = shadow; mesh.receiveShadow = true; root.add(mesh); parts.push(mesh); return mesh; };
  const box = (w, h, d, x, y, z, material, rz = 0) => { const list = boxes.get(material) || []; list.push({ w, h, d, x, y, z, rz }); boxes.set(material, list); };

  add(new THREE.Mesh(new THREE.PlaneGeometry(420, 460), concrete), 0, .06, 0, concrete, false).rotation.x = -Math.PI / 2;
  for (const x of [-198, 198]) box(1.2, .08, 420, x, .14, 0, yellow);
  for (const z of [-218, 218]) box(390, .08, 1.2, 0, .14, z, yellow);
  for (let z = -198; z <= 198; z += 24) box(1.4, .08, 12, 0, .16, z, yellow);
  box(6, 32, 310, -112, 16, 0, wall); box(6, 32, 310, 112, 16, 0, wall);
  box(224, 32, 6, 0, 16, -155, wall);
  box(48, 24, 6, -88, 12, 155, wall); box(48, 24, 6, 88, 12, 155, wall); box(128, 8, 6, 0, 28, 155, wall);
  box(4, 27, 7, -65, 13.5, 151, yellow); box(4, 27, 7, 65, 13.5, 151, yellow);

  const n = 22, dx = 208 / n, arch = x => 32 + 64 * Math.sqrt(Math.max(0, 1 - (x / 108) ** 2));
  for (let i = 0; i < n; i++) {
    const x0 = -104 + i * dx, x1 = x0 + dx, y0 = arch(x0), y1 = arch(x1);
    box(Math.hypot(dx, y1 - y0), 2.2, 310, (x0 + x1) / 2, (y0 + y1) / 2, 0, roof, Math.atan2(y1 - y0, dx));
  }
  for (const z of [-120, -72, -24, 24, 72, 120]) {
    for (let i = 0; i <= 12; i++) {
      const x = -100 + i * (200 / 12), y = arch(x);
      box(2.1, 2.4, 2.8, x, y - .8, z, steel, Math.atan2(arch(Math.min(108, x + 1)) - arch(Math.max(-108, x - 1)), Math.min(108, x + 1) - Math.max(-108, x - 1)));
    }
    box(3, 3, 3, 0, 96, z, steel);
  }
  for (const x of [-75, -38, 0, 38, 75]) {
    box(1.6, 1.6, 270, x, 3, 0, x === 0 ? yellow : steel, 0);
    const lamp = new THREE.PointLight(0xffd69a, x === 0 ? 45 : 30, 125, 1.7);
    lamp.position.set(x, 54, x === 0 ? -30 : 55); root.add(lamp);
    box(16, 1.2, 4, x, 53, x === 0 ? -30 : 55, lampMat);
  }
  for (const z of [-110, -90, 130]) {
    box(1, 1.2, 42, -108, 14, z, glass, 0); box(1, 1.2, 42, 108, 14, z, glass, 0);
  }
  for (const x of [-91, 91]) {
    box(10, 8, 18, x, 4, -92, steel); box(7, 12, 8, x, 6, -62, wall);
    box(8, 1.2, 23, x, .8, 72, yellow);
  }
  for (const z of [-135, -129, -123]) box(1.6, .22, 10, 0, .35, z, yellow);
  for (const x of [-104, 104]) box(2, 2, 300, x, 32, 0, yellow);

  const matrix = new THREE.Matrix4(), rotation = new THREE.Quaternion(), euler = new THREE.Euler();
  for (const [material, list] of boxes) {
    const mesh = new THREE.InstancedMesh(unitBox, material, list.length);
    list.forEach((b, i) => { matrix.compose(new V3(b.x, b.y, b.z), rotation.setFromEuler(euler.set(0, 0, b.rz)), new V3(b.w, b.h, b.d)); mesh.setMatrixAt(i, matrix); });
    mesh.castShadow = mesh.receiveShadow = true; mesh.instanceMatrix.needsUpdate = true; root.add(mesh); parts.push(mesh);
  }
  const shift = origin => root.position.set(center.x - origin.x, floorY, center.z - origin.z);
  shift(org); g.scene.add(root);
  return { center, floorY, root, shift, parts };
}
