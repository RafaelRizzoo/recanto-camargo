// Recanto 1, térreo, a partir do rascunho de Rizzo (sem cotas) e das fotos de 2026-12-22.
// Medidas estimadas. A profundidade usa outra escala, porque no rascunho os cômodos estão achatados em relação às fotos.
import * as THREE from "three";
import { mat, malha, caixa, parede, paredeX, uvMetro, textura, planta, vaso, cortina, esquadria, rnd, bloco, cone, bola, torno, tubo, superficie, hera, rafia, grupo, placa, acesa } from "./pecas.js";
import { marmoreNovo, ceramica, tijolos } from "./acabamento.js";
import { loucas, chuveiro, mosaicoCinza, lixeira, vidroBox } from "./banheiro.js";
import * as V from "./moveis.js";

const { M } = V, PI = Math.PI;
// quarto 1 aumentado a pedido de Rizzo: 90 cm a mais no comprimento e 25 cm a mais na largura
const E = -2.25, D = 2, T = 3.2, CX = 0.97; // paredes de fora, teto e parede do corredor
export const Z1 = { sala: -2.86, quarto1: -6.82, banheiro: -8.36, quarto2: -11.44, cozinha: -14.54, gourmet: -18.0 };
const ZS = Z1.sala, ZQ = Z1.quarto1, ZB = Z1.banheiro, ZC = Z1.quarto2, ZK = Z1.cozinha, ZF = Z1.gourmet, ZT = ZK - 1.56; // ZT: onde acaba o telhado da área gourmet
const JX = -0.75, P1 = [-4.2, -4.98], PB = [ZQ - 0.13, ZQ - 0.78], P2 = [ZB - 0.29, ZB - 1.04]; // divisa do jardim e portas do corredor

export const marmore = () => marmoreNovo("piso", [0.945, 0.94, 0.93], [0.46, 0.46, 0.5], 0.92);
const letras = (linhas, tam) => (c, w, h) => { c.fillStyle = "#17171a"; c.font = `italic ${tam}px "Segoe Script","Brush Script MT",cursive`; linhas.forEach(([t, x, y]) => c.fillText(t, x * w, y * h)); };
const ouAl = () => mat(0xbfc2c5, { metalness: 0.7, roughness: 0.42 });

