// Maquete das duas chegadas. Unidade: metro.
// TODAS as medidas são estimativas tiradas das fotos do site e da vista de rua; trocar quando houver medidas reais.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { mat, caixa, parede, textura, rnd, planta, vaso, vidro, luzDentro, cortina, esquadria, bloco } from "./pecas.js";
import { interiorRecanto2, LUZES_1 } from "./interior2.js";
import { interiorRecanto1, gourmetRecanto1, marmore, LUZES_R1 } from "./interior1.js";
import { segundoAndar, terceiroAndar, vista, LUZES_23 } from "./andares.js";

export const MEDIDAS = {
  r2: { largura: 5.3, altura: 10.35, recuo: 1.35, piso1: 3.4, topo1: 5.9, piso2: 6.5, topo2: 8.9 },
  r1: { largura: 3.6, altura: 3.2, fundo: 3.4 },
};

// junta as peças fixas de mesmo material numa malha só (menos chamadas de desenho no celular)
function juntar(g) {
  const lotes = new Map();
  g.children.filter((m) => m.isMesh && !m.isInstancedMesh).forEach((m) => {
    m.updateMatrix(); const geo = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix); geo.clearGroups();
    const o = m.material, k = (o.map ? o.uuid : [o.type, o.color.getHex(), o.roughness, o.metalness, o.opacity, o.side, o.emissive?.getHex(), o.emissiveIntensity].join()) + m.castShadow; if (!lotes.has(k)) lotes.set(k, { base: m, geos: [] });
    lotes.get(k).geos.push(geo); g.remove(m); m.geometry.dispose();
  });
  // todas as folhagens do grupo viram uma só malha instanciada, com a cor em cada folha
  const verdes = g.children.filter((m) => m.isInstancedMesh), total = verdes.reduce((a, m) => a + m.count, 0);
  if (total) {
    const uma = new THREE.InstancedMesh(verdes[0].geometry, mat(0xffffff, { side: THREE.DoubleSide }), total), mx = new THREE.Matrix4(); let i = 0;
    verdes.forEach((m) => { for (let k = 0; k < m.count; k++, i++) { m.getMatrixAt(k, mx); uma.setMatrixAt(i, mx); uma.setColorAt(i, m.material.color); } g.remove(m); }); uma.castShadow = true; g.add(uma);
  }
  lotes.forEach(({ base, geos }) => {
    const m = new THREE.Mesh(mergeGeometries(geos), base.material); m.castShadow = base.castShadow; m.receiveShadow = base.receiveShadow; g.add(m);
  });
}

// seis luzes que acompanham a câmera e somem aos poucos antes de trocar de cômodo
function lampadas(g, pontos) {
  const ls = Array.from({ length: 6 }, () => { const l = new THREE.PointLight(0xffe7c8, 0, 7, 1.6); g.add(l); return l; });
  return (x, y, z) => {
    const d = pontos.map((p) => [Math.hypot(p[0] - x, (p[1] - y) * 1.6, p[2] - z), p]).sort((a, b) => a[0] - b[0]);
    ls.forEach((l, i) => { const [k, p] = d[i]; l.position.set(p[0], p[1], p[2]); l.intensity = p[3] * Math.min(1, (d[6][0] - k) / 0.8); });
  };
}

