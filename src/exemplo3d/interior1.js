// Recanto 1, térreo, a partir do rascunho de Rizzo (sem cotas) e das fotos de 2026-12-22.
// Largura estimada em 4 m; a profundidade usa outra escala, porque no rascunho os cômodos estão achatados em relação às fotos.
import * as THREE from "three";
import { mat, caixa, parede, paredeX, uvMetro, textura, planta, vaso, cortina, esquadria, rnd, bloco, ladrilho, cone, assentar } from "./pecas.js";
import { loucas, chuveiro, mosaicoCinza } from "./banheiro.js";
import { cama, ventilador, bola, tijolo } from "./andares.js";

const E = -2, D = 2, T = 3.2, CX = 0.97; // paredes de fora, teto e parede do corredor
const ZS = -2.86, ZQ = -5.92, ZB = -7.46, ZC = -10.54, ZK = -13.64, ZF = -17.1; // fim da sala, quarto 1, banheiro, quarto 2, cozinha e área gourmet
const JX = -0.75, P1 = [-4.0, -4.75], PB = [-6.05, -6.7], P2 = [-7.75, -8.5]; // divisa do jardim e portas do corredor

const guardado = {};
const pedraMarmore = (k, fundo, forca) => (guardado[k] ||= new THREE.MeshStandardMaterial({ roughness: 0.22, map: textura(1024, 1024, (c, w, h) => {
  c.fillStyle = fundo; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 34; i++) {
    c.strokeStyle = `rgba(125,125,132,${forca * (0.4 + rnd())})`; c.lineWidth = 1 + rnd() * 4; c.beginPath();
    let x = rnd() * w, y = rnd() * h; c.moveTo(x, y);
    for (let k = 0; k < 7; k++) { x += (rnd() - 0.25) * 110; y += (rnd() - 0.3) * 110; c.lineTo(x, y); } c.stroke();
  }
  c.strokeStyle = "#aaa7a3"; c.lineWidth = 5; c.strokeRect(0, 0, w / 2, h / 2); c.strokeRect(w / 2, h / 2, w / 2, h / 2); c.strokeRect(0, 0, w, h);
}) }));
export const marmore = () => pedraMarmore("piso", "#eeedec", 0.36);

// desenho plano (letreiros, quadros): transparente, encostado na parede
function placa(g, w, h, x, y, z, ry, pintar, tw = 512) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.25, roughness: 0.8, map: textura(tw, Math.round((tw * h) / w), pintar) }));
  p.position.set(x, y, z); p.rotation.y = ry; g.add(p); return p;
}
const letras = (linhas, tam) => (c, w, h) => { c.fillStyle = "#17171a"; c.font = `italic ${tam}px "Segoe Script","Brush Script MT",cursive`; linhas.forEach(([t, x, y]) => c.fillText(t, x * w, y * h)); };

