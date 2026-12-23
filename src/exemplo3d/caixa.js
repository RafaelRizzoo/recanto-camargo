// Caixa de cantos arredondados igual à RoundedBoxGeometry do Three.js, só que montada a partir de um molde
// por número de segmentos: a maquete tem milhares delas, e refazer as contas de cada canto pesava na abertura.
import * as THREE from "three";

// por face: eixo e plano de cada coordenada da textura, e se ela é invertida
const FACES = [
  [[1, 0, 0], [2, 1, 0], [1, 2, 1]], [[-1, 0, 0], [2, 1, 1], [1, 2, 1]], [[0, 1, 0], [0, 2, 1], [2, 0, 0]],
  [[0, -1, 0], [0, 2, 1], [2, 0, 1]], [[0, 0, 1], [0, 1, 1], [1, 0, 1]], [[0, 0, -1], [0, 1, 0], [1, 0, 1]],
];
const moldes = {};
function molde(seg) {
  const t = seg * 2 + 1, p = new THREE.BoxGeometry(1, 1, 1, t, t, t).toNonIndexed().attributes.position.array, n = p.length / 3;
  const lado = new Float32Array(p.length), normal = new Float32Array(p.length), arco = new Float32Array(n * 2), sinal = new Uint8Array(n * 2), v = new THREE.Vector3(), q = new THREE.Vector3(), dir = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.fromArray(p, i * 3); for (let k = 0; k < 3; k++) { const s = Math.sign(p[i * 3 + k]); lado[i * 3 + k] = s; v.setComponent(k, v.getComponent(k) - (s * 0.5) / t); }
    v.normalize().toArray(normal, i * 3); const [d, ...eixos] = FACES[Math.floor((i * 6) / n)]; dir.fromArray(d);
    eixos.forEach(([eixo, plano], k) => { q.copy(v).setComponent(plano, 0).normalize(); arco[i * 2 + k] = 1 - q.angleTo(dir) / (Math.PI / 4); sinal[i * 2 + k] = Math.sign(q.getComponent(eixo)) === 1 ? 1 : 0; });
  }
  return { n, lado, normal, arco, sinal };
}
export function caixaRedonda(w, h, d, seg, raio) {
  const { n, lado, normal, arco, sinal } = (moldes[seg] ||= molde(seg)), r = Math.min(w / 2, h / 2, d / 2, raio), tam = [w, h, d], meio = tam.map((x) => x / 2 - r), volta = (Math.PI * r) / 2;
  const razao = tam.map((x) => (0.5 * volta) / (volta + Math.max(x - 2 * r, 0))), plano = tam.map((x) => { const c = Math.max(x - 2 * r, 0); return c / (volta + c); });
  const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  for (let i = 0; i < n * 3; i++) pos[i] = meio[i % 3] * lado[i] + normal[i] * r;
  for (let i = 0; i < n * 2; i++) {
    const [eixo, , inverte] = FACES[Math.floor((i * 3) / n)][1 + (i % 2)], a = razao[eixo], x = sinal[i] ? arco[i] * a : plano[eixo] + a + a * (1 - arco[i]); uv[i] = inverte ? 1 - x : x;
  }
  const g = new THREE.BufferGeometry(); g.userData.propria = true;
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(normal.slice(), 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return g;
}