export function interiorRecanto1(g) {
  const branco = mat(0xf1f1f0, { roughness: 0.55 }), areia = mat(0xc9c8c2), teto = mat(0xf5f5f4), marm = marmore(), marmParede = marmoreNovo("parede", [0.87, 0.875, 0.87], [0.4, 0.41, 0.44], 0.9), PM = [1.5, 1.5], AZ = [1.7, 1.1];
  const esc = mat(0x2e1712, { roughness: 0.28, tipo: "madeira" }), tv = mat(0x2b1510, { roughness: 0.3, tipo: "madeira" }), preto = M.preto(), louca = M.plastico(), al = ouAl(), cromo = M.cromo(), manta = M.manta(), dia = acesa(0xe8eef6, 1.3);

  // piso, forro (o jardim de inverno é aberto) e paredes de fora
  bloco(g, E, D, -0.1, 0, -0.16, ZK - 0.16, marm, PM);
  bloco(g, E, D, T, T + 0.12, -0.16, ZQ, teto); bloco(g, JX, D, T, T + 0.12, ZQ, ZB, teto); bloco(g, E, D, T, T + 0.12, ZB, ZK, teto);
  bloco(g, D, D + 0.02, 0, T, 0, ZK, branco); bloco(g, E - 0.02, E, 0, T, 0, ZS, branco); bloco(g, E - 0.02, E, 0, T, ZS, ZQ, areia); bloco(g, E - 0.02, E, 0, 4.2, ZQ, ZB, branco); bloco(g, E - 0.02, E, 0, T, ZB, ZC, areia); bloco(g, E - 0.02, E, 0, T, ZC, ZK, branco);
  // casca grossa por fora: impede que a luz passe pelas quinas
  bloco(g, E - 0.3, E - 0.02, -0.1, 4.2, 0, ZK, branco); bloco(g, D + 0.02, D + 0.3, -0.1, 3.5, -0.17, ZK, branco); bloco(g, E - 0.3, D + 0.3, T + 0.12, T + 0.3, -0.17, ZQ, teto); bloco(g, JX, D + 0.3, T + 0.12, T + 0.3, ZQ, ZB, teto); bloco(g, E - 0.3, D + 0.3, T + 0.12, T + 0.3, ZB, ZK, teto);
  parede(g, E, 0, D, T, -0.165, 0.01, [[0.92, 0, 1.86, 2.15], [-1.4, 1.08, 0.1, 2.13]], branco);
  // paredes entre os cômodos: branco do lado da sala e da cozinha, areia nos quartos
  bloco(g, E, CX + 0.1, 0, T, ZS, ZS - 0.09, branco); bloco(g, E, CX, 0, T, ZS - 0.09, ZS - 0.1, areia);
  const jq = [-1.95, 1.0, -1.0, 2.1], pj = [-1.8, 0, -1.02, 2.12];
  parede(g, E, 0, CX, T, ZQ + 0.1, 0.05, [jq], areia); parede(g, E, 0, JX, 4.2, ZQ + 0.05, 0.05, [jq], branco); bloco(g, JX, CX, 0, T, ZQ + 0.05, ZQ, branco);
  parede(g, E, 0, JX, 4.2, ZB, 0.05, [pj], branco); bloco(g, JX, CX, 0, T, ZB, ZB - 0.05, branco); parede(g, E, 0, CX, T, ZB - 0.05, 0.05, [pj], areia);
  bloco(g, E, CX, 0, T, ZC + 0.1, ZC + 0.09, areia); bloco(g, E, CX + 0.1, 0, T, ZC + 0.09, ZC, branco);
  paredeX(g, CX, ZS, ZC, 0, T, 0.1, [P1, PB, P2].map(([a, b]) => [a, 0, b, 2.12]), branco);
  paredeX(g, CX - 0.01, ZS - 0.1, ZQ + 0.1, 0, T, 0.01, [[P1[0], 0, P1[1], 2.12]], areia); paredeX(g, CX - 0.01, ZB - 0.1, ZC + 0.1, 0, T, 0.01, [[P2[0], 0, P2[1], 2.12]], areia);
  const jb = [ZQ - 0.53, 1.55, ZQ - 1.03, 2.05]; paredeX(g, JX, ZQ, ZB, 0, 4.2, 0.09, [jb], branco); bloco(g, JX, JX + 0.05, T, 4.2, ZQ, ZB, branco);
  // rodapés de porcelanato
  const rod = mat(0xdddcda, { roughness: 0.25 });
  bloco(g, D - 0.012, D, 0, 0.1, -0.2, ZK, rod); bloco(g, E, CX + 0.1, 0, 0.1, ZS + 0.012, ZS, rod); bloco(g, E, E + 0.012, 0, 0.1, -0.2, ZK, rod); bloco(g, E, CX + 0.1, 0, 0.1, ZC, ZC - 0.012, rod); bloco(g, E, CX, 0, 0.1, ZS - 0.1, ZS - 0.112, rod); bloco(g, E, CX, 0, 0.1, ZC + 0.112, ZC + 0.1, rod); bloco(g, E, CX, 0, 0.1, ZQ + 0.112, ZQ + 0.1, rod);
  [[ZS, P1[0]], [P1[1], PB[0]], [PB[1], P2[0]], [P2[1], ZC]].forEach(([a, b]) => { bloco(g, CX + 0.1, CX + 0.112, 0, 0.1, a, b, rod); });

  // portas de correr dos quartos e do banheiro (fotos): folha por dentro, com trilho
  [[P1, 1], [PB, -1], [P2, -1]].forEach(([[a, b], s]) => {
    [[a + 0.05, a - 0.03], [b + 0.03, b - 0.05]].forEach(([p, q]) => bloco(g, CX - 0.02, CX + 0.12, 0, 2.14, p, q, esc)); bloco(g, CX - 0.02, CX + 0.12, 2.09, 2.16, a + 0.05, b - 0.05, esc);
    const w = a - b, c = s > 0 ? a + w / 2 : b - w / 2, k = s > 0 ? a : b; caixa(g, 0.04, 2.12, w, CX - 0.05, 1.07, c, esc); caixa(g, 0.008, 0.05, w * 2 + 0.05, CX - 0.075, 2.2, k, M.ferro());
    [-0.27, 0.27].forEach((d) => { const r = cone(g, 0.035, 0.035, 0.016, CX - 0.088, 2.225, c + d, M.ferro()); r.rotation.z = PI / 2; caixa(g, 0.006, 0.16, 0.03, CX - 0.09, 2.13, c + d, M.ferro()); });
    tubo(g, [[CX - 0.07, 1.2, k + s * 0.07], [CX - 0.1, 1.19, k + s * 0.07], [CX - 0.1, 1.01, k + s * 0.07], [CX - 0.07, 1.0, k + s * 0.07]], 0.008, cromo);
  });

  // SALA: volume da escada na esquerda, com a parede cinza de tijolinho embaixo dele
  const xe = -1.4, perfil = new THREE.Shape(); [[0.166, 0], [0.42, 0], [2.4, 2.3], [2.86, 2.3], [2.86, T], [0.166, T]].forEach(([z, y], i) => (i ? perfil.lineTo(z, y) : perfil.moveTo(z, y)));
  malha(g, new THREE.ExtrudeGeometry(perfil, { depth: xe - E, bevelEnabled: false }), branco, E).rotation.y = PI / 2;
  bloco(g, E, E + 0.015, 0.1, 2.4, -0.4, ZS, tijolos(["#666c70", "#6f757a", "#5f6569", "#757b80"], "#4d5154", { relevo: 0.012 }), [0.95, 0.72]);
  const passaro = (c, x, y, k, r) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); c.beginPath(); c.moveTo(-40, 20); c.quadraticCurveTo(-5, 25, 12, 0); c.quadraticCurveTo(22, -14, 34, -8); c.lineTo(46, -4); c.lineTo(32, 2); c.quadraticCurveTo(20, 28, -40, 20); c.moveTo(4, 8); c.quadraticCurveTo(-10, -22, -34, -34); c.quadraticCurveTo(-26, -4, -6, 12); c.stroke(); c.restore(); };
  placa(g, 1.7, 1.5, xe + 0.006, 2.18, -1.08, PI / 2, (c, w, h) => { c.strokeStyle = "#17171a"; c.lineWidth = 5; passaro(c, w * 0.12, h * 0.72, 1.6, 0.1); passaro(c, w * 0.3, h * 0.42, 1.6, 0.2); passaro(c, w * 0.58, h * 0.2, 1.8, -0.9); passaro(c, w * 0.9, h * 0.24, 1.6, -0.1); c.fillStyle = "#17171a"; c.translate(w * 0.42, h * 0.7); c.rotate(-0.5); c.font = "italic 74px 'Segoe Script',cursive"; c.fillText("aconchego", 0, 0); }, 1024);
  grupo(g, E + 0.02, 1.45, -2.12, PI / 2, (t) => V.tv(t, 0.86, { tela: "menu", z: 0.1 }));
  grupo(g, E + 0.32, 0, -1.75, PI / 2, (t) => { V.mesaTorneada(t, 0.8, 0.42, 0.48, tv, { curva: true }); torno(t, [[0, 0], [0.028, 0], [0.036, 0.04], [0.02, 0.1], [0.028, 0.13], [0.024, 0.128]], -0.26, 0.48, 0, M.louca()); caixa(t, 0.16, 0.02, 0.045, 0.24, 0.49, 0.1, preto); }); vaso(g, E + 0.34, 0.53, -1.75, 0.052, 0x5a3324, "barro"); planta(g, E + 0.34, 0.55, -1.75, 0.13, 0x3f8a3a, 30, 0.4);
  // dois pendentes de macramê com hera
  const corda = mat(0xb98a55, { roughness: 1, tipo: "estopa" });
  [[-1.86, 2.0, 0.12, 1.0], [-1.52, 1.78, 0.085, 0.5]].forEach(([x, y, r, c]) => { malha(g, new THREE.TorusGeometry(r, 0.009, 10, 40), corda, x, y, ZS + 0.05); tubo(g, [[x, y + r, ZS + 0.05], [x, y + r + 0.12, ZS + 0.02]], 0.004, corda); for (let i = -4; i <= 4; i++) { const a = i * 0.022; tubo(g, [[x + a, y - Math.sqrt(Math.max(0, r * r - a * a)), ZS + 0.05], [x + a * 1.1, y - r - 0.09 - (4 - Math.abs(i)) * 0.018, ZS + 0.045]], 0.0035, corda); } [-0.06, -0.02, 0.03, 0.07].forEach((d, i) => hera(g, x + d, y - r * 0.8, ZS + 0.07, c * (0.7 + ((i * 7) % 4) * 0.12), 0, 1, i % 2 ? 0x4c8c40 : 0x5fa04c, 0.062, 0.8)); planta(g, x, y - r + 0.02, ZS + 0.09, 0.1, 0x4c8c40, 16, 0.9); });
  // sofás-cama e tapete
  const bege = mat(0xcbad88, { roughness: 1, tipo: "estopa", side: THREE.DoubleSide }), marinho = mat(0x232b37, { roughness: 1, tipo: "tecido", side: THREE.DoubleSide }), cinzaA = mat(0x55585e, { roughness: 1, tipo: "estopa", side: THREE.DoubleSide }), clarA = mat(0xb9babb, { roughness: 1, tipo: "estopa", side: THREE.DoubleSide }), palha = mat(0xcfbfa6, { roughness: 1, tipo: "estopa", side: THREE.DoubleSide });
  grupo(g, -0.2, 0, ZS + 0.02, 0, (t) => V.sofaCama(t, 1.74, { base: mat(0x43281e, { roughness: 0.8, tipo: "couro" }), capa: { m: bege, barra: 0.13 }, almofadas: [[-0.46, palha, 0.42, 0.08], [-0.02, bege, 0.4, -0.1], [0.5, palha, 0.4, 0.06]] }));
  grupo(g, -0.38, 0, -0.2, PI, (t) => V.sofaCama(t, 1.82, { base: mat(0x4a3a34, { roughness: 0.8, tipo: "couro" }), capa: { m: marinho, barra: 0.2 }, almofadas: [[-0.52, cinzaA, 0.42, 0.12], [-0.1, clarA, 0.4, -0.08], [0.55, cinzaA, 0.42, -0.1]] }));
  V.felpudo(g, -1.08, 0.7, -1.13, -1.98, 0, 0.032, 0x4a4e57);
  { const p = malha(g, new THREE.PlaneGeometry(1.14, 0.742), new THREE.MeshStandardMaterial({ map: V.arvoreTripla(), transparent: true, alphaTest: 0.3, roughness: 0.6 }), -0.12, 1.76, ZS + 0.014); p.castShadow = true; }
  cortina(g, -1.4, -0.92, 0.62, 2.3, -0.27, 0xeeeef0, 0); cortina(g, -0.35, 0.22, 0.62, 2.3, -0.27, 0xeeeef0, 0); { const v = cone(g, 0.011, 0.011, 1.75, -0.6, 2.32, -0.27, cromo); v.rotation.z = PI / 2; [-1.47, 0.27].forEach((x) => bola(g, x, 2.32, -0.27, 0.022, 0.022, 0.022, cromo)); }
  // aparador do rascunho (não há foto dele): Nossa Senhora, cartões e quadro
  grupo(g, D - 0.18, 0, -1.72, -PI / 2, (t) => { V.mesaTorneada(t, 1.05, 0.31, 0.82, tv, { gav: 0.09 }); torno(t, [[0, 0], [0.13, 0], [0.135, 0.004], [0, 0.005]], 0.3, 0.82, 0, V.renda(), 32); caixa(t, 0.1, 0.05, 0.07, 0, 0.845, 0.02, M.louca()); });
  V.santa(g, D - 0.18, 0.825, -2.02, 0.85); grupo(g, D - 0.1, 0.955, -1.36, -PI / 2, (t) => V.quadroMoldura(t, 0.16, 0.21, textura(160, 210, (c, w, h) => { c.fillStyle = "#f3ead8"; c.fillRect(0, 0, w, h); c.fillStyle = "#3a2a20"; c.font = "italic 26px Georgia"; c.textAlign = "center"; ["Seja", "bem-vindo"].forEach((s, i) => c.fillText(s, w / 2, 96 + i * 34)); }), tv));
  V.tomada(g, D - 0.001, 1.12, -0.42, -PI / 2); V.tomada(g, E + 0.016, 0.38, -2.5, PI / 2);

  // corredor: pendentes de arame
  const arame = (x, y, z, r) => { torno(g, [[0, 0], [0.05, 0.002], [0.05, 0.022], [0, 0.024]], x, T - 0.024, z, preto); cone(g, 0.003, 0.003, T - y, x, (T + y) / 2, z, preto); torno(g, [[0, 0], [0.018, 0], [0.018, 0.045], [0.006, 0.055]], x, y - r + 0.03, z, preto, 16); const e = new THREE.IcosahedronGeometry(r, 0).toNonIndexed().attributes.position; for (let i = 0; i < e.count; i += 3) for (let k = 0; k < 3; k++) { const a = new THREE.Vector3().fromBufferAttribute(e, i + k), b = new THREE.Vector3().fromBufferAttribute(e, i + ((k + 1) % 3)); if (a.x + a.y * 3 + a.z * 7 > b.x + b.y * 3 + b.z * 7) continue; const h = malha(g, new THREE.CylinderGeometry(0.004, 0.004, a.distanceTo(b), 8), preto, x + (a.x + b.x) / 2, y - r + (a.y + b.y) / 2, z + (a.z + b.z) / 2); h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize()); h.castShadow = false; } const b = bola(g, x, y - r, z, 0.034, 0.046, 0.034, acesa(0xffe6bd, 3)); b.castShadow = false; };
  [-3.6, -6.9, -10.1].forEach((z) => arame(1.54, 2.62, z, 0.13));

  // QUARTO 1
  V.cama(g, E + 0.04, E + 1.94, -3.12, -4.0, 0, "x", { giro: 0.3 }); V.cama(g, E + 0.04, E + 1.96, -4.78, -6.18, 0, "x");
  const espelho = (x, z, rot) => grupo(g, x, 1.32, z, rot, (t) => V.espelhoParede(t, 0.36, 0.92, mat(0x4a2219, { roughness: 0.3, tipo: "madeira" })));
  grupo(g, -0.55, 2.02, ZS - 0.1, PI, (t) => V.tv(t, 0.86, { inclina: 0.12 })); espelho(0.42, ZS - 0.1, PI);
  grupo(g, 0.44, 0, ZS - 0.32, PI, (t) => { V.criadoEntalhado(t, tv); [[-0.1, 0.225], [0.1, 0.225], [0, 0.365]].forEach(([a, y]) => V.rolo(t, a, y, 0, 0.082, 0.3, PI / 2, manta)); }); vaso(g, 0.56, 0.61, ZS - 0.33, 0.045, 0x1c1c1f); planta(g, 0.56, 0.63, ZS - 0.33, 0.12, 0x4c8c40, 22, 0.4);
  placa(g, 1.15, 0.28, E + 0.006, 1.75, -4.6, PI / 2, letras([["Nada é tão nosso", 0.02, 0.4], ["quanto nossos sonhos", 0.34, 0.8]], 58), 1024);
  // prateleira preta ao lado da porta, como na foto
  grupo(g, CX - 0.012, 1.62, -5.75, -PI / 2, (t) => { caixa(t, 0.5, 0.016, 0.2, 0, 0, 0.1, preto); caixa(t, 0.5, 0.016, 0.2, 0, 0.26, 0.1, preto); [-0.242, 0.242].forEach((x) => caixa(t, 0.016, 0.26, 0.2, x, 0.13, 0.1, preto)); V.rolo(t, -0.12, 0.085, 0.1, 0.075, 0.18, PI / 2, M.toalha()); V.rolo(t, 0.05, 0.085, 0.1, 0.075, 0.18, PI / 2, M.toalha()); });
  // janela veneziana do quarto 1 para o jardim
  const veneziana = (x0, y0, x1, y1, z) => { esquadria(g, x0, y0, x1, y1, z, al); for (let y = y0 + 0.1; y < y1 - 0.07; y += 0.062) { const l = caixa(g, x1 - x0 - 0.1, 0.055, 0.008, (x0 + x1) / 2, y, z, al); l.rotation.x = 0.6; } };
  veneziana(...jq, ZQ + 0.03); cortina(g, -2.14, -1.68, 0.32, 2.3, ZQ + 0.2, 0xeceae3, 0); cortina(g, -1.24, -0.8, 0.32, 2.3, ZQ + 0.2, 0xeceae3, 0); { const v = cone(g, 0.013, 0.013, 1.5, -1.47, 2.32, ZQ + 0.2, louca); v.rotation.z = PI / 2; }
  V.ventilador(g, -0.55, T, -4.5, louca); V.tomada(g, CX - 0.011, 1.12, -4.08, -PI / 2); V.tomada(g, E, 0.72, -4.4, PI / 2);

  // BANHEIRO: louças na parede do quarto 1 e do quarto 2, box no fundo com mosaico
  const xb = JX + 0.1; uvMetro(paredeX(g, xb - 0.01, ZQ, ZB, 0, T, 0.01, [jb], mosaicoCinza()), [0.42, 0.42]);
  bloco(g, xb, CX, 0, T, ZQ, ZQ - 0.01, marmParede, AZ); bloco(g, xb, CX, 0, T, ZB + 0.01, ZB, marmParede, AZ); uvMetro(paredeX(g, CX - 0.01, ZQ, ZB, 0, T, 0.01, [[PB[0], 0, PB[1], 2.12]], marmParede), AZ);
  bloco(g, JX + 0.03, JX + 0.04, jb[1], jb[3], jb[0], jb[2], dia); [0, 1, 2, 3].forEach((i) => bloco(g, xb - 0.05, xb - 0.02, jb[1] + i * 0.16, jb[1] + 0.02 + i * 0.16, jb[0], jb[2], al)); [jb[0], jb[2] + 0.02].forEach((z) => bloco(g, xb - 0.05, xb - 0.02, jb[1], jb[3], z, z - 0.02, al));
  const naParede = (x, z, s, f) => grupo(g, x, 0, z, (-s * PI) / 2, f);
  naParede(0.33, ZQ - 0.01, -1, (t) => loucas(t, 0, 1, 0, 0, 0, { vaso: false })); naParede(0.38, ZB + 0.01, 1, (t) => loucas(t, 0, 1, 0, 0, 0, { pia: false })); naParede(-0.36, ZB + 0.01, 1, (t) => chuveiro(t, 0, 1, 0, 0));
  const inox = M.inox(); bloco(g, -0.034, -0.026, 0.03, 1.92, ZQ - 0.02, ZB + 0.02, vidroBox()); const trv = cone(g, 0.032, 0.032, 1.5, -0.03, 1.95, (ZQ + ZB) / 2, inox); trv.rotation.x = PI / 2; bloco(g, -0.05, -0.01, 0, 0.03, ZQ, ZB, al); [ZQ - 0.03, (ZQ + ZB) / 2 - 0.05, ZB + 0.03].forEach((z) => caixa(g, 0.022, 1.92, 0.018, -0.03, 0.96, z, al)); tubo(g, [[0.0, 1.2, ZQ - 0.7], [0.035, 1.2, ZQ - 0.7], [0.035, 0.95, ZQ - 0.7], [0, 0.95, ZQ - 0.7]], 0.008, cromo);
  caixa(g, 0.42, 0.022, 0.14, 0.38, 1.5, ZB + 0.085, preto); caixa(g, 0.42, 0.03, 0.012, 0.38, 1.505, ZB + 0.155, preto); [0.2, 0.56].forEach((x, i) => { const z = ZB + 0.05, k = i ? -1 : 1; tubo(g, [[x, 1.51, z + 0.05], [x + k * 0.004, 1.55, z + 0.035], [x, 1.6, z + 0.015]], 0.016, preto); bola(g, x, 1.605, z + 0.014, 0.024, 0.034, 0.022, preto); tubo(g, [[x - 0.02, 1.62, z + 0.015], [x - 0.036, 1.6, z + 0.03], [x - 0.012, 1.588, z + 0.045]], 0.008, preto); tubo(g, [[x + 0.02, 1.62, z + 0.015], [x + 0.036, 1.6, z], [x + 0.03, 1.59, z - 0.03]], 0.008, preto); bola(g, x, 1.66, z + 0.014, 0.026, 0.028, 0.026, preto); }); torno(g, [[0, 0], [0.055, 0], [0.048, 0.07], [0.036, 0.1], [0.012, 0.104], [0.007, 0.12], [0.007, 0.36], [0.011, 0.38], [0, 0.4]], 0.7, 0, ZB + 0.14, preto, 24); lixeira(g, 0.1, 0, ZB + 0.15);
  V.tapete(g, 0.4, ZQ - 0.76, 0.64, 0.38, 0, textura(256, 152, (c) => { c.fillStyle = "#e6e4df"; c.fillRect(0, 0, 256, 152); c.fillStyle = "#17171c"; for (let y = 0; y < 38; y++) for (let x = 0; x < 64; x++) if (y % 10 === 9 ? x % 2 : ((x >> 1) + (y >> 1)) % 2 ? true : y % 2 && x % 4 === 0) c.fillRect(x * 4, y * 4, 4, 4); }), { franja: true, borda: 0xe0ddd4 });
  grupo(g, 0.76, 1.42, ZQ - 0.012, PI, (t) => { const v = cone(t, 0.008, 0.008, 0.3, 0, 0, 0.05, preto); v.rotation.z = PI / 2; [-0.14, 0.14].forEach((x) => { const p = cone(t, 0.007, 0.007, 0.05, x, 0, 0.025, preto); p.rotation.x = PI / 2; }); [0, 1].forEach((k) => malha(t, superficie(16, 14, (u, w) => [(u - 0.5) * 0.23, -w * (0.55 - k * 0.12) + 0.01, 0.05 + (k ? -1 : 1) * (0.012 + 0.006 * Math.sin(u * 14))], [0.24, 0.55]), M.toalha())); });

  // QUARTO 2
  V.cama(g, E + 0.05, E + 1.45, ZB - 1.16, ZC + 0.13, 0, "z", { giro: -0.2 }); V.cama(g, -0.12, 0.78, ZB - 1.16, ZC + 0.13, 0, "z", { giro: 0.2 });
  const cerej = mat(0x6d3420, { roughness: 0.3, tipo: "madeira" }), xm = -0.46; grupo(g, xm, 0, ZC + 0.33, 0, (t) => V.criadoRipado(t, cerej)); vaso(g, xm - 0.1, 0.665, ZC + 0.3, 0.045, 0xf0eee8); planta(g, xm - 0.1, 0.69, ZC + 0.3, 0.14, 0x4c8c40, 24, 0.5);
  V.prateleira(g, xm, 1.76, ZC + 0.105, "z", 1, { w: 0.72, m: manta, r: 0.1, rolos: [[-0.23, 0], [0, 0], [0.23, 0]], cabides: [0.2] });
  placa(g, 1.15, 0.31, E + 0.006, 1.72, ZB - 1.75, PI / 2, letras([["os sonhos", 0.06, 0.4], ["não envelhecem", 0.36, 0.82]], 78), 1024); espelho(-0.35, ZB - 0.1, PI); grupo(g, 0.3, 2.3, ZB - 0.1, PI, (t) => V.tv(t, 0.8, { inclina: 0.14 })); V.ventilador(g, -0.4, T, ZB - 1.5, louca); V.tomada(g, CX - 0.011, 1.12, P2[1] - 0.16, -PI / 2);
  // porta de alumínio do jardim, aberta para dentro do quarto
  const portaAl = (x, z, rot, w) => grupo(g, x, 0.01, z, rot, (t) => { const v = mat(0xdfe6e8, { transparent: true, opacity: 0.6, roughness: 0.2 }); [0.025, w - 0.025].forEach((a) => caixa(t, 0.05, 2.08, 0.04, a, 1.04, 0, al)); [0.03, 1.0, 1.28, 2.06].forEach((y) => caixa(t, w, 0.05, 0.04, w / 2, y, 0, al)); for (let i = 0; i < 15; i++) { const l = caixa(t, w - 0.1, 0.06, 0.008, w / 2, 0.09 + i * 0.062, 0, al); l.rotation.x = 0.55; } caixa(t, w - 0.1, 0.24, 0.008, w / 2, 1.14, 0, v); [1.42, 1.65, 1.88].forEach((y) => { const l = caixa(t, w - 0.1, 0.2, 0.008, w / 2, y, 0.03, v); l.rotation.x = 0.45; }); tubo(t, [[w - 0.03, 1.02, 0.02], [w - 0.03, 1.02, 0.06], [w - 0.13, 1.02, 0.065]], 0.009, cromo); });
  [[pj[0], pj[0] + 0.03], [pj[2] - 0.03, pj[2]]].forEach(([a, b]) => bloco(g, a, b, 0, pj[3], ZB + 0.01, ZB - 0.11, al)); bloco(g, pj[0], pj[2], pj[3] - 0.03, pj[3], ZB + 0.01, ZB - 0.11, al); portaAl(-1.82, ZB - 0.12, 1.5, 0.72);

  // JARDIM DE INVERNO: treliça de madeira com hera e vasos, e a palmeira
  const zj = ZQ - 0.8, rip = mat(0x5a3b2d, { roughness: 0.9, tipo: "madeira" }); for (let i = 0; i < 15; i++) { const r = caixa(g, 0.022, 0.08, 1.1, E + 0.062 + rnd() * 0.004, 1.62 + i * 0.106, zj, rip); r.rotation.x = (rnd() - 0.5) * 0.008; } [-0.42, 0, 0.42].forEach((d) => caixa(g, 0.035, 1.6, 0.05, E + 0.028, 2.36, zj + d, rip));
  for (let k = 0; k < 13; k++) hera(g, E + 0.085, 3.12 - (k % 3) * 0.12, zj + 0.5 - k * 0.082, 1.0 + ((k * 5) % 7) * 0.17, 1, 0, k % 2 ? 0x4f9a45 : 0x6cae5c, 0.047, 1.05);
  [[2.34, 0.3], [2.2, -0.04], [2.06, -0.38]].forEach(([y, d]) => { vaso(g, E + 0.17, y, zj + d, 0.085, 0x1c1c1f); planta(g, E + 0.17, y + 0.04, zj + d, 0.19, 0x3f9a3a, 54, 0.4); });
  vaso(g, -1.78, 0.21, ZQ - 0.52, 0.2, 0x2a211d, "barro"); rafia(g, -1.78, 0.3, ZQ - 0.52, 1.15, 8); vaso(g, -0.98, 0.12, ZQ - 0.28, 0.12, 0xa5532f, "barro"); planta(g, -0.98, 0.17, ZQ - 0.28, 0.34, 0x4c9a3c, 40, 0.6, "larga");
  const cano = mat(0xd8cbb4, { roughness: 0.5 }); cone(g, 0.045, 0.045, 4.2, E + 0.07, 2.1, ZQ - 0.06, cano); [0.5, 1.9, 3.3].forEach((y) => cone(g, 0.052, 0.052, 0.06, E + 0.07, y, ZQ - 0.06, cano)); torno(g, [[0, 0], [0.07, 0], [0.07, 0.004], [0, 0.005]], -1.3, 0.001, zj, M.inox());

  cozinha(g, { marmParede, AZ, al, cromo, preto, louca, inox });
}

