// Peças básicas usadas pelas maquetes. Unidade: metro.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { tipoDe, vestir, fbm, ruido, campo, ceramica } from "./acabamento.js";

export const mat = (color, { tipo, ...o } = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o }); if (tipo) m.userData.tipo = tipo; return m; };
export function malha(g, geo, m, x = 0, y = 0, z = 0) { const b = new THREE.Mesh(geo, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; }
// as quinas são levemente arredondadas: é o que faz a borda pegar luz e a peça parecer real
export function caixa(g, w, h, d, x, y, z, m, viva = false) {
  const a = Math.min(w, h, d), b = Math.max(w, h, d);
  return malha(g, viva || a < 0.016 || b > 3 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, a > 0.1 ? 2 : 1, Math.min(0.012, a * 0.24)), m, x, y, z);
}
// parede no plano XY com aberturas [x0,y0,x1,y1]; a face da frente fica em z
export function parede(g, x0, y0, x1, y1, z, esp, furos, m) {
  const ret = (P, a, b, c, d) => { const p = new P(); p.moveTo(a, b); p.lineTo(c, b); p.lineTo(c, d); p.lineTo(a, d); p.closePath(); return p; };
  const s = ret(THREE.Shape, x0, y0, x1, y1);
  furos.forEach((f) => s.holes.push(ret(THREE.Path, ...f)));
  return malha(g, new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false }), m, 0, 0, z - esp);
}
export function textura(w, h, pintar, rx = 1, ry = 1) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; pintar(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
let semente = 7;
export const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);

// superfície por função: f(u,v) -> [x,y,z]; uvm em metros para o tecido não esticar
export function superficie(nu, nv, f, uvm = null) {
  const p = [], uv = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu, j / nv)); uv.push(...(uvm ? [(i / nu) * uvm[0], (j / nv) * uvm[1]] : [i / nu, j / nv])); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); g.userData.metro = !!uvm; return g;
}
// torneado: perfil [[raio, altura], …]
export function torno(g, perfil, x, y, z, m, n = 32) { return malha(g, new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), n), m, x, y, z); }
export function tubo(g, pts, r, m, seg = 0) { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); return malha(g, new THREE.TubeGeometry(c, seg || pts.length * 7, r, 10), m); }

