// Recanto 2, 2º e 3º andares, a partir das plantas rascunhadas por Rizzo (sem cotas) e das fotos.
// Mesma escala e mesmo alinhamento do 1º andar: a frente da planta é a parede da varanda.
import * as THREE from "three";
import { casaLonge, corCasa, serra } from "./vizinhanca.js";
import { mat, malha, caixa, parede, paredeX, uvMetro, textura, planta, vaso, cortina, esquadria, rnd, bloco, cone, bola, torno, tubo, hera, arbusto, grupo, acesa, assentar } from "./pecas.js";
import { ceramica, tijolos, granitoNovo } from "./acabamento.js";
import { loucas, chuveiro, mosaico, azulejoBege, azulejoBranco, tapeteListrado, lixeira, vidroBox } from "./banheiro.js";
import * as V from "./moveis.js";

const { M } = V, PI = Math.PI;
const E = -2.47, D = 2.47, Y2 = 6.5, T2 = 8.95, PAT = 6.14; // 2º andar: piso, teto e patamar da escada
const Y3 = 9.35, S3 = 9.47, T3 = 12.0; // 3º andar: terraço, área coberta (um degrau acima) e cobertura
const XP = -1.47, ZA = -4.4, ZB = -5.5, ZF = -8.66, FB = -10.4, AZ = [0.33, 0.45];
const madeira = () => mat(0x43231a, { roughness: 0.3, tipo: "madeira" });