function cozinha(g, { marmParede, AZ, al, cromo, preto, louca, inox }) {
  // parede do fundo em porcelanato, com janela e porta para a área gourmet
  const jc = [-1.08, 1.12, 0.12, 2.12], pc = [1.18, 0, 1.94, 2.15], renda = V.renda(); uvMetro(parede(g, E, 0, D, T, ZK, 0.1, [jc, pc], marmParede), AZ);
  esquadria(g, ...jc, ZK - 0.06, al); const v0 = malha(g, new THREE.PlaneGeometry(1.1, 0.9), mat(0xc4dade, { transparent: true, opacity: 0.2, roughness: 0.04, depthWrite: false }), -0.48, 1.62, ZK - 0.06); v0.castShadow = false;
  // cortina de renda com as panelinhas estampadas
  const pano = (x0, x1, y0, y1, z) => { const w = x1 - x0, h = y1 - y0, p = malha(g, superficie(80, 6, (u, v) => [(u - 0.5) * w, (v - 0.5) * h, Math.sin(u * w * 42) * 0.012 * (1.2 - v)]), new THREE.MeshStandardMaterial({ transparent: true, side: THREE.DoubleSide, roughness: 1, alphaTest: 0.06, map: (() => { const t = renda.map.clone(); t.repeat.set(w * 3.4, h * 3.4); return t; })() }), (x0 + x1) / 2, (y0 + y1) / 2, z); p.castShadow = false; };
  malha(g, superficie(90, 4, (u, v) => [-1.18 + u * 1.4, 2.2 - v * 1.1, ZK + 0.062 + Math.sin(u * 58) * 0.011]), mat(0xffffff, { transparent: true, opacity: 0.5, roughness: 1, side: THREE.DoubleSide })).castShadow = false;
  pano(-1.18, 0.22, 1.08, 2.2, ZK + 0.07); pano(-1.2, 0.24, 2.04, 2.28, ZK + 0.09); { const v = cone(g, 0.01, 0.01, 1.52, -0.48, 2.27, ZK + 0.08, cromo); v.rotation.z = PI / 2; }
  placa(g, 1.36, 0.2, -0.48, 1.2, ZK + 0.088, 0, (c, w, h) => { const pan = (x, r, cor, alca) => { const y = h * 0.86; c.fillStyle = cor; c.beginPath(); c.moveTo(x - r, y - r * 0.95); c.lineTo(x + r, y - r * 0.95); c.quadraticCurveTo(x + r, y, x + r * 0.7, y); c.lineTo(x - r * 0.7, y); c.quadraticCurveTo(x - r, y, x - r, y - r * 0.95); c.fill(); c.beginPath(); c.ellipse(x, y - r * 0.98, r * 1.04, r * 0.3, 0, Math.PI, 0); c.fill(); c.beginPath(); c.arc(x, y - r * 1.36, r * 0.13, 0, 7); c.fill(); c.strokeStyle = cor; c.lineWidth = r * 0.16; c.beginPath(); if (alca) { c.moveTo(x + r, y - r * 0.75); c.lineTo(x + r * 1.9, y - r * 0.95); } else { c.arc(x - r * 1.05, y - r * 0.62, r * 0.2, 1.4, 4.9); c.moveTo(x + r * 1.05, y - r * 0.82); c.arc(x + r * 1.05, y - r * 0.62, r * 0.2, -1.6, 1.7); } c.stroke(); c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - r * 0.95, y - r * 0.9); c.lineTo(x + r * 0.95, y - r * 0.9); c.stroke(); }; for (let k = 0; k < 5; k++) { const x = 60 + k * 205; pan(x, 40, "#55565c"); pan(x + 78, 27, "#c4342a", true); } }, 1024);
  grupo(g, -1.72, 0, ZK + 0.03, 0, (t) => V.geladeira(t, 0.66, 1.74, 0.66)); vaso(g, -1.86, 1.81, ZK + 0.32, 0.07, 0xf0eee8); planta(g, -1.86, 1.86, ZK + 0.32, 0.24, 0x4c9a3c, 50, 0.7);
  // gabinete da pia: três portas à esquerda e três gavetas à direita
  const carv = mat(0xb08a5e, { roughness: 0.5, tipo: "madeira" }), gx = [-1.28, -0.04]; bloco(g, ...gx, 0.16, 0.7, ZK + 0.5, ZK + 0.02, carv); gx.forEach((x, i) => bloco(g, i ? x - 0.02 : x, i ? x : x + 0.02, 0.7, 0.86, ZK + 0.5, ZK + 0.02, carv)); bloco(g, ...gx, 0.7, 0.86, ZK + 0.5, ZK + 0.485, carv); [gx[0] + 0.06, -0.66, gx[1] - 0.06].forEach((x) => [0.08, 0.44].forEach((d) => cone(g, 0.016, 0.02, 0.16, x, 0.08, ZK + d, cromo)));
  const cuba = [-0.8, -0.36, 0.12, 0.44], topo = [gx[0] - 0.02, gx[1] + 0.02, 0.04, 0.54]; // tampo de inox com a cuba rebaixada
  [[topo[0], cuba[0], 0, 0.54], [cuba[1], topo[1], 0, 0.54], [cuba[0], cuba[1], 0, cuba[2]], [cuba[0], cuba[1], cuba[3], 0.54]].forEach(([a, b, c, d]) => caixa(g, b - a, 0.03, d - c, (a + b) / 2, 0.875, ZK + (c + d) / 2, inox, true)); caixa(g, cuba[1] - cuba[0], 0.01, 0.32, -0.58, 0.72, ZK + 0.28, inox, true); [[cuba[0], 0.28, 0.006, 0.32], [cuba[1], 0.28, 0.006, 0.32], [-0.58, 0.12, 0.44, 0.006], [-0.58, 0.44, 0.44, 0.006]].forEach(([x, d, w, l]) => caixa(g, w, 0.16, l, x, 0.8, ZK + d, inox)); torno(g, [[0, 0.003], [0.035, 0.003], [0.04, 0]], -0.58, 0.726, ZK + 0.28, cromo); V.torneira(g, -0.58, 0.89, ZK + 0.07);
  [0, 1, 2].forEach((i) => { const a = gx[0] + 0.01 + i * 0.3; bloco(g, a, a + 0.292, 0.18, 0.82, ZK + 0.516, ZK + 0.5, carv); caixa(g, 0.014, 0.2, 0.022, a + (i === 2 ? 0.045 : 0.25), 0.56, ZK + 0.527, cromo); });
  [[0.18, 0.42], [0.43, 0.62], [0.63, 0.82]].forEach(([p, q]) => { bloco(g, gx[1] - 0.32, gx[1] - 0.01, p, q, ZK + 0.516, ZK + 0.5, carv); caixa(g, 0.18, 0.014, 0.022, gx[1] - 0.165, q - 0.05, ZK + 0.527, cromo); });
  V.escorredor(g, -1.04, 0.89, ZK + 0.28); torno(g, [[0, 0], [0.034, 0], [0.036, 0.11], [0.012, 0.13], [0.01, 0.17], [0, 0.172]], -0.25, 0.89, ZK + 0.13, preto); caixa(g, 0.09, 0.03, 0.06, -0.16, 0.905, ZK + 0.14, mat(0xe0c02c, { roughness: 1, tipo: "atoalhado" }));
  V.macio(g, 0.18, 0.44, 0.26, 0.11, 0.22, ZK + 0.2, preto, 0.03); V.macio(g, 0.19, 0.03, 0.27, 0.11, 0.455, ZK + 0.2, preto, 0.012); grupo(g, 0.52, 0, ZK + 0.02, 0, (t) => V.fogao(t, 0.54, 0.56)); { const c = M.aluminio(); torno(g, [[0, 0], [0.09, 0], [0.1, 0.01], [0.1, 0.1], [0.096, 0.1]], 0.39, 0.918, ZK + 0.17, c, 32); torno(g, [[0.102, 0], [0.09, 0.015], [0.02, 0.03], [0, 0.03]], 0.39, 1.018, ZK + 0.17, c, 32); bola(g, 0.39, 1.058, ZK + 0.17, 0.014, 0.012, 0.014, preto); caixa(g, 0.24, 0.014, 0.02, 0.39, 0.995, ZK + 0.17, preto); }
  // três cupcakes na passadeira, tapete da porta
  const pas = V.passadeira("#a08d68", "#1b1816", "#c2ae86"); V.tapete(g, -0.64, ZK + 0.84, 1.24, 0.46, 0, pas); V.tapete(g, 1.55, ZK - 0.42, 0.62, 0.42, 0, pas);
  // armário, suporte com galão de água e micro-ondas, na parede da esquerda
  const nog = mat(0x957352, { roughness: 0.42, tipo: "madeira" }), creme = mat(0xd3cbbe, { roughness: 0.32 }), az0 = ZC - 0.92, ax = E + 0.02;
  grupo(g, ax, 0, az0, PI / 2, (t) => { V.armario(t, 1.2, nog, creme); V.garrafa(t, 0.56, 0.9, 0.24, preto, 0.26); V.cafeteira(t, 0.24, 0.896, 0.2); torno(t, [[0, 0], [0.06, 0], [0.075, 0.05], [0.055, 0.14], [0.06, 0.2], [0.056, 0.2]], 1.05, 0.896, 0.22, M.louca()); tubo(t, [[1.1, 1.06, 0.22], [1.155, 1.04, 0.22], [1.125, 0.96, 0.22]], 0.007, M.louca()); V.xicara(t, 0.76, 0.896, 0.3, M.louca()); V.xicara(t, 0.89, 0.896, 0.3, preto); torno(t, [[0, 0], [0.036, 0], [0.038, 0.1], [0.03, 0.11], [0, 0.115]], 0.74, 0.896, 0.12, mat(0x7a4a2c, { roughness: 0.4 }));
    placa(t, 0.2, 0.22, 0.86, 1.06, 0.022, 0, (c, w, h) => { c.fillStyle = "#17171a"; c.fillRect(0, 0, w, h); c.fillStyle = "#f2ead8"; c.textAlign = "center"; c.font = "italic 62px Georgia"; c.fillText("Cantinho", w / 2, h * 0.36); c.fillText("do café", w / 2, h * 0.56); c.lineWidth = 7; c.strokeStyle = "#f2ead8"; c.strokeRect(w * 0.36, h * 0.68, w * 0.24, h * 0.17); c.beginPath(); c.arc(w * 0.63, h * 0.76, 16, 0, 7); c.stroke(); }); });
  grupo(g, E + 0.02, 0, ZC - 0.46, PI / 2, (t) => { const p = mat(0x9a8570, { roughness: 0.4, tipo: "madeira" }); [0.42, 0.88].forEach((y) => caixa(t, 0.56, 0.022, 0.46, 0, y, 0.25, p)); [-0.26, 0.26].forEach((a) => [0.05, 0.45].forEach((b) => caixa(t, 0.022, 0.88, 0.022, a, 0.44, b, preto))); [-0.26, 0.26].forEach((a) => caixa(t, 0.018, 0.018, 0.4, a, 0.12, 0.25, preto)); grupo(t, 0, 0.432, 0.06, 0, (q) => V.microondas(q)); grupo(t, 0, 0.892, 0.08, 0, V.bebedouro); });
  // mesa de vidro com passadeira de renda e seis cadeiras
  const mx = -0.36, mz = ZC - 1.32, nogm = mat(0x886646, { roughness: 0.35, tipo: "madeira" }), dam = new THREE.MeshStandardMaterial({ roughness: 0.9, map: textura(256, 256, (c) => { c.fillStyle = "#4a3a31"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#a59580"; c.lineWidth = 4; for (let y = -1; y < 4; y++) for (let x = -1; x < 4; x++) { const X = x * 85 + (y % 2 ? 42 : 0), Y = y * 85 + 42; for (let r = 10; r < 44; r += 11) { c.beginPath(); c.moveTo(X, Y - r); c.bezierCurveTo(X + r * 1.1, Y - r * 0.4, X + r * 0.8, Y + r * 0.7, X, Y + r); c.bezierCurveTo(X - r * 0.8, Y + r * 0.7, X - r * 1.1, Y - r * 0.4, X, Y - r); c.stroke(); } } }, 2, 2) });
  const cen = (x) => mx + x; V.macio(g, 1.48, 0.012, 0.82, mx, 0.77, mz, mat(0xa9c9c2, { transparent: true, opacity: 0.4, roughness: 0.03, envMapIntensity: 1.6 }), 0.005); [-0.42, 0.42].forEach((a) => { caixa(g, 0.07, 0.68, 0.1, cen(a), 0.38, mz - 0.17, nogm); caixa(g, 0.07, 0.68, 0.1, cen(a), 0.38, mz + 0.17, nogm); caixa(g, 0.09, 0.05, 0.58, cen(a), 0.028, mz, nogm); caixa(g, 0.09, 0.05, 0.58, cen(a), 0.735, mz, nogm); }); caixa(g, 0.84, 0.1, 0.04, mx, 0.62, mz, nogm); caixa(g, 0.84, 0.06, 0.04, mx, 0.2, mz, nogm);
  const passa = (w, l, x, y, z, rx, rz) => { const t = renda.map.clone(); t.repeat.set(w / 0.36, l / 0.36); const p = malha(g, new THREE.PlaneGeometry(w, l), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.06, side: THREE.DoubleSide, roughness: 1 }), x, y, z); p.rotation.set(rx, 0, 0); if (rz) { p.rotation.set(0, PI / 2, 0); } p.castShadow = false; }; passa(1.5, 0.36, mx, 0.7785, mz, -PI / 2); [-0.752, 0.752].forEach((a) => passa(0.36, 0.2, cen(a), 0.678, mz, 0, true));
  torno(g, [[0, 0], [0.06, 0], [0.02, 0.012], [0.016, 0.06], [0.06, 0.075], [0.14, 0.095], [0.15, 0.115], [0.14, 0.105], [0, 0.082]], mx, 0.78, mz, M.louca(), 40); [[0.03, 0.02, 0xc9382a], [-0.04, 0.03, 0xd6a12c], [0, -0.045, 0x6f9a34], [0.07, -0.03, 0xc9382a]].forEach(([a, b, c]) => bola(g, mx + a, 0.9, mz + b, 0.036, 0.034, 0.036, mat(c, { roughness: 0.35 })));
  const cadeira = (x, z, rot) => grupo(g, x, 0, z, rot, (t) => V.cadeiraJantar(t, nogm, dam, { ripas: true }));
  [-0.32, 0.28].forEach((a) => { cadeira(cen(a), mz + 0.58, PI); cadeira(cen(a), mz - 0.56, 0); }); cadeira(cen(-0.94), mz, PI / 2); cadeira(cen(0.92), mz + 0.02, -PI / 2);
  const zl = ZC - 1.46; torno(g, [[0, 0], [0.09, 0.004], [0.09, 0.03], [0, 0.03]], 0, T - 0.03, zl, louca); [0.4, 1.9, 3.5, 5.1].forEach((a) => { const c = Math.cos(a), s = -Math.sin(a); tubo(g, [[c * 0.05, T - 0.03, zl + s * 0.05], [c * 0.18, T - 0.09, zl + s * 0.18], [c * 0.32, T - 0.07, zl + s * 0.32]], 0.008, louca); bola(g, c * 0.34, T - 0.12, zl + s * 0.34, 0.045, 0.05, 0.045, acesa(0xfff0d8, 2.6)).castShadow = false; });
  V.tomada(g, 0.92, 1.18, ZK + 0.001, 0);
}

// área gourmet nos fundos: parte coberta, parte a céu aberto
export function gourmetRecanto1(g) {
  const areia = mat(0xb99b74, { roughness: 1, tipo: "areia" }), teto = mat(0xf3f1ec), preto = M.preto(), louca = M.plastico(), aco = M.inox(), al = ouAl();
  const pedra = tijolos(["#8f7566", "#7f5d4f", "#a08a7b", "#a7a29e", "#ab9b84", "#8b8683", "#744a3e", "#997f71", "#aca5a0"], "#80716a", { ny: 14, gx: 0.024, gy: 0.09, relevo: 0.011, sombra: 0.13 }), verm = tijolos(["#83352a", "#8b382b", "#7a3127", "#85362a"], "#c8beb2", { nx: 4, ny: 14, gx: 0.05, gy: 0.14, relevo: 0.009 }), PD = [0.95, 0.95], TJ = [1.05, 1.05];
  const z0 = ZK - 0.1, H = 2.65, piso = ceramica("#cfd0d2", "#8b8c90", 4, 0.012, 0.3);
  bloco(g, E, D, -0.1, -0.005, z0, ZF, piso, [0.62, 0.62]);
  const jc = [-1.08, 1.12, 0.12, 2.12], pc = [1.18, 0, 1.94, 2.15], face = (y0, y1, m) => uvMetro(parede(g, E, y0, D, y1, z0, 0.03, [jc, pc].map(([a, b, c, d]) => [a, Math.max(b, y0), c, Math.min(d, y1)]).filter((f) => f[3] - f[1] > 0.001), m), PD);
  face(0, 1.9, pedra); parede(g, E, 1.9, D, 3.4, z0, 0.03, [[jc[0], 1.901, jc[2], jc[3]], [pc[0], 1.901, pc[2], pc[3]]], areia);
  for (let i = 0; i < 10; i++) cone(g, 0.007, 0.007, 1.0, jc[0] + 0.06 + i * 0.12, 1.62, z0 - 0.05, louca); [1.3, 1.95].forEach((y) => caixa(g, 1.2, 0.02, 0.012, -0.48, y, z0 - 0.05, louca)); caixa(g, 1.3, 0.03, 0.12, -0.48, 1.1, z0 - 0.04, mat(0xd8d2c8, { roughness: 0.3 }));
  // laterais e fundo: tijolinho até 1,9 m e textura areia em cima
  [[E - 0.02, E], [D, D + 0.02]].forEach(([a, b]) => { bloco(g, a, b, 0, 1.9, z0, ZF, pedra, PD); bloco(g, a, b, 1.9, 3.2, z0, ZT, areia); bloco(g, a, b, 1.9, H, ZT, ZF, areia); bloco(g, a - 0.08, b + 0.05, H, H + 0.035, ZT, ZF, louca); });
  bloco(g, E, D, 0, 1.9, ZF, ZF - 0.02, pedra, PD); bloco(g, E, D, 1.9, H, ZF, ZF - 0.02, areia); bloco(g, E, D, H, H + 0.035, ZF + 0.04, ZF - 0.1, louca);
  bloco(g, E, D, 3.2, 3.3, z0, ZT, teto); bloco(g, E, D, 2.95, 3.25, ZT + 0.1, ZT - 0.05, teto); torno(g, [[0, 0], [0.13, 0.01], [0.14, 0.05], [0.14, 0.07], [0, 0.07]], 0.1, 3.13, ZK - 0.85, acesa(0xfff0d8, 2.4));
  // porta de alumínio da cozinha, aberta para fora e encostada na parede da direita
  { const w = 0.72, x = D - 0.05; [z0 - 0.06, z0 - w].forEach((z) => caixa(g, 0.04, 2.08, 0.05, x, 1.05, z, al)); [0.04, 1.02, 1.3, 2.08].forEach((y) => caixa(g, 0.04, 0.05, w, x, y, z0 - 0.02 - w / 2, al)); for (let i = 0; i < 15; i++) { const l = caixa(g, 0.008, 0.06, w - 0.1, x, 0.1 + i * 0.062, z0 - 0.02 - w / 2, al); l.rotation.z = 0.55; } caixa(g, 0.01, 0.72, w - 0.1, x, 1.68, z0 - 0.02 - w / 2, mat(0xdfe6e8, { roughness: 0.1 })); }

  // CHURRASQUEIRA no canto direito do fundo
  { const x0 = 1.14, x1 = 1.86, a = ZF + 0.68, b = ZF + 0.02, c = (x0 + x1) / 2; [[x0, x0 + 0.1], [x1 - 0.1, x1]].forEach(([p, q]) => bloco(g, p, q, 0, 0.55, a, b, verm, TJ)); bloco(g, x0 + 0.1, x1 - 0.1, 0, 0.55, b + 0.05, b, mat(0x5a4a42)); bloco(g, x0, x1, 0.55, 0.95, a, b, verm, TJ); bloco(g, c - 0.17, c + 0.17, 0.56, 0.65, a + 0.012, a, aco); tubo(g, [[c - 0.07, 0.61, a + 0.01], [c - 0.07, 0.61, a + 0.04], [c + 0.07, 0.61, a + 0.04], [c + 0.07, 0.61, a + 0.01]], 0.006, aco);
    bloco(g, x0, x0 + 0.06, 0.95, 1.5, a, b, verm, TJ); bloco(g, x1 - 0.06, x1, 0.95, 1.5, a, b, verm, TJ); bloco(g, x0 + 0.06, x1 - 0.06, 0.95, 1.5, b + 0.05, b, tijolos(["#8d8a80", "#7a766c", "#6a645b"], "#4f4a44")); [[0.95, 0.985], [1.47, 1.5]].forEach(([p, q]) => bloco(g, x0, x1, p, q, a + 0.012, a - 0.02, aco)); [x0 + 0.02, x1 - 0.02].forEach((x) => bloco(g, x - 0.02, x + 0.02, 0.95, 1.5, a + 0.012, a, aco));
    for (let i = 0; i < 46; i++) { const k = bola(g, x0 + 0.1 + rnd() * 0.52, 0.965 + rnd() * 0.03, b + 0.1 + rnd() * 0.45, 0.03 + rnd() * 0.02, 0.022, 0.026, mat(rnd() > 0.5 ? 0x1c1a19 : 0x2a2624, { roughness: 1 })); k.rotation.y = rnd() * 3; }
    [1.08, 1.36].forEach((y) => { for (let i = 0; i < 12; i++) { const h = cone(g, 0.004, 0.004, x1 - x0 - 0.14, c, y, a - 0.05 - i * 0.045, M.cromo()); h.rotation.z = PI / 2; } [x0 + 0.08, x1 - 0.08].forEach((x) => caixa(g, 0.012, 0.012, 0.52, x, y, a - 0.3, M.cromo())); }); [x0 + 0.05, x1 - 0.05].forEach((x) => { const e = cone(g, 0.018, 0.014, 0.14, x, 1.08, a + 0.07, mat(0x5a3422, { roughness: 0.5, tipo: "madeira" })); e.rotation.x = PI / 2; });
    const r = Math.SQRT1_2, t = new THREE.CylinderGeometry(0.15 / r, 0.36 / r, 0.56, 4, 1); t.rotateY(PI / 4); const uv = t.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3.6, uv.getY(i) * 0.85); malha(g, t, verm, c, 1.78, (a + b) / 2).scale.z = 0.92;
    bloco(g, c - 0.15, c + 0.15, 2.05, 2.32, (a + b) / 2 + 0.14, (a + b) / 2 - 0.14, verm, TJ); [-1, 1].forEach((p) => [-1, 1].forEach((q) => caixa(g, 0.04, 0.1, 0.04, c + p * 0.12, 2.36, (a + b) / 2 + q * 0.11, aco))); V.macio(g, 0.54, 0.035, 0.48, c, 2.42, (a + b) / 2, mat(0xc4c1ba), 0.01); }
  placa(g, 0.26, 0.3, 0.86, 1.72, ZF + 0.012, 0, (c, w, h) => { c.fillStyle = "#17171a"; [0.04, 0.37, 0.69].forEach((y) => c.fillRect(8, y * h, w - 16, h * 0.29)); c.textAlign = "center"; c.fillStyle = "#fff"; c.font = "italic 74px Georgia"; c.fillText("Cantinho do", w / 2, h * 0.24); c.fillStyle = "#e2362d"; c.font = "bold 70px sans-serif"; c.fillText("CHURRASCO", w / 2, h * 0.56); c.fillStyle = "#f2f0ea"; c.beginPath(); c.moveTo(w * 0.36, h * 0.8); c.quadraticCurveTo(w * 0.6, h * 0.74, w * 0.76, h * 0.86); c.lineTo(w * 0.36, h * 0.86); c.fill(); c.fillRect(w * 0.16, h * 0.81, w * 0.19, h * 0.036); c.fillStyle = "#e2362d"; c.beginPath(); c.arc(w * 0.83, h * 0.8, 15, 0, 7); c.arc(w * 0.88, h * 0.8, 15, 0, 7); c.fill(); c.beginPath(); c.moveTo(w * 0.8, h * 0.815); c.lineTo(w * 0.91, h * 0.815); c.lineTo(w * 0.855, h * 0.89); c.fill(); });
  // três banquetas encostadas no fundo, como nas fotos
  [-1.4, -0.6, 0.3].forEach((x, i) => grupo(g, x, 0, ZF + 0.26, (i - 1) * 0.05, (t) => V.banqueta(t)));

  // mesa preta com quatro cadeiras vazadas
  const mx = -0.4, mz = ZK - 1.66; V.macio(g, 0.72, 0.028, 0.72, mx, 0.74, mz, preto, 0.012); [-0.3, 0.3].forEach((d) => [-1, 1].forEach((s) => tubo(g, [[mx + d, 0.725, mz + s * 0.28], [mx + d, 0.37, mz], [mx + d, 0.012, mz - s * 0.28]], 0.012, preto))); [-0.28, 0.28].forEach((k) => caixa(g, 0.6, 0.018, 0.018, mx, 0.03, mz + k, preto)); { const c = torno(g, [[0, 0], [0.062, 0], [0.07, 0.012], [0.072, 0.04], [0.064, 0.042], [0.055, 0.014], [0, 0.012]], mx, 0.754, mz, preto, 32); c.castShadow = false; [0, 2.09, 4.19].forEach((a) => caixa(g, 0.016, 0.012, 0.016, mx + Math.cos(a) * 0.066, 0.798, mz + Math.sin(a) * 0.066, preto)); }
  const cadeira = (x, z, rot) => grupo(g, x, 0, z, rot, V.cadeiraVazada);
  cadeira(mx, mz - 0.66, 0.06); cadeira(mx + 0.03, mz + 0.66, PI - 0.08); cadeira(mx - 0.68, mz, PI / 2); cadeira(mx + 0.68, mz + 0.03, -PI / 2 + 0.1);
  // tanquinho, lixeira, varal e vassouras no canto esquerdo
  const Lo = M.louca(), zt = z0 - 0.35; V.macio(g, 0.05, 0.26, 0.54, E + 0.04, 0.76, zt, Lo, 0.018); V.macio(g, 0.05, 0.26, 0.54, E + 0.48, 0.76, zt, Lo, 0.018); V.macio(g, 0.48, 0.26, 0.05, E + 0.26, 0.76, zt + 0.25, Lo, 0.018); V.macio(g, 0.48, 0.26, 0.05, E + 0.26, 0.76, zt - 0.25, Lo, 0.018); V.macio(g, 0.44, 0.04, 0.5, E + 0.26, 0.66, zt, Lo, 0.015); for (let i = 0; i < 6; i++) { const r = caixa(g, 0.012, 0.14, 0.4, E + 0.08 + i * 0.022, 0.79 - i * 0.018, zt, Lo); r.rotation.z = -0.6; } torno(g, [[0.13, 0], [0.12, 0.04], [0.085, 0.3], [0.1, 0.6], [0.14, 0.66]], E + 0.26, 0, zt, Lo); { const r = torno(g, [[0, 0], [0.026, 0], [0.012, 0.012], [0.012, 0.07], [0.018, 0.08], [0, 0.085]], E, 1.08, zt, M.cromo()); r.rotation.z = -PI / 2; tubo(g, [[E + 0.07, 1.08, zt], [E + 0.1, 1.07, zt], [E + 0.105, 1.02, zt]], 0.009, M.cromo()); caixa(g, 0.012, 0.012, 0.05, E + 0.055, 1.105, zt, M.cromo()); }
  const bal = mat(0x2b2f33, { roughness: 0.45, side: THREE.DoubleSide }); torno(g, [[0, 0], [0.13, 0], [0.165, 0.32], [0.175, 0.33], [0.17, 0.34], [0.158, 0.32], [0.12, 0.02], [0, 0.015]], E + 0.27, 0, z0 - 0.88, bal); tubo(g, [[E + 0.1, 0.31, z0 - 0.88], [E + 0.16, 0.42, z0 - 0.86], [E + 0.3, 0.44, z0 - 0.84], [E + 0.42, 0.33, z0 - 0.88]], 0.004, M.cromo());
  [[1.12, 0x9aa0a2, 0x3a6ab0], [1.28, 0x7a4a2c, 0xc9a24a], [1.42, 0x17171a, 0xb03a30]].forEach(([d, c, p]) => { const v = cone(g, 0.011, 0.011, 1.3, E + 0.09, 0.83, z0 - d, mat(c)); v.rotation.z = 0.06; caixa(g, 0.045, 0.05, 0.24, E + 0.13, 0.17, z0 - d, mat(p, { roughness: 0.5 })); for (let i = 0; i < 26; i++) { const f = caixa(g, 0.012 + rnd() * 0.02, 0.15, 0.007, E + 0.13 + (rnd() - 0.5) * 0.03, 0.078, z0 - d + (i / 25 - 0.5) * 0.23, mat(p, { roughness: 1 })); f.rotation.x = (i / 25 - 0.5) * 0.35; } }); caixa(g, 0.03, 0.03, 0.6, E + 0.03, 1.5, z0 - 1.27, preto);
  // o que as fotos mostram por cima do muro: parede e telhado do vizinho e o duto de metal
  const zv = ZF - 0.9, mof = mat(0x8f8a78, { roughness: 1, tipo: "areia" }), duto = mat(0xb4b7b8, { metalness: 0.8, roughness: 0.38 }); bloco(g, -3.4, 0.35, 0, 3.7, zv, zv - 0.15, mof); bloco(g, 0.35, 3.6, 0, 3.05, zv, zv - 0.15, mof);
  malha(g, superficie(160, 2, (u, v) => [-3.6 + u * 4.0, 3.72 + v * 0.42 + 0.02 * Math.sin(u * 170), zv + 0.12 - v * 1.6], [4, 1.6]), mat(0x6d6a66, { roughness: 1, side: THREE.DoubleSide })); tubo(g, [[1.0, 2.0, zv + 0.12], [1.0, 3.3, zv + 0.12], [0.94, 3.75, zv + 0.1], [0.6, 4.0, zv + 0.05], [0.2, 4.05, zv]], 0.085, duto, 50); [2.4, 2.9, 3.35].forEach((y) => cone(g, 0.092, 0.092, 0.03, 1.0, y, zv + 0.12, duto));
}
// posição e força das luzes do Recanto 1
export const LUZES_R1 = [[-0.25, 2.5, 1.5, 7], [-0.2, 2.75, -1.6, 7], [1.54, 2.3, -3.6, 2.6], [1.54, 2.3, -6.9, 2.6], [1.54, 2.3, -10.1, 2.6], [-0.2, 2.6, -4.6, 6], [0.3, 2.8, ZQ - 0.78, 3.4], [-1.35, 3.6, ZQ - 0.8, 5], [-0.2, 2.6, ZB - 1.4, 5.5], [0, 2.85, ZC - 1.46, 8], [0.2, 2.9, ZK - 0.85, 4.5], [0.3, 3.4, ZK - 2.4, 5]];