// folhas: lâmina curva com nervura, hera de cinco pontas e folha redonda
const lamina = (larg, curva, dobra) => { const N = 9, f = (u, v) => { const w = Math.pow(Math.sin(Math.PI * Math.pow(v * 0.97 + 0.03, 0.75)), 0.9) * larg, s = u * 2 - 1; return [-curva * v * v + Math.abs(s) * w * dobra, v - curva * 0.35 * v * v, s * w * 0.5]; }; return superficie(larg > 0.2 ? 4 : 2, N, f); };
const heraForma = () => { const s = new THREE.Shape(), P = [[0, 0], [0.22, -0.16], [0.5, 0.02], [0.3, 0.26], [0.42, 0.6], [0.16, 0.56], [0, 1], [-0.16, 0.56], [-0.42, 0.6], [-0.3, 0.26], [-0.5, 0.02], [-0.22, -0.16]]; P.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); const g = new THREE.ShapeGeometry(s), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, -Math.abs(q.getX(i)) * 0.25 - q.getY(i) * q.getY(i) * 0.18); g.computeVertexNormals(); return g; };
const costela = () => { const s = new THREE.Shape(), b = [], n = 5; const w = (v) => 0.46 * Math.pow(Math.sin(Math.PI * Math.pow(v * 0.93 + 0.05, 0.72)), 0.8); for (let i = 0; i < n; i++) { const a = i / n, c = (i + 0.7) / n, d = (i + 0.86) / n; b.push([w(a) * 1, a - 0.02], [w((a + c) / 2) * 1.08, (a + c) / 2 + 0.03], [w(c) * 0.98, c + 0.03]); if (i < n - 1) b.push([0.09, d - 0.1]); } s.moveTo(0, 0.08); b.forEach(([x, y]) => s.lineTo(x, y)); s.lineTo(0, 1.02); [...b].reverse().forEach(([x, y]) => s.lineTo(-x, y)); s.closePath(); const g = new THREE.ShapeGeometry(s), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i); q.setXYZ(i, -0.34 * y * y + Math.abs(x) * 0.24, y, x); } g.computeVertexNormals(); return g; };
const FOLHA = { costela: costela(), comum: lamina(0.26, 0.42, 0.25), fina: lamina(0.1, 0.5, 0.2), larga: lamina(0.3, 0.5, 0.3), redonda: lamina(0.7, 0.3, 0.15), hera: heraForma(), copa: superficie(1, 2, (u, v) => { const s = u * 2 - 1, w = v < 0.4 ? 0.1 + v : 0.5 - (v - 0.5) * 0.98; return [-0.3 * v * v, v, s * w * 0.62]; }) };
const folhaMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.55 }), _c = new THREE.Color();
function folhagem(g, geo, itens, cor) {
  const inst = new THREE.InstancedMesh(geo, folhaMat, itens.length);
  itens.forEach((o, i) => { o.updateMatrix(); inst.setMatrixAt(i, o.matrix); _c.set(cor).offsetHSL((rnd() - 0.5) * 0.035, (rnd() - 0.5) * 0.12, (rnd() - 0.5) * 0.13); inst.setColorAt(i, _c); });
  inst.castShadow = inst.receiveShadow = true; g.add(inst); return inst;
}
export function planta(g, x, y, z, r, cor, n = 46, cai = 0, tipo = "comum", ang = null) {
  const itens = []; for (let i = 0; i < n; i++) {
    const o = new THREE.Object3D(), a = ang === null ? i * 2.39996 + rnd() * 0.5 : ang, inc = (ang === null ? 0.12 : 0.75) + (0.25 + 0.75 * (i / n)) * (0.95 + cai) * (0.75 + rnd() * 0.5), l = r * (0.7 + rnd() * 0.45);
    o.position.set(x + Math.cos(a) * r * 0.05, y, z - Math.sin(a) * r * 0.05); o.rotation.set((rnd() - 0.5) * 0.5, a, inc, "YXZ"); o.scale.set(l, l, l * (0.85 + rnd() * 0.3)); itens.push(o);
  }
  return folhagem(g, FOLHA[tipo], itens, cor);
}
// copa densa: folhas espalhadas na casca de uma bola, mais escuras por dentro
export function arbusto(g, x, y, z, r, cor, n = 180, flor) {
  const f = [], q = [], b = malha(g, new THREE.IcosahedronGeometry(r * 0.72, 2), miolo, x, y, z); b.scale.y = 0.82;
  for (let i = 0; i < n; i++) { const o = new THREE.Object3D(), a = i * 2.39996, h = 1 - (2 * (i + 0.5)) / n, k = Math.sqrt(1 - h * h), d = r * (0.66 + rnd() * 0.36); o.position.set(x + Math.cos(a) * k * d, y + h * d * 0.85, z + Math.sin(a) * k * d); o.rotation.set((rnd() - 0.5) * 2, -a + (rnd() - 0.5) * 1.4, -0.4 - rnd() * 1.6, "YXZ"); o.scale.setScalar(r * (0.17 + rnd() * 0.11)); (flor && rnd() > 0.72 ? q : f).push(o); }
  folhagem(g, FOLHA.copa, f, cor); if (q.length) folhagem(g, FOLHA.copa, q, flor);
}
// ramo de hera pendurado: nx, nz é a direção para onde as folhas olham
// buxinho: bola de folhas miúdas
export function buxo(g, x, y, z, r, cor = 0x3f9a3a, n = 340) {
  const itens = []; for (let i = 0; i < n; i++) { const h = 1 - (i / n) * 1.25, a = i * 2.39996, q = Math.sqrt(Math.max(0, 1 - h * h)), k = r * (0.86 + rnd() * 0.2), o = new THREE.Object3D(); o.position.set(x + Math.cos(a) * q * k, y + h * k * 0.8, z - Math.sin(a) * q * k); o.rotation.set((rnd() - 0.5) * 1.6, a, 0.1 + rnd() * 1.5, "YXZ"); o.scale.setScalar(r * (0.3 + rnd() * 0.14)); itens.push(o); }
  bola(g, x, y - r * 0.12, z, r * 0.68, r * 0.55, r * 0.68, miolo); return folhagem(g, FOLHA.redonda, itens, cor);
}
export function hera(g, x, y, z, comp, nx, nz, cor = 0x4f9443, tam = 0.05, cheio = 1) {
  const n = Math.max(3, Math.round((comp / 0.05) * cheio)), itens = [], pts = [], fase = rnd() * 6;
  for (let i = 0; i <= 8; i++) { const k = i / 8, s = Math.sin(k * 5 + fase) * 0.018; pts.push([x + nz * s + nx * 0.008, y - k * comp, z + nx * s + nz * 0.008]); }
  for (let i = 0; i < n; i++) { const k = (i + rnd() * 0.6) / n, s = Math.sin(k * 5 + fase) * 0.018, lado = i % 2 ? 1 : -1, o = new THREE.Object3D(), t = tam * (0.7 + rnd() * 0.6); o.position.set(x + nz * (s + lado * 0.012) + nx * 0.014, y - k * comp, z + nx * (s + lado * 0.012) + nz * 0.014); o.rotation.set((rnd() - 0.3) * 0.6, Math.atan2(nx, nz) + lado * (0.2 + rnd() * 0.4), Math.PI + lado * (0.5 + rnd() * 0.7), "YXZ"); o.scale.setScalar(t); itens.push(o); }
  const c = tubo(g, pts, 0.0025, talo); c.castShadow = false; folhagem(g, FOLHA.hera, itens, cor);
}
const miolo = mat(0x26401d, { roughness: 1, tipo: "areia" }), talo = mat(0x4b5a2c, { roughness: 0.7 }), terra = mat(0x2b1d14, { roughness: 1, tipo: "areia" });
// palmeira-ráfia: hastes com leques de folhas estreitas
export function rafia(g, x, y, z, alt, n = 7, cor = 0x3f7f33) {
  const fibra = mat(0x4a3726, { roughness: 1, tipo: "estopa" });
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + 0.4, h = alt * (0.55 + 0.45 * ((i * 0.618) % 1)), bx = x + Math.cos(a) * 0.05, bz = z + Math.sin(a) * 0.05, tx = x + Math.cos(a) * 0.17, tz = z + Math.sin(a) * 0.17; tubo(g, [[bx, y, bz], [(bx + tx) / 2, y + h * 0.5, (bz + tz) / 2], [tx, y + h, tz]], 0.012, fibra);
    for (let k = 0; k < 4; k++) { const b = a + (k - 1.5) * 1.5, l = 0.13 + rnd() * 0.06, ex = tx + Math.cos(b) * l, ey = y + h + 0.1 + rnd() * 0.09, ez = tz + Math.sin(b) * l; tubo(g, [[tx, y + h - 0.03, tz], [(tx + ex) / 2, ey - 0.02, (tz + ez) / 2], [ex, ey, ez]], 0.004, talo); const it = []; for (let j = 0; j < 8; j++) { const o = new THREE.Object3D(); o.position.set(ex, ey, ez); o.rotation.set((j - 3.5) * 0.34, -b + Math.PI, 1.15 + Math.abs(j - 3.5) * 0.12, "YXZ"); o.scale.set(0.21, 0.21, 0.26); it.push(o); } folhagem(g, FOLHA.fina, it, cor); }
  }
}
export function vaso(g, x, y, z, r, cor, tipo) {
  const h = r * 1.5, m = mat(cor, { roughness: tipo === "barro" ? 0.9 : 0.5, tipo, side: THREE.DoubleSide });
  torno(g, [[0, 0], [r * 0.68, 0], [r * 0.74, h * 0.06], [r * 0.93, h * 0.8], [r * 0.95, h * 0.82], [r * 1.05, h * 0.83], [r * 1.07, h * 0.99], [r * 1.02, h], [r * 0.94, h * 0.98], [r * 0.9, h * 0.86]], x, y - h / 2, z, m, 28);
  const t = malha(g, new THREE.CircleGeometry(r * 0.92, 20), terra, x, y + h * 0.37, z); t.rotation.x = -Math.PI / 2;
}
export const vidro = () => new THREE.MeshStandardMaterial({ color: 0xc4dade, transparent: true, opacity: 0.2, roughness: 0.04, metalness: 0.1, depthWrite: false, envMapIntensity: 1.6 });
export const luzDentro = () => new THREE.MeshBasicMaterial({ color: 0xffd9a0 });
export const acesa = (c = 0xfff1da, k = 2.4) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
export function cortina(g, x0, x1, y0, y1, z, cor = 0xf4eee6, brilho = 0.35) {
  const w = x1 - x0, h = y1 - y0, pregas = Math.max(3, w / 0.105), f = (u, v) => { const n = fbm(u * 5 + x0 * 3, v * 1.4, 64, 2) - 0.5, amp = 0.022 + 0.022 * (1 - v), fase = u * pregas * 6.283 + n * 2.2 * (1 - v); return [(u - 0.5) * w + Math.cos(fase) * 0.012 + n * 0.03 * (1 - v), (v - 0.5) * h, Math.sin(fase) * amp + n * 0.05 * (1 - v)]; };
  const m = malha(g, superficie(Math.min(150, Math.round(pregas * 12)), 14, f, [w * 1.6, h]), mat(cor, { side: THREE.DoubleSide, roughness: 1, tipo: "tecido", emissive: brilho ? 0xffc98a : cor, emissiveIntensity: brilho || 0.12 }), (x0 + x1) / 2, (y0 + y1) / 2, z); return m;
}
export function esquadria(g, x0, y0, x1, y1, z, m, meio = true) {
  const e = 0.05, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  caixa(g, w, e, 0.08, cx, y0 + e / 2, z, m); caixa(g, w, e, 0.08, cx, y1 - e / 2, z, m); caixa(g, e, h, 0.08, x0 + e / 2, cy, z, m); caixa(g, e, h, 0.08, x1 - e / 2, cy, z, m);
  const q = 0.032, folha = (a, b, zz) => { caixa(g, b - a, q, 0.026, (a + b) / 2, y0 + e + q / 2, zz, m); caixa(g, b - a, q, 0.026, (a + b) / 2, y1 - e - q / 2, zz, m); [a + q / 2, b - q / 2].forEach((x) => caixa(g, q, h - e * 2, 0.026, x, cy, zz, m)); };
  if (meio) { folha(x0 + e, cx + 0.02, z - 0.016); folha(cx - 0.02, x1 - e, z + 0.016); } else folha(x0 + e, x1 - e, z);
}

