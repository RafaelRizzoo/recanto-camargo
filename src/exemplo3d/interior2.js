// Recanto 2, 1º andar, a partir da planta rascunhada por Rizzo e das fotos.
// A planta não tem cotas: a escala usa a largura estimada da fachada (428 px do rascunho = 4,94 m).
import * as THREE from "three";
import { mat, caixa, parede, textura, planta, vaso, cortina, esquadria, rnd, bloco, ladrilho, cone } from "./pecas.js";
import { loucas, mosaico, azulejoBege } from "./banheiro.js";

const Y = 3.4, TETO = 6.15, E = -2.47, D = 2.47; // piso do 1º andar, teto, parede esquerda e direita (vista da rua)
export const px = (x) => (x - 745) / 86.6 - 2.47, pz = (y) => -1.47 - (846 - y) / 86.6; // planta -> metros

export function interiorRecanto2(g, portaVaranda, janela) {
  const branco = mat(0xf1efec), teto = mat(0xf6f4f1), PISO = [0.46, 0.46], AZ = [0.34, 0.48];
  const piso = new THREE.MeshStandardMaterial({ map: ladrilho("#e9e1d3", "#6d625a", 2), roughness: 0.28 });
  const azulejo = new THREE.MeshStandardMaterial({ map: ladrilho("#f4f3f0", "#a08a78", 2), roughness: 0.2 });
  const degrau = mat(0xe3d9c9, { roughness: 0.4 }), madeira = mat(0x70503a, { roughness: 0.6 }), grafite = mat(0x4b4c50, { roughness: 0.6 });
  const preto = mat(0x1b1b1d, { roughness: 0.5 }), louca = mat(0xf5f5f3, { roughness: 0.3 }), cromo = mat(0xc3c6ca, { metalness: 0.25, roughness: 0.3 });
  const granito = new THREE.MeshStandardMaterial({ roughness: 0.18, map: textura(256, 256, (c) => { c.fillStyle = "#4b403c"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { c.fillStyle = ["#2b2523", "#75655d", "#97857a", "#1c1817"][Math.floor(rnd() * 4)]; c.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 4, 2 + rnd() * 4); } }) });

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
  const bx0 = 1.0, bx1 = 1.72, imbuia = mat(0x3a2119, { roughness: 0.35 });
  parede(g, xBanho, Y, D, TETO, zBanho, 0.12, [[bx0, Y, bx1, Y + 2.1]], branco);
  [[bx0 - 0.05, bx0 + 0.04], [bx1 - 0.04, bx1 + 0.05]].forEach(([a, b]) => bloco(g, a, b, Y, Y + 2.14, zBanho + 0.02, zBanho - 0.14, imbuia)); bloco(g, bx0 - 0.05, bx1 + 0.05, Y + 2.06, Y + 2.14, zBanho + 0.02, zBanho - 0.14, imbuia);
  // banheiro da sala (foto de Rizzo): mosaico no fundo, janela, pia e vaso na parede da direita
  const mos = mosaico(), bege = azulejoBege(), zB = zBanho - 0.12, zF = zJanela;
  parede(g, xBanho + 0.12, Y, D, TETO, zF + 0.02, 0.02, [], mos).geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v / [0.33, 0.45][i % 2]; });
  bloco(g, D - 0.02, D, Y, TETO, zB, zF, bege, [0.33, 0.45]); bloco(g, xBanho + 0.12, xBanho + 0.14, Y, TETO, zB, zF, bege, [0.33, 0.45]);
  bloco(g, 0.85, 1.35, Y + 1.45, Y + 1.95, zF + 0.035, zF + 0.02, mat(0x9fb2cc, { roughness: 0.2 })); esquadria(g, 0.85, Y + 1.45, 1.35, Y + 1.95, zF + 0.05, mat(0xb9bcc0));
  loucas(g, D - 0.02, -1, Y, zB - 0.33, zB - 0.93, { espelho: false });
  bloco(g, 1.1, 1.65, Y, Y + 0.012, zB - 0.12, zB - 0.5, mat(0x6d6a68, { roughness: 1 }));
  // vaso alto ao lado da porta e os dois quadros sobre a mesinha
  cone(g, 0.1, 0.15, 0.5, 2.2, Y + 0.25, zBanho + 0.3, mat(0x1b1b1d, { roughness: 0.5 })); planta(g, 2.2, Y + 0.48, zBanho + 0.3, 0.5, 0x4c9a35, 90, 0.2);
  const folhas = (fundo, cor) => new THREE.MeshStandardMaterial({ roughness: 0.6, map: textura(256, 320, (c) => { c.fillStyle = fundo; c.fillRect(0, 0, 256, 320); c.strokeStyle = cor; for (let k = 0; k < 7; k++) { const x = 30 + rnd() * 190, y = 60 + rnd() * 230; c.lineWidth = 5; for (let j = -5; j < 6; j++) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + j * 9, y - 30, x + j * 13, y - 58 + Math.abs(j) * 7); c.stroke(); } } }) });
  [[zBanho + 0.55, 0.42, 0.62, folhas("#b7ab9e", "#8b7c6f")], [zBanho + 1.18, 0.62, 0.62, folhas("#17120d", "#c79a4e")]].forEach(([z, w, h, m]) => { caixa(g, 0.03, h + 0.05, w + 0.05, D - 0.035, Y + 1.92, z, imbuia); caixa(g, 0.012, h, w, D - 0.052, Y + 1.92, z, m); });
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

  // SALA
  const sx = px(868), sz0 = pz(775), sz1 = pz(647), tecido = mat(0x2c2b33, { roughness: 0.95 }), manta = mat(0x8c8c90, { roughness: 1 });
  bloco(g, sx, sx + 0.8, Y + 0.24, Y + 0.44, sz0, sz1, tecido);
  const enc = bloco(g, sx, sx + 0.16, Y + 0.36, Y + 0.9, sz0, sz1, tecido); enc.rotation.z = 0.16;
  bloco(g, sx + 0.14, sx + 0.83, Y + 0.44, Y + 0.455, sz0 - 0.25, sz1 + 0.12, manta); bloco(g, sx + 0.815, sx + 0.83, Y + 0.17, Y + 0.455, sz0 - 0.3, sz1 + 0.12, manta);
  const m2 = bloco(g, sx + 0.155, sx + 0.17, Y + 0.45, Y + 0.93, sz0 - 0.25, sz1 + 0.12, manta); m2.rotation.z = 0.16;
  [[0.42, 0x8f8a88], [0.62, 0x6d6361], [0.86, 0x51484a]].forEach(([d, c], i) => { const a = caixa(g, 0.13, 0.4, 0.4, sx + 0.3 + i * 0.07, Y + 0.65, sz0 - d, mat(c, { roughness: 1 })); a.rotation.set(0, (i - 1) * 0.12, 0.34); });
  [[0.1, 0.12], [0.7, 0.12], [0.1, 1.36], [0.7, 1.36]].forEach(([a, b]) => cone(g, 0.018, 0.026, 0.24, sx + a, Y + 0.12, sz0 - b, cromo));

  const felpa = new THREE.MeshStandardMaterial({ roughness: 1, map: textura(512, 512, (c) => { c.fillStyle = "#0b0d12"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { const v = 10 + rnd() * 34; c.strokeStyle = `rgb(${v},${v + 3},${v + 9})`; const x = rnd() * 512, y = rnd() * 512; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rnd() * 12 - 6, y + rnd() * 12 - 6); c.stroke(); } }) });
  bloco(g, px(978), px(1091), Y, Y + 0.035, pz(776), pz(657), felpa, [1.3, 1.4]);

  const escura = mat(0x3a2a25, { roughness: 0.4 }), rz0 = pz(782), rz1 = pz(650);
  bloco(g, D - 0.07, D - 0.02, Y + 0.25, Y + 2.05, rz0, rz1, escura); bloco(g, D - 0.45, D - 0.07, Y + 0.52, Y + 0.62, rz0, rz1, escura); bloco(g, D - 0.42, D - 0.07, Y + 0.26, Y + 0.31, rz0 - 0.1, rz1 + 0.1, escura);
  bloco(g, D - 0.4, D - 0.07, Y + 0.31, Y + 0.52, rz0 - 0.5, rz0 - 0.54, escura);
  bloco(g, D - 0.14, D - 0.09, Y + 1.05, Y + 1.65, rz0 - 0.2, rz1 + 0.24, mat(0x08090b, { roughness: 0.12 }));
  vaso(g, D - 0.26, Y + 0.7, rz0 - 0.35, 0.06, 0xb08a3e); planta(g, D - 0.26, Y + 0.74, rz0 - 0.35, 0.2, 0x3f8138, 50, 0.4);
  for (let i = 0; i < 6; i++) planta(g, D - 0.12, Y + 1.75 - i * 0.16, -1.8, 0.13, 0x3f8a3a, 16, 1.6);
  caixa(g, 0.01, 0.35, 0.01, D - 0.12, Y + 1.95, -1.8, mat(0xa07a4a));

  // mesinha de vidro com a imagem de Nossa Senhora e o arranjo
  const mx0 = D - 0.42, mz0 = pz(609), mz1 = pz(510);
  bloco(g, mx0, D - 0.04, Y + 0.76, Y + 0.785, mz0, mz1, mat(0xdfe6e8, { roughness: 0.05, metalness: 0.15 }));
  [[mx0 + 0.02, mz0 - 0.02], [mx0 + 0.02, mz1 + 0.02], [D - 0.06, mz0 - 0.02], [D - 0.06, mz1 + 0.02]].forEach(([x, z]) => caixa(g, 0.025, 0.76, 0.025, x, Y + 0.38, z, preto));
  const ouro = mat(0xb98a45, { metalness: 0.35, roughness: 0.45 }), nx = D - 0.23, nz = mz0 - 0.62;
  cone(g, 0.1, 0.09, 0.04, nx, Y + 0.805, nz, preto); cone(g, 0.1, 0.028, 0.3, nx, Y + 0.975, nz, ouro); const cab = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 12), mat(0x3b241a)); cab.position.set(nx, Y + 1.145, nz); g.add(cab); cone(g, 0.024, 0.036, 0.045, nx, Y + 1.19, nz, ouro);
  cone(g, 0.065, 0.075, 0.27, nx, Y + 0.92, mz0 - 0.3, mat(0xd6d0c6, { roughness: 0.9 }));
  planta(g, nx, Y + 1.03, mz0 - 0.3, 0.5, 0xc2571f, 34, -0.25); planta(g, nx, Y + 1.25, mz0 - 0.3, 0.22, 0xd9702a, 40, 0.2);

  // quadro de três partes na parede do sofá
  const arvore = textura(768, 512, (c) => {
    c.strokeStyle = "#161616"; c.lineWidth = 12; [6, 262, 518].forEach((x) => c.strokeRect(x + 6, 10, 232, 492));
    const ramo = (x, y, a, l, w) => { if (w < 0.8) { c.fillStyle = "#161616"; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); return; } const X = x + Math.cos(a) * l, V = y + Math.sin(a) * l; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(X, V); c.stroke(); [-0.55, 0.05, 0.6].forEach((d) => ramo(X, V, a + d + (rnd() - 0.5) * 0.4, l * 0.76, w * 0.6)); };
    ramo(384, 500, -Math.PI / 2, 130, 30);
  });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.76), new THREE.MeshStandardMaterial({ map: arvore, transparent: true, alphaTest: 0.3, roughness: 0.7 }));
  q.rotation.y = Math.PI / 2; q.position.set(xSofa + 0.02, Y + 1.65, (sz0 + sz1) / 2); g.add(q);

  // ventilador de teto
  const vx = 0.75, vz = -3.1; cone(g, 0.02, 0.02, 0.26, vx, TETO - 0.13, vz, louca); cone(g, 0.1, 0.1, 0.09, vx, TETO - 0.3, vz, louca); cone(g, 0.05, 0.075, 0.12, vx, TETO - 0.41, vz, new THREE.MeshBasicMaterial({ color: 0xfff3dc }));
  for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3 + 0.4, p = caixa(g, 0.5, 0.012, 0.13, vx + Math.cos(a) * 0.36, TETO - 0.29, vz - Math.sin(a) * 0.36, louca); p.rotation.y = a; }
  // cortinas cinza da varanda
  cortina(g, portaVaranda[0] - 0.25, portaVaranda[0] + 0.4, Y + 0.03, Y + 2.3, -1.6, 0xb9bbc0, 0); cortina(g, portaVaranda[2] - 0.32, portaVaranda[2] + 0.15, Y + 0.03, Y + 2.3, -1.6, 0xb9bbc0, 0);
  caixa(g, 2.5, 0.025, 0.025, (portaVaranda[0] + portaVaranda[2]) / 2, Y + 2.32, -1.6, louca);

  // COZINHA: geladeira e armário nos dois retângulos "Armários"
  const gz0 = pz(475), gz1 = gz0 - 0.68;
  bloco(g, E + 0.05, E + 0.72, Y + 0.04, Y + 1.76, gz0, gz1, louca); bloco(g, E + 0.72, E + 0.725, Y + 1.13, Y + 1.145, gz0, gz1, grafite);
  bloco(g, E + 0.72, E + 0.75, Y + 1.17, Y + 1.22, gz0 - 0.03, gz0 - 0.33, cromo); bloco(g, E + 0.72, E + 0.75, Y + 1.05, Y + 1.1, gz0 - 0.03, gz0 - 0.33, cromo);
  vaso(g, E + 0.38, Y + 1.83, gz0 - 0.34, 0.09, 0x4a4744); planta(g, E + 0.38, Y + 1.88, gz0 - 0.34, 0.32, 0x3c8a2c, 80, 0.6);
  const az0 = gz1 - 0.1, az1 = az0 - 1.15, ax = E + 0.04, L = az0 - az1;
  bloco(g, ax, ax + 0.03, Y + 0.14, Y + 1.85, az0, az1, madeira); bloco(g, ax, ax + 0.42, Y + 0.14, Y + 0.88, az0, az1, madeira); bloco(g, ax, ax + 0.45, Y + 0.88, Y + 0.91, az0 + 0.01, az1 - 0.01, madeira);
  bloco(g, ax, ax + 0.32, Y + 1.3, Y + 1.85, az0, az1, madeira);
  for (let i = 0; i < 4; i++) {
    const a = az0 - 0.015 - (i * L) / 4, b = a - L / 4 + 0.02, meia = i < 2;
    bloco(g, ax + 0.42, ax + 0.435, Y + 0.16, Y + (meia ? 0.66 : 0.86), a, b, grafite); bloco(g, ax + 0.435, ax + 0.45, Y + (meia ? 0.62 : 0.81), Y + (meia ? 0.65 : 0.84), a - 0.03, b + 0.03, madeira);
    bloco(g, ax + 0.32, ax + 0.335, Y + (meia ? 1.45 : 1.31), Y + 1.84, a, b, grafite); bloco(g, ax + 0.335, ax + 0.35, Y + (meia ? 1.46 : 1.32), Y + (meia ? 1.49 : 1.35), a - 0.03, b + 0.03, madeira);
  }
  bloco(g, ax + 0.325, ax + 0.33, Y + 1.31, Y + 1.44, az0 - 0.02, az0 - L / 2, mat(0x5e3a22));
  [0, 1].forEach((k) => [0.05, 0.38].forEach((d) => caixa(g, 0.04, 0.14, 0.04, ax + d, Y + 0.07, k ? az1 + 0.05 : az0 - 0.05, madeira)));
  cone(g, 0.07, 0.055, 0.2, ax + 0.27, Y + 1.01, az0 - 0.12, cromo); bloco(g, ax + 0.14, ax + 0.38, Y + 0.91, Y + 0.98, az0 - 0.26, az0 - 0.5, preto);
  cone(g, 0.075, 0.07, 0.15, ax + 0.27, Y + 0.99, az0 - 0.68, preto); bloco(g, ax + 0.12, ax + 0.3, Y + 1.12, Y + 1.24, az0 - 0.59, az0 - 0.78, preto); bloco(g, ax + 0.1, ax + 0.4, Y + 0.91, Y + 1.21, az0 - 0.86, az0 - 1.1, preto);
  [0.4, 0.75].forEach((d) => { cone(g, 0.05, 0.05, 0.13, ax + 0.16, Y + 1.915, az0 - d, mat(0xc5d4b5, { roughness: 0.2 })); cone(g, 0.055, 0.055, 0.025, ax + 0.16, Y + 1.99, az0 - d, madeira); });

  const passadeira = new THREE.MeshStandardMaterial({ roughness: 1, map: textura(256, 512, (c) => { c.fillStyle = "#77787c"; c.fillRect(0, 0, 256, 512); c.fillStyle = "#1c1c20"; c.fillRect(0, 0, 52, 512); c.strokeStyle = "#1c1c20"; c.lineWidth = 8; c.strokeRect(4, 4, 248, 504); c.fillStyle = "#8a8b90"; for (let y = 12; y < 512; y += 20) [14, 36].forEach((x) => { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }); c.fillStyle = "#2a2a2f"; [90, 256, 422].forEach((y) => { c.beginPath(); c.arc(158, y - 14, 34, Math.PI, 0); c.fill(); c.fillRect(134, y - 8, 48, 36); }); }) });
  const tapete = (x, z, w, l) => { const t = caixa(g, w, 0.012, l, x, Y + 0.008, z, passadeira); t.castShadow = false; };
  tapete(E + 0.8, az0 - 0.6, 0.45, 1.3);

  // mesa: 1,2 x 0,75 e quatro cadeiras, duas de cada lado, como na foto
  const tx = -0.62, tz = -6.62, clara = mat(0x94704c, { roughness: 0.55 }), estofado = mat(0xa79c92, { roughness: 1 });
  caixa(g, 0.74, 0.035, 1.2, tx, Y + 0.765, tz, clara); [-0.32, 0.32].forEach((a) => [-0.55, 0.55].forEach((b) => caixa(g, 0.065, 0.75, 0.065, tx + a, Y + 0.375, tz + b, clara)));
  caixa(g, 0.62, 0.07, 1.08, tx, Y + 0.7, tz, clara);
  const renda = new THREE.MeshStandardMaterial({ transparent: true, side: THREE.DoubleSide, roughness: 1, map: textura(256, 256, (c) => { c.fillStyle = "rgba(255,255,255,.62)"; c.fillRect(0, 0, 256, 256); c.fillStyle = "rgba(255,255,255,1)"; for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) { c.beginPath(); c.arc(x + 8, y + 8, 5, 0, 7); c.fill(); } }, 2, 5) });
  caixa(g, 0.4, 0.006, 1.22, tx, Y + 0.788, tz, renda); caixa(g, 0.4, 0.24, 0.006, tx, Y + 0.67, tz + 0.61, renda);
  cone(g, 0.07, 0.04, 0.07, tx, Y + 0.825, tz - 0.12, louca); cone(g, 0.15, 0.16, 0.02, tx, Y + 0.87, tz - 0.12, louca);
  [[-1, -0.29], [-1, 0.29], [1, -0.29], [1, 0.29]].forEach(([s, dz]) => {
    const cx = tx + s * 0.36, cz = tz + dz; caixa(g, 0.4, 0.06, 0.4, cx, Y + 0.46, cz, estofado);
    [-0.17, 0.17].forEach((b) => { caixa(g, 0.04, 0.45, 0.04, cx - s * 0.17, Y + 0.225, cz + b, clara); caixa(g, 0.04, 0.95, 0.04, cx + s * 0.18, Y + 0.475, cz + b, clara); }); caixa(g, 0.045, 0.34, 0.33, cx + s * 0.18, Y + 0.76, cz, estofado);
  });

  // parede da janela: gaveteiro, garrafa e bebedouro
  const wz = zJanela, gx = xPia + 0.33;
  esquadria(g, ...jc, wz - 0.06, mat(0xd8d8d8), true); bloco(g, jc[0], jc[2], jc[1], jc[3], wz - 0.1, wz - 0.11, mat(0x9aa0b0, { roughness: 0.3 }));
  const rendaJ = renda.clone(); rendaJ.opacity = 0.85;
  caixa(g, 0.95, 0.75, 0.006, -0.35, Y + 1.62, wz + 0.05, rendaJ); caixa(g, 1.0, 0.24, 0.008, -0.35, Y + 2.2, wz + 0.07, rendaJ); caixa(g, 1.05, 0.02, 0.02, -0.35, Y + 2.33, wz + 0.06, cromo);
  bloco(g, gx - 0.28, gx + 0.28, Y + 0.08, Y + 0.84, wz + 0.4, wz, madeira); [0, 1, 2].forEach((i) => { bloco(g, gx - 0.26, gx + 0.26, Y + 0.12 + i * 0.24, Y + 0.33 + i * 0.24, wz + 0.415, wz + 0.4, louca); caixa(g, 0.22, 0.015, 0.02, gx, Y + 0.27 + i * 0.24, wz + 0.425, cromo); });
  caixa(g, 0.42, 0.03, 0.26, gx + 0.04, Y + 0.855, wz + 0.2, clara); cone(g, 0.07, 0.055, 0.24, gx - 0.08, Y + 0.98, wz + 0.2, preto);
  bloco(g, -0.32, 0.0, Y, Y + 0.82, wz + 0.34, wz + 0.03, louca); cone(g, 0.13, 0.13, 0.32, -0.16, Y + 1.0, wz + 0.19, mat(0x4d86c9, { transparent: true, opacity: 0.75, roughness: 0.1 }));

  // PIA COM FOGÃO ("Louça" na planta)
  const fz = zJanela - 0.2, fx = xPia - 0.58;
  bloco(g, fx, xPia - 0.02, Y + 0.06, Y + 0.86, fz, fz - 0.52, louca); bloco(g, fx - 0.012, fx, Y + 0.16, Y + 0.64, fz - 0.03, fz - 0.49, mat(0x101113, { roughness: 0.12 })); bloco(g, fx - 0.05, fx - 0.03, Y + 0.65, Y + 0.68, fz - 0.05, fz - 0.47, louca);
  for (let i = 0; i < 5; i++) { const b = cone(g, 0.022, 0.018, 0.03, fx - 0.015, Y + 0.76, fz - 0.07 - i * 0.095, louca); b.rotation.z = Math.PI / 2; }
  bloco(g, fx - 0.02, xPia - 0.02, Y + 0.86, Y + 0.885, fz + 0.01, fz - 0.53, cromo); bloco(g, fx - 0.03, xPia - 0.02, Y + 0.885, Y + 0.89, fz + 0.02, fz - 0.54, renda);
  cone(g, 0.055, 0.055, 0.15, fx + 0.32, Y + 0.965, fz - 0.2, preto); [-0.03, 0, 0.03].forEach((d, i) => { const u = cone(g, 0.006, 0.028, 0.2, fx + 0.32 + d, Y + 1.12, fz - 0.2 + (i - 1) * 0.02, preto); u.rotation.z = -d * 6; });
  const p0 = fz - 0.72, p1 = p0 - 1.05, ix = xPia - 0.52;
  bloco(g, ix, xPia, Y, Y + 0.8, p0, p1, azulejo, AZ); bloco(g, ix - 0.02, xPia, Y + 0.8, Y + 0.84, p0 + 0.01, p1, cromo); bloco(g, xPia - 0.02, xPia, Y + 0.84, Y + 0.9, p0, p1, cromo);
  [0, 1].forEach((i) => { const a = p0 - 0.14 - i * 0.42; bloco(g, ix - 0.02, ix - 0.005, Y + 0.12, Y + 0.76, a, a - 0.4, cromo); bloco(g, ix - 0.025, ix - 0.018, Y + 0.15, Y + 0.73, a - 0.03, a - 0.37, mat(0x2c2d31)); });
  bloco(g, ix + 0.08, xPia - 0.1, Y + 0.838, Y + 0.843, p0 - 0.12, p0 - 0.52, mat(0x74787c, { metalness: 0.25, roughness: 0.35 }));
  caixa(g, 0.022, 0.24, 0.022, xPia - 0.07, Y + 0.98, p0 - 0.32, cromo); caixa(g, 0.2, 0.02, 0.02, xPia - 0.16, Y + 1.1, p0 - 0.32, cromo);
  [0, 0.16].forEach((h) => { for (let i = 0; i < 7; i++) caixa(g, 0.26, 0.008, 0.008, ix + 0.22, Y + 0.88 + h, p0 - 0.62 - i * 0.055, preto); }); [0.6, 0.97].forEach((d) => bloco(g, ix + 0.09, ix + 0.35, Y + 0.84, Y + 1.08, p0 - d, p0 - d - 0.015, preto));
  const jp = caixa(g, 0.006, 0.6, 0.95, xPia - 0.04, Y + 1.62, p0 - 0.5, rendaJ); jp.castShadow = false; bloco(g, xPia - 0.015, xPia - 0.005, Y + 1.3, Y + 2.0, p0 - 0.05, p0 - 0.95, new THREE.MeshBasicMaterial({ color: 0xc9d6e6 })); caixa(g, 0.02, 0.02, 1.05, xPia - 0.04, Y + 1.94, p0 - 0.5, cromo);
  tapete(E + 0.36, fz - 0.28, 0.42, 0.6); tapete(E + 0.36, p0 - 0.45, 0.42, 0.65);
  [[-0.9, -6.7], [-1.85, -8.7]].forEach(([x, z]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfff6e2 })); b.position.set(x, TETO - 0.06, z); g.add(b); });
}
// posição e força das luzes do 1º andar
export const LUZES_1 = [[0.75, 5.5, -3.2, 9], [-0.9, 5.75, -6.7, 9], [-1.85, 5.75, -8.7, 4], [-1.85, 2.95, -1.6, 4], [-1.9, 5.0, -4.75, 4], [1.2, 5.7, -7.0, 3.5]];