export function recanto2() {
  const g = new THREE.Group(), M = MEDIDAS.r2, L = M.largura / 2, P = M.recuo;
  const fora = mat(0xdcbfa9), dentro = mat(0xe3b48e), teto = mat(0xe4d6ca), branco = mat(0xf7f5f0, { roughness: 0.5 });
  const luzes = [luzDentro()];
  const v1 = [-L + 0.3, M.piso1, L - 0.3, M.topo1], v2 = [-0.75, M.piso2, L - 0.22, M.topo2], jan = [-1.95, 7.75, -1.05, 8.2];
  parede(g, -L, 3.0, L, M.altura, 0, 0.18, [v1, v2, jan], fora);

  // térreo: revestimento claro, porta e porta de enrolar
  const pedra = textura(256, 256, (c, w, h) => {
    c.fillStyle = "#b79c76"; c.fillRect(0, 0, w, h);
    for (let l = 0; l < 16; l++) for (let k = -1; k < 5; k++) {
      c.fillStyle = `hsl(${33 + rnd() * 6} ${28 + rnd() * 12}% ${62 + rnd() * 12}%)`;
      c.fillRect(k * 64 + (l % 2) * 32 + 1, l * 16 + 1, 62, 14);
    }
  }, 0.8, 0.8);
  parede(g, -L, 0, L, 3.0, 0, 0.18, [[-2.2, 0, -1.3, 2.75], [-0.5, 0.06, 2.25, 2.75]], new THREE.MeshStandardMaterial({ map: pedra, roughness: 0.9 }));
  // porta marrom da entrada (foto de Rizzo): dobradiça à direita, grade em cima, nº 240 ao lado
  const marrom = mat(0x54352a, { roughness: 0.45 }), ferro = mat(0x2a201c, { roughness: 0.5 }), porta = new THREE.Group(); porta.position.set(-1.33, 0, -0.1);
  caixa(porta, 0.84, 2.08, 0.045, -0.42, 1.06, 0, marrom); [0.38, 0.86].forEach((y) => caixa(porta, 0.7, 0.4, 0.02, -0.42, y, 0.025, mat(0x614034, { roughness: 0.45 }))); caixa(porta, 0.7, 0.86, 0.02, -0.42, 1.58, 0.025, mat(0x3f2920, { roughness: 0.5 }));
  caixa(porta, 0.14, 0.025, 0.04, -0.72, 1.08, 0.06, mat(0xd0d0d0, { metalness: 0.9, roughness: 0.25 })); g.add(porta);
  caixa(g, 0.9, 0.05, 0.07, -1.75, 2.14, -0.1, ferro); caixa(g, 0.9, 0.05, 0.07, -1.75, 2.72, -0.1, ferro); [-2.18, -1.32].forEach((x) => caixa(g, 0.04, 2.75, 0.07, x, 1.375, -0.1, ferro));
  for (let i = 1; i < 9; i++) caixa(g, 0.018, 0.55, 0.018, -2.2 + i * 0.1, 2.43, -0.1, ferro);
  const n240 = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ transparent: true, map: textura(256, 128, (c) => { c.fillStyle = "#2a2320"; c.font = "italic 110px Georgia"; c.textAlign = "center"; c.fillText("240", 128, 100); }) }));
  n240.position.set(-0.92, 2.1, 0.012); g.add(n240);
  const aco = mat(0x9b968b, { metalness: 0.35, roughness: 0.55 });
  for (let i = 0; i < 27; i++) { const r = caixa(g, 2.75, 0.092, 0.05, 0.875, 0.11 + i * 0.1, -0.1, aco); r.rotation.x = 0.28; }

  // corpo do prédio
  [-L + 0.09, L - 0.09].forEach((x) => { caixa(g, 0.18, M.altura, 4.02, x, M.altura / 2, -2.19, fora); caixa(g, 0.18, 12, 6.4, x, 6, -7.4, fora); });
  caixa(g, M.largura, 12, 0.1, 0, 6, -10.6, fora);

  const varanda = (x0, x1, y0, y1, furos) => {
    caixa(g, x1 - x0, 0.14, P, (x0 + x1) / 2, y0 - 0.07, -P / 2, teto);
    caixa(g, x1 - x0, 0.1, P, (x0 + x1) / 2, y1 + 0.05, -P / 2 - 0.1, teto);
    caixa(g, 0.1, y1 - y0, P, x0 - 0.05, (y0 + y1) / 2, -P / 2 - 0.1, fora);
    caixa(g, 0.1, y1 - y0, P, x1 + 0.05, (y0 + y1) / 2, -P / 2 - 0.1, fora);
    parede(g, x0, y0, x1, y1, -P, 0.12, furos, dentro);
    // guarda-corpo branco
    const w = x1 - x0, cx = (x0 + x1) / 2, n = Math.round(w / 0.17);
    caixa(g, w, 0.05, 0.05, cx, y0 + 1.02, -0.06, branco); caixa(g, w, 0.04, 0.04, cx, y0 + 0.08, -0.06, branco);
    for (let i = 0; i <= n; i++) caixa(g, 0.022, 0.94, 0.022, x0 + (w * i) / n, y0 + 0.55, -0.06, branco);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff0d0 }));
    lamp.position.set(cx, y1 - 0.06, -P / 2); g.add(lamp);
    const pl = new THREE.PointLight(0xffc88c, 5, 5, 1.8); pl.position.set(cx, y1 - 0.3, -P / 2); g.add(pl); luzes.push(pl);
  };
  const p1 = [0.05, M.piso1 + 0.02, 1.95, M.piso1 + 2.12], j1 = [-2.05, 4.35, -1.25, 5.45], p2 = [0.0, M.piso2 + 0.02, 1.75, M.piso2 + 2.1];
  varanda(v1[0], v1[2], v1[1], v1[3], [p1, j1]);
  varanda(v2[0], v2[2], v2[1], v2[3], [p2]);

  cortina(g, j1[0], j1[2], j1[1], j1[3], -P - 0.25);
  esquadria(g, ...p1, -P - 0.02, branco, false); esquadria(g, ...j1, -P - 0.02, branco, false); esquadria(g, ...p2, -P - 0.02, branco);
  esquadria(g, ...jan, -0.08, mat(0x6b5a4c), false);
  caixa(g, 0.9, 0.45, 0.03, -1.5, 7.975, -0.12, mat(0x24404a, { roughness: 0.15, metalness: 0.4 })); caixa(g, 0.9, 0.45, 0.01, -1.5, 7.975, -0.15, new THREE.MeshBasicMaterial({ color: 0xdfe8f2 }));

  const vd = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.0), vidro()); vd.position.set(1.475, (p1[1] + p1[3]) / 2, -P - 0.06); g.add(vd); caixa(g, 0.05, 2.1, 0.05, 1.0, (p1[1] + p1[3]) / 2, -P - 0.06, branco);
  const vd2 = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.98), vidro()); vd2.position.set(1.31, (p2[1] + p2[3]) / 2, -P - 0.06); g.add(vd2);
  // cada andar é um grupo próprio, para desenhar só o que a câmera pode ver
  const andar = [1, 2, 3].map(() => new THREE.Group()); interiorRecanto2(andar[0], p1, j1); segundoAndar(andar[1], p2, jan); terceiroAndar(andar[2]); andar.forEach((a) => { juntar(a); g.add(a); });
  const longe = vista(); juntar(longe); longe.visible = false; g.add(longe);
  const lustres = lampadas(g, [...LUZES_1, ...LUZES_23]);
  const iluminar = (x, y, z) => lustres(Math.max(-2.4, Math.min(2.4, x)), Math.max(4.9, y), Math.min(-1.5, z));

  // vasos vistos nas fotos (posição aproximada)
  const preto = 0x1d1d1f;
  [[-2.18, 5.05, 0x4c9a3a], [-1.98, 4.8, 0xb98a4a], [-2.18, 4.5, 0xb9b98a], [-1.98, 4.22, 0x3f8f35]].forEach(([x, y, c]) => { vaso(g, x, y, -0.35, 0.13, preto); planta(g, x, y + 0.08, -0.35, 0.24, c, 34); });
  [[-0.58, 8.3, 0x4c9a3a], [-0.58, 7.98, 0xb98a4a], [-0.58, 7.66, 0x3f8f35]].forEach(([x, y, c]) => { vaso(g, x, y, -0.35, 0.12, preto); planta(g, x, y + 0.08, -0.35, 0.22, c, 30); });
  vaso(g, L - 0.45, 8.05, -0.4, 0.13, preto); planta(g, L - 0.45, 8.1, -0.4, 0.38, 0x3d9436, 60, 1.3);
  planta(g, -0.55, 4.75, -P + 0.16, 0.3, 0x3f5b45, 46, 1.4); caixa(g, 0.012, 0.75, 0.012, -0.55, 5.1, -P + 0.12, mat(0x4a3a30));
  vaso(g, 2.0, M.piso1 + 0.16, -0.5, 0.17, 0x5a4334); planta(g, 2.0, M.piso1 + 0.28, -0.5, 0.5, 0x6d6a3d, 70);

  // entorno neutro: só volumes, sem detalhar as casas vizinhas
  const viz = mat(0xa9a3ab), viz2 = mat(0x97939f);
  caixa(g, 5.2, 7.0, 12, -5.35, 3.5, -6.5, viz); caixa(g, 5.6, 6.2, 12, -10.8, 3.1, -6.6, viz2);
  caixa(g, 8, 3.3, 12, 6.75, 1.65, -6.4, viz); caixa(g, 8, 3.8, 12, 14.9, 1.9, -6.6, viz2);
  const paver = textura(256, 256, (c, w, h) => {
    c.fillStyle = "#6f6c70"; c.fillRect(0, 0, w, h);
    for (let l = 0; l < 8; l++) for (let k = -1; k < 5; k++) { const v = 128 + rnd() * 26; c.fillStyle = `rgb(${v + 5},${v},${v})`; c.fillRect(k * 64 + (l % 2) * 32 + 2, l * 32 + 2, 60, 28); }
  }, 30, 30);
  const rua = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), new THREE.MeshStandardMaterial({ map: paver, roughness: 0.95 }));
  rua.rotation.x = -Math.PI / 2; rua.position.set(0, -0.14, 15); rua.receiveShadow = true; g.add(rua);
  caixa(g, 60, 0.14, 5, 0, -0.075, -0.3, mat(0xb5b0ac));

  juntar(g);
  return { grupo: g, andar, vista: longe, iluminar, abrir: (k) => { porta.rotation.y = -1.5 * k; }, noite: (k) => { luzes.slice(1).forEach((l) => { l.intensity = 5 + 6 * k; }); } };
}

