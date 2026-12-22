// Recanto 2, 1º andar, a partir da planta rascunhada por Rizzo e das fotos.
// A planta não tem cotas: a escala usa a largura estimada da fachada (428 px do rascunho = 4,94 m).
import * as THREE from "three";
import { mat, malha, caixa, parede, textura, planta, vaso, cortina, esquadria, rnd, bloco, cone, bola, torno, tubo, superficie, hera, grupo, placa, acesa } from "./pecas.js";
import { ceramica, granitoNovo } from "./acabamento.js";
import { loucas, mosaico, azulejoBege, lixeira } from "./banheiro.js";
import * as V from "./moveis.js";

const { M } = V, PI = Math.PI;

const Y = 3.4, TETO = 6.15, E = -2.47, D = 2.47; // piso do 1º andar, teto, parede esquerda e direita (vista da rua)
export const px = (x) => (x - 745) / 86.6 - 2.47, pz = (y) => -1.47 - (846 - y) / 86.6; // planta -> metros

export function interiorRecanto2(g, portaVaranda, janela) {
  const branco = mat(0xf1efec, { roughness: 0.55 }), teto = mat(0xf6f4f1), PISO = [0.46, 0.46], AZ = [0.34, 0.48];
  const piso = ceramica("#e9e1d3", "#6d625a", 4, 0.012, 0.2), azulejo = ceramica("#f4f3f0", "#a08a78", 4, 0.014, 0.13);
  const degrau = mat(0xe3d9c9, { roughness: 0.3 }), madeira = mat(0x70503a, { roughness: 0.45, tipo: "madeira" }), grafite = mat(0x4b4c50, { roughness: 0.4 });
  const preto = M.preto(), louca = M.plastico(), cromo = M.cromo(), inox = M.inox(), granito = granitoNovo("#2e2e2b", "#4c4b46", "#6c6a63", "#8f8c83");

  // níveis da planta
  const zPe = pz(789), zMeio = pz(611), zMuro = pz(635), zFundoEsc = pz(534), zBalcao = pz(510), xEsc = px(833), xSofa = px(857), xVao = px(946);
  const xBanho = px(971), zBanho = pz(425), zJanela = pz(301), xPia = px(850), zFim = -9.75;

  // pisos (com o vão das escadas) e tetos
  const laje = (y0, y1, m, l) => {
    bloco(g, xEsc, D, y0, y1, zPe, zMeio, m, l); bloco(g, D - (D - xVao), D, y0, y1, zMeio, zFundoEsc, m, l);
    bloco(g, E, D, y0, y1, zFundoEsc, zFim, m, l);
  };
  bloco(g, E, D, Y - 0.14, Y - 0.02, -1.35, zPe, branco); laje(Y - 0.14, Y - 0.02, branco); bloco(g, E, D, Y - 0.02, Y, -1.35, zPe, piso, PISO); laje(Y - 0.02, Y, piso, PISO);
  bloco(g, E, D, TETO, TETO + 0.12, -1.47, -2.75, teto); bloco(g, xEsc, D, TETO, TETO + 0.12, -2.75, -5.5, teto); bloco(g, E, D, TETO, TETO + 0.12, -5.5, zFim, teto);

  // paredes
  bloco(g, E, E + 0.02, 0, 9, -0.18, zBalcao, branco); bloco(g, E, E + 0.02, Y, TETO, zBalcao, zFim, azulejo, AZ);
  bloco(g, D - 0.02, D, Y, TETO, -1.47, zBanho, branco); bloco(g, E, E + 0.02, Y, 9, zBalcao, -5.5, branco);
  parede(g, E, Y, D, TETO, -1.471, 0.03, [portaVaranda, janela], branco);
  bloco(g, xEsc, xSofa, Y, TETO, zPe, zMuro, branco); bloco(g, xEsc, xVao, Y, TETO, zMuro, zMeio, branco);
  // porta do banheiro: em frente à mesinha, na parede logo abaixo da palavra "Banheiro" da planta (posição dita por Rizzo)
  const bx0 = 1.0, bx1 = 1.72, imbuia = mat(0x3a2119, { roughness: 0.3, tipo: "madeira" });
  parede(g, xBanho, Y, D, TETO, zBanho, 0.12, [[bx0, Y, bx1, Y + 2.1]], branco);
  [[bx0 - 0.05, bx0 + 0.04], [bx1 - 0.04, bx1 + 0.05]].forEach(([a, b]) => bloco(g, a, b, Y, Y + 2.14, zBanho + 0.02, zBanho - 0.14, imbuia)); bloco(g, bx0 - 0.05, bx1 + 0.05, Y + 2.06, Y + 2.14, zBanho + 0.02, zBanho - 0.14, imbuia);
  // banheiro da sala (foto de Rizzo): mosaico no fundo, janela, pia e vaso na parede da direita
  const mos = mosaico(), bege = azulejoBege(), zB = zBanho - 0.12, zF = zJanela;
  parede(g, xBanho + 0.12, Y, D, TETO, zF + 0.02, 0.02, [], mos).geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v / [0.33, 0.45][i % 2]; });
  bloco(g, D - 0.02, D, Y, TETO, zB, zF, bege, [0.33, 0.45]); bloco(g, xBanho + 0.12, xBanho + 0.14, Y, TETO, zB, zF, bege, [0.33, 0.45]);
  bloco(g, 0.85, 1.35, Y + 1.45, Y + 1.95, zF + 0.035, zF + 0.02, mat(0x9fb2cc, { roughness: 0.2 })); esquadria(g, 0.85, Y + 1.45, 1.35, Y + 1.95, zF + 0.05, mat(0xb9bcc0));
  loucas(g, D - 0.02, -1, Y, zB - 0.33, zB - 0.93, { espelho: false });
  V.tapete(g, 1.38, zB - 0.31, 0.55, 0.38, Y, textura(128, 90, (c) => { c.fillStyle = "#6d6a68"; c.fillRect(0, 0, 128, 90); for (let i = 0; i < 2600; i++) { const v = 80 + rnd() * 70; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(rnd() * 128, rnd() * 90, 2, 2); } }), { borda: 0x5d5a58 }); lixeira(g, 1.0, Y, zF + 0.2);
  // palmeira areca em vaso quadrado alto ao lado da porta e os dois quadros sobre a mesinha
  { const p = malha(g, new THREE.CylinderGeometry(0.2, 0.14, 0.52, 4), mat(0x1b1b1d, { roughness: 0.35 }), 2.2, Y + 0.26, zBanho + 0.3); p.rotation.y = PI / 4; const verde = mat(0x8a9a3c, { roughness: 0.6 }); for (let i = 0; i < 9; i++) { const an = i * 2.4, l = 0.16 + (i % 3) * 0.1, h = 0.75 + ((i * 5) % 4) * 0.16; const P = [[2.2, Y + 0.5, zBanho + 0.3], [2.2 + Math.cos(an) * l * 0.4, Y + 0.5 + h * 0.6, zBanho + 0.3 + Math.sin(an) * l * 0.4], [Math.min(2.4, 2.2 + Math.cos(an) * l), Y + 0.5 + h, Math.max(zBanho + 0.05, zBanho + 0.3 + Math.sin(an) * l)]]; tubo(g, P, 0.007, verde); for (let k = 0; k < 4; k++) { const q = 0.62 + k * 0.12; planta(g, P[0][0] + (P[2][0] - P[0][0]) * q, P[0][1] + (P[2][1] - P[0][1]) * (q + 0.02), P[0][2] + (P[2][2] - P[0][2]) * q, 0.27, 0x4c9a35, 7, 0.5, "fina"); } } }
  const folhas = (fundo, cor) => new THREE.MeshStandardMaterial({ roughness: 0.3, map: textura(512, 640, (c) => { const gr = c.createLinearGradient(0, 0, 512, 640); gr.addColorStop(0, fundo[0]); gr.addColorStop(1, fundo[1]); c.fillStyle = gr; c.fillRect(0, 0, 512, 640); c.lineCap = "round"; for (let k = 0; k < 8; k++) { const x = 60 + rnd() * 390, y = 330 + rnd() * 330, h = 200 + rnd() * 170, d = (rnd() - 0.5) * 150; c.strokeStyle = c.fillStyle = cor[k % cor.length]; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - h * 0.6, x + d, y - h); c.stroke(); for (let j = 1; j < 13; j++) { const q = j / 13, px = x + d * q * q, py = y - h * q, t = 54 * Math.sin(q * 2.9) + 10; [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + s * t * 0.6, py - t * 0.65, px + s * t, py - t * 0.35); c.quadraticCurveTo(px + s * t * 0.5, py - t * 0.1, px, py); c.fill(); }); } } }) });
  [[zBanho + 0.55, 0.42, 0.62, folhas(["#c4b8ab", "#a5988a"], ["#8b7c6f", "#786a5e", "#d5cabd"])], [zBanho + 1.18, 0.62, 0.62, folhas(["#1d1712", "#0c0907"], ["#c79a4e", "#9c7434", "#e0bd78"])]].forEach(([z, w, h, m]) => grupo(g, D - 0.022, Y + 1.92, z, -PI / 2, (t) => V.quadroMoldura(t, w, h, m, imbuia)));
  bloco(g, xBanho, xBanho + 0.12, Y, TETO, zBanho, zJanela - 0.12, branco);
  const jc = [-0.72, Y + 1.25, 0.02, Y + 2.2];
  parede(g, xPia, Y, xBanho, TETO, zJanela, 0.12, [jc], azulejo).geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v / AZ[i % 2]; });
  bloco(g, E, xPia, TETO - 0.28, TETO, zJanela, zJanela - 0.12, azulejo, AZ);
  bloco(g, xPia, xPia + 0.1, Y, TETO, zJanela - 0.12, zFim, azulejo, AZ); bloco(g, E, xPia, Y, TETO, zFim, zFim - 0.1, azulejo, AZ);
  // rodapés
  const rod = mat(0xd9cdbb, { roughness: 0.35 });
  bloco(g, xSofa, xSofa + 0.012, Y, Y + 0.08, zPe, zMuro, rod); bloco(g, D - 0.032, D - 0.02, Y, Y + 0.08, -1.5, zBanho, rod); bloco(g, xBanho, bx0 - 0.05, Y, Y + 0.08, zBanho + 0.012, zBanho, rod); bloco(g, bx1 + 0.05, D, Y, Y + 0.08, zBanho + 0.012, zBanho, rod); bloco(g, xVao, xVao + 0.012, Y, Y + 0.08, zMuro, zMeio, rod);

  // entrada: escada reta da rua até o patamar, depois 7 degraus para a direita até a sala
  const pat = 2.07, xCorr = -1.25;
  bloco(g, xCorr, xCorr + 0.1, 0, Y - 0.14, -0.18, zMeio, branco); bloco(g, E, xCorr, -0.02, 0.0, -0.05, -0.8, piso, PISO);
  for (let i = 0; i < 11; i++) { const z0 = -0.75 - i * 0.312, h = (pat * (i + 1)) / 11; bloco(g, E, xCorr, 0, h - 0.03, z0, zMeio, branco); bloco(g, E, xCorr, h - 0.03, h, z0 + 0.02, z0 - 0.33, degrau); }
  bloco(g, E, xEsc, 0, pat, zMeio, zFundoEsc, degrau);
  const passo = (xVao - xEsc) / 6;
  for (let i = 0; i < 6; i++) { const x0 = xEsc + i * passo, h = pat + ((Y - pat) * (i + 1)) / 7; bloco(g, x0, xVao, pat - 0.2, h - 0.03, zMeio, zFundoEsc, branco); bloco(g, x0 - 0.02, x0 + passo, h - 0.03, h, zMeio, zFundoEsc, degrau); }
  bloco(g, xCorr, xVao, 1.2, Y, zMeio + 0.1, zMeio, branco); bloco(g, xVao, xVao + 0.08, 1.2, Y - 0.14, zMeio, zFundoEsc, branco);
  bloco(g, E, xVao, 0, Y, zFundoEsc, zBalcao, branco);
  // passagem entre o patamar e a escada que desce para a rua, com a folha veneziana branca aberta (foto da sala)
  const vx0 = -2.3, vx1 = -1.52, vt = pat + 2.05, folha = mat(0xe9e9e6, { roughness: 0.45 }), aro = mat(0x8d9195, { roughness: 0.4 });
  bloco(g, E, vx0, pat, vt, zMeio + 0.08, zMeio, branco); bloco(g, vx1, xCorr, pat, vt, zMeio + 0.08, zMeio, branco); bloco(g, E, xCorr, vt, Y + 2.05, zMeio + 0.08, zMeio, branco);
  bloco(g, vx0, vx0 + 0.04, pat, vt, zMeio + 0.09, zMeio - 0.01, aro); bloco(g, vx1 - 0.04, vx1, pat, vt, zMeio + 0.09, zMeio - 0.01, aro); bloco(g, vx0, vx1, vt - 0.04, vt, zMeio + 0.09, zMeio - 0.01, aro);
  bloco(g, vx0 - 0.06, vx0 - 0.03, pat + 0.02, vt - 0.05, zMeio - 0.03, zMeio - 0.75, folha);
  for (let i = 0; i < 30; i++) { const l = bloco(g, vx0 - 0.03, vx0 - 0.018, pat + 0.12 + i * 0.061, pat + 0.17 + i * 0.061, zMeio - 0.09, zMeio - 0.69, folha); l.rotation.z = 0.35; }

  // escada para o 2º andar
  const zt = (zPe + 4.4) / 13, ALTO = 6.14;
  for (let i = 0; i < 13; i++) { const z0 = zPe - i * zt, h = Y + ((ALTO - Y) * (i + 1)) / 13; bloco(g, E, xEsc, h - 0.27, h - 0.03, z0, z0 - zt, branco); bloco(g, E, xEsc, h - 0.03, h, z0 + 0.02, z0 - zt, degrau); }
  // mureta com tampo de granito entre a escada e a cozinha
  bloco(g, E, xVao, Y, Y + 1.02, zFundoEsc, zBalcao, mat(0x7f858a)); bloco(g, E, xVao + 0.04, Y + 1.02, Y + 1.06, zFundoEsc + 0.06, zBalcao - 0.12, granito, [0.8, 0.8]);

  // SALA: sofá escuro com manta cinza de franja e três almofadas
  const sx = px(868), sz0 = pz(775), sz1 = pz(647), sc = (sz0 + sz1) / 2, sw = Math.abs(sz0 - sz1), mantaC = mat(0x9b9ba0, { roughness: 1, tipo: "estopa", side: THREE.DoubleSide });
  const est = (cor, risco) => new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide, map: textura(256, 256, (c) => { c.fillStyle = cor; c.fillRect(0, 0, 256, 256); c.strokeStyle = risco; c.lineWidth = 5; for (let y = -1; y < 5; y++) for (let x = -1; x < 5; x++) { const X = x * 64 + (y % 2) * 32, Z = y * 64 + 32; [26, 16, 7].forEach((r) => { c.beginPath(); c.moveTo(X, Z - r); c.lineTo(X + r, Z); c.lineTo(X, Z + r); c.lineTo(X - r, Z); c.closePath(); c.stroke(); }); } }, 2.4, 2.4) });
  grupo(g, sx, Y, sc, PI / 2, (t) => {
    V.sofaCama(t, sw, { base: mat(0x2c2b33, { roughness: 1, tipo: "tecido" }), capa: { m: mantaC, w: sw * 0.62, x: -sw * 0.08, barra: 0.14 }, almofadas: [[-sw * 0.32, est("#8f8a88", "#c9c5c0"), 0.42, 0.1], [-sw * 0.06, est("#5a5150", "#8f8583"), 0.42, -0.1, 0.35], [sw * 0.3, mat(0x51484a, { roughness: 1, tipo: "estopa", side: THREE.DoubleSide }), 0.42, 0.08]] });
    for (let i = 0; i < 60; i++) { const x = -sw * 0.08 + (i / 59 - 0.5) * sw * 0.6; const f = tubo(t, [[x, 0.27, 0.985], [x + (rnd() - 0.5) * 0.012, 0.225, 0.992], [x + (rnd() - 0.5) * 0.02, 0.175, 0.986]], 0.0028, mantaC); f.castShadow = false; }
  });
  V.felpudo(g, px(978), px(1091), pz(776), pz(657), Y, 0.05, 0x23262e, 0.62);

  // painel da televisão em tábuas escuras, com o rack suspenso
  const rz0 = pz(782), rz1 = pz(650), tab = [0x3a2a25, 0x412e27, 0x352622, 0x46332b].map((c) => mat(c, { roughness: 0.38, tipo: "madeira" }));
  for (let i = 0; i < 9; i++) bloco(g, D - 0.07 + (i % 2) * 0.002, D - 0.02, Y + 0.252 + i * 0.2, Y + 0.448 + i * 0.2, rz0, rz1, tab[(i * 3) % 4]);
  const escura = tab[0]; bloco(g, D - 0.45, D - 0.07, Y + 0.52, Y + 0.62, rz0, rz1, escura); bloco(g, D - 0.42, D - 0.07, Y + 0.26, Y + 0.31, rz0 - 0.1, rz1 + 0.1, escura); [0.04, 0.5].forEach((d) => bloco(g, D - 0.4, D - 0.07, Y + 0.31, Y + 0.52, rz0 - d, rz0 - d - 0.03, escura));
  grupo(g, D - 0.07, Y + 1.36, (rz0 + rz1) / 2, -PI / 2, (t) => V.tv(t, 1.08, { z: 0.07 })); V.macio(g, 0.13, 0.035, 0.2, D - 0.25, Y + 0.335, rz0 - 0.28, preto, 0.008); caixa(g, 0.045, 0.018, 0.16, D - 0.3, Y + 0.63, rz1 + 0.35, preto);
  vaso(g, D - 0.26, Y + 0.685, rz0 - 0.2, 0.085, 0xb08a3e); planta(g, D - 0.26, Y + 0.73, rz0 - 0.2, 0.26, 0x3f8138, 54, 0.4);
  { const x = D - 0.13, z = -1.8, cor = mat(0xa07a4a, { roughness: 1, tipo: "estopa" }); [-0.07, 0.07].forEach((d) => tubo(g, [[x, Y + 2.2, z], [x, Y + 2.0, z + d], [x, Y + 1.86, z + d * 0.9]], 0.0035, cor)); vaso(g, x, Y + 1.83, z, 0.075, 0x8a5a34, "barro"); planta(g, x, Y + 1.88, z, 0.17, 0x3f8a3a, 26, 1.1); [-0.07, -0.03, 0.01, 0.05, 0.08].forEach((d, i) => hera(g, x - 0.05, Y + 1.87, z + d, 0.55 + ((i * 3) % 4) * 0.17, -1, 0, i % 2 ? 0x3f8a3a : 0x5a9a48, 0.066)); }

  // mesinha de ferro e vidro com a imagem de Nossa Senhora e o arranjo de folhas secas
  const mz0 = pz(609), mz1 = pz(510), nx = D - 0.23, ferro = M.ferro(), ml = Math.abs(mz0 - mz1);
  grupo(g, nx, Y, (mz0 + mz1) / 2, -PI / 2, (t) => {
    V.macio(t, ml, 0.012, 0.38, 0, 0.775, 0, mat(0xb4d0cb, { transparent: true, opacity: 0.45, roughness: 0.03, envMapIntensity: 1.6 }), 0.005); [-0.16, 0.16].forEach((z) => tubo(t, [[-ml / 2 + 0.05, 0.762, z], [ml / 2 - 0.05, 0.762, z]], 0.009, ferro)); [-1, 1].forEach((k) => { tubo(t, [[k * (ml / 2 - 0.05), 0.762, -0.16], [k * (ml / 2 - 0.05), 0.762, 0.16]], 0.009, ferro); [-0.15, 0.15].forEach((z) => { tubo(t, [[k * (ml / 2 - 0.06), 0.76, z], [k * (ml / 2 - 0.02), 0.6, z], [k * (ml / 2 - 0.16), 0.36, z * 0.8], [k * (ml / 2 - 0.14), 0.12, z], [k * (ml / 2 - 0.02), 0.012, z * 1.1]], 0.011, ferro); const v = []; for (let i = 0; i < 16; i++) { const an = i * 0.5, r = 0.055 * (1 - i / 19); v.push([k * (ml / 2 - 0.2) - k * Math.cos(an) * r, 0.62 + Math.sin(an) * r, z * 0.9]); } tubo(t, v, 0.006, ferro, 60); }); }); tubo(t, [[-ml / 2 + 0.16, 0.36, 0], [0, 0.31, 0], [ml / 2 - 0.16, 0.36, 0]], 0.009, ferro); [-1, 1].forEach((k) => tubo(t, [[k * (ml / 2 - 0.16), 0.36, -0.12], [k * (ml / 2 - 0.16), 0.36, 0.12]], 0.009, ferro));
  });
  torno(g, [[0, 0], [0.1, 0], [0.1, 0.03], [0.085, 0.04], [0, 0.04]], nx, Y + 0.782, mz0 - 0.68, preto); V.santa(g, nx, Y + 0.82, mz0 - 0.68, 1.15, 0x8a6a34);
  { const z = mz0 - 0.3, y = Y + 0.782; torno(g, [[0, 0.004], [0.062, 0.004], [0.07, 0.05], [0.055, 0.2], [0.075, 0.3], [0.071, 0.3], [0.05, 0.2]], nx, y, z, M.vidroClaro()); for (let i = 0; i < 40; i++) { const an = rnd() * 6.3, r = rnd() * 0.05; bola(g, nx + Math.cos(an) * r, y + 0.018 + rnd() * 0.055, z + Math.sin(an) * r, 0.011, 0.008, 0.01, mat([0x8d8378, 0xb9b0a3, 0x5f5850][i % 3], { roughness: 0.5 })); }
    const galho = mat(0x6b4326, { roughness: 0.8 }); for (let i = 0; i < 7; i++) { const an = i * 0.9 + 0.4, l = 0.13 + (i % 3) * 0.05, h = 0.55 + ((i * 3) % 5) * 0.09, tp = [nx - Math.abs(Math.cos(an)) * l * 0.7, y + h, z + Math.sin(an) * l * 1.5], md = [nx, y + h * 0.5, z + Math.sin(an) * l * 0.4]; tubo(g, [[nx, y + 0.06, z], md, tp], 0.004, galho); for (let k = 0; k < 5; k++) { const q = 0.3 + k * 0.17; planta(g, md[0] + (tp[0] - md[0]) * q, md[1] + (tp[1] - md[1]) * q, md[2] + (tp[2] - md[2]) * q, 0.1, [0xb4511f, 0xcb6a2c, 0x96401c][k % 3], 8, 0.35, "comum"); } } }

  // quadro de três partes na parede do sofá
  { const q = malha(g, new THREE.PlaneGeometry(1.2, 0.78), new THREE.MeshStandardMaterial({ map: V.arvoreTripla(), transparent: true, alphaTest: 0.3, roughness: 0.6 }), xSofa + 0.02, Y + 1.68, sc); q.rotation.y = PI / 2; }
  V.ventilador(g, 0.75, TETO, -3.1, louca); V.tomada(g, D - 0.021, Y + 1.12, mz1 - 0.12, -PI / 2);
  // cortinas cinza da varanda
  cortina(g, portaVaranda[0] - 0.28, portaVaranda[0] + 0.42, Y + 0.03, Y + 2.3, -1.61, 0xb9bbc0, 0); cortina(g, portaVaranda[2] - 0.34, portaVaranda[2] + 0.18, Y + 0.03, Y + 2.3, -1.61, 0xb9bbc0, 0);
  { const v = cone(g, 0.012, 0.012, 2.6, (portaVaranda[0] + portaVaranda[2]) / 2, Y + 2.32, -1.61, cromo); v.rotation.z = PI / 2; [-1.3, 1.3].forEach((d) => bola(g, (portaVaranda[0] + portaVaranda[2]) / 2 + d, Y + 2.32, -1.61, 0.024, 0.024, 0.024, cromo)); }

  // COZINHA: geladeira e armário nos dois retângulos "Armários"
  const gz0 = pz(475), gz1 = gz0 - 0.68, az0 = gz1 - 0.1, ax = E + 0.03;
  grupo(g, E + 0.04, Y, (gz0 + gz1) / 2, PI / 2, (t) => V.geladeira(t, 0.68, 1.76, 0.68)); vaso(g, E + 0.38, Y + 1.85, gz0 - 0.34, 0.11, 0x4a4744); planta(g, E + 0.38, Y + 1.9, gz0 - 0.34, 0.4, 0x3c8a2c, 90, 0.75, "fina"); planta(g, E + 0.38, Y + 1.9, gz0 - 0.34, 0.3, 0x55a03a, 40, 0.5);
  grupo(g, ax, Y, az0, PI / 2, (t) => {
    V.armario(t, 1.15, madeira, grafite); const c = [[0, 0], [0.075, 0], [0.085, 0.03], [0.07, 0.17], [0.045, 0.2], [0.05, 0.22], [0, 0.23]]; torno(t, [[0, 0], [0.085, 0], [0.09, 0.06], [0.06, 0.09]], 0.12, 0.896, 0.26, preto); torno(t, [[0.055, 0.09], [0.075, 0.27], [0.07, 0.27], [0.05, 0.09]], 0.12, 0.896, 0.26, M.vidroClaro()); torno(t, [[0.076, 0.27], [0.07, 0.295], [0, 0.3]], 0.12, 0.896, 0.26, preto);
    V.macio(t, 0.25, 0.09, 0.24, 0.36, 0.945, 0.24, preto, 0.03); V.macio(t, 0.24, 0.05, 0.22, 0.36, 1.012, 0.24, mat(0x2a2a2e, { roughness: 0.25 }), 0.022); V.cafeteira(t, 0.66, 0.896, 0.23); torno(t, c, 0.96, 0.896, 0.22, cromo); tubo(t, [[1.0, 1.08, 0.22], [1.07, 1.05, 0.22], [1.04, 0.95, 0.22]], 0.008, preto);
    [0.4, 0.62, 0.8].forEach((x, i) => { torno(t, [[0, 0], [0.05, 0], [0.052, 0.1 + i * 0.02], [0.045, 0.12 + i * 0.02]], x, 1.88, 0.16, M.vidroClaro(), 24); cone(t, 0.044, 0.044, 0.07, x, 1.92, 0.16, mat([0x8a5a34, 0xe2d6bd, 0x3a241a][i])); torno(t, [[0.053, 0], [0.053, 0.022], [0, 0.024]], x, 1.995 + i * 0.02, 0.16, madeira, 24); });
  });
  const pas = V.passadeira("#77787c", "#1c1c20", "#a5a6ab"); V.tapete(g, E + 0.82, az0 - 0.6, 1.3, 0.46, Y, pas, { rot: PI / 2 });

  // mesa: 1,2 x 0,75 e quatro cadeiras, duas de cada lado, como na foto
  const tx = -0.62, tz = -6.62, clara = mat(0xa9825a, { roughness: 0.42, tipo: "madeira" }), estofado = mat(0xb3a89c, { roughness: 1, tipo: "tecido", side: THREE.DoubleSide }), renda = V.renda();
  caixa(g, 0.76, 0.032, 1.22, tx, Y + 0.765, tz, clara); caixa(g, 0.62, 0.075, 1.08, tx, Y + 0.71, tz, clara); [-0.32, 0.32].forEach((p) => [-0.55, 0.55].forEach((q) => { const m = malha(g, new THREE.CylinderGeometry(0.048, 0.034, 0.75, 4), clara, tx + p, Y + 0.375, tz + q); m.rotation.y = PI / 4; }));
  const pano = (w, l, x, y, z, rx, ry) => { const t = renda.map.clone(); t.repeat.set(w / 0.4, l / 0.4); const p = malha(g, new THREE.PlaneGeometry(w, l), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.06, side: THREE.DoubleSide, roughness: 1 }), x, y, z); p.rotation.set(rx, ry, 0); p.castShadow = false; }; pano(0.42, 1.24, tx, Y + 0.783, tz, -PI / 2, 0); [-0.622, 0.622].forEach((d) => pano(0.42, 0.24, tx, Y + 0.663, tz + d, 0, 0));
  torno(g, [[0, 0], [0.07, 0], [0.025, 0.014], [0.02, 0.07], [0.09, 0.085], [0.165, 0.1], [0.175, 0.125], [0.165, 0.112], [0, 0.09]], tx, Y + 0.784, tz - 0.1, M.louca(), 40); [[0.04, 0.03, 0xd6a12c], [-0.05, 0.02, 0xc9382a], [0, -0.06, 0x8aa83a], [0.08, -0.04, 0xe0742a], [-0.03, 0.08, 0xd6a12c]].forEach(([p, q, c]) => bola(g, tx + p, Y + 0.915, tz - 0.1 + q, 0.04, 0.037, 0.04, mat(c, { roughness: 0.4 })));
  [[-1, -0.3], [-1, 0.3], [1, -0.3], [1, 0.3]].forEach(([s, dz], i) => grupo(g, tx + s * 0.5, Y, tz + dz, (-s * PI) / 2 + (i - 1.5) * 0.03, (t) => V.cadeiraJantar(t, clara, estofado, { alto: 0.98 })));

  // parede da janela: gaveteiro com a fritadeira e bebedouro
  const wz = zJanela, gx = xPia + 0.36;
  esquadria(g, ...jc, wz - 0.06, M.aluminio(), true); bloco(g, jc[0], jc[2], jc[1], jc[3], wz - 0.1, wz - 0.11, acesa(0xaeb9cc, 0.9));
  const forro = mat(0xffffff, { transparent: true, opacity: 0.48, roughness: 1, side: THREE.DoubleSide }), cortR = (w, h, x, y, z, ry = 0) => { const t = renda.map.clone(); t.repeat.set(w * 3.2, h * 3.2); const p = malha(g, superficie(80, 6, (u, v) => [(u - 0.5) * w, (v - 0.5) * h, Math.sin(u * w * 44) * 0.013 * (1.2 - v)]), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.06, side: THREE.DoubleSide, roughness: 1 }), x, y, z); p.rotation.y = ry; p.castShadow = false; const f = malha(g, superficie(80, 4, (u, v) => [(u - 0.5) * w, (v - 0.5) * h, Math.sin(u * w * 44) * 0.012 - 0.008]), forro, x, y, z); f.rotation.y = ry; f.castShadow = false; };
  // estampa miúda na barra da cortina, como na foto
  const estampa = (w, x, y, z, ry = 0) => placa(g, w, 0.14, x, y, z, ry, (c, a, h) => { for (let i = 0; i < 6; i++) { const X = (i + 0.5) * (a / 6), k = i % 2 ? "#3a3a40" : "#b23a34"; c.fillStyle = c.strokeStyle = k; c.lineWidth = 6; c.beginPath(); c.moveTo(X - 26, h * 0.42); c.lineTo(X + 26, h * 0.42); c.quadraticCurveTo(X + 22, h * 0.8, X, h * 0.8); c.quadraticCurveTo(X - 22, h * 0.8, X - 26, h * 0.42); c.fill(); c.beginPath(); c.arc(X + 30, h * 0.55, 10, -1.6, 1.6); c.stroke(); c.beginPath(); c.moveTo(X - 6, h * 0.34); c.quadraticCurveTo(X + 6, h * 0.22, X - 2, h * 0.1); c.stroke(); } }, 1024);
  cortR(0.98, 0.96, -0.35, Y + 1.71, wz + 0.05); estampa(0.96, -0.35, Y + 1.34, wz + 0.075); cortR(1.02, 0.26, -0.35, Y + 2.2, wz + 0.075); { const v = cone(g, 0.01, 0.01, 1.1, -0.35, Y + 2.33, wz + 0.06, cromo); v.rotation.z = PI / 2; }
  bloco(g, gx - 0.28, gx + 0.28, Y + 0.08, Y + 0.84, wz + 0.4, wz + 0.01, clara); [-0.24, 0.24].forEach((x) => [0.05, 0.36].forEach((d) => cone(g, 0.014, 0.02, 0.08, gx + x, Y + 0.04, wz + d, clara))); [0, 1, 2].forEach((i) => { bloco(g, gx - 0.265, gx + 0.265, Y + 0.1 + i * 0.245, Y + 0.335 + i * 0.245, wz + 0.416, wz + 0.4, clara); caixa(g, 0.2, 0.014, 0.02, gx, Y + 0.28 + i * 0.245, wz + 0.427, cromo); });
  V.airfryer(g, gx, Y + 0.84, wz + 0.19); caixa(g, 0.3, 0.8, 0.012, -0.16, Y + 0.4, wz + 0.02, louca); V.macio(g, 0.34, 0.82, 0.32, -0.16, Y + 0.41, wz + 0.18, louca, 0.02); grupo(g, -0.16, Y + 0.82, wz + 0.03, 0, V.bebedouro);

  // PIA COM FOGÃO ("Louça" na planta)
  const fz = zJanela - 0.2; grupo(g, xPia - 0.02, Y, fz - 0.26, -PI / 2, (t) => { V.fogao(t, 0.54, 0.56, { toalha: true }); const p = malha(t, new THREE.PlaneGeometry(0.6, 0.62), renda, 0, 0.8745, 0.29); p.rotation.x = -PI / 2; p.castShadow = false; const q = malha(t, new THREE.PlaneGeometry(0.6, 0.1), renda, 0, 0.824, 0.602); q.castShadow = false; });
  torno(g, [[0, 0], [0.055, 0], [0.06, 0.15], [0.055, 0.15], [0.05, 0.01]], xPia - 0.24, Y + 0.876, fz - 0.2, preto); [[-0.02, 0.01, 0.1], [0.025, 0, -0.12], [0, -0.025, 0.02], [0.01, 0.028, 0.16]].forEach(([p, q, k], i) => { const u = cone(g, 0.006, 0.006, 0.24, xPia - 0.24 + p, Y + 1.02, fz - 0.2 + q, i % 2 ? clara : preto); u.rotation.z = -k; const c = bola(g, xPia - 0.24 + p + k * 0.12, Y + 1.15, fz - 0.2 + q, 0.026, 0.04, 0.009, i % 2 ? clara : preto); c.rotation.z = -k; });
  const p0 = fz - 0.72, p1 = p0 - 1.05, ix = xPia - 0.52, cu = [ix + 0.08, xPia - 0.11, p0 - 0.12, p0 - 0.52];
  bloco(g, ix, xPia, Y, Y + 0.64, p0, p1, azulejo, AZ); bloco(g, ix, ix + 0.05, Y + 0.64, Y + 0.8, p0, p1, azulejo, AZ); [[p0, p0 - 0.05], [p1 + 0.05, p1]].forEach(([p, q]) => bloco(g, ix, xPia, Y + 0.64, Y + 0.8, p, q, azulejo, AZ));
  [[ix - 0.02, cu[0], p0 + 0.01, p1], [cu[1], xPia, p0 + 0.01, p1], [cu[0], cu[1], p0 + 0.01, cu[2]], [cu[0], cu[1], cu[3], p1]].forEach(([p, q, r, t]) => caixa(g, q - p, 0.035, r - t, (p + q) / 2, Y + 0.822, (r + t) / 2, inox, true)); caixa(g, cu[1] - cu[0], 0.01, 0.4, (cu[0] + cu[1]) / 2, Y + 0.67, p0 - 0.32, inox, true); [[cu[0], 0.006, 0.4, 0], [cu[1], 0.006, 0.4, 0]].forEach(([x, w, l]) => caixa(g, w, 0.16, l, x, Y + 0.745, p0 - 0.32, inox)); [cu[2], cu[3]].forEach((z) => caixa(g, cu[1] - cu[0], 0.16, 0.006, (cu[0] + cu[1]) / 2, Y + 0.745, z, inox)); torno(g, [[0, 0.003], [0.035, 0.003], [0.04, 0]], (cu[0] + cu[1]) / 2, Y + 0.676, p0 - 0.32, cromo); bloco(g, xPia - 0.02, xPia, Y + 0.84, Y + 0.9, p0, p1, inox);
  [0, 1].forEach((i) => { const z = p0 - 0.14 - i * 0.42; bloco(g, ix - 0.02, ix - 0.005, Y + 0.12, Y + 0.76, z, z - 0.4, M.aluminio()); bloco(g, ix - 0.025, ix - 0.018, Y + 0.15, Y + 0.73, z - 0.03, z - 0.37, mat(0x2c2d31, { roughness: 0.2 })); caixa(g, 0.014, 0.12, 0.014, ix - 0.032, Y + 0.5, z - (i ? 0.05 : 0.35), cromo); });
  grupo(g, xPia - 0.06, Y + 0.84, p0 - 0.32, -PI / 2, (t) => V.torneira(t, 0, 0, 0)); grupo(g, ix + 0.24, Y + 0.84, p0 - 0.8, -PI / 2, (t) => V.escorredor(t, 0, 0, 0)); torno(g, [[0, 0], [0.032, 0], [0.034, 0.12], [0.012, 0.14], [0.01, 0.18], [0, 0.182]], xPia - 0.08, Y + 0.84, p0 - 0.08, mat(0x4a9a5a, { transparent: true, opacity: 0.8, roughness: 0.1 }));
  cortR(1.0, 0.62, xPia - 0.04, Y + 1.62, p0 - 0.5, PI / 2); bloco(g, xPia - 0.015, xPia - 0.005, Y + 1.3, Y + 2.0, p0 - 0.05, p0 - 0.95, acesa(0xc9d6e6, 1.1)); { const v = cone(g, 0.01, 0.01, 1.08, xPia - 0.04, Y + 1.94, p0 - 0.5, cromo); v.rotation.x = PI / 2; }
  V.tapete(g, E + 0.38, fz - 0.28, 0.62, 0.42, Y, pas, { rot: PI / 2 }); V.tapete(g, E + 0.38, p0 - 0.45, 0.68, 0.42, Y, pas, { rot: PI / 2 }); V.tomada(g, xPia - 0.001, Y + 1.12, fz - 0.62, -PI / 2);
  [[-0.9, -6.7], [-1.85, -8.7]].forEach(([x, z]) => { torno(g, [[0, 0], [0.12, 0.012], [0.14, 0.05], [0.14, 0.07], [0, 0.07]], x, TETO - 0.07, z, acesa(0xfff2dc, 2.2)); });
}
// posição e força das luzes do 1º andar
export const LUZES_1 = [[0.75, 5.5, -3.2, 9], [-0.9, 5.75, -6.7, 9], [-1.85, 5.75, -8.7, 4], [-1.85, 2.95, -1.6, 4], [-1.9, 5.0, -4.75, 4], [1.2, 5.7, -7.0, 3.5]];