// caixa por limites, com textura em escala de metro
export function bloco(g, x0, x1, y0, y1, z0, z1, m, lado = 0) {
  const b = caixa(g, x1 - x0, y1 - y0, Math.abs(z1 - z0), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, !!lado);
  if (lado) {
    const [lu, lv] = lado, p = b.geometry.attributes.position, n = b.geometry.attributes.normal, uv = b.geometry.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i) + b.position.x, Yy = p.getY(i) + b.position.y, Z = p.getZ(i) + b.position.z;
      if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, X / lu, Z / lv); else if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, Z / lu, Yy / lv); else uv.setXY(i, X / lu, Yy / lv);
    }
  }
  return b;
}
export const cone = (g, r0, r1, h, x, y, z, m) => malha(g, new THREE.CylinderGeometry(r1, r0, h, 28), m, x, y, z);
export const bola = (g, x, y, z, sx, sy, sz, m) => { const b = malha(g, new THREE.SphereGeometry(1, 24, 16), m, x, y, z); b.scale.set(sx, sy, sz); return b; };
// parede no plano YZ (face interna em x, espessura para +x); aberturas em [zPerto,y0,zLonge,y1]
export function paredeX(g, x, z0, z1, y0, y1, esp, furos, m) {
  const e = parede(g, -z0, y0, -z1, y1, 0, esp, furos.map(([a, b, c, d]) => [-a, b, -c, d]), m);
  e.rotation.y = Math.PI / 2; e.position.set(x, 0, 0); return e;
}
export const uvMetro = (malha, [lu, lv]) => { const a = malha.geometry.attributes.uv.array; for (let i = 0; i < a.length; i += 2) { a[i] /= lu; a[i + 1] /= lv; } return malha; };
// move para g as peças de um grupo provisório já girado e posicionado
export function assentar(g, t) {
  t.updateMatrix(); const q = new THREE.Matrix4(), m = new THREE.Matrix4();
  [...t.children].forEach((c) => { if (c.isInstancedMesh) { q.copy(t.matrix); for (let i = 0; i < c.count; i++) { c.getMatrixAt(i, m); c.setMatrixAt(i, m.premultiply(q)); } } else c.applyMatrix4(t.matrix); g.add(c); });
}
export const grupo = (g, x, y, z, rot, f) => { const t = new THREE.Group(); f(t); t.position.set(x, y, z); t.rotation.y = rot; assentar(g, t); };
export const ladrilho = (fundo, rejunte) => ceramica(fundo, rejunte, 4, 0.016).map;
// desenho plano (letreiros, quadros): transparente, encostado na parede
export function placa(g, w, h, x, y, z, ry, pintar, tw = 512, o = {}) {
  const p = malha(g, new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.25, roughness: 0.6, map: textura(tw, Math.round((tw * h) / w), pintar), ...o }), x, y, z); p.rotation.y = ry; p.castShadow = false; return p;
}

