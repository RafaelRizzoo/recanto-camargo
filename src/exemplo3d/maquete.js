// Maquete das duas chegadas. Unidade: metro.
// TODAS as medidas são estimativas tiradas das fotos do site e da vista de rua; trocar quando houver medidas reais.
import * as THREE from "three";
import { mat, malha, caixa, parede, textura, planta, vaso, vidro, luzDentro, cortina, esquadria, bloco, juntar, tubo, torno, cone, bola, hera, grupo, acesa } from "./pecas.js";
import { tijolos } from "./acabamento.js";
import * as V from "./moveis.js";
import { interiorRecanto2, LUZES_1 } from "./interior2.js";
import { interiorRecanto1, gourmetRecanto1, marmore, LUZES_R1 } from "./interior1.js";
import { segundoAndar, terceiroAndar, vista, LUZES_23 } from "./andares.js";
import { bairro, noiteNaRua } from "./vizinhanca.js";

const MT = V.M;
const DEGRAU = 0.14; // a calçada fica um degrau abaixo da varanda do Recanto 1
export const MEDIDAS = {
  r2: { largura: 5.3, altura: 10.35, recuo: 1.35, piso1: 3.4, topo1: 5.9, piso2: 6.5, topo2: 8.9 },
  r1: { largura: 3.6, altura: 3.2, fundo: 3.4 },
};

// luzes que acompanham a câmera: cada uma some aos poucos antes de ir para outro cômodo e
// refaz a própria sombra uma única vez ao chegar
const N_LUZ = 5;
function lampadas(g, pontos, celular) {
  const n = celular ? 4 : N_LUZ, ls = Array.from({ length: n }, (_, i) => {
    const l = new THREE.PointLight(0xffe3c0, 0, 9, 1.7); l.castShadow = i < (celular ? 2 : 4); g.add(l);
    if (l.castShadow) { l.shadow.mapSize.set(celular ? 256 : 512, celular ? 256 : 512); l.shadow.camera.near = 0.12; l.shadow.camera.far = 9; l.shadow.bias = -0.004; l.shadow.normalBias = 0.02; l.shadow.radius = 3; l.shadow.autoUpdate = false; } return l;
  }), dono = ls.map(() => null);
  return (x, y, z) => {
    let mudou = false; const d = pontos.map((p) => [Math.hypot(p[0] - x, (p[1] - y) * 1.6, p[2] - z), p]).sort((a, b) => a[0] - b[0]), limite = d[n][0], perto = d.slice(0, n);
    ls.forEach((l, i) => { if (dono[i] && !perto.some(([, p]) => p === dono[i])) dono[i] = null; });
    perto.forEach(([, p]) => { if (dono.includes(p)) return; const i = dono.indexOf(null); dono[i] = p; ls[i].position.set(p[0], p[1], p[2]); if (ls[i].castShadow) { ls[i].shadow.needsUpdate = true; mudou = true; } });
    ls.forEach((l, i) => { const k = perto.find(([, p]) => p === dono[i])[0]; l.intensity = dono[i][3] * Math.min(1, (limite - k) / 0.8); });
    return mudou;
  };
}