export function recanto1() {
  // a entrada fica 20 cm para a direita: a sala avança para a esquerda, sob a escada
  const casa = new THREE.Group(), g = new THREE.Group(); g.position.x = 0.2; casa.add(g);
  const M = MEDIDAS.r1, L = M.largura / 2, H = M.altura, F = M.fundo;
  const areia = mat(0xcfa978), claro = mat(0xefedea), escuro = mat(0x2a1713, { roughness: 0.22, metalness: 0.1 });
  const pt = [0.72, 0, 1.66, 2.15], jn = [-1.6, 1.08, -0.1, 2.13];
  parede(g, -L, 0, L, H, 0, 0.16, [pt, jn], areia);
  caixa(g, 0.12, H, F, -L - 0.06, H / 2, F / 2, claro); caixa(g, 0.12, H, F, L + 0.06, H / 2, F / 2, claro);
  caixa(g, M.largura + 0.24, 0.12, F, 0, H + 0.06, F / 2, claro);

  bloco(g, -L, L, -0.1, 0, F, -0.16, marmore(), [1.5, 1.5]);
  caixa(g, 2.45, 0.1, 0.02, -0.55, 0.05, 0.01, claro); caixa(g, 0.02, 0.1, F, -L + 0.01, 0.05, F / 2, claro); caixa(g, 0.02, 0.1, F, L - 0.01, 0.05, F / 2, claro);

  const branco = mat(0xf7f7f5, { roughness: 0.4 });
  esquadria(g, ...jn, -0.05, branco); caixa(g, 1.6, 0.04, 0.2, -0.85, 1.06, 0, mat(0xd8d2c8));
  const vj = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05), vidro()); vj.position.set(-0.85, 1.605, -0.06); g.add(vj);

  // batente e porta (gira na dobradiça da direita, a maçaneta fica à esquerda como na foto)
  caixa(g, 0.07, 2.2, 0.2, 0.7, 1.1, 0, escuro); caixa(g, 0.07, 2.2, 0.2, 1.68, 1.1, 0, escuro); caixa(g, 1.05, 0.07, 0.2, 1.19, 2.18, 0, escuro);
  const porta = new THREE.Group(); porta.position.set(1.64, 0, -0.04);
  caixa(porta, 0.9, 2.12, 0.045, -0.45, 1.07, 0, escuro);
  const metal = mat(0xd8d8d8, { metalness: 0.9, roughness: 0.25 });
  caixa(porta, 0.035, 0.2, 0.03, -0.83, 1.05, 0.035, metal); caixa(porta, 0.12, 0.02, 0.03, -0.78, 1.08, 0.07, metal);
  caixa(porta, 0.22, 0.27, 0.015, -0.45, 1.83, 0.03, mat(0x35313a)); g.add(porta);

  const num = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), new THREE.MeshBasicMaterial({ transparent: true, map: textura(256, 196, (c) => { c.fillStyle = "#ffe08a"; c.font = "italic 170px Georgia"; c.textAlign = "center"; c.fillText("76", 128, 150); }) }));
  num.position.set(0.36, 2.2, 0.02); g.add(num);

  // banco, tapete, plantas, treliças e luminária que aparecem na foto
  const mad = mat(0x3a211a, { roughness: 0.5 });
  caixa(g, 1.15, 0.05, 0.34, -0.85, 0.5, 0.42, mad);
  [[-1.32, 0.3], [-0.38, 0.3], [-1.32, 0.54], [-0.38, 0.54]].forEach(([x, z]) => caixa(g, 0.06, 0.48, 0.06, x, 0.24, z, mad));
  caixa(g, 1.0, 0.04, 0.04, -0.85, 0.16, 0.3, mad); caixa(g, 1.0, 0.04, 0.04, -0.85, 0.16, 0.54, mad);
  caixa(g, 0.95, 0.015, 0.58, 1.18, 0.01, 0.5, new THREE.MeshStandardMaterial({ roughness: 1, map: textura(128, 96, (c) => { c.fillStyle = "#b9a57c"; c.fillRect(0, 0, 128, 96); c.strokeStyle = "#40281f"; c.lineWidth = 5; [8, 40, 72].forEach((x) => { c.strokeRect(x, 14, 38, 30); c.strokeRect(x + 12, 50, 38, 30); }); }) }));
  vaso(g, -1.42, 0.2, 1.35, 0.22, 0x33251f); planta(g, -1.42, 0.34, 1.35, 0.52, 0x3f8138, 80);
  vaso(g, -1.6, 1.92, 0.5, 0.14, 0x9a5136); planta(g, -1.6, 2.0, 0.5, 0.26, 0x5b9a3c, 50, 0.8); caixa(g, 0.01, 0.4, 0.01, -1.6, 2.25, 0.5, mat(0x8a7a50));
  const verm = mat(0x7c2b20, { roughness: 0.6 });
  const trelica = (x, y, z, flor, lado) => {
    for (let i = 0; i < 6; i++) caixa(g, 0.025, 0.07, 0.55, x, y + i * 0.12, z, verm);
    caixa(g, 0.03, 0.72, 0.05, x, y + 0.3, z - 0.18, verm); caixa(g, 0.03, 0.72, 0.05, x, y + 0.3, z + 0.18, verm);
    caixa(g, 0.18, 0.15, 0.48, x + lado * 0.1, y + 0.05, z, verm);
    [-0.14, 0, 0.14].forEach((d) => planta(g, x + lado * 0.1, y + 0.1, z + d, 0.18, flor, 24));
  };
  trelica(L - 0.03, 2.05, 1.15, 0x9a4fae, -1); trelica(L - 0.03, 1.4, 0.55, 0x7fae4a, -1); trelica(-L + 0.03, 1.75, 2.0, 0x6d62a8, 1);
  const preto = new THREE.LineBasicMaterial({ color: 0x151515 }), tetra = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(0.2, 0.42, 4)), preto);
  tetra.position.set(-0.45, 2.62, 1.3); g.add(tetra); caixa(g, 0.012, 0.4, 0.012, -0.45, 3.0, 1.3, mat(0x151515));
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff1d2 })); bulbo.position.set(-0.45, 2.62, 1.3); g.add(bulbo);

  juntar(g);
  const dentro = [interiorRecanto1, gourmetRecanto1].map((f) => { const p = new THREE.Group(); f(p); juntar(p); casa.add(p); return p; });
  return { grupo: casa, dentro, iluminar: lampadas(casa, LUZES_R1), abrir: (k) => { porta.rotation.y = -1.45 * k; } };
}