function batente(g, x0, x1, y, h, z0, z1, m) {
  bloco(g, x0 - 0.05, x0 + 0.04, y, y + h + 0.05, z0, z1, m); bloco(g, x1 - 0.04, x1 + 0.05, y, y + h + 0.05, z0, z1, m); bloco(g, x0 - 0.05, x1 + 0.05, y + h - 0.03, y + h + 0.05, z0, z1, m);
}
// ESCADA CARACOL (foto): 16 degraus de chapa xadrez dobrada, um balaústre por degrau, corrimão em hélice
// contínua e patamar de chapa com treliça, saindo para o fundo. Uma volta e um quarto.
const xadrez = () => { const alto = (c, w) => { c.fillStyle = "#777"; c.fillRect(0, 0, w, w); c.fillStyle = "#fff"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.save(); c.translate((i + 0.5) * w / 4, (j + 0.5) * w / 4); c.rotate((i + j) % 2 ? 0.785 : -0.785); c.beginPath(); c.ellipse(0, 0, w * 0.095, w * 0.026, 0, 0, 7); c.fill(); c.restore(); } }; const t = textura(256, 256, alto, 7, 7); t.colorSpace = THREE.NoColorSpace; return t; };
function caracol(g) {
  const cor = { color: 0x5e3424, metalness: 0.2, envMapIntensity: 0.7 }, ferro = new THREE.MeshStandardMaterial({ ...cor, roughness: 0.46 }), chapa = new THREE.MeshStandardMaterial({ ...cor, roughness: 0.55, bumpMap: xadrez(), bumpScale: 1.4 });
  const cx = 1.12, cz = -4.95, N = 16, topo = 8.9, sobe = topo - Y2, PASSO = PI / 6, RF = 0.52, ang = (i) => 1.5 * PI - i * PASSO, em = (a, r, y) => [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r];
  const barra = (a, b, r, m = ferro) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), c = malha(g, new THREE.CylinderGeometry(r, r, A.distanceTo(B), 12), m); c.position.copy(A).lerp(B, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); return c; };
  const solda = (x, y, z, r) => { const b = bola(g, x, y, z, r, r * 0.7, r, ferro); b.castShadow = false; };
  // poste, sapata parafusada e pinha
  cone(g, 0.038, 0.038, sobe + 0.96, cx, Y2 + (sobe + 0.96) / 2, cz, ferro); torno(g, [[0, 0], [0.105, 0], [0.105, 0.01], [0.06, 0.014], [0.042, 0.03], [0, 0.03]], cx, Y2, cz, ferro); for (let i = 0; i < 4; i++) cone(g, 0.009, 0.009, 0.012, ...em(i * PI / 2 + 0.78, 0.082, Y2 + 0.015), M.aluminio());
  torno(g, [[0, 0], [0.046, 0], [0.046, 0.012], [0.03, 0.02], ...Array.from({ length: 13 }, (_, i) => { const a = -0.95 + (i / 12) * 2.52; return [Math.max(0, Math.cos(a) * 0.05), 0.062 + Math.sin(a) * 0.05]; })], cx, topo + 0.95, cz, ferro);
  // degrau: chapa trapezoidal de quinas vivas, com as três abas dobradas para baixo
  const dentro = 0.05, meio = 0.152, forma = new THREE.Shape(); forma.moveTo(-dentro, 0.03); forma.lineTo(dentro, 0.03); forma.lineTo(meio, RF); forma.lineTo(-meio, RF); forma.closePath();
  const tampo = new THREE.ExtrudeGeometry(forma, { depth: 0.006, bevelEnabled: false }); tampo.rotateX(PI / 2);
  const inclina = Math.atan2(meio - dentro, RF - 0.03), lado = Math.hypot(meio - dentro, RF - 0.03);
  for (let i = 0; i < N; i++) {
    const a = ang(i), y = Y2 + (sobe * (i + 1)) / N, d = new THREE.Group(); d.position.set(cx, y, cz); d.rotation.y = a;
    malha(d, tampo, chapa); caixa(d, meio * 2, 0.042, 0.006, 0, -0.024, RF - 0.003, ferro, true);
    [-1, 1].forEach((k) => { const b = caixa(d, 0.006, 0.042, lado, k * ((meio + dentro) / 2 - 0.003), -0.024, (RF + 0.03) / 2, ferro, true); b.rotation.y = k * inclina; });
    caixa(d, 0.03, 0.03, RF - 0.06, 0, -0.022, RF / 2, ferro, true); assentar(g, d); cone(g, 0.047, 0.047, 0.07, cx, y - 0.032, cz, ferro);
  }
  const [px, , pz] = em(ang(0), 0.44, 0); cone(g, 0.014, 0.014, sobe / N - 0.02, px, Y2 + sobe / N / 2, pz, ferro); torno(g, [[0, 0], [0.034, 0], [0.034, 0.006], [0, 0.008]], px, Y2, pz, ferro, 20);
  // balaústres no canto da frente de cada degrau e corrimão em hélice
  const RC = 0.5, FR = 0.2, H = 0.88, alt = (q) => Y2 + (sobe * (q + 1)) / N + H, noCorr = (q) => em(ang(q), RC, alt(q)), corr = [];
  for (let i = 0; i < N; i++) { const q = i - FR, y = Y2 + (sobe * (i + 1)) / N, [x, , z] = em(ang(q), RC, 0); cone(g, 0.0085, 0.0085, alt(q) - y, x, (alt(q) + y) / 2, z, ferro); solda(x, y + 0.004, z, 0.015); }
  corr.push(em(ang(-FR) + 0.1, RC - 0.045, alt(-FR) - 0.1), em(ang(-FR) + 0.16, RC - 0.02, alt(-FR) - 0.075), em(ang(-FR) + 0.13, RC, alt(-FR) - 0.03)); for (let q = -FR; q <= N - 0.99; q += 0.2) corr.push(noCorr(q)); tubo(g, corr, 0.0155, ferro, 260); solda(...corr[0], 0.021); solda(...corr[corr.length - 1], 0.021);
  // patamar com aba, treliça embaixo e guarda-corpo do lado do vão
  const x0 = cx + 0.13, z0 = cz + 0.02, chao = caixa(g, D - x0, 0.008, z0 - ZB, (x0 + D) / 2, topo - 0.004, (z0 + ZB) / 2, chapa, true); { const p = chao.geometry.attributes.position, u = chao.geometry.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getZ(i)); }
  const trelica = (a, b, n) => { const L = (k, y) => [a[0] + (b[0] - a[0]) * k, y, a[1] + (b[1] - a[1]) * k]; barra(L(0, topo - 0.022), L(1, topo - 0.022), 0.014); barra(L(0, topo - 0.15), L(1, topo - 0.15), 0.011); for (let i = 0; i < n; i++) { barra(L(i / n, topo - 0.15), L((i + 0.5) / n, topo - 0.022), 0.008); barra(L((i + 0.5) / n, topo - 0.022), L((i + 1) / n, topo - 0.15), 0.008); } };
  trelica([x0, z0], [x0, ZB], 3); trelica([x0, z0], [D - 0.02, z0], 6);
  const g0 = cx + 0.04, g1 = D - 0.03, nb = 9; barra([g0, topo + 0.9, z0], [g1, topo + 0.9, z0], 0.0155); barra([x0, topo + 0.1, z0], [g1, topo + 0.1, z0], 0.009); for (let i = 0; i <= nb; i++) { const x = x0 + ((g1 - x0) * i) / nb; cone(g, i % nb ? 0.0085 : 0.013, i % nb ? 0.0085 : 0.013, 0.9, x, topo + 0.45, z0, ferro); }
  // vasos: o de barro no chão, com a jiboia caindo, e dois pequenos no patamar
  vaso(g, 2.1, Y2 + 0.24, -4.72, 0.17, 0xb5562f, "barro"); planta(g, 2.1, Y2 + 0.36, -4.72, 0.3, 0x3f8f38, 40, 0.5, "larga"); planta(g, 2.1, Y2 + 0.37, -4.72, 0.2, 0x62a848, 22, 0.3, "larga"); [-0.1, 0.02].forEach((d, i) => hera(g, 1.92, Y2 + 0.36, -4.72 + d, 0.26 - i * 0.08, -1, 0, 0x4a9a3c, 0.055));
  [[1.36, 0.075, 0x4a4c50], [2.3, 0.08, 0x2b2c2f]].forEach(([x, r, c], i) => { const z = i ? -5.05 : -5.36; vaso(g, x, topo + r * 0.75, z, r, c); planta(g, x, topo + r * 1.15, z, 0.2, i ? 0x4c9a45 : 0x3f8a38, 26, 0.3, "larga"); });
}
export function segundoAndar(g, p2, jan) {
  const branco = mat(0xf2f0ed, { roughness: 0.55 }), teto = mat(0xf6f4f1), piso = ceramica("#eadfce", "#7a6d62", 4, 0.012, 0.18), PISO = [0.46, 0.46], esc = madeira();
  const degrau = mat(0xe3d9c9, { roughness: 0.3 }), mos = mosaico(), bege = azulejoBege();
  const chao = (x0, x1, z0, z1) => { bloco(g, x0, x1, Y2 - 0.14, Y2 - 0.02, z0, z1, branco); bloco(g, x0, x1, Y2 - 0.02, Y2, z0, z1, piso, PISO); };
  chao(XP, D, -1.35, ZA); chao(-1.66, D, ZA, ZB); chao(E, D, ZB, ZF - 0.1); chao(E, XP, -0.18, -2.75); chao(XP, -0.85, -0.18, -1.35); chao(E, -0.5, ZF - 0.1, FB);
  // patamar da escada e os dois degraus para a direita
  bloco(g, E, -1.66, PAT - 0.22, PAT - 0.03, ZA, ZB, branco); bloco(g, E, -1.66, PAT - 0.03, PAT, ZA + 0.02, ZB, degrau); bloco(g, -1.86, -1.66, PAT, 6.29, ZA, ZB, branco); bloco(g, -1.88, -1.66, 6.29, 6.32, ZA, ZB, degrau);
  // teto, com a abertura da escada caracol
  bloco(g, E, D, T2, T2 + 0.12, -0.18, ZA, teto); bloco(g, E, -0.07, T2, T2 + 0.12, ZA, ZB, teto); bloco(g, E, D, T2, T2 + 0.12, ZB, FB - 0.1, teto);

  // paredes
  bloco(g, E, E + 0.02, 6, T2, -2.75, ZF, branco); bloco(g, D - 0.02, D, Y2, T2, -1.47, ZF, branco);
  parede(g, XP, Y2, D, T2, -1.471, 0.03, [p2], branco); bloco(g, XP, -0.75, Y2, T2, -1.35, -1.47, branco);
  bloco(g, XP, XP + 0.1, 6.15, T2, -2.75, ZA, branco); paredeX(g, XP, -1.35, -2.75, Y2, T2, 0.1, [[-1.65, Y2, -2.35, Y2 + 2.08]], branco);
  bloco(g, E, XP, 6.15, T2, -2.65, -2.75, branco);
  parede(g, XP, Y2, D, T2, ZA + 0.1, 0.1, [[-0.95, Y2, -0.2, Y2 + 2.1]], branco); parede(g, E, PAT - 0.2, D, T2, ZB, 0.1, [[-1.0, Y2, -0.25, Y2 + 2.1]], branco);
  const jq = [-0.2, Y2 + 1.08, 1.5, Y2 + 2.02]; parede(g, E, Y2, D, T2, ZF, 0.1, [[-1.6, Y2, -0.9, Y2 + 2.1], jq], branco);
  batente(g, -0.95, -0.2, Y2, 2.1, ZA - 0.02, ZA + 0.12, esc); batente(g, -1.0, -0.25, Y2, 2.1, ZB + 0.02, ZB - 0.12, esc); batente(g, -1.6, -0.9, Y2, 2.1, ZF + 0.02, ZF - 0.12, esc);
  // portas de correr dos quartos: por dentro, com trilho, abertas para a direita da planta (fotos e Rizzo)
  const trilho = M.aluminio();
  [[-0.95, ZA + 0.13, 1], [-1.0, ZB - 0.13, -1]].forEach(([x, z, s]) => {
    const f = x + 0.7, c = z + s * 0.025; caixa(g, 0.8, 2.1, 0.04, f + 0.4, Y2 + 1.06, c, esc);
    caixa(g, 1.62, 0.045, 0.05, x + 0.78, Y2 + 2.2, c, trilho); [0.12, 0.68].forEach((d) => { caixa(g, 0.035, 0.12, 0.012, f + d, Y2 + 2.11, c + s * 0.027, trilho); const r = cone(g, 0.035, 0.035, 0.018, f + d, Y2 + 2.18, c + s * 0.034, trilho); r.rotation.x = Math.PI / 2; });
    caixa(g, 0.006, 0.22, 0.026, f - 0.002, Y2 + 1.08, c, trilho); [-1, 1].forEach((k) => { caixa(g, 0.018, 0.16, 0.018, f + 0.07, Y2 + 1.22, c + k * 0.045, trilho); });
  });
  bloco(g, -0.98, -0.94, Y2 + 0.01, Y2 + 2.06, ZF - 0.13, ZF - 0.78, esc); // banheiro: porta comum, como na foto
  const branca = mat(0xeeeef0, { roughness: 0.4 }); [[-1.63, -1.68], [-2.32, -2.37]].forEach(([a, b]) => bloco(g, XP - 0.02, XP + 0.12, Y2, Y2 + 2.1, a, b, branca)); bloco(g, XP - 0.02, XP + 0.12, Y2 + 2.05, Y2 + 2.11, -1.63, -2.37, branca);
  const rod = mat(0xdccfbd, { roughness: 0.35 });
  bloco(g, D - 0.032, D - 0.02, Y2, Y2 + 0.08, -1.5, ZF, rod); bloco(g, -0.15, D, Y2, Y2 + 0.08, ZA, ZA - 0.012, rod); bloco(g, -0.2, D, Y2, Y2 + 0.08, ZB + 0.012, ZB, rod); bloco(g, -0.85, D, Y2, Y2 + 0.08, ZF + 0.012, ZF, rod); bloco(g, XP + 0.1, XP + 0.112, Y2, Y2 + 0.08, -2.4, ZA, rod);

  // QUARTO 2 (frente, com a varanda)
  V.cama(g, 0.38, 2.38, -2.78, -4.12, Y2, "-x", { leque: false }); V.cama(g, 0.42, 2.38, -1.8, -2.62, Y2, "-x", { leque: false });
  cortina(g, p2[0] - 0.32, p2[0] + 0.16, Y2 + 0.03, Y2 + 2.25, -1.61, 0x9fb0c2, 0); cortina(g, p2[2] - 0.16, p2[2] + 0.3, Y2 + 0.03, Y2 + 2.25, -1.61, 0x9fb0c2, 0); { const v = cone(g, 0.012, 0.012, 2.5, 0.87, Y2 + 2.27, -1.61, branca); v.rotation.z = PI / 2; }
  V.prateleira(g, D - 0.021, Y2 + 1.66, -2.9, "x", -1); V.ventilador(g, 0.55, T2, -3.0, branca); grupo(g, XP + 0.1, Y2 + 2.0, -3.1, PI / 2, (t) => V.tv(t, 0.88, { inclina: 0.15, z: 0.2 })); V.tomada(g, XP + 0.1, Y2 + 1.12, -2.55, PI / 2); V.tomada(g, D - 0.021, Y2 + 0.75, -2.7, -PI / 2);

  // QUARTO 1 (fundos)
  V.cama(g, E + 0.05, -1.56, -6.1, -7.98, Y2, "z", { leque: false }); V.cama(g, -0.12, 1.85, -7.26, -8.6, Y2, "x", { leque: false }); V.cama(g, -0.12, 1.85, -5.74, -6.56, Y2, "x", { leque: false }); // 70 cm entre as duas (medida de Rizzo)
  bloco(g, jq[0] - 0.1, jq[2] + 0.1, jq[1] - 0.1, jq[3] + 0.1, ZF - 0.12, ZF - 0.13, acesa(0xe6edf6, 1.5)); const al = mat(0x9a9088, { roughness: 0.4, metalness: 0.5 }); esquadria(g, ...jq, ZF - 0.05, al); [0.25, 0.75].forEach((k) => caixa(g, 0.035, 0.94, 0.05, jq[0] + 1.7 * k, (jq[1] + jq[3]) / 2, ZF - 0.05, al));
  cortina(g, jq[0] - 0.3, jq[0] + 0.02, Y2 + 0.5, Y2 + 2.2, ZF + 0.1, 0xe9e9f1, 0); cortina(g, jq[2] - 0.02, jq[2] + 0.28, Y2 + 0.5, Y2 + 2.2, ZF + 0.1, 0xe9e9f1, 0); caixa(g, 2.4, 0.018, 0.018, 0.65, Y2 + 2.22, ZF + 0.1, branca);
  grupo(g, D - 0.021, Y2 + 1.85, -7.4, -PI / 2, (t) => V.tv(t, 0.92, { inclina: 0.18, z: 0.16 })); V.prateleira(g, 1.85, Y2 + 1.66, ZB - 0.1, "z", -1); V.ventilador(g, 0.4, T2, -7.0, branca); V.tomada(g, D - 0.021, Y2 + 0.72, -8.45, -PI / 2);
  // as fotos são de antes da mudança das camas; o layout atual é o do esboço (dito por Rizzo)
  tapeteListrado(g, -0.85, -0.3, -7.4, -8.25, Y2);

  // banheiro do quarto 1
  bloco(g, E, E + 0.02, Y2, T2, ZF - 0.1, FB, bege, AZ); uvMetro(parede(g, E, Y2, -0.5, T2, FB + 0.02, 0.1, [], mos), AZ); bloco(g, -0.52, -0.42, Y2, T2, ZF - 0.1, FB, bege, AZ);
  loucas(g, E + 0.02, 1, Y2, ZF - 0.42, ZF - 1.0); chuveiro(g, E + 0.02, 1, Y2, FB + 0.3); bloco(g, E + 0.02, -1.55, Y2 + 0.02, Y2 + 1.9, -9.82, -9.828, vidroBox()); { const v = cone(g, 0.02, 0.02, 0.92, -2.0, Y2 + 1.91, -9.824, M.inox()); v.rotation.z = PI / 2; caixa(g, 0.02, 1.9, 0.024, -1.555, Y2 + 0.96, -9.824, M.aluminio()); caixa(g, 0.92, 0.025, 0.04, -2.0, Y2 + 0.012, -9.824, M.aluminio()); }
  tapeteListrado(g, -1.55, -1.05, -9.1, -9.6, Y2); lixeira(g, E + 0.16, Y2, ZF - 1.35);

  // banheiro do quarto 2: comprido, com o chuveiro sob a janelinha da fachada
  bloco(g, E, E + 0.02, Y2, T2, -0.18, -2.65, bege, AZ); uvMetro(parede(g, E, Y2, -0.85, T2, -0.18, 0.02, [jan], mos), AZ); bloco(g, -0.87, -0.85, Y2, T2, -0.2, -1.35, bege, AZ); bloco(g, XP, -0.85, Y2, T2, -1.33, -1.35, bege, AZ);
  uvMetro(paredeX(g, XP - 0.02, -1.35, -2.65, Y2, T2, 0.02, [[-1.65, Y2, -2.35, Y2 + 2.08]], bege), AZ); bloco(g, E, XP, Y2, T2, -2.63, -2.65, bege, AZ);
  // porta comum clara, como o batente da foto, aberta para o quarto ao lado da cortina
  const clara = mat(0xdcdadd, { roughness: 0.55 }), xb = [XP - 0.03, XP + 0.12];
  bloco(g, ...xb, Y2, Y2 + 2.12, -1.6, -1.68, clara); bloco(g, ...xb, Y2, Y2 + 2.12, -2.32, -2.4, clara); bloco(g, ...xb, Y2 + 2.04, Y2 + 2.12, -1.6, -2.4, clara);
  bloco(g, XP + 0.12, XP + 0.76, Y2 + 0.01, Y2 + 2.04, -1.63, -1.665, clara); tubo(g, [[XP + 0.72, Y2 + 1.0, -1.66], [XP + 0.72, Y2 + 1.0, -1.71], [XP + 0.62, Y2 + 1.0, -1.715]], 0.009, M.cromo());
  loucas(g, E + 0.02, 1, Y2, -2.3, -1.68); chuveiro(g, E + 0.02, 1, Y2, -0.6); tapeteListrado(g, -1.88, -1.55, -1.1, -1.65, Y2);
  vaso(g, -1.2, jan[1] + 0.05, -0.22, 0.04, 0xa8743a); planta(g, -1.2, jan[1] + 0.07, -0.22, 0.1, 0x3f9a3c, 20);

  caracol(g);
}