export function interiorRecanto1(g) {
  const branco = mat(0xf1f1f0), areia = mat(0xcac5b7), teto = mat(0xf5f5f4), marm = marmore(), marmParede = pedraMarmore("parede", "#dcdddb", 0.5), PI = [1.5, 1.5], AZ = [1.7, 1.1];
  const esc = mat(0x2e1712, { roughness: 0.3 }), preto = mat(0x17171a, { roughness: 0.45 }), louca = mat(0xf6f6f5, { roughness: 0.25 }), al = mat(0xb3b6b9, { metalness: 0.3, roughness: 0.35 }), cromo = mat(0xc6c9cd, { metalness: 0.3, roughness: 0.25 });
  const luz = new THREE.MeshBasicMaterial({ color: 0xfff6e4 }), dia = new THREE.MeshBasicMaterial({ color: 0xe8eef6 });
  const m = { lencol: mat(0xf4f4f6, { roughness: 0.95 }), toalha: mat(0xe9eaee, { roughness: 1 }), saia: new THREE.MeshStandardMaterial({ roughness: 1, map: textura(256, 32, (c) => { for (let x = 0; x < 256; x++) { const v = 208 + Math.sin(x * 0.295) * 20; c.fillStyle = `rgb(${v},${v},${v + 2})`; c.fillRect(x, 0, 1, 32); } }) }) };
  const manta = new THREE.MeshStandardMaterial({ roughness: 1, map: textura(128, 128, (c) => { c.fillStyle = "#d3d6d4"; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 150; i++) { c.fillStyle = ["#8d9291", "#5c5c60", "#eef0ee"][i % 3]; c.beginPath(); c.arc(rnd() * 128, rnd() * 128, 1 + rnd() * 5, 0, 7); c.fill(); } }) });

  // piso, forro (o jardim de inverno é aberto) e paredes de fora
  bloco(g, E, D, -0.1, 0, -0.16, ZK - 0.16, marm, PI);
  bloco(g, E, D, T, T + 0.12, -0.16, ZQ, teto); bloco(g, JX, D, T, T + 0.12, ZQ, ZB, teto); bloco(g, E, D, T, T + 0.12, ZB, ZK, teto);
  bloco(g, D, D + 0.02, 0, T, 0, ZK, branco); bloco(g, E - 0.02, E, 0, T, 0, ZS, branco); bloco(g, E - 0.02, E, 0, T, ZS, ZQ, areia); bloco(g, E - 0.02, E, 0, 4.2, ZQ, ZB, branco); bloco(g, E - 0.02, E, 0, T, ZB, ZC, areia); bloco(g, E - 0.02, E, 0, T, ZC, ZK, branco);
  parede(g, E, 0, D, T, -0.165, 0.01, [[0.92, 0, 1.86, 2.15], [-1.4, 1.08, 0.1, 2.13]], branco);
  // paredes entre os cômodos: branco do lado da sala e da cozinha, areia nos quartos
  bloco(g, E, CX + 0.1, 0, T, ZS, ZS - 0.09, branco); bloco(g, E, CX, 0, T, ZS - 0.09, ZS - 0.1, areia);
  const jq = [-1.85, 1.0, -0.98, 2.1], pj = [-1.7, 0, -0.98, 2.12];
  parede(g, E, 0, CX, T, ZQ + 0.1, 0.05, [jq], areia); parede(g, E, 0, JX, 4.2, ZQ + 0.05, 0.05, [jq], branco); bloco(g, JX, CX, 0, T, ZQ + 0.05, ZQ, branco);
  parede(g, E, 0, JX, 4.2, ZB, 0.05, [pj], branco); bloco(g, JX, CX, 0, T, ZB, ZB - 0.05, branco); parede(g, E, 0, CX, T, ZB - 0.05, 0.05, [pj], areia);
  bloco(g, E, CX, 0, T, ZC + 0.1, ZC + 0.09, areia); bloco(g, E, CX + 0.1, 0, T, ZC + 0.09, ZC, branco);
  paredeX(g, CX, ZS, ZC, 0, T, 0.1, [P1, PB, P2].map(([a, b]) => [a, 0, b, 2.12]), branco);
  paredeX(g, CX - 0.01, ZS - 0.1, ZQ + 0.1, 0, T, 0.01, [[P1[0], 0, P1[1], 2.12]], areia); paredeX(g, CX - 0.01, ZB - 0.1, ZC + 0.1, 0, T, 0.01, [[P2[0], 0, P2[1], 2.12]], areia);
  const jb = [-6.45, 1.55, -6.95, 2.05]; paredeX(g, JX, ZQ, ZB, 0, 4.2, 0.09, [jb], branco); bloco(g, JX, JX + 0.05, T, 4.2, ZQ, ZB, branco);
  // rodapés de porcelanato
  const rod = mat(0xdddcda, { roughness: 0.3 });
  bloco(g, D - 0.012, D, 0, 0.1, -0.2, ZK, rod); bloco(g, E, CX + 0.1, 0, 0.1, ZS + 0.012, ZS, rod); bloco(g, E, E + 0.012, 0, 0.1, -0.2, ZK, rod); bloco(g, E, CX + 0.1, 0, 0.1, ZC, ZC - 0.012, rod); bloco(g, E, CX, 0, 0.1, ZS - 0.1, ZS - 0.112, rod); bloco(g, E, CX, 0, 0.1, ZC + 0.112, ZC + 0.1, rod);
  [[ZS, P1[0]], [P1[1], PB[0]], [PB[1], P2[0]], [P2[1], ZC]].forEach(([a, b]) => bloco(g, CX + 0.1, CX + 0.112, 0, 0.1, a, b, rod));

  // portas de correr dos quartos e do banheiro (fotos): folha por dentro, com trilho
  [[P1, 1], [PB, -1], [P2, -1]].forEach(([[a, b], s]) => {
    [[a + 0.05, a - 0.03], [b + 0.03, b - 0.05]].forEach(([p, q]) => bloco(g, CX - 0.02, CX + 0.12, 0, 2.14, p, q, esc)); bloco(g, CX - 0.02, CX + 0.12, 2.09, 2.16, a + 0.05, b - 0.05, esc);
    const w = a - b, c = s > 0 ? a + w / 2 : b - w / 2; caixa(g, 0.04, 2.12, w, CX - 0.05, 1.07, c, esc); caixa(g, 0.05, 0.05, w * 2 + 0.05, CX - 0.05, 2.19, s > 0 ? a : b, preto);
    caixa(g, 0.02, 0.18, 0.018, CX - 0.09, 1.1, (s > 0 ? a + 0.07 : b - 0.07), cromo);
  });

  // SALA: volume da escada na esquerda, com a parede cinza de tijolinho embaixo dele
  const xe = -1.4, perfil = new THREE.Shape(); [[0.166, 0], [0.42, 0], [2.4, 2.3], [2.86, 2.3], [2.86, T], [0.166, T]].forEach(([z, y], i) => (i ? perfil.lineTo(z, y) : perfil.moveTo(z, y)));
  const vol = new THREE.Mesh(new THREE.ExtrudeGeometry(perfil, { depth: xe - E, bevelEnabled: false }), branco); vol.rotation.y = Math.PI / 2; vol.position.x = E; vol.castShadow = vol.receiveShadow = true; g.add(vol);
  bloco(g, E, E + 0.015, 0.1, 2.4, -0.4, ZS, new THREE.MeshStandardMaterial({ roughness: 0.95, map: textura(512, 512, (c) => { c.fillStyle = "#4d5154"; c.fillRect(0, 0, 512, 512); for (let l = 0; l < 10; l++) for (let k = -1; k < 4; k++) { const v = 96 + rnd() * 20; c.fillStyle = `rgb(${v},${v + 4},${v + 7})`; c.fillRect(k * 170 + (l % 2) * 80 + 2, l * 51.2 + 2, 166, 47); } }) }), [0.8, 0.6]);
  const passaro = (c, x, y, k, r) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); c.beginPath(); c.moveTo(-40, 20); c.quadraticCurveTo(-5, 25, 12, 0); c.quadraticCurveTo(22, -14, 34, -8); c.lineTo(46, -4); c.lineTo(32, 2); c.quadraticCurveTo(20, 28, -40, 20); c.moveTo(4, 8); c.quadraticCurveTo(-10, -22, -34, -34); c.quadraticCurveTo(-26, -4, -6, 12); c.stroke(); c.restore(); };
  placa(g, 1.7, 1.5, xe + 0.006, 2.18, -1.08, Math.PI / 2, (c, w, h) => { c.strokeStyle = "#17171a"; c.lineWidth = 5; passaro(c, w * 0.12, h * 0.72, 0.8, 0.1); passaro(c, w * 0.3, h * 0.42, 0.8, 0.2); passaro(c, w * 0.58, h * 0.2, 0.9, -0.9); passaro(c, w * 0.9, h * 0.24, 0.9, -0.1); c.fillStyle = "#17171a"; c.translate(w * 0.46, h * 0.66); c.rotate(-0.5); c.font = "italic 34px 'Segoe Script',cursive"; c.fillText("aconchego", 0, 0); });
  caixa(g, 0.05, 0.5, 0.86, E + 0.09, 1.45, -2.12, preto); caixa(g, 0.005, 0.44, 0.8, E + 0.118, 1.45, -2.12, mat(0x16305c, { roughness: 0.15 }));
  const tv = mat(0x2b1510, { roughness: 0.35 }); caixa(g, 0.4, 0.035, 0.78, E + 0.34, 0.47, -1.72, tv); [-0.15, 0.15].forEach((a) => [-0.33, 0.33].forEach((b) => cone(g, 0.014, 0.024, 0.46, E + 0.34 + a, 0.23, -1.72 + b, tv))); cone(g, 0.03, 0.03, 0.13, E + 0.32, 0.55, -1.5, louca); vaso(g, E + 0.34, 0.53, -1.75, 0.045, 0x5a3324); planta(g, E + 0.34, 0.56, -1.75, 0.09, 0x3f8a3a, 24);
  for (let i = 0; i < 9; i++) planta(g, -1.72, 1.9 - i * 0.11, ZS + 0.12, 0.13, 0x4c8c40, 14, 1.5); const aro = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 8, 24), mat(0x9a6c3c)); aro.position.set(-1.72, 1.98, ZS + 0.1); g.add(aro); const aro2 = aro.clone(); aro2.position.set(-1.28, 1.72, ZS + 0.1); g.add(aro2); planta(g, -1.28, 1.66, ZS + 0.12, 0.09, 0x4c8c40, 18);
  // sofás-cama e tapete
  const sofa = (x0, x1, zp, s, base, capa, alm) => {
    const c = (x0 + x1) / 2, w = x1 - x0; caixa(g, w - 0.06, 0.2, 0.72, c, 0.24, zp + s * 0.5, base); caixa(g, w, 0.13, 0.82, c, 0.39, zp + s * 0.5, capa);
    const e = caixa(g, w, 0.56, 0.13, c, 0.66, zp + s * 0.17, capa); e.rotation.x = -s * 0.22; caixa(g, w, 0.2, 0.012, c, 0.31, zp + s * 0.915, capa);
    [-0.7, 0.7].forEach((k) => [0.25, 0.75].forEach((d) => cone(g, 0.02, 0.028, 0.14, c + k, 0.07, zp + s * d, cromo)));
    alm.forEach(([dx, cor]) => { const a = bola(g, c + dx, 0.62, zp + s * 0.36, 0.2, 0.19, 0.075, mat(cor, { roughness: 1 })); a.rotation.x = -s * 0.35; });
  };
  sofa(-1.05, 0.65, ZS, 1, mat(0x43281e), mat(0xc9a273, { roughness: 1 }), [[-0.45, 0xc8b08d], [-0.08, 0xbfa582]]); sofa(-1.3, 0.6, -0.18, -1, mat(0x5b4740), mat(0x2c3440, { roughness: 1 }), [[-0.55, 0x4a4c50], [0.5, 0xb9babb]]);
  bloco(g, -1.0, 0.6, 0, 0.02, -1.12, -2.02, new THREE.MeshStandardMaterial({ roughness: 1, map: textura(256, 256, (c) => { c.fillStyle = "#2c2f35"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = 34 + rnd() * 36; c.fillStyle = `rgb(${v},${v + 3},${v + 8})`; c.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 9, 2); } }) }), [1, 1]);
  placa(g, 1.05, 0.69, -0.12, 1.74, ZS + 0.012, 0, (c) => {
    c.strokeStyle = c.fillStyle = "#161616"; c.lineWidth = 10; [5, 261, 517].forEach((x) => c.strokeRect(x + 6, 10, 234, 480));
    const ramo = (x, y, a, l, w) => { if (w < 0.8) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); return; } const X = x + Math.cos(a) * l, V = y + Math.sin(a) * l; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(X, V); c.stroke(); [-0.6, 0.05, 0.62].forEach((d) => ramo(X, V, a + d + (rnd() - 0.5) * 0.4, l * 0.77, w * 0.6)); };
    ramo(384, 490, -Math.PI / 2, 125, 28);
  }, 768);
  cortina(g, -1.38, -0.95, 0.7, 2.3, -0.24, 0xeeeef0, 0); cortina(g, -0.35, 0.2, 0.7, 2.3, -0.24, 0xeeeef0, 0); caixa(g, 1.7, 0.02, 0.02, -0.6, 2.32, -0.24, cromo);
  // aparador do rascunho (não há foto dele): Nossa Senhora, cartões e quadro
  caixa(g, 0.3, 0.035, 1.05, D - 0.16, 0.8, -1.72, tv); [-0.1, 0.1].forEach((a) => [-0.47, 0.47].forEach((b) => caixa(g, 0.03, 0.78, 0.03, D - 0.16 + a, 0.39, -1.72 + b, tv)));
  const ouro = mat(0xb98a45, { metalness: 0.35, roughness: 0.45 }); cone(g, 0.085, 0.022, 0.26, D - 0.16, 0.95, -2.05, mat(0x23345e)); bola(g, D - 0.16, 1.09, -2.05, 0.026, 0.026, 0.026, mat(0x3b241a)); cone(g, 0.02, 0.032, 0.04, D - 0.16, 1.13, -2.05, ouro); caixa(g, 0.07, 0.05, 0.1, D - 0.17, 0.84, -1.7, louca); const qd = caixa(g, 0.02, 0.24, 0.19, D - 0.1, 0.94, -1.38, tv); qd.rotation.z = -0.15;

  // corredor: pendentes de arame
  const arame = (x, y, z, r) => { cone(g, 0.05, 0.05, 0.02, x, T - 0.01, z, preto); caixa(g, 0.008, T - y, 0.008, x, (T + y) / 2, z, preto); const e = new THREE.IcosahedronGeometry(r, 0).toNonIndexed().attributes.position; for (let i = 0; i < e.count; i += 3) for (let k = 0; k < 3; k++) { const a = new THREE.Vector3().fromBufferAttribute(e, i + k), b = new THREE.Vector3().fromBufferAttribute(e, i + ((k + 1) % 3)); if (a.x + a.y * 3 + a.z * 7 > b.x + b.y * 3 + b.z * 7) continue; const h = cone(g, 0.004, 0.004, a.distanceTo(b), x + (a.x + b.x) / 2, y - r + (a.y + b.y) / 2, z + (a.z + b.z) / 2, preto); h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize()); } bola(g, x, y - r, z, 0.035, 0.05, 0.035, luz); };
  [-3.6, -6.4, -9.2].forEach((z) => arame(1.54, 2.62, z, 0.12));

  // QUARTO 1
  cama(g, E + 0.04, -0.06, -3.06, -3.94, 0, "x", m); cama(g, E + 0.04, -0.06, -4.32, -5.68, 0, "x", m);
  const tela = mat(0x8fa3b8, { roughness: 0.2 }), televisor = (x, y, z, s) => { const t = new THREE.Group(); caixa(t, 0.84, 0.5, 0.045, 0, 0, 0.14, preto); caixa(t, 0.79, 0.45, 0.005, 0, 0, 0.165, tela); caixa(t, 0.05, 0.05, 0.13, 0, 0, 0.07, preto); t.rotation.set(0.12, s < 0 ? Math.PI : 0, 0, "YXZ"); t.position.set(x, y, z); assentar(g, t); };
  const espelho = (x, z, s) => { caixa(g, 0.42, 0.98, 0.025, x, 1.3, z + s * 0.015, mat(0x4a2219, { roughness: 0.4 })); caixa(g, 0.35, 0.91, 0.006, x, 1.3, z + s * 0.03, mat(0xbfc6c8, { metalness: 0.2, roughness: 0.08 })); };
  televisor(-0.55, 2.0, ZS - 0.1, -1); espelho(0.4, ZS - 0.1, -1);
  { const x = 0.42, z = ZS - 0.32; caixa(g, 0.56, 0.03, 0.38, x, 0.54, z, tv); caixa(g, 0.5, 0.13, 0.33, x, 0.46, z, tv); caixa(g, 0.48, 0.02, 0.32, x, 0.12, z, tv); [-0.22, 0.22].forEach((a) => [-0.14, 0.14].forEach((b) => cone(g, 0.018, 0.024, 0.4, x + a, 0.2, z + b, tv))); [[-0.1, 0.21], [0.1, 0.21], [0, 0.34]].forEach(([a, y]) => { const r = cone(g, 0.085, 0.085, 0.28, x + a, y, z, manta); r.rotation.x = Math.PI / 2; }); }
  placa(g, 1.0, 0.24, E + 0.006, 1.75, -4.45, Math.PI / 2, letras([["Nada é tão nosso", 0.02, 0.4], ["quanto nossos sonhos", 0.34, 0.8]], 36), 640);
  // janela veneziana do quarto 1 para o jardim
  const veneziana = (x0, y0, x1, y1, z) => { esquadria(g, x0, y0, x1, y1, z, al); for (let y = y0 + 0.08; y < y1 - 0.05; y += 0.075) { const l = caixa(g, x1 - x0 - 0.08, 0.06, 0.012, (x0 + x1) / 2, y, z, al); l.rotation.x = 0.6; } };
  veneziana(...jq, ZQ + 0.03); cortina(g, -1.96, -1.55, 0.35, 2.3, ZQ + 0.2, 0xeceae3, 0); cortina(g, -1.2, -0.82, 0.35, 2.3, ZQ + 0.2, 0xeceae3, 0); caixa(g, 1.25, 0.03, 0.03, -1.38, 2.32, ZQ + 0.2, louca); ventilador(g, -0.5, T, -4.4, louca);

  // BANHEIRO: louças na parede do quarto 1 e do quarto 2, box no fundo com mosaico
  const mos = mosaicoCinza(), xb = JX + 0.1; uvMetro(paredeX(g, xb - 0.01, ZQ, ZB, 0, T, 0.01, [jb], mos), [0.4, 0.4]);
  bloco(g, xb, CX, 0, T, ZQ, ZQ - 0.01, marmParede, AZ); bloco(g, xb, CX, 0, T, ZB + 0.01, ZB, marmParede, AZ); uvMetro(paredeX(g, CX - 0.01, ZQ, ZB, 0, T, 0.01, [[PB[0], 0, PB[1], 2.12]], marmParede), AZ);
  bloco(g, JX + 0.03, JX + 0.04, jb[1], jb[3], jb[0], jb[2], dia); [0, 1, 2, 3].forEach((i) => bloco(g, xb - 0.05, xb - 0.02, jb[1] + i * 0.16, jb[1] + 0.02 + i * 0.16, jb[0], jb[2], al)); [jb[0], jb[2] + 0.02].forEach((z) => bloco(g, xb - 0.05, xb - 0.02, jb[1], jb[3], z, z - 0.02, al));
  const naParede = (x, z, s, f) => { const t = new THREE.Group(); f(t); t.position.set(x, 0, z); t.rotation.y = (-s * Math.PI) / 2; assentar(g, t); };
  naParede(0.33, ZQ - 0.01, -1, (t) => loucas(t, 0, 1, 0, 0, 0, { vaso: false })); naParede(0.38, ZB + 0.01, 1, (t) => loucas(t, 0, 1, 0, 0, 0, { pia: false })); naParede(-0.36, ZB + 0.01, 1, (t) => chuveiro(t, 0, 1, 0, 0));
  bloco(g, -0.035, -0.027, 0.03, 1.92, ZQ - 0.02, ZB + 0.02, mat(0xcfe3e4, { transparent: true, opacity: 0.22, roughness: 0.05 })); const trv = cone(g, 0.035, 0.035, 1.5, -0.03, 1.95, (ZQ + ZB) / 2, al); trv.rotation.x = Math.PI / 2; bloco(g, -0.05, -0.01, 0, 0.03, ZQ, ZB, al); [ZQ - 0.03, -6.75, ZB + 0.03].forEach((z) => caixa(g, 0.025, 1.92, 0.02, -0.03, 0.96, z, al));
  caixa(g, 0.42, 0.03, 0.13, 0.38, 1.5, ZB + 0.08, preto); [0.22, 0.54].forEach((x) => { cone(g, 0.012, 0.018, 0.1, x, 1.56, ZB + 0.08, preto); bola(g, x, 1.64, ZB + 0.08, 0.026, 0.026, 0.026, preto); }); caixa(g, 0.2, 0.28, 0.2, 0.1, 0.14, ZB + 0.14, preto);
  bloco(g, 0.08, 0.72, 0, 0.012, -6.5, -6.86, new THREE.MeshStandardMaterial({ roughness: 1, map: textura(128, 64, (c) => { c.fillStyle = "#e6e4df"; c.fillRect(0, 0, 128, 64); c.fillStyle = "#17171c"; for (let y = 0; y < 16; y++) for (let x = 0; x < 32; x++) if ((x + y) % 2 || x % 5 === 0) c.fillRect(x * 4, y * 4, 4, 3); }) }), [0.64, 0.36]);
  caixa(g, 0.18, 0.5, 0.05, 0.72, 1.05, ZQ - 0.05, m.toalha);

  // QUARTO 2
  cama(g, E + 0.05, -0.6, -8.62, ZC + 0.13, 0, "z", m); cama(g, -0.12, 0.76, -8.62, ZC + 0.13, 0, "z", m);
  const cerej = mat(0x6d3420, { roughness: 0.4 }); caixa(g, 0.4, 0.03, 0.4, -0.36, 0.6, ZC + 0.33, cerej); caixa(g, 0.36, 0.16, 0.36, -0.36, 0.5, ZC + 0.33, cerej); [-0.16, 0.16].forEach((a) => [-0.16, 0.16].forEach((b) => caixa(g, 0.035, 0.58, 0.035, -0.36 + a, 0.29, ZC + 0.33 + b, cerej)));
  caixa(g, 0.72, 0.02, 0.2, -0.36, 1.68, ZC + 0.21, preto); [-0.35, 0.35].forEach((a) => caixa(g, 0.02, 0.16, 0.2, -0.36 + a, 1.61, ZC + 0.21, preto)); caixa(g, 0.7, 0.018, 0.018, -0.36, 1.57, ZC + 0.22, cromo); [-0.23, 0, 0.23].forEach((a) => { const r = cone(g, 0.105, 0.105, 0.26, -0.36 + a, 1.795, ZC + 0.24, manta); r.rotation.x = Math.PI / 2; }); caixa(g, 0.012, 0.014, 0.36, -0.12, 1.47, ZC + 0.24, preto); caixa(g, 0.008, 0.09, 0.008, -0.12, 1.52, ZC + 0.22, cromo);
  placa(g, 0.95, 0.26, E + 0.006, 1.72, -9.1, Math.PI / 2, letras([["os sonhos", 0.06, 0.4], ["não envelhecem", 0.36, 0.82]], 44), 600); espelho(-0.35, ZB - 0.1, -1); televisor(0.3, 2.25, ZB - 0.1, -1); ventilador(g, -0.4, T, -8.9, louca);
  // porta de alumínio do jardim, aberta para dentro do quarto
  const portaAl = (x, z, rot, w) => { const t = new THREE.Group(), v = mat(0xdfe6e8, { transparent: true, opacity: 0.6, roughness: 0.2 }); [0.025, w - 0.025].forEach((a) => caixa(t, 0.05, 2.08, 0.04, a, 1.04, 0, al)); [0.03, 1.0, 1.28, 2.06].forEach((y) => caixa(t, w, 0.05, 0.04, w / 2, y, 0, al)); for (let i = 0; i < 13; i++) { const l = caixa(t, w - 0.1, 0.066, 0.01, w / 2, 0.09 + i * 0.072, 0, al); l.rotation.x = 0.55; } caixa(t, w - 0.1, 0.24, 0.008, w / 2, 1.14, 0, v); [1.42, 1.65, 1.88].forEach((y) => { const l = caixa(t, w - 0.1, 0.2, 0.008, w / 2, y, 0.03, v); l.rotation.x = 0.45; }); caixa(t, 0.1, 0.02, 0.05, w - 0.08, 1.02, 0.04, cromo); t.position.set(x, 0.01, z); t.rotation.y = rot; assentar(g, t); };
  [[pj[0], pj[0] + 0.03], [pj[2] - 0.03, pj[2]]].forEach(([a, b]) => bloco(g, a, b, 0, pj[3], ZB + 0.01, ZB - 0.11, al)); bloco(g, pj[0], pj[2], pj[3] - 0.03, pj[3], ZB + 0.01, ZB - 0.11, al); portaAl(-1.72, ZB - 0.12, 1.5, 0.68);

  // JARDIM DE INVERNO: treliça de madeira com hera e vasos, e a palmeira
  const rip = mat(0x4a2c22, { roughness: 0.75 }); for (let i = 0; i < 15; i++) caixa(g, 0.025, 0.085, 0.98, E + 0.06, 1.6 + i * 0.105, -6.72, rip); [-6.35, -7.08].forEach((z) => caixa(g, 0.035, 1.6, 0.06, E + 0.025, 2.33, z, rip));
  for (let k = 0; k < 6; k++) for (let i = 0; i < 8 + (k % 3); i++) planta(g, E + 0.1, 3.0 - i * 0.155, -6.32 - k * 0.16 + Math.sin(i + k) * 0.03, 0.085, k % 2 ? 0x4f9a45 : 0x6cae5c, 6, 1.4);
  [[2.3, -6.45], [2.2, -6.75], [2.08, -7.05]].forEach(([y, z]) => { vaso(g, E + 0.16, y, z, 0.075, 0x1c1c1f); planta(g, E + 0.16, y + 0.05, z, 0.11, 0x3f9a3a, 40); });
  vaso(g, -1.68, 0.2, -6.28, 0.2, 0x2a211d); [[-0.08, 0.02, 1.15], [0.05, -0.05, 1.35], [0.0, 0.08, 0.95], [0.1, 0.04, 1.2]].forEach(([a, b, h]) => { cone(g, 0.014, 0.02, h - 0.3, -1.68 + a, 0.3 + (h - 0.3) / 2, -6.28 + b, mat(0x5a4632)); planta(g, -1.68 + a, h, -6.28 + b, 0.36, 0x4f8a35, 26, 0.7); });
  cone(g, 0.045, 0.045, 4.2, E + 0.07, 2.1, ZQ - 0.06, mat(0xd8cbb4));

  // COZINHA: parede do fundo em porcelanato, com janela e porta para a área gourmet
  const jc = [-1.08, 1.12, 0.12, 2.12], pc = [1.18, 0, 1.94, 2.15]; uvMetro(parede(g, E, 0, D, T, ZK, 0.1, [jc, pc], marmParede), AZ);
  esquadria(g, ...jc, ZK - 0.06, al); const renda = new THREE.MeshStandardMaterial({ transparent: true, side: THREE.DoubleSide, roughness: 1, map: textura(256, 256, (c) => { c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(0, 0, 256, 256); c.fillStyle = "rgba(255,255,255,.95)"; for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) { c.beginPath(); c.arc(x + 8, y + 8, 5, 0, 7); c.fill(); } }, 4, 3) });
  caixa(g, 1.36, 1.12, 0.006, -0.48, 1.63, ZK + 0.07, renda); caixa(g, 1.4, 0.2, 0.008, -0.48, 2.16, ZK + 0.085, renda); caixa(g, 1.5, 0.02, 0.02, -0.48, 2.26, ZK + 0.08, cromo); [-0.95, -0.65, -0.32, 0.0].forEach((x) => { caixa(g, 0.1, 0.06, 0.004, x, 1.2, ZK + 0.076, mat(0x5b5b60)); bola(g, x + 0.1, 1.19, ZK + 0.076, 0.028, 0.028, 0.004, mat(0xc4281f)); });
  // geladeira, gabinete da pia, lixeira e fogão
  bloco(g, -1.95, -1.33, 0.04, 1.72, ZK + 0.68, ZK + 0.04, louca); bloco(g, -1.95, -1.33, 1.2, 1.21, ZK + 0.685, ZK + 0.68, preto); [[1.26, 1.45], [0.9, 1.15]].forEach(([a, b]) => bloco(g, -1.38, -1.36, a, b, ZK + 0.71, ZK + 0.68, cromo));
  const carv = mat(0x94714d, { roughness: 0.55 }), gx = [-1.24, -0.04]; bloco(g, ...gx, 0.16, 0.86, ZK + 0.5, ZK + 0.02, carv); bloco(g, gx[0] - 0.02, gx[1] + 0.02, 0.86, 0.89, ZK + 0.54, ZK, cromo); [gx[0] + 0.06, -0.64, gx[1] - 0.06].forEach((x) => [0.08, 0.44].forEach((d) => cone(g, 0.022, 0.022, 0.16, x, 0.08, ZK + d, al)));
  [0, 1, 2].forEach((i) => { const a = gx[0] + 0.01 + i * 0.29; bloco(g, a, a + 0.28, 0.18, 0.78, ZK + 0.512, ZK + 0.5, carv); caixa(g, 0.014, 0.2, 0.025, a + (i === 2 ? 0.04 : 0.24), 0.5, ZK + 0.525, cromo); [[0.18, 0.4], [0.42, 0.58], [0.6, 0.78]].forEach(([p, q], k) => k === i && (bloco(g, gx[1] - 0.32, gx[1] - 0.01, p, q, ZK + 0.512, ZK + 0.5, carv), caixa(g, 0.18, 0.014, 0.025, gx[1] - 0.165, q - 0.05, ZK + 0.525, cromo))); });
  bloco(g, -0.78, -0.36, 0.888, 0.893, ZK + 0.44, ZK + 0.12, mat(0x7c8084, { metalness: 0.25, roughness: 0.35 })); caixa(g, 0.02, 0.24, 0.02, -0.57, 1.01, ZK + 0.07, cromo); caixa(g, 0.02, 0.02, 0.17, -0.57, 1.13, ZK + 0.15, cromo); [0, 0.14].forEach((h) => { for (let i = 0; i < 7; i++) caixa(g, 0.008, 0.008, 0.24, -1.17 + i * 0.05, 0.94 + h, ZK + 0.26, preto); }); [-1.19, -0.85].forEach((x) => caixa(g, 0.014, 0.24, 0.26, x, 1.01, ZK + 0.26, preto)); caixa(g, 0.08, 0.12, 0.08, -0.26, 0.95, ZK + 0.12, preto);
  bloco(g, 0.02, 0.2, 0, 0.46, ZK + 0.34, ZK + 0.08, preto); const fx = [0.26, 0.78]; bloco(g, ...fx, 0.05, 0.86, ZK + 0.56, ZK + 0.03, louca); bloco(g, fx[0] + 0.02, fx[1] - 0.02, 0.28, 0.68, ZK + 0.572, ZK + 0.56, mat(0x0f1012, { roughness: 0.12 })); caixa(g, 0.4, 0.03, 0.03, 0.52, 0.66, ZK + 0.6, louca); for (let i = 0; i < 5; i++) { const b = cone(g, 0.02, 0.018, 0.03, fx[0] + 0.08 + i * 0.09, 0.77, ZK + 0.575, louca); b.rotation.x = Math.PI / 2; }
  bloco(g, ...fx, 0.86, 0.875, ZK + 0.57, ZK + 0.03, cromo); [[0.39, 0.17], [0.65, 0.17], [0.39, 0.42], [0.65, 0.42]].forEach(([x, d]) => { cone(g, 0.045, 0.045, 0.02, x, 0.885, ZK + d, louca); caixa(g, 0.2, 0.01, 0.01, x, 0.91, ZK + d, preto); caixa(g, 0.01, 0.01, 0.2, x, 0.91, ZK + d, preto); });
  const passadeira = new THREE.MeshStandardMaterial({ roughness: 1, map: textura(512, 200, (c) => { c.fillStyle = "#a08d68"; c.fillRect(0, 0, 512, 200); c.fillStyle = "#17171a"; c.fillRect(0, 160, 512, 40); c.lineWidth = 6; c.strokeStyle = "#17171a"; c.strokeRect(3, 3, 506, 194); c.fillStyle = "#b8a57e"; for (let x = 12; x < 512; x += 20) [170, 188].forEach((y) => { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }); c.fillStyle = "#221d1a"; [70, 190, 310, 430].forEach((x) => { c.beginPath(); c.arc(x, 78, 30, Math.PI, 0); c.fill(); c.fillRect(x - 22, 86, 44, 34); }); }) });
  caixa(g, 1.2, 0.012, 0.44, -0.64, 0.007, ZK + 0.82, passadeira); caixa(g, 0.62, 0.012, 0.42, 1.55, 0.007, ZK - 0.42, passadeira);
  // armário, suporte com galão de água e micro-ondas, na parede da esquerda
  const nog = mat(0x5d3a26, { roughness: 0.5 }), creme = mat(0xcfc7ba, { roughness: 0.4 }), az0 = -11.42, L = 1.2, ax = E + 0.02; bloco(g, ax, ax + 0.03, 0.14, 1.88, az0, az0 - L, nog); bloco(g, ax, ax + 0.4, 0.14, 0.86, az0, az0 - L, nog); bloco(g, ax, ax + 0.43, 0.86, 0.89, az0 + 0.01, az0 - L - 0.01, nog); bloco(g, ax, ax + 0.3, 1.2, 1.88, az0, az0 - L, nog); bloco(g, ax, ax + 0.3, 0.89, 1.2, az0, az0 - 0.02, nog); bloco(g, ax, ax + 0.3, 0.89, 1.2, az0 - L + 0.02, az0 - L, nog);
  for (let i = 0; i < 4; i++) { const a = az0 - 0.01 - (i * L) / 4, b = a - L / 4 + 0.015, meia = i < 2; bloco(g, ax + 0.4, ax + 0.412, 0.16, meia ? 0.64 : 0.84, a, b, creme); bloco(g, ax + 0.412, ax + 0.43, meia ? 0.59 : 0.79, meia ? 0.62 : 0.82, a - 0.03, b + 0.03, cerej); bloco(g, ax + 0.3, ax + 0.312, meia ? 1.4 : 1.22, 1.87, a, b, creme); bloco(g, ax + 0.312, ax + 0.33, meia ? 1.42 : 1.24, meia ? 1.45 : 1.27, a - 0.03, b + 0.03, cerej); if (i < 5) cone(g, 0.032, 0.028, 0.08, ax + 0.2, 1.26, az0 - 0.08 - i * 0.12, mat(0xdfe8ea, { transparent: true, opacity: 0.6 })); }
  cone(g, 0.07, 0.07, 0.24, ax + 0.24, 1.01, az0 - 0.56, preto); bola(g, ax + 0.22, 0.93, az0 - 0.22, 0.13, 0.05, 0.1, preto); cone(g, 0.075, 0.05, 0.2, ax + 0.24, 0.99, az0 - 1.05, louca); [0.78, 0.88].forEach((d, i) => cone(g, 0.022, 0.028, 0.06, ax + 0.34, 0.92, az0 - d, i ? preto : louca)); caixa(g, 0.012, 0.2, 0.17, ax + 0.045, 1.04, az0 - 0.85, preto);
  const pz = -11.0; [0.42, 0.88].forEach((y) => caixa(g, 0.46, 0.03, 0.56, E + 0.27, y, pz, mat(0x857565, { roughness: 0.4 }))); [-0.2, 0.2].forEach((a) => [-0.25, 0.25].forEach((b) => caixa(g, 0.022, 0.88, 0.022, E + 0.27 + a, 0.44, pz + b, preto))); caixa(g, 0.36, 0.28, 0.46, E + 0.27, 0.58, pz, mat(0xe9e4cf)); bloco(g, E + 0.45, E + 0.455, 0.49, 0.67, pz + 0.18, pz - 0.08, preto);
  caixa(g, 0.32, 0.4, 0.3, E + 0.27, 1.1, pz, louca); caixa(g, 0.01, 0.22, 0.2, E + 0.435, 1.17, pz, mat(0x7d8085)); const agua = mat(0x2f5fc0, { transparent: true, opacity: 0.85, roughness: 0.15 }); cone(g, 0.135, 0.135, 0.32, E + 0.27, 1.5, pz, agua); cone(g, 0.135, 0.06, 0.05, E + 0.27, 1.685, pz, agua);
  // mesa de vidro com passadeira de renda e seis cadeiras
  const mx = -0.3, mz = -11.85, nogm = mat(0x6a412a, { roughness: 0.45 }), pano = new THREE.MeshStandardMaterial({ roughness: 1, map: textura(256, 256, (c) => { c.fillStyle = "#4a3a31"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#a59580"; c.lineWidth = 4; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) for (let r = 8; r < 44; r += 11) { c.beginPath(); c.ellipse(43 + x * 85, 43 + y * 85, r * 0.75, r, 0, 0, 7); c.stroke(); } }) });
  caixa(g, 1.45, 0.014, 0.8, mx, 0.77, mz, mat(0xb9cdca, { transparent: true, opacity: 0.45, roughness: 0.05 })); [-0.42, 0.42].forEach((a) => caixa(g, 0.06, 0.74, 0.5, mx + a, 0.38, mz, nogm)); caixa(g, 0.84, 0.1, 0.05, mx, 0.68, mz, nogm); caixa(g, 1.48, 0.005, 0.36, mx, 0.781, mz, renda); [-0.742, 0.742].forEach((a) => caixa(g, 0.005, 0.2, 0.36, mx + a, 0.68, mz, renda)); cone(g, 0.05, 0.03, 0.05, mx, 0.81, mz, louca); caixa(g, 0.2, 0.02, 0.2, mx, 0.84, mz, louca);
  const cadeira = (x, z, rot) => { const t = new THREE.Group(); caixa(t, 0.42, 0.07, 0.42, 0, 0.45, 0, pano); [-0.18, 0.18].forEach((a) => { caixa(t, 0.04, 0.43, 0.045, a, 0.21, 0.18, nogm); const p = caixa(t, 0.04, 1.0, 0.045, a, 0.5, -0.2, nogm); p.rotation.x = -0.09; }); const e = caixa(t, 0.36, 0.24, 0.035, 0, 0.62, -0.21, pano), f = caixa(t, 0.4, 0.28, 0.03, 0, 0.88, -0.235, nogm); e.rotation.x = f.rotation.x = -0.09; t.position.set(x, 0, z); t.rotation.y = rot; assentar(g, t); };
  [-0.32, 0.26].forEach((a) => { cadeira(mx + a, mz + 0.52, Math.PI); cadeira(mx + a, mz - 0.5, 0); }); cadeira(mx - 0.88, mz, Math.PI / 2); cadeira(mx + 0.88, mz, -Math.PI / 2);
  cone(g, 0.09, 0.09, 0.03, 0, T - 0.02, -12.0, louca); [0.4, 1.9, 3.5, 5.1].forEach((a) => { const b = caixa(g, 0.3, 0.015, 0.015, Math.cos(a) * 0.17, T - 0.07, -12 - Math.sin(a) * 0.17, louca); b.rotation.y = a; bola(g, Math.cos(a) * 0.34, T - 0.1, -12 - Math.sin(a) * 0.34, 0.04, 0.04, 0.04, luz); });
}

// área gourmet nos fundos: parte coberta, parte a céu aberto
export function gourmetRecanto1(g) {
  const areia = mat(0xb9976b, { roughness: 1 }), teto = mat(0xf3f1ec), preto = mat(0x17171a, { roughness: 0.5 }), louca = mat(0xf5f4f0, { roughness: 0.25 }), aco = mat(0xb8bbbe, { metalness: 0.3, roughness: 0.3 }), al = mat(0xc6c8ca, { roughness: 0.35 });
  const pedra = tijolo(["#8b6552", "#7a4f3f", "#a88d78", "#a9a4a0", "#b59f80", "#6b4033", "#94796a"], "#8d8175"), verm = tijolo(["#8c2015", "#94271a", "#841c12"], "#d8cfc5"), PD = [0.95, 0.95], TJ = [0.7, 0.7];
  const z0 = ZK - 0.1, H = 2.65, piso = new THREE.MeshStandardMaterial({ map: ladrilho("#cfd0d2", "#8b8c90", 2), roughness: 0.35 });
  bloco(g, E, D, -0.1, -0.005, z0, ZF, piso, [0.62, 0.62]);
  const jc = [-1.08, 1.12, 0.12, 2.12], pc = [1.18, 0, 1.94, 2.15], face = (y0, y1, m) => uvMetro(parede(g, E, y0, D, y1, z0, 0.03, [jc, pc].map(([a, b, c, d]) => [a, Math.max(b, y0), c, Math.min(d, y1)]).filter((f) => f[3] - f[1] > 0.001), m), PD);
  face(0, 1.9, pedra); parede(g, E, 1.9, D, 3.4, z0, 0.03, [[jc[0], 1.901, jc[2], jc[3]], [pc[0], 1.901, pc[2], pc[3]]], areia);
  for (let i = 0; i < 10; i++) caixa(g, 0.014, 1.0, 0.014, jc[0] + 0.06 + i * 0.12, 1.62, z0 - 0.05, louca); caixa(g, 1.2, 0.02, 0.014, -0.48, 1.7, z0 - 0.05, louca);
  // laterais e fundo: tijolinho até 1,9 m e textura areia em cima
  [[E - 0.02, E], [D, D + 0.02]].forEach(([a, b]) => { bloco(g, a, b, 0, 1.9, z0, ZF, pedra, PD); bloco(g, a, b, 1.9, 3.2, z0, -15.2, areia); bloco(g, a, b, 1.9, H, -15.2, ZF, areia); bloco(g, a - 0.03, b + 0.03, H, H + 0.03, -15.2, ZF, louca); });
  bloco(g, E, D, 0, 1.9, ZF, ZF - 0.02, pedra, PD); bloco(g, E, D, 1.9, H, ZF, ZF - 0.02, areia); bloco(g, E, D, H, H + 0.03, ZF + 0.03, ZF - 0.05, louca);
  bloco(g, E, D, 3.2, 3.3, z0, -15.2, teto); bloco(g, E, D, 2.95, 3.25, -15.1, -15.25, teto);
  // porta de alumínio da cozinha, aberta para fora e encostada na parede da direita
  { const w = 0.72, x = D - 0.05; [z0 - 0.06, z0 - w].forEach((z) => caixa(g, 0.04, 2.08, 0.05, x, 1.05, z, al)); [0.04, 1.02, 1.3, 2.08].forEach((y) => caixa(g, 0.04, 0.05, w, x, y, z0 - 0.02 - w / 2, al)); for (let i = 0; i < 13; i++) { const l = caixa(g, 0.01, 0.066, w - 0.1, x, 0.1 + i * 0.072, z0 - 0.02 - w / 2, al); l.rotation.z = 0.55; } caixa(g, 0.01, 0.72, w - 0.1, x, 1.68, z0 - 0.02 - w / 2, mat(0xdfe6e8, { roughness: 0.2 })); }

  // CHURRASQUEIRA no canto direito do fundo
  { const x0 = 1.14, x1 = 1.86, a = -16.42, b = ZF + 0.02, c = (x0 + x1) / 2; [[x0, x0 + 0.1], [x1 - 0.1, x1]].forEach(([p, q]) => bloco(g, p, q, 0, 0.55, a, b, verm, TJ)); bloco(g, x0, x1, 0.55, 0.95, a, b, verm, TJ); bloco(g, c - 0.17, c + 0.17, 0.56, 0.65, a + 0.012, a, aco); caixa(g, 0.14, 0.02, 0.03, c, 0.61, a + 0.025, aco);
    bloco(g, x0, x0 + 0.06, 0.95, 1.5, a, b, verm, TJ); bloco(g, x1 - 0.06, x1, 0.95, 1.5, a, b, verm, TJ); bloco(g, x0 + 0.06, x1 - 0.06, 0.95, 1.5, b + 0.05, b, mat(0x8d8a80)); [[0.95, 0.985], [1.47, 1.5]].forEach(([p, q]) => bloco(g, x0, x1, p, q, a + 0.012, a - 0.02, aco)); [x0 + 0.02, x1 - 0.02].forEach((x) => bloco(g, x - 0.02, x + 0.02, 0.95, 1.5, a + 0.012, a, aco));
    [1.08, 1.36].forEach((y) => { for (let i = 0; i < 9; i++) caixa(g, x1 - x0 - 0.14, 0.008, 0.008, c, y, a - 0.06 - i * 0.055, aco); }); [x0 + 0.05, x1 - 0.05].forEach((x) => { const e = cone(g, 0.02, 0.02, 0.14, x, 1.08, a + 0.07, aco); e.rotation.x = Math.PI / 2; });
    const r = Math.SQRT1_2, t = new THREE.CylinderGeometry(0.15 / r, 0.36 / r, 0.56, 4, 1); t.rotateY(Math.PI / 4); const uv = t.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3.6, uv.getY(i) * 0.85); const ch = new THREE.Mesh(t, verm); ch.position.set(c, 1.78, (a + b) / 2); ch.scale.z = 0.92; ch.castShadow = true; g.add(ch);
    bloco(g, c - 0.15, c + 0.15, 2.05, 2.32, (a + b) / 2 + 0.14, (a + b) / 2 - 0.14, verm, TJ); bloco(g, c - 0.27, c + 0.27, 2.34, 2.38, (a + b) / 2 + 0.24, (a + b) / 2 - 0.24, mat(0xc4c1ba)); }
  placa(g, 0.26, 0.3, 0.86, 1.72, ZF + 0.012, 0, (c, w, h) => { c.fillStyle = "#17171a"; [0.04, 0.37, 0.69].forEach((y) => c.fillRect(8, y * h, w - 16, h * 0.29)); c.textAlign = "center"; c.fillStyle = "#fff"; c.font = "italic 74px Georgia"; c.fillText("Cantinho do", w / 2, h * 0.24); c.fillStyle = "#e2362d"; c.font = "bold 70px sans-serif"; c.fillText("CHURRASCO", w / 2, h * 0.56); });
  // três banquetas encostadas no fundo, como nas fotos
  [-1.25, -0.5, 0.3].forEach((x) => { const z = ZF + 0.28; caixa(g, 0.36, 0.05, 0.34, x, 0.74, z, preto); [-0.17, 0.17].forEach((a) => { caixa(g, 0.02, 0.72, 0.02, x + a, 0.36, z + 0.16, preto); caixa(g, 0.02, 0.96, 0.02, x + a, 0.48, z - 0.16, preto); caixa(g, 0.02, 0.02, 0.32, x + a, 0.03, z, preto); }); caixa(g, 0.36, 0.02, 0.02, x, 0.95, z - 0.16, preto); [0.16, -0.16].forEach((d) => caixa(g, 0.34, 0.02, 0.02, x, 0.26, z + d, preto)); });

  // mesa preta com quatro cadeiras vazadas
  const mx = -0.35, mz = -15.3, vaz = new THREE.MeshStandardMaterial({ color: 0x1b1b1e, roughness: 0.45, side: THREE.DoubleSide, transparent: false, alphaTest: 0.5, map: textura(256, 256, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 256, 256); c.globalCompositeOperation = "destination-out"; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) { c.beginPath(); c.ellipse(20 + x * 36 + (y % 2) * 12, 20 + y * 36, 13, 11 + rnd() * 4, rnd() * 3, 0, 7); c.fill(); } }) });
  caixa(g, 0.7, 0.03, 0.7, mx, 0.74, mz, preto); [-0.3, 0.3].forEach((d) => [-1, 1].forEach((s) => { const p = caixa(g, 0.022, 0.9, 0.022, mx + d, 0.36, mz, preto); p.rotation.x = s * 0.6; })); caixa(g, 0.18, 0.07, 0.12, mx, 0.79, mz, preto);
  const cadeira = (x, z, rot) => { const t = new THREE.Group(); const as = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.42), vaz); as.rotation.x = -Math.PI / 2; as.position.set(0, 0.45, 0); as.castShadow = true; t.add(as); const e = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.32, 0.4, 14, 1, true, Math.PI - 0.72, 1.44), vaz); e.position.set(0, 0.67, 0.1); e.castShadow = true; t.add(e); [[-0.2, 0.19], [0.2, 0.19], [-0.19, -0.2], [0.19, -0.2]].forEach(([a, b]) => { const p = cone(t, 0.024, 0.02, 0.45, a, 0.225, b, preto); p.rotation.set(-b * 0.5, 0, a * 0.4); }); [[0, 0.21, 0.44, 0.02], [0, -0.21, 0.42, 0.02], [-0.22, 0, 0.02, 0.42], [0.22, 0, 0.02, 0.42]].forEach(([a, b, w, d]) => caixa(t, w, 0.03, d, a, 0.445, b, preto)); t.position.set(x, 0, z); t.rotation.y = rot; assentar(g, t); };
  cadeira(mx, mz - 0.62, 0); cadeira(mx, mz + 0.62, Math.PI); cadeira(mx - 0.62, mz, Math.PI / 2); cadeira(mx + 0.62, mz, -Math.PI / 2);
  // tanquinho, lixeira, varal e vassouras no canto esquerdo
  bloco(g, E + 0.02, E + 0.5, 0.62, 0.86, z0 - 0.08, z0 - 0.62, louca); bloco(g, E + 0.07, E + 0.44, 0.855, 0.865, z0 - 0.13, z0 - 0.55, mat(0xd8d6cf)); cone(g, 0.09, 0.12, 0.62, E + 0.25, 0.31, z0 - 0.33, louca); caixa(g, 0.1, 0.03, 0.03, E + 0.06, 1.05, z0 - 0.33, aco); cone(g, 0.15, 0.19, 0.46, E + 0.27, 0.23, z0 - 0.86, mat(0x2b2f33));
  [[0.75, 0x9aa0a2], [0.95, 0x9aa0a2], [1.12, 0x17171a]].forEach(([d, c]) => { const v = cone(g, 0.012, 0.012, 1.35, E + 0.1, 1.05, z0 - d, mat(c)); v.rotation.z = 0.06; caixa(g, 0.03, 0.1, 0.03, E + 0.07, 1.74, z0 - d, mat(0x86b52b)); }); caixa(g, 0.03, 0.03, 0.6, E + 0.03, 1.66, z0 - 0.95, preto);
}
// posição e força das luzes do Recanto 1
export const LUZES_R1 = [[-0.25, 2.5, 1.5, 7], [-0.2, 2.8, -1.6, 6], [1.54, 2.35, -3.6, 2.4], [1.54, 2.35, -6.4, 2.4], [1.54, 2.35, -9.2, 2.4], [-0.5, 2.6, -4.4, 5], [0.3, 2.8, -6.7, 3.2], [-1.35, 3.6, -6.7, 4], [-0.4, 2.6, -8.9, 5], [0, 2.75, -12.0, 7], [0.2, 2.8, -14.4, 4], [0.3, 3.2, -16.0, 4]];