export function recanto2(celular) {
  const g = new THREE.Group(), F = new THREE.Group(), M = MEDIDAS.r2, L = M.largura / 2, P = M.recuo;
  const fora = mat(0xdcbfa9), dentro = mat(0xe3b48e), teto = mat(0xe4d6ca), branco = mat(0xf7f5f0, { roughness: 0.35 });
  const luzes = [luzDentro()];
  const v1 = [-L + 0.3, M.piso1, L - 0.3, M.topo1], v2 = [-0.75, M.piso2, L - 0.22, M.topo2], jan = [-1.95, 7.75, -1.05, 8.2];
  parede(g, -L, 3.0, L, M.altura, 0, 0.18, [v1, v2, jan], fora);

  // térreo: revestimento claro, porta e porta de enrolar
  const pedra = tijolos(["#b8a07c", "#c4ad88", "#ab9370", "#cdb896", "#b39b76"], "#8f7a5a", { gx: 0.014, gy: 0.03 }); pedra.map.repeat.set(0.8, 0.62); pedra.bumpMap.repeat.set(0.8, 0.62);
  parede(g, -L, 0, L, 3.0, 0, 0.18, [[-2.2, 0, -1.3, 2.75], [-0.5, 0.06, 2.25, 2.75]], pedra);
  // porta marrom da entrada (foto de Rizzo): dobradiça à direita, grade em cima, nº 240 ao lado
  const marrom = mat(0x54352a, { roughness: 0.32, tipo: "madeira" }), ferro = mat(0x2a201c, { roughness: 0.5, metalness: 0.3 }), porta = new THREE.Group(); porta.position.set(-1.33, 0, -0.1);
  caixa(porta, 0.84, 2.08, 0.045, -0.42, 1.06, 0, marrom); [0.38, 0.86].forEach((y) => caixa(porta, 0.7, 0.4, 0.02, -0.42, y, 0.025, mat(0x614034, { roughness: 0.45 }))); caixa(porta, 0.7, 0.86, 0.02, -0.42, 1.58, 0.025, mat(0x3f2920, { roughness: 0.5 }));
  caixa(porta, 0.14, 0.025, 0.04, -0.72, 1.08, 0.06, mat(0xd0d0d0, { metalness: 0.9, roughness: 0.25 })); g.add(porta);
  caixa(g, 0.9, 0.05, 0.07, -1.75, 2.14, -0.1, ferro); caixa(g, 0.9, 0.05, 0.07, -1.75, 2.72, -0.1, ferro); [-2.18, -1.32].forEach((x) => caixa(g, 0.04, 2.75, 0.07, x, 1.375, -0.1, ferro));
  for (let i = 1; i < 9; i++) caixa(g, 0.018, 0.55, 0.018, -2.2 + i * 0.1, 2.43, -0.1, ferro);
  const n240 = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ transparent: true, map: textura(256, 128, (c) => { c.fillStyle = "#2a2320"; c.font = "italic 110px Georgia"; c.textAlign = "center"; c.fillText("240", 128, 100); }) }));
  n240.position.set(-0.92, 2.1, 0.012); g.add(n240);
  const aco = mat(0xb0aa9e, { metalness: 0.75, roughness: 0.5, tipo: "inox" });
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
    for (let i = 0; i <= n; i++) cone(g, 0.011, 0.011, 0.94, x0 + (w * i) / n, y0 + 0.55, -0.06, branco);
    torno(g, [[0, 0], [0.09, 0.01], [0.11, 0.05], [0.11, 0.07], [0, 0.07]], cx, y1 - 0.07, -P / 2, acesa(0xfff0d0, 2.4)).castShadow = false;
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
  const lustres = lampadas(F, [...LUZES_1, ...LUZES_23], celular); g.add(F);
  const iluminar = (x, y, z) => lustres(Math.max(-2.4, Math.min(2.4, x)), Math.max(4.9, y), Math.min(-1.5, z));

  // vasos vistos nas fotos (posição aproximada): suporte de ferro, vaso e folhagem
  const pretoV = 0x1d1d1f, sup = (x, y) => { tubo(g, [[x - 0.13, y - 0.06, -0.24], [x - 0.13, y - 0.02, -0.35], [x, y - 0.02, -0.47], [x + 0.13, y - 0.02, -0.35], [x + 0.13, y - 0.06, -0.24]], 0.006, ferro); };
  [[-2.18, 5.05, 0x4c9a3a, "comum"], [-1.98, 4.8, 0xb98a4a, "fina"], [-2.18, 4.5, 0xb9b98a, "larga"], [-1.98, 4.22, 0x3f8f35, "comum"]].forEach(([x, y, c, t]) => { sup(x, y); vaso(g, x, y, -0.35, 0.11, pretoV); planta(g, x, y + 0.06, -0.35, 0.3, c, 44, 0.4, t); });
  [[-0.58, 8.3, 0x4c9a3a, "comum"], [-0.58, 7.98, 0xb98a4a, "fina"], [-0.58, 7.66, 0x3f8f35, "larga"]].forEach(([x, y, c, t]) => { vaso(g, x, y, -0.35, 0.1, pretoV); planta(g, x, y + 0.06, -0.35, 0.28, c, 38, 0.4, t); });
  vaso(g, L - 0.45, 8.05, -0.4, 0.13, pretoV); planta(g, L - 0.45, 8.12, -0.4, 0.48, 0x3d9436, 60, 0.9, "fina"); [-0.1, -0.03, 0.05, 0.11].forEach((d, i) => hera(g, L - 0.45 + d, 8.14, -0.27, 0.5 + (i % 3) * 0.16, 0, 1, 0x3d9436, 0.07));
  for (let i = 0; i < 5; i++) hera(g, -0.55 + (i - 2) * 0.05, 5.3 - (i % 2) * 0.08, -P + 0.07, 0.8 + ((i * 3) % 4) * 0.12, 0, 1, 0x3f6b45, 0.075); vaso(g, -0.55, 5.32, -P + 0.12, 0.09, 0x4a3a30, "barro");
  vaso(g, 2.0, M.piso1 + 0.17, -0.5, 0.18, 0x5a4334, "barro"); planta(g, 2.0, M.piso1 + 0.27, -0.5, 0.66, 0x7d7a45, 60, 0.3, "fina"); planta(g, 2.0, M.piso1 + 0.27, -0.5, 0.45, 0x5a8a3d, 30, 0.6);

  // rua e vizinhança genéricas
  const viz = bairro(-L, L, 2, celular); [viz.g, viz.frente].forEach((v) => { juntar(v); });
  juntar(g); g.add(viz.g, viz.frente);
  return { grupo: g, andar, vista: longe, bairro: viz, iluminar, abrir: (k) => { porta.rotation.y = -1.5 * k; }, noite: (k) => { luzes.slice(1).forEach((l) => { l.intensity = 5 + 6 * k; }); noiteNaRua(k); } };
}