export function terceiroAndar(g) {
  const branco = mat(0xf2f1ee), teto = mat(0xf5f4f1), areia = mat(0xa79a88, { roughness: 0.95 }), capa = mat(0xdcbfa9), reboco = mat(0xb4b0a8, { roughness: 1, tipo: "areia" }), esc = madeira(), preto = M.preto(), louca = M.plastico(), aco = M.inox();
  const piso = ceramica("#eeebe6", "#a98f7c", 4, 0.012, 0.18), PISO = [0.55, 0.55];
  const pedra = tijolos(["#8f7566", "#7f5d4f", "#a08a7b", "#a7a29e", "#ab9b84", "#8b8683", "#744a3e", "#997f71", "#aca5a0"], "#80716a", { ny: 14, gx: 0.024, gy: 0.09, relevo: 0.011, sombra: 0.13 }), vermelho = tijolos(["#83352a", "#8b382b", "#7a3127", "#85362a"], "#c8beb2", { nx: 4, ny: 14, gx: 0.05, gy: 0.14, relevo: 0.009 });
  const chao = (x0, x1, z0, z1, y) => { bloco(g, x0, x1, T2 + 0.12, y - 0.02, z0, z1, branco); bloco(g, x0, x1, y - 0.02, y, z0, z1, piso, PISO); };
  chao(E, D, -0.18, -4.2, Y3); // a parede do fundo foi recuada 1,1 m a pedido de Rizzo: a área coberta tinha 1,8 m livres e ficou com 2,9 m
  chao(E, -0.07, -4.2, -8.6, S3); chao(-0.07, 1.5, ZB, -8.6, S3); chao(1.5, D, -6.06, -8.6, S3); chao(E, -0.6, -8.6, -10.2, S3);
  bloco(g, 1.5, D, T2, 9.09, ZB, -5.78, piso, PISO); bloco(g, 1.5, D, T2, 9.28, -5.78, -6.06, piso, PISO);
  // muretas do terraço, coluna e cobertura
  bloco(g, E, E + 0.02, Y3, 10.35, -0.18, -4.2, reboco); bloco(g, D - 0.02, D, Y3, 10.35, -0.18, -3.0, reboco); bloco(g, E, D, Y3, 10.35, -0.18, -0.2, reboco);
  bloco(g, E - 0.18, D + 0.18, T3, T3 + 0.02, -4.1, -10.3, teto); bloco(g, -0.07, D + 0.18, T3, T3 + 0.02, -2.95, -4.1, teto); bloco(g, E - 0.18, D + 0.18, T3 + 0.02, T3 + 0.15, -4.1, -10.3, capa); bloco(g, -0.07, D + 0.18, T3 + 0.02, T3 + 0.15, -2.95, -4.1, capa); bloco(g, E, D, T3 - 0.22, T3, -5.75, -5.95, teto);
  // paredes: barra areia até meia altura e branco em cima, como nas fotos
  const faixa = (f) => { f(S3, S3 + 1.05, areia); f(S3 + 1.05, T3, branco); };
  faixa((a, b, m) => bloco(g, E, E + 0.02, a, b, -4.2, -8.5, m)); faixa((a, b, m) => bloco(g, D - 0.02, D, a, b, ZB, -8.5, m)); bloco(g, D - 0.02, D, T2 - 0.1, T3, -4.4, ZB, branco);
  const pb = [-1.9, S3, -1.2, S3 + 2.1]; parede(g, E, S3, D, T3, -8.5, 0.1, [pb], branco); bloco(g, E, pb[0], S3, S3 + 1.05, -8.49, -8.5, areia); bloco(g, pb[2], D, S3, S3 + 1.05, -8.49, -8.5, areia);
  batente(g, pb[0], pb[2], S3, 2.1, -8.48, -8.62, esc); bloco(g, pb[2] - 0.08, pb[2] - 0.04, S3 + 0.01, S3 + 2.06, -8.63, -9.3, esc);
  // poço da escada: parede da churrasqueira e muretas
  bloco(g, -0.07, D, T2, T3, -4.25, -4.4, branco); bloco(g, -0.07, 0.05, T2, 10.82, -4.4, ZB, areia); bloco(g, -0.07, 1.45, T2, 10.82, ZB, ZB - 0.12, areia); bloco(g, 1.45, 1.5, T2, 10.82, ZB, -6.06, areia); bloco(g, -0.09, 0.07, 10.82, 10.845, -4.4, ZB - 0.14, branco); bloco(g, 0.07, 1.52, 10.82, 10.845, ZB + 0.02, ZB - 0.14, branco); bloco(g, 1.43, 1.52, 10.82, 10.845, ZB - 0.14, -6.08, branco);
  // por dentro do vão a parede é branca, como na foto da escada
  bloco(g, 0.05, 0.056, T2, 10.82, -4.4, ZB, branco); bloco(g, 0.05, 1.45, T2, 10.82, ZB + 0.006, ZB, branco); bloco(g, 1.5, 1.506, T2, 10.82, ZB, -6.06, branco); bloco(g, D - 0.02, D, T2, S3, ZB, -6.2, areia);
  bloco(g, -0.07, D, Y3, 11.5, -4.2, -4.25, pedra, [0.95, 0.95]); bloco(g, -0.07, D, 11.5, T3, -4.2, -4.25, branco); bloco(g, D - 0.15, D, Y3, 11.5, -3.0, -4.2, pedra, [0.95, 0.95]); bloco(g, D - 0.15, D, 11.5, T3, -3.0, -4.2, branco); cone(g, 0.045, 0.045, T3 - Y3, D - 0.08, (T3 + Y3) / 2, -2.95, louca);
  // dois spots
  caixa(g, 0.4, 0.05, 0.06, 0.95, 11.78, -4.16, preto); [0.78, 1.12].forEach((x) => bola(g, x, 11.75, -4.08, 0.045, 0.045, 0.045, acesa(0xfff0d0, 3)));

  // CHURRASQUEIRA
  const cx = 0.58; bloco(g, 0.26, 0.9, Y3 + 0.6, Y3 + 0.95, -3.7, -4.2, vermelho, [1.05, 1.05]); [[0.26, 0.34], [0.82, 0.9]].forEach(([a, b]) => bloco(g, a, b, Y3, Y3 + 0.6, -3.7, -4.2, vermelho, [1.05, 1.05])); { const cim = mat(0xa39c93, { roughness: 0.95, tipo: "areia" }); bloco(g, 0.34, 0.82, Y3, Y3 + 0.6, -4.14, -4.2, cim); bloco(g, 0.34, 0.82, Y3 + 0.27, Y3 + 0.31, -3.72, -4.14, cim); bloco(g, 0.34, 0.82, Y3 + 0.27, Y3 + 0.31, -3.7, -3.72, vermelho, [1.05, 1.05]); } bloco(g, 0.24, 0.92, Y3 + 0.95, Y3 + 0.98, -3.68, -4.2, aco);
  bloco(g, 0.26, 0.33, Y3 + 0.98, Y3 + 1.55, -3.7, -4.2, vermelho, [1.05, 1.05]); bloco(g, 0.83, 0.9, Y3 + 0.98, Y3 + 1.55, -3.7, -4.2, vermelho, [1.05, 1.05]); bloco(g, 0.33, 0.83, Y3 + 0.98, Y3 + 1.55, -4.1, -4.2, mat(0x6f6a66)); bloco(g, 0.26, 0.9, Y3 + 1.52, Y3 + 1.58, -3.7, -4.2, aco);
  for (let i = 0; i < 44; i++) { const k = bola(g, 0.37 + rnd() * 0.42, Y3 + 0.995 + rnd() * 0.03, -3.78 - rnd() * 0.3, 0.03 + rnd() * 0.02, 0.022, 0.026, mat(rnd() > 0.5 ? 0x1c1a19 : 0x2a2624, { roughness: 1 })); k.rotation.y = rnd() * 3; }
  [1.12, 1.3].forEach((h) => { for (let i = 0; i < 9; i++) { const v = cone(g, 0.004, 0.004, 0.5, cx, Y3 + h, -3.74 - i * 0.04, M.cromo()); v.rotation.z = PI / 2; } [0.36, 0.8].forEach((x) => caixa(g, 0.01, 0.01, 0.36, x, Y3 + h, -3.9, M.cromo())); }); [0.45, 0.7].forEach((x) => { const e = cone(g, 0.017, 0.013, 0.16, x, Y3 + 1.31, -3.6, mat(0x5a3422, { roughness: 0.5, tipo: "madeira" })); e.rotation.x = PI / 2; const h = cone(g, 0.004, 0.004, 0.4, x, Y3 + 1.31, -3.88, M.cromo()); h.rotation.x = PI / 2; });
  bloco(g, 0.42, 0.74, Y3 + 0.7, Y3 + 0.82, -3.685, -3.7, aco);
  const tronco = new THREE.CylinderGeometry(0.15, 0.45, 0.5, 4, 1); tronco.rotateY(Math.PI / 4); const uv = tronco.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 0.8);
  const ch = new THREE.Mesh(tronco, vermelho); ch.scale.z = 0.8; ch.position.set(cx, Y3 + 1.83, -3.95); ch.castShadow = true; g.add(ch); bloco(g, cx - 0.12, cx + 0.12, Y3 + 2.06, Y3 + 2.25, -3.85, -4.05, vermelho, [1.05, 1.05]); bloco(g, cx - 0.2, cx + 0.2, Y3 + 2.25, Y3 + 2.29, -3.78, -4.12, mat(0xbdb5aa));

  // bancada de granito com a base de tijolinho, armário branco e banquetas
  const granito = granitoNovo("#54585a", "#6e7274", "#84888a", "#9a9ea0");
  bloco(g, -0.85, 0.26, Y3, Y3 + 0.98, -3.92, -4.12, pedra, [0.95, 0.95]); bloco(g, -1.15, 0.26, Y3 + 0.98, Y3 + 1.02, -3.62, -4.14, granito, [0.4, 0.4]);
  bloco(g, -0.8, -0.09, S3, S3 + 0.84, -4.14, -5.55, louca); bloco(g, -0.83, -0.08, S3 + 0.84, S3 + 0.88, -4.14, -5.57, mat(0x9a6f4b, { roughness: 0.4, tipo: "madeira" })); [0, 1, 2].forEach((i) => { bloco(g, -0.815, -0.8, S3 + 0.62, S3 + 0.81, -4.2 - i * 0.45, -4.62 - i * 0.45, louca); caixa(g, 0.015, 0.015, 0.18, -0.825, S3 + 0.72, -4.41 - i * 0.45, aco); });
  torno(g, [[0, 0], [0.07, 0], [0.03, 0.014], [0.025, 0.05], [0.12, 0.065], [0.18, 0.09], [0.17, 0.08], [0, 0.058]], -0.45, S3 + 0.88, -4.55, M.louca(), 36); [[0.04, 0.02, 0xd6a12c], [-0.05, 0.01, 0xc9382a], [0, -0.06, 0x8aa83a]].forEach(([p, q, c]) => bola(g, -0.45 + p, S3 + 0.985, -4.55 + q, 0.04, 0.037, 0.04, mat(c, { roughness: 0.4 }))); V.garrafa(g, -0.4, S3 + 0.88, -5.1, preto, 0.26); [0, 0.11].forEach((d) => V.xicara(g, -0.62, S3 + 0.88, -5.0 - d, M.louca()));
  const amar = mat(0xe8b21c, { roughness: 0.35, side: THREE.DoubleSide }); torno(g, [[0, 0], [0.11, 0], [0.145, 0.18], [0.155, 0.185], [0.155, 0.2], [0.138, 0.19], [0.105, 0.01]], -0.02, Y3 + 1.02, -3.85, amar); torno(g, [[0.146, 0.15], [0.158, 0.155], [0.164, 0.2], [0.158, 0.212], [0.15, 0.2]], -0.02, Y3 + 1.02, -3.85, M.louca()); tubo(g, [[-0.17, Y3 + 1.2, -3.85], [-0.13, Y3 + 1.1, -3.71], [-0.02, Y3 + 1.07, -3.68], [0.09, Y3 + 1.1, -3.71], [0.13, Y3 + 1.2, -3.85]], 0.005, M.cromo()); V.macio(g, 0.36, 0.018, 0.25, -0.5, Y3 + 1.03, -3.82, mat(0x7a4a2c, { roughness: 0.5, tipo: "madeira" }), 0.007); caixa(g, 0.022, 0.014, 0.12, -0.42, Y3 + 1.046, -3.8, preto); { const l = caixa(g, 0.17, 0.004, 0.032, -0.52, Y3 + 1.043, -3.8, M.cromo()); l.rotation.y = 0.2; }
  [-0.72, -0.12].forEach((x, i) => grupo(g, x, Y3, -3.36, PI + (i - 0.5) * 0.12, (t) => V.banqueta(t, { ripas: true })));
  // pássaros de madeira e vasinhos sobre a mureta da escada
  [[-4.6, 0.3], [-5.0, 0.24]].forEach(([z, h]) => { const w = mat(0x4a2a1e, { roughness: 0.4, tipo: "madeira" }), y = 10.84; torno(g, [[0, 0], [0.062, 0], [0.066, 0.012], [0.05, 0.026], [0, 0.03]], -0.01, y, z, w); [-0.014, 0.014].forEach((d) => tubo(g, [[-0.01, y + 0.025, z + d], [-0.01, y + h * 0.45, z + d]], 0.004, w)); const b = bola(g, -0.01, y + h * 0.55, z, 0.034, 0.045, 0.085, w); b.rotation.x = -0.35; tubo(g, [[-0.01, y + h * 0.6, z + 0.06], [-0.01, y + h * 0.82, z + 0.095], [-0.01, y + h * 1.02, z + 0.075], [-0.01, y + h * 1.1, z + 0.1]], 0.012, w); const k = cone(g, 0.009, 0.001, 0.08, -0.01, y + h * 1.07, z + 0.15, w); k.rotation.x = PI / 2 + 0.2; });
  [-4.8, -5.2, -5.38].forEach((z, i) => { vaso(g, -0.01, 10.895, z, 0.068, i === 1 ? 0x8a5a34 : 0x4a3428, "barro"); planta(g, -0.01, 10.93, z, 0.22, [0x3f8a38, 0x6a9a3c, 0x4c9a45][i], 30, 0.4); });
  // tanque e lixeira
  { const L = M.louca(), a = Y3 + 0.75; [1.475, 2.075].forEach((x) => V.macio(g, 0.05, 0.26, 0.52, x, a, -3.94, L, 0.018)); [-3.705, -4.175].forEach((z) => V.macio(g, 0.65, 0.26, 0.05, 1.775, a, z, L, 0.018)); V.macio(g, 0.62, 0.04, 0.48, 1.775, a - 0.1, -3.94, L, 0.015); for (let i = 0; i < 6; i++) { const r = caixa(g, 0.24, 0.14, 0.012, 1.95, a + 0.05 - i * 0.018, -4.13 + i * 0.03, L); r.rotation.x = 0.6; } torno(g, [[0.14, 0], [0.13, 0.04], [0.09, 0.3], [0.1, 0.58], [0.14, 0.64]], 1.78, Y3, -3.98, L); const t = torno(g, [[0, 0], [0.026, 0], [0.012, 0.012], [0.012, 0.09], [0.018, 0.1], [0, 0.105]], 1.78, Y3 + 1.12, -4.2, M.cromo()); t.rotation.x = PI / 2; tubo(g, [[1.78, Y3 + 1.12, -4.11], [1.78, Y3 + 1.11, -4.08], [1.78, Y3 + 1.05, -4.075]], 0.009, M.cromo()); }
  torno(g, [[0, 0], [0.13, 0], [0.16, 0.46], [0.17, 0.47], [0.17, 0.5], [0.1, 0.55], [0, 0.56]], 1.18, Y3, -3.98, preto);

  { const v = mat(0x6d9a86, { roughness: 0.45 }), p = []; for (let i = 0; i <= 90; i++) { const a = (i / 90) * 6.283 * 6, r = 0.15 + 0.012 * Math.sin(i * 1.7); p.push([D - 0.05 - (i % 30) * 0.0022, Y3 + 0.62 + Math.sin(a) * r * 1.15, -2.55 + Math.cos(a) * r]); } tubo(g, p, 0.011, v, 260); torno(g, [[0, 0], [0.05, 0], [0.05, 0.02], [0.02, 0.03], [0.02, 0.09], [0.05, 0.1], [0, 0.11]], D - 0.02, Y3 + 0.76, -2.55, preto, 16).rotation.z = PI / 2; }
  { const x = E + 0.2, y = S3 + 1.5, z = -4.34, c = [0xc8281f, 0x1f5fae, 0xe8b523].map((k) => mat(k, { roughness: 0.5 })); tubo(g, [[x, T3, z], [x, y + 0.42, z]], 0.003, M.ferro()); const aro = malha(g, new THREE.TorusGeometry(0.2, 0.006, 8, 40), M.ferro(), x, y + 0.2, z); aro.rotation.y = PI / 2; const corpo = bola(g, x, y + 0.15, z, 0.045, 0.1, 0.05, c[0]); corpo.rotation.x = 0.25; bola(g, x, y + 0.27, z - 0.02, 0.036, 0.042, 0.042, c[0]); bola(g, x, y + 0.262, z - 0.06, 0.012, 0.022, 0.018, M.preto()); [-1, 1].forEach((k) => { const w = bola(g, x + k * 0.04, y + 0.12, z + 0.015, 0.014, 0.1, 0.035, c[1]); w.rotation.x = 0.35; bola(g, x + k * 0.03, y + 0.275, z - 0.035, 0.012, 0.012, 0.012, M.louca()); const q = bola(g, x + k * 0.043, y + 0.17, z + 0.0, 0.014, 0.035, 0.03, c[2]); q.rotation.x = 0.35; }); [-0.012, 0.012].forEach((k, i) => { const w = bola(g, x + k, y - 0.09, z + 0.075, 0.012, 0.16, 0.014, c[i]); w.rotation.x = -0.3; }); }

  // MESA CHURRASCO com quatro cadeiras de plástico
  const mx = -0.45, mz = -2.0; V.macio(g, 0.76, 0.028, 0.76, mx, Y3 + 0.73, mz, preto, 0.012); [-0.3, 0.3].forEach((d) => [-1, 1].forEach((s) => tubo(g, [[mx + d, Y3 + 0.715, mz + s * 0.3], [mx + d, Y3 + 0.36, mz], [mx + d, Y3 + 0.012, mz - s * 0.3]], 0.013, preto))); [-0.3, 0.3].forEach((k) => caixa(g, 0.6, 0.018, 0.018, mx, Y3 + 0.03, mz + k, preto));
  vaso(g, mx, Y3 + 0.81, mz, 0.085, 0x5a4334, "barro"); planta(g, mx, Y3 + 0.86, mz, 0.25, 0x5da33c, 54, 0.5);
  [[0, -0.7, 0.05], [0.02, 0.7, PI - 0.07], [-0.72, 0.02, PI / 2 + 0.06], [0.72, 0, -PI / 2]].forEach(([x, z, r]) => grupo(g, mx + x, Y3, mz + z, r, V.cadeiraPlastica));

  // MESA COM CADEIRAS: conjunto de bambu com almofadas floridas
  const bambu = mat(0xc99652, { roughness: 0.35, tipo: "bambu" }), no = mat(0x5a2418, { roughness: 0.6, tipo: "estopa" });
  const flor = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide, map: textura(512, 512, (c) => {
    c.fillStyle = "#1d2219"; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) { c.save(); c.translate(rnd() * 512, rnd() * 512); c.rotate(rnd() * 6.3); c.fillStyle = ["#4f6a2c", "#38511f", "#6d7d34"][i % 3]; c.beginPath(); c.ellipse(0, 0, 40, 11, 0, 0, 7); c.fill(); c.restore(); }
    for (let i = 0; i < 46; i++) { const x = rnd() * 512, y = rnd() * 512, r = 22 + rnd() * 20; c.fillStyle = ["#f0a01c", "#e4641b", "#c9281b", "#f4bd35"][i % 4]; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * 1.257) * r * 0.6, y + Math.sin(k * 1.257) * r * 0.6, r * 0.55, r * 0.34, k * 1.257, 0, 7); c.fill(); } c.fillStyle = "#7a1a10"; c.beginPath(); c.arc(x, y, r * 0.2, 0, 7); c.fill(); }
  }) });
  const vara = (t, a, b, r = 0.021) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), l = A.distanceTo(B), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 14), bambu); c.position.copy(A).lerp(B, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); c.castShadow = c.receiveShadow = true; t.add(c); if (l > 0.35 && r > 0.016) for (let i = 1; i < Math.round(l / 0.22); i++) { const n = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.1, r * 1.1, 0.008, 14), bambu); n.position.copy(A).addScaledVector(B, (i * l) / Math.round(l / 0.22)); n.quaternion.copy(c.quaternion); n.castShadow = false; t.add(n); } };
  const poltrona = (x, z, rot, w) => {
    const t = new THREE.Group(), h = w / 2, n = w > 0.8 ? 2 : 1;
    [-h, h].forEach((a) => { vara(t, [a, 0, 0.3], [a, 0.62, 0.3], 0.025); vara(t, [a, 0, -0.26], [a, 0.62, -0.26], 0.025); vara(t, [a, 0.6, 0.33], [a, 0.6, -0.32]); vara(t, [a, 0.16, 0.3], [a, 0.16, -0.26]); vara(t, [a, 0.16, 0.28], [a, 0.5, -0.24], 0.015); vara(t, [a * 0.96, 0.32, -0.14], [a * 0.96, 0.98, -0.42]); [[0.6, 0.3], [0.16, 0.3], [0.6, -0.26]].forEach(([y, q]) => { const k = cone(t, 0.031, 0.031, 0.07, a, y, q, no); k.castShadow = false; }); });
    [[0.34, 0.3], [0.16, 0.3], [0.34, -0.2], [0.16, -0.26]].forEach(([y, q]) => vara(t, [-h, y, q], [h, y, q])); vara(t, [-h, 0.96, -0.41], [h, 0.96, -0.41]);
    for (let i = 0; i < n; i++) { const c = (i - (n - 1) / 2) * (w / n), l = w / n - 0.06; V.almofada(t, c, 0.43, 0.05, l * 1.12, 0.6, 0.2, flor, -PI / 2 + 0.05); V.almofada(t, c, 0.74, -0.25, l * 1.1, 0.62, 0.19, flor, -0.36); }
    t.position.set(x, S3, z); t.rotation.y = rot; assentar(g, t);
  };
  poltrona(0.5, -8.08, 0, 1.12); poltrona(-0.82, -7.12, 1.25, 0.58); poltrona(1.9, -7.2, -1.3, 0.58);
  { const t = new THREE.Group(); [-0.24, 0.24].forEach((a) => { [-0.2, 0.2].forEach((b) => { vara(t, [a, 0, b], [a, 0.4, b], 0.024); }); vara(t, [a, 0.4, -0.22], [a, 0.4, 0.22]); vara(t, [a, 0.12, -0.2], [a, 0.12, 0.2], 0.015); }); for (let i = 0; i < 9; i++) vara(t, [-0.25, 0.41, -0.2 + i * 0.05], [0.25, 0.41, -0.2 + i * 0.05], 0.012); t.position.set(0.5, S3, -7.0); assentar(g, t); }
  vaso(g, 1.62, S3 + 0.2, -8.22, 0.2, 0x6b3426, "barro"); { const haste = mat(0x4f7a3a, { roughness: 0.6 }); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.1 + (i % 4) * 0.075, h = S3 + 0.62 + ((i * 5) % 7) * 0.085, x = 1.62 + Math.cos(a) * r, z = -8.18 + Math.sin(a) * r * 0.75; tubo(g, [[1.62, S3 + 0.32, -8.22], [1.62 + Math.cos(a) * r * 0.45, (S3 + 0.34 + h) / 2 + 0.05, -8.2 + Math.sin(a) * r * 0.4], [x, h, z]], 0.007, haste); planta(g, x, h, z, 0.36, i % 3 ? 0x2f7a40 : 0x3f8f4a, 1, 0.2 + (i % 3) * 0.2, "costela", PI - a); } }
  [-7.75, -7.05, -6.35].forEach((z, i) => { const x = D - 0.02, y = S3 + 2.1; caixa(g, 0.008, 0.3, 0.025, x - 0.004, y - 0.08, z, preto); tubo(g, [[x - 0.01, y, z], [x - 0.24, y + 0.01, z], [x - 0.27, y + 0.03, z], [x - 0.25, y + 0.05, z]], 0.006, preto); tubo(g, [[x - 0.01, y - 0.2, z], [x - 0.1, y - 0.16, z], [x - 0.19, y - 0.02, z]], 0.005, preto); [-0.08, 0, 0.08].forEach((d) => tubo(g, [[x - 0.24, y, z], [x - 0.24 + (d ? -0.02 : 0.07), y - 0.36, z + d]], 0.0025, preto)); vaso(g, x - 0.24, y - 0.44, z, 0.1, 0x17171a); planta(g, x - 0.24, y - 0.4, z, 0.27, 0x5a9a3a, 44, 1.0, i === 1 ? "fina" : "comum"); [-0.08, -0.03, 0.03, 0.08].forEach((d, k) => hera(g, x - 0.33, y - 0.4, z + d, 0.3 + (((k + i) * 3) % 4) * 0.1, -1, 0, 0x5a9a3a, 0.042)); });
  [0, 1, 2].forEach((i) => { const y = S3 + 1.95 - i * 0.28, z = -4.72 + (i % 2) * 0.14; vaso(g, E + 0.12, y, z, 0.08, i ? 0x17171a : 0x8a4a2c, i ? undefined : "barro"); planta(g, E + 0.12, y + 0.04, z, 0.17, 0x4a8f38, 26, 0.6); });
  vaso(g, E + 0.25, S3 + 0.15, -8.2, 0.14, 0x17171a); planta(g, E + 0.25, S3 + 0.22, -8.2, 0.34, 0x6f9a5a, 50, 0.4); V.tapete(g, -1.55, -8.2, 0.62, 0.38, S3, textura(128, 80, (c) => { c.fillStyle = "#25405f"; c.fillRect(0, 0, 128, 80); for (let i = 0; i < 2200; i++) { c.fillStyle = i % 2 ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.16)"; c.fillRect(rnd() * 128, rnd() * 80, 2, 2); } }), { borda: 0x1a2d44 });

  // banheiro do 3º andar: azulejo branco até 1,5 m
  const az = azulejoBranco(), h = S3 + 1.5; const lado = (x0, x1, z0, z1) => { bloco(g, x0, x1, S3, h, z0, z1, az, AZ); bloco(g, x0, x1, h, T3, z0, z1, branco); };
  lado(E, E + 0.02, -8.6, -10.1); lado(E, -0.6, -10.08, -10.2); lado(-0.62, -0.5, -8.6, -10.2);
  loucas(g, E + 0.02, 1, S3, -8.96, -9.5); chuveiro(g, E + 0.02, 1, S3, -9.88); lixeira(g, -0.76, S3, -9.94); tapeteListrado(g, -1.75, -1.3, -8.95, -9.55, S3);
  bola(g, -0.6, T3 - 0.06, -7.2, 0.06, 0.06, 0.06, acesa(0xfff2dc, 2.4)); bola(g, -1.5, T3 - 0.06, -4.8, 0.06, 0.06, 0.06, acesa(0xfff2dc, 2.4));
}

// vista do terraço (foto de Rizzo): Santuário Nacional, morros e telhados, só em volumes
export function vista() {
  const g = new THREE.Group(), tij = new THREE.MeshStandardMaterial({ roughness: 0.95, map: textura(128, 512, (c) => { c.fillStyle = "#a9714d"; c.fillRect(0, 0, 128, 512); c.fillStyle = "#7d5038"; for (let y = 16; y < 500; y += 26) for (let x = 12; x < 120; x += 27) c.fillRect(x, y, 13, 15); }) }), claro = mat(0xc99a74), azul = mat(0x33475c);
  const X = 36, Z = -40, tj = 0xb07650, tijo = mat(tj, { tipo: "areia" }), pedra = mat(0xd8c3a4), arcos = new THREE.MeshStandardMaterial({ roughness: 0.95, map: textura(256, 256, (c) => { c.fillStyle = "#b67d56"; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 6) { c.fillStyle = `rgba(90,48,28,${0.05 + ((y * 7) % 13) / 130})`; c.fillRect(0, y, 256, 2); } for (let i = 0; i < 4; i++) { const x = 32 + i * 64; c.fillStyle = "#d9b48d"; c.beginPath(); c.arc(x, 92, 23, Math.PI, 0); c.lineTo(x + 23, 200); c.lineTo(x - 23, 200); c.fill(); c.fillStyle = "#3a4654"; c.beginPath(); c.arc(x, 94, 17, Math.PI, 0); c.lineTo(x + 17, 196); c.lineTo(x - 17, 196); c.fill(); c.fillStyle = "#b67d56"; c.fillRect(x - 1.5, 78, 3, 118); c.fillRect(x - 17, 130, 34, 3); } c.fillStyle = "#8f5a3c"; c.fillRect(0, 226, 256, 6); }) });
  serra(g, 200, 33, -3.14, 0.02, 1.2, 0x8fa3ab); serra(g, 160, 21, -3.16, 0.04, 3.4, 0x6f8a68);
  caixa(g, 4, 23, 4, X, 11.5, Z, tij); [-1, 1].forEach((i) => [-1, 1].forEach((k) => caixa(g, 0.5, 23.2, 0.5, X + i * 1.95, 11.6, Z + k * 1.95, tijo))); caixa(g, 4.6, 0.3, 4.6, X, 23.2, Z, pedra); caixa(g, 3.4, 1.5, 3.4, X, 24.1, Z, tijo); caixa(g, 3.7, 0.2, 3.7, X, 24.9, Z, pedra); caixa(g, 0.12, 2, 0.12, X, 26, Z, azul); caixa(g, 0.9, 0.12, 0.12, X, 26.4, Z, azul);
  { const cx = X + 13, cz = Z - 7, nave = (w, h, d, x, z) => { caixa(g, w, h, d, x, h / 2, z, arcos); caixa(g, w + 0.4, 0.35, d + 0.4, x, h + 0.1, z, pedra); const lon = w > d, L = Math.max(w, d), q = Math.min(w, d), s = new THREE.Shape(); s.moveTo(-q / 2, 0); s.lineTo(q / 2, 0); s.lineTo(0, q * 0.2); s.closePath(); const e = malha(g, new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }), mat(0x8b5a44, { roughness: 0.95 }), lon ? x - L / 2 : x, h + 0.27, lon ? z : z - L / 2); if (lon) e.rotation.y = Math.PI / 2; };
    nave(24, 10, 9, cx, cz); nave(9, 10, 24, cx, cz); caixa(g, 13, 11.5, 13, cx, 5.75, cz, arcos); caixa(g, 13.4, 0.35, 13.4, cx, 11.6, cz, pedra);
    cone(g, 5.2, 5.2, 3.2, cx, 13.3, cz, tijo); for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283; caixa(g, 0.5, 2.1, 0.5, cx + Math.cos(a) * 5.05, 13.4, cz + Math.sin(a) * 5.05, pedra).rotation.y = -a; } cone(g, 5.5, 5.5, 0.35, cx, 15.0, cz, pedra);
    torno(g, Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * 1.5; return [5.2 * Math.cos(a), 4.7 * Math.sin(a)]; }), cx, 15.1, cz, mat(0x3f5870, { roughness: 0.45, metalness: 0.25 })); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; tubo(g, Array.from({ length: 6 }, (_, k) => { const e = (k / 5) * 1.46; return [cx + Math.cos(a) * 5.25 * Math.cos(e), 15.1 + 4.75 * Math.sin(e), cz + Math.sin(a) * 5.25 * Math.cos(e)]; }), 0.06, mat(0x6f8799), 8); } cone(g, 0.6, 0.5, 1.2, cx, 20.3, cz, pedra); caixa(g, 0.12, 1.5, 0.12, cx, 21.6, cz, azul); caixa(g, 0.7, 0.12, 0.12, cx, 21.8, cz, azul); }
  caixa(g, 13, 13, 9, X + 9, 6.5, Z - 1, claro); caixa(g, 13.2, 0.5, 9.2, X + 9, 13.2, Z - 1, azul); bola(g, X + 6, 13.4, Z - 6, 4, 4.2, 4, azul); caixa(g, 5, 10, 1, X + 13, 6, Z + 3.6, mat(0x8a5c42));
  // telhados da vizinhança, em fileiras como quarteirões
  for (let l = 0, i = 0; l < 6; l++) for (let x = -44 + (l % 2) * 3; x < 66; i++) { const w = 6 + rnd() * 3.2, z = -13.5 - l * 9.5, d = 7 + rnd() * 1.6; if (!(Math.abs(x + w / 2 - X - 11) < 19 && z < -23)) casaLonge(g, x + w / 2, z, w, d, l < 2 ? 1 + (rnd() > 0.72 ? 1 : 0) : 1 + Math.floor(rnd() * 2.2), corCasa(i * 3 + l), ["barro", "fibro", "barro", "laje", "velha"][(i + l * 2) % 5]); x += w + 0.4 + (i % 4 === 3 ? 2.6 : 0); }
  for (let i = 0; i < 16; i++) { const x = -38 + rnd() * 84, z = -12.8 - Math.floor(rnd() * 5) * 9.5, h = 4 + rnd() * 2.5; arbusto(g, x, h * 0.75, z, 1.5 + rnd(), 0x4d7f35, 300); arbusto(g, x + 1.1, h * 0.55, z + 0.4, 1.2, 0x5b8a3a, 220); }
  casaLonge(g, 20, -72, 9, 8, 6, 0xc6c8c8, "laje"); const ch = new THREE.Mesh(new THREE.PlaneGeometry(260, 150), mat(0x77806a, { tipo: "mata" })); ch.rotation.x = -Math.PI / 2; ch.position.set(10, -0.3, -80); g.add(ch);
  g.children.forEach((m) => { m.castShadow = m.receiveShadow = false; }); return g;
}
// posição e força das luzes do 2º e do 3º andar
export const LUZES_23 = [
  [0.2, 8.5, -3.0, 7], [-1.8, 8.6, -1.5, 3.2], [-1.96, 8.5, -3.8, 3.5], [-0.7, 8.6, -4.95, 3], [1.2, 11.3, -4.95, 6], [-0.3, 8.5, -7.0, 7], [-1.5, 8.6, -9.5, 3.2],
  [-1.2, 11.5, -5.3, 6], [0.4, 11.5, -7.1, 6.5], [-1.4, 11.6, -9.4, 3.2], [0.95, 11.5, -3.2, 2],
];