// junta as peças fixas de mesmo material numa malha só (menos chamadas de desenho no celular)
export function juntar(g) {
  const lotes = new Map(), v = new THREE.Vector3(), t = new THREE.Vector3();
  g.children.filter((m) => m.isMesh && !m.isInstancedMesh).forEach((m, num) => {
    const o = m.material, e = vestir(o), metro = m.geometry.userData.metro, box = e && !metro && !o.userData.uv; let longo = 0;
    if (box) { m.geometry.computeBoundingBox(); m.geometry.boundingBox.getSize(t).multiply(m.scale); longo = t.x >= t.y && t.x >= t.z ? 0 : t.z >= t.y ? 2 : 1; }
    m.updateMatrix(); const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); geo.clearGroups(); Object.keys(geo.attributes).forEach((k) => { if (!["position", "normal", "uv"].includes(k) && !(k === "color" && o.vertexColors)) geo.deleteAttribute(k); });
    if (e) {
      const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv, d = num * 0.377, s = [m.scale.x, m.scale.y, m.scale.z];
      for (let i = 0; i < p.count; i += 3) {
        if (!box) { if (metro) for (let k = i; k < i + 3; k++) uv.setXY(k, uv.getX(k) / e[0], uv.getY(k) / e[1]); continue; }
        v.set(0, 0, 0); for (let k = i; k < i + 3; k++) v.add(t.fromBufferAttribute(n, k)); const a = [Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)], eixo = a[0] > a[1] && a[0] > a[2] ? 0 : a[1] > a[2] ? 1 : 2;
        const ou = [0, 1, 2].filter((k) => k !== eixo), U = ou.includes(longo) ? longo : ou[0], V = ou.find((k) => k !== U);
        for (let k = i; k < i + 3; k++) uv.setXY(k, (p.getComponent(k, U) * s[U]) / e[0] + d, (p.getComponent(k, V) * s[V]) / e[1] + d * 1.7);
      }
    }
    geo.applyMatrix4(m.matrix);
    const k = (o.map && !o.userData.vestido) || o.vertexColors || o.isMeshBasicMaterial ? o.uuid + m.castShadow : [o.type, o.color.getHex(), o.roughness, o.metalness, o.opacity, o.side, o.emissive?.getHex(), o.emissiveIntensity, o.emissiveMap?.uuid, tipoDe(o), o.map?.uuid].join() + m.castShadow;
    if (!lotes.has(k)) lotes.set(k, { base: m, geos: [] }); lotes.get(k).geos.push(geo); g.remove(m); m.geometry.dispose();
  });
  // folhas do mesmo formato viram uma só malha instanciada, com a cor em cada folha
  const verdes = new Map(); g.children.filter((m) => m.isInstancedMesh).forEach((m) => { if (!verdes.has(m.geometry)) verdes.set(m.geometry, []); verdes.get(m.geometry).push(m); });
  verdes.forEach((lista, geo) => {
    const uma = new THREE.InstancedMesh(geo, folhaMat, lista.reduce((a, m) => a + m.count, 0)), mx = new THREE.Matrix4(); let i = 0;
    lista.forEach((m) => { for (let k = 0; k < m.count; k++, i++) { m.getMatrixAt(k, mx); uma.setMatrixAt(i, mx); m.getColorAt(k, _c); uma.setColorAt(i, _c); } g.remove(m); }); uma.castShadow = uma.receiveShadow = true; g.add(uma);
  });
  lotes.forEach(({ base, geos }) => {
    const m = new THREE.Mesh(mergeGeometries(geos), base.material); m.castShadow = base.castShadow; m.receiveShadow = base.receiveShadow; g.add(m);
  });
}
export { fbm, ruido, campo };
