// Peças básicas usadas pelas maquetes. Unidade: metro.
import * as THREE from "three";

export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
export function caixa(g, w, h, d, x, y, z, m) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b;
}
// parede no plano XY com aberturas [x0,y0,x1,y1]; a face da frente fica em z
export function parede(g, x0, y0, x1, y1, z, esp, furos, m) {
  const ret = (P, a, b, c, d) => { const p = new P(); p.moveTo(a, b); p.lineTo(c, b); p.lineTo(c, d); p.lineTo(a, d); p.closePath(); return p; };
  const s = ret(THREE.Shape, x0, y0, x1, y1);
  furos.forEach((f) => s.holes.push(ret(THREE.Path, ...f)));
  const e = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false }), m);
  e.position.z = z - esp; e.castShadow = e.receiveShadow = true; g.add(e); return e;
}
export function textura(w, h, pintar, rx = 1, ry = 1) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; pintar(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
let semente = 7;
export const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);

export function planta(g, x, y, z, r, cor, n = 46, cai = 0) {
  const geo = new THREE.ConeGeometry(0.035, 1, 4); geo.translate(0, 0.5, 0);
  const inst = new THREE.InstancedMesh(geo, mat(cor, { side: THREE.DoubleSide }), n), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, inc = 0.25 + rnd() * (1.05 + cai);
    o.position.set(x, y, z); o.rotation.set(0, a, inc, "YXZ"); o.scale.set(1.3, r * (0.65 + rnd() * 0.5), 1.3);
    o.updateMatrix(); inst.setMatrixAt(i, o.matrix);
  }
  inst.castShadow = true; g.add(inst);
}
export function vaso(g, x, y, z, r, cor) {
  const v = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.72, r * 1.5, 18), mat(cor));
  v.position.set(x, y, z); v.castShadow = v.receiveShadow = true; g.add(v);
}
export const vidro = () => new THREE.MeshStandardMaterial({ color: 0x9fc4cf, transparent: true, opacity: 0.26, roughness: 0.08, metalness: 0.3 });
export const luzDentro = () => new THREE.MeshBasicMaterial({ color: 0xffd9a0 });
export function cortina(g, x0, x1, y0, y1, z, cor = 0xf4eee6, brilho = 0.35) {
  const geo = new THREE.PlaneGeometry(x1 - x0, y1 - y0, 40, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 34) * 0.035);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: cor, side: THREE.DoubleSide, emissive: 0xffc98a, emissiveIntensity: brilho }));
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); g.add(m);
}
export function esquadria(g, x0, y0, x1, y1, z, m, meio = true) {
  const e = 0.06, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  caixa(g, w, e, 0.08, cx, y0 + e / 2, z, m); caixa(g, w, e, 0.08, cx, y1 - e / 2, z, m);
  caixa(g, e, h, 0.08, x0 + e / 2, cy, z, m); caixa(g, e, h, 0.08, x1 - e / 2, cy, z, m);
  if (meio) caixa(g, e, h, 0.08, cx, cy, z, m);
}

// caixa por limites, com textura em escala de metro
export function bloco(g, x0, x1, y0, y1, z0, z1, m, lado = 0) {
  const b = caixa(g, x1 - x0, y1 - y0, Math.abs(z1 - z0), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m);
  if (lado) {
    const [lu, lv] = lado, p = b.geometry.attributes.position, n = b.geometry.attributes.normal, uv = b.geometry.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i) + b.position.x, Yy = p.getY(i) + b.position.y, Z = p.getZ(i) + b.position.z;
      if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, X / lu, Z / lv); else if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, Z / lu, Yy / lv); else uv.setXY(i, X / lu, Yy / lv);
    }
  }
  return b;
}
export const ladrilho = (fundo, rejunte, esp) => textura(256, 256, (c) => { c.fillStyle = rejunte; c.fillRect(0, 0, 256, 256); c.fillStyle = fundo; c.fillRect(esp, esp, 256 - esp * 2, 256 - esp * 2); });
export const cone = (g, r0, r1, h, x, y, z, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 20), m); c.position.set(x, y, z); c.castShadow = true; g.add(c); return c; };
// parede no plano YZ (face interna em x, espessura para +x); aberturas em [zPerto,y0,zLonge,y1]
export function paredeX(g, x, z0, z1, y0, y1, esp, furos, m) {
  const e = parede(g, -z0, y0, -z1, y1, 0, esp, furos.map(([a, b, c, d]) => [-a, b, -c, d]), m);
  e.rotation.y = Math.PI / 2; e.position.set(x, 0, 0); return e;
}
export const uvMetro = (malha, [lu, lv]) => { const a = malha.geometry.attributes.uv.array; for (let i = 0; i < a.length; i += 2) { a[i] /= lu; a[i + 1] /= lv; } return malha; };
// move para g as peças de um grupo provisório já girado e posicionado
export function assentar(g, t) { t.updateMatrix(); [...t.children].forEach((c) => { c.applyMatrix4(t.matrix); g.add(c); }); }