// capacho bege com o desenho de labirinto marrom
function tapeteLabirinto(g, x, z) {
  V.tapete(g, x, z, 0.95, 0.58, 0, textura(760, 464, (c, w, h) => {
    c.fillStyle = "#b9a67e"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let k = 0; k < w; k += 8) { c.fillStyle = (k + y) / 8 % 2 ? "rgba(70,45,25,.34)" : "rgba(255,248,220,.16)"; c.beginPath(); c.ellipse(k + 4, y + 4, 3.4, 2.6, 0.5, 0, 7); c.fill(); }
    c.strokeStyle = "#3d241c"; c.lineWidth = 17; const l = (...p) => { c.beginPath(); p.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); };
    l([60, 120], [60, 50], [210, 50]); l([120, 200], [120, 110], [270, 110], [270, 190]); l([40, 270], [190, 270], [190, 170]); l([60, 420], [60, 340], [150, 340]); l([130, 410], [250, 410], [250, 270], [340, 270]); l([330, 40], [330, 190], [430, 190]); l([400, 40], [500, 40], [500, 130]); l([330, 420], [330, 340], [470, 340], [470, 250]); l([410, 420], [560, 420]); l([570, 60], [700, 60], [700, 170]); l([560, 200], [640, 200], [640, 120]); l([540, 350], [540, 270], [700, 270]); l([620, 420], [620, 340], [710, 340], [710, 420]); c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12);
  }), { borda: 0x35211a });
}
// piso quadriculado da calçada, em dois tons e com frisos
function ladrilhoDaCalcada(c, w, h) {
  const n = 8, t = w / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const claro = (i + j) % 2; c.fillStyle = claro ? "#989289" : "#7d776f"; c.fillRect(i * t, j * t, t, t); c.fillStyle = claro ? "rgba(70,60,52,.22)" : "rgba(30,24,20,.24)"; for (let k = 0; k < 4; k++) c.fillRect(i * t + 6, j * t + 9 + k * 14, t - 12, 4); c.strokeStyle = "rgba(50,42,36,.55)"; c.lineWidth = 2; c.strokeRect(i * t, j * t, t, t); }
  c.fillStyle = "rgba(60,50,42,.4)"; [0, h / 2].forEach((q) => { c.fillRect(0, q, w, 3); c.fillRect(q, 0, 3, h); });
}
// portão branco de ripas: parte de cima e folha da esquerda fixas; a da direita corre para a esquerda, por dentro
function portaoDeCorrer(g, x0, x1, chao, H) {
  const m = mat(0xf4f5f4, { roughness: 0.38, metalness: 0.05 }), meio = (x0 + x1) / 2, corte = chao + 2.36, e = 0.045;
  const quadro = (t, a, b, y0, y1, z, larguraMeio = e) => {
    [y0 + e / 2, y1 - e / 2].forEach((y) => caixa(t, b - a, e, 0.04, (a + b) / 2, y, z, m)); caixa(t, e, y1 - y0, 0.04, a + e / 2, (y0 + y1) / 2, z, m); caixa(t, larguraMeio, y1 - y0, 0.04, b - larguraMeio / 2, (y0 + y1) / 2, z, m);
    const n = Math.round((y1 - y0 - e) / 0.086); for (let i = 1; i < n; i++) caixa(t, b - a - e, 0.034, 0.018, (a + b) / 2, y0 + e / 2 + ((y1 - y0 - e) * i) / n, z, m);
  };
  quadro(g, x0, x1, corte + 0.06, chao + H, -0.09); caixa(g, 0.035, H - 2.42, 0.03, meio, chao + (H + 2.42) / 2, -0.09, m); caixa(g, x1 - x0, 0.06, 0.13, (x0 + x1) / 2, corte + 0.03, -0.115, m);
  quadro(g, x0, meio + 0.03, chao + 0.05, corte, -0.07, 0.07); [x0 + 0.12, meio - 0.1].forEach((x) => caixa(g, 0.1, 0.05, 0.05, x, chao + 0.035, -0.07, m));
  caixa(g, x1 - x0, 0.012, 0.02, (x0 + x1) / 2, chao + 0.016, -0.145, mat(0xb9bcbd, { roughness: 0.3, metalness: 0.8 }));
  const folha = new THREE.Group(); quadro(folha, meio - 0.03, x1 - 0.01, chao + 0.05, corte - 0.005, -0.145); [meio + 0.12, x1 - 0.16].forEach((x) => caixa(folha, 0.1, 0.04, 0.03, x, chao + 0.04, -0.145, m));
  return { folha, abrir: (k) => { const x = -(x1 - meio - 0.02) * k, mudou = folha.position.x !== x; folha.position.x = x; return mudou; } };
}
export function recanto1(celular) {
  // a entrada fica 20 cm para a direita: a sala avança para a esquerda, sob a escada
  const casa = new THREE.Group(), g = new THREE.Group(); g.position.x = 0.2; casa.add(g);
  const M = MEDIDAS.r1, L = M.largura / 2, H = M.altura, F = M.fundo;
  const areia = mat(0xc2a67c, { roughness: 0.75, tipo: "parede" }), rodape = mat(0xe4e4e2, { roughness: 0.2 }), claro = mat(0xefedea), escuro = mat(0x24130f, { roughness: 0.14, tipo: "verniz", envMapIntensity: 1.8 });
  const pt = [0.72, 0, 1.66, 2.15], jn = [-1.6, 1.08, -0.1, 2.13];
  parede(g, -L, 0, L, H, 0, 0.16, [pt, jn], areia);
  caixa(g, 0.12, H, F, -L - 0.06, H / 2, F / 2, claro); caixa(g, 0.12, H, F, L + 0.06, H / 2, F / 2, claro);
  caixa(g, M.largura + 0.24, 0.12, F, 0, H + 0.06, F / 2, claro);

  bloco(g, -L, L, -0.1, 0, F, -0.16, marmore(), [1.5, 1.5]);
  caixa(g, 2.45, 0.1, 0.02, -0.55, 0.05, 0.01, rodape); caixa(g, 0.02, 0.1, F, -L + 0.01, 0.05, F / 2, rodape); caixa(g, 0.02, 0.1, F, L - 0.01, 0.05, F / 2, rodape);

  const branco = mat(0xf7f7f5, { roughness: 0.4 });
  esquadria(g, ...jn, -0.05, branco); caixa(g, 1.6, 0.04, 0.2, -0.85, 1.06, 0, mat(0xd8d2c8));
  const vj = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05), vidro()); vj.position.set(-0.85, 1.605, -0.06); g.add(vj);

  // batente e porta (gira na dobradiça da direita, a maçaneta fica à esquerda como na foto)
  caixa(g, 0.07, 2.2, 0.2, 0.7, 1.1, 0, escuro); caixa(g, 0.07, 2.2, 0.2, 1.68, 1.1, 0, escuro); caixa(g, 1.05, 0.07, 0.2, 1.19, 2.18, 0, escuro);
  const porta = new THREE.Group(); porta.position.set(1.64, 0, -0.04);
  caixa(porta, 0.9, 2.12, 0.045, -0.45, 1.07, 0, escuro);
  const metal = MT.cromo();
  caixa(porta, 0.035, 0.2, 0.03, -0.83, 1.05, 0.035, metal); tubo(porta, [[-0.83, 1.08, 0.04], [-0.83, 1.08, 0.085], [-0.71, 1.08, 0.09]], 0.009, metal);
  caixa(porta, 0.22, 0.27, 0.012, -0.45, 1.8, 0.03, mat(0x35313a)); { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.26), new THREE.MeshStandardMaterial({ roughness: 0.7, map: textura(210, 260, (c) => { c.fillStyle = "#322d38"; c.fillRect(0, 0, 210, 260); c.textAlign = "center"; c.font = "italic 30px Georgia"; [["Ao entrar,", "#e8d44a", 50], ["Deus abençoe.", "#e07ab8", 88], ["Ao sair,", "#f08a3a", 160], ["Deus acompanhe.", "#e0503a", 198]].forEach(([a, b, y]) => { c.fillStyle = b; c.fillText(a, 105, y, 196); }); }) })); p.position.set(-0.45, 1.8, 0.0365); porta.add(p); } g.add(porta);

  const num = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshBasicMaterial({ transparent: true, map: textura(256, 196, (c) => { c.font = "italic bold 165px Georgia"; c.textAlign = "center"; c.fillStyle = "rgba(70,40,10,.55)"; c.fillText("76", 133, 157); c.fillStyle = "#f0cb52"; c.fillText("76", 128, 150); }) }));
  num.position.set(0.36, 2.2, 0.02); g.add(num);

  // banco, tapete, plantas, treliças e luminária que aparecem na foto
  const mad = mat(0x3a211a, { roughness: 0.35, tipo: "madeira" });
  grupo(g, -0.85, 0, 0.42, 0, (t) => { [-0.073, 0.073].forEach((z) => V.macio(t, 1.16, 0.05, 0.142, 0, 0.5, z, mad, 0.008)); [-1, 1].forEach((a) => { [-1, 1].forEach((b) => { const p = caixa(t, 0.06, 0.48, 0.06, a * 0.455, 0.238, b * 0.115, mad); p.rotation.z = a * 0.09; p.rotation.x = -b * 0.06; }); caixa(t, 0.045, 0.045, 0.3, a * 0.475, 0.15, 0, mad); }); [-0.125, 0.125].forEach((z) => caixa(t, 1.06, 0.045, 0.035, 0, 0.15, z, mad)); });
  tapeteLabirinto(g, 1.18, 0.5);
  vaso(g, -1.42, 0.2, 1.35, 0.19, 0x1f1917, "trancado"); { const p = torno(g, [[0, 0], [0.2, 0], [0.22, 0.02], [0.2, 0.025], [0, 0.012]], -1.42, 0.002, 1.35, mat(0x1a1615, { roughness: 0.5 })); p.castShadow = false; } planta(g, -1.42, 0.32, 1.35, 0.56, 0x3a6f2e, 74, 0.45, "larga"); planta(g, -1.42, 0.36, 1.35, 0.42, 0x4f8538, 60, 0.1, "comum");
  // quadro do relógio de luz na parede da esquerda
  V.macio(g, 0.03, 0.46, 0.36, -L + 0.016, 1.42, 2.0, mat(0x2b2f2c, { roughness: 0.5 }), 0.006); caixa(g, 0.006, 0.36, 0.27, -L + 0.034, 1.43, 2.0, mat(0x59656b, { roughness: 0.08, metalness: 0.3 })); caixa(g, 0.008, 0.1, 0.12, -L + 0.036, 1.48, 2.0, mat(0xd9dcd8, { roughness: 0.4 }));
  vaso(g, -1.6, 1.92, 0.5, 0.13, 0x9a5136, "barro"); planta(g, -1.6, 2.0, 0.5, 0.34, 0x5b9a3c, 50, 0.8, "fina"); [-0.09, 0.09].forEach((d) => tubo(g, [[-1.6, 2.45, 0.5], [-1.6 + d * 0.4, 2.2, 0.5 + d * 0.5], [-1.6 + d, 1.98, 0.5 + d * 0.8]], 0.003, mat(0x8a7a50)));
  const verm = mat(0x7c2b20, { roughness: 0.6, tipo: "madeira" });
  const trelica = (x, y, z, flor, lado) => {
    for (let i = 0; i < 6; i++) caixa(g, 0.022, 0.07, 0.55, x, y + i * 0.12, z, verm);
    caixa(g, 0.03, 0.72, 0.05, x, y + 0.3, z - 0.18, verm); caixa(g, 0.03, 0.72, 0.05, x, y + 0.3, z + 0.18, verm);
    for (let i = 0; i < 3; i++) caixa(g, 0.016, 0.045, 0.5, x + lado * 0.19, y - 0.005 + i * 0.055, z, verm); caixa(g, 0.18, 0.016, 0.48, x + lado * 0.1, y - 0.03, z, verm); [-0.24, 0.24].forEach((d) => caixa(g, 0.18, 0.15, 0.016, x + lado * 0.1, y + 0.05, z + d, verm));
    [-0.15, 0, 0.15].forEach((d) => { vaso(g, x + lado * 0.1, y + 0.06, z + d, 0.062, 0xb5603a, "barro"); planta(g, x + lado * 0.1, y + 0.1, z + d, 0.13, 0x4c8a3c, 26, 0.5); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.02 + (i % 3) * 0.028; planta(g, x + lado * 0.1 + Math.cos(a) * r, y + 0.17 + (i % 4) * 0.018, z + d + Math.sin(a) * r, 0.036, i % 3 ? flor : flor, 16, 0.6, "comum"); } });
  };
  trelica(L - 0.03, 2.05, 1.15, 0x9a4fae, -1); trelica(L - 0.03, 1.4, 0.55, 0xd8c94a, -1); trelica(-L + 0.03, 1.75, 2.0, 0x6d62a8, 1);
  { const p = [[-0.45, 2.83, 1.3], [-0.61, 2.41, 1.3], [-0.45, 2.41, 1.46], [-0.29, 2.41, 1.3], [-0.45, 2.41, 1.14]], ar = MT.ferro(); [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1]].forEach(([a, b]) => { tubo(g, [p[a], p[b]], 0.009, ar, 2).castShadow = false; }); cone(g, 0.004, 0.004, 0.37, -0.45, 3.01, 1.3, ar).castShadow = false; torno(g, [[0, 0], [0.05, 0.002], [0.05, 0.02], [0, 0.022]], -0.45, 3.178, 1.3, ar).castShadow = false; torno(g, [[0, 0], [0.02, 0], [0.02, 0.05], [0.006, 0.06]], -0.45, 2.66, 1.3, ar).castShadow = false; bola(g, -0.45, 2.61, 1.3, 0.042, 0.054, 0.042, acesa(0xffe6bd, 3)).castShadow = false; }

  juntar(g);
  const dentro = [interiorRecanto1, gourmetRecanto1].map((f) => { const p = new THREE.Group(); f(p); juntar(p); casa.add(p); return p; });
  // frente vista da rua, pela foto do portão: pilares bege, laje clara e portão branco de ripas (medidas estimadas)
  const rua = new THREE.Group(), viz = bairro(-2.5, 2.45, 1, celular); rua.position.set(0, -DEGRAU, F);
  const nossa = new THREE.Group(), bege = mat(0xcfbb98, { roughness: 0.95, tipo: "areia" }), topo = H + DEGRAU;
  caixa(nossa, 0.94, topo, 0.23, -2.03, topo / 2, -0.09, bege); caixa(nossa, 0.465, topo, 0.23, 2.2175, topo / 2, -0.09, bege); caixa(nossa, 4.95, 0.75, 0.2, -0.025, topo + 0.375, -0.1, claro);
  caixa(nossa, 4.95, 0.14, 0.42, -0.025, topo + 0.07, 0.1, claro); caixa(nossa, 5.05, 0.07, 0.32, -0.025, topo + 0.78, -0.1, mat(0xb9b4ab, { tipo: "cimento", roughness: 1 }));
  bloco(nossa, -1.56, 2, -0.02, DEGRAU + 0.012, -0.24, 0.03, marmore(), [1.5, 1.5]);
  const calcada = malha(nossa, new THREE.PlaneGeometry(4.95, 1.98), new THREE.MeshStandardMaterial({ roughness: 0.95, map: textura(512, 512, ladrilhoDaCalcada, 4.95 / 0.8, 1.98 / 0.8) }), -0.025, 0.006, 1.0); calcada.rotation.x = -Math.PI / 2; calcada.castShadow = false;
  const portao = portaoDeCorrer(nossa, -1.56, 2, DEGRAU, H);
  [viz.g, viz.frente, nossa].forEach((v) => { juntar(v); rua.add(v); }); juntar(portao.folha); rua.add(portao.folha); casa.add(rua);
  return { grupo: casa, bairro: viz, noite: noiteNaRua, dentro, iluminar: lampadas(casa, LUZES_R1, celular), abrir: (k) => { porta.rotation.y = -1.45 * k; }, abrirPortao: portao.abrir };
}
