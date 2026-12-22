// Recanto 2, 2º e 3º andares, a partir das plantas rascunhadas por Rizzo (sem cotas) e das fotos.
// Mesma escala e mesmo alinhamento do 1º andar: a frente da planta é a parede da varanda.
import * as THREE from "three";
import { mat, caixa, parede, paredeX, uvMetro, textura, planta, vaso, cortina, esquadria, rnd, bloco, ladrilho, cone, assentar } from "./pecas.js";
import { loucas, chuveiro, mosaico, azulejoBege, azulejoBranco, tapeteListrado } from "./banheiro.js";

const E = -2.47, D = 2.47, Y2 = 6.5, T2 = 8.95, PAT = 6.14; // 2º andar: piso, teto e patamar da escada
const Y3 = 9.35, S3 = 9.47, T3 = 12.0; // 3º andar: terraço, área coberta (um degrau acima) e cobertura
const XP = -1.47, ZA = -4.4, ZB = -5.5, ZF = -8.66, FB = -10.4, AZ = [0.33, 0.45];
const madeira = () => mat(0x43231a, { roughness: 0.38 });

function batente(g, x0, x1, y, h, z0, z1, m) {
  bloco(g, x0 - 0.05, x0 + 0.04, y, y + h + 0.05, z0, z1, m); bloco(g, x1 - 0.04, x1 + 0.05, y, y + h + 0.05, z0, z1, m); bloco(g, x0 - 0.05, x1 + 0.05, y + h - 0.03, y + h + 0.05, z0, z1, m);
}
export const bola = (g, x, y, z, sx, sy, sz, m) => { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), m); b.position.set(x, y, z); b.scale.set(sx, sy, sz); b.castShadow = b.receiveShadow = true; g.add(b); return b; };

// cama com saia pregueada; a cabeceira fica em "x" (lado esquerdo), "-x" (lado direito) ou "z" (fundo)
export function cama(g, x0, x1, z0, z1, Y, cab, m) {
  bloco(g, x0 + 0.02, x1 - 0.02, Y + 0.02, Y + 0.33, z0 - 0.02, z1 + 0.02, m.saia, [0.5, 0.5]); bloco(g, x0, x1, Y + 0.33, Y + 0.6, z0, z1, m.lencol); bloco(g, x0 - 0.008, x1 + 0.008, Y + 0.585, Y + 0.612, z0 + 0.008, z1 - 0.008, m.lencol);
  const cz = (z0 + z1) / 2, cx = (x0 + x1) / 2, larg = cab === "z" ? x1 - x0 : z0 - z1, n = larg > 1.1 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const d = n === 2 ? (i - 0.5) * larg * 0.5 : 0;
    if (cab === "z") bola(g, cx + d, Y + 0.67, z1 + 0.24, 0.31, 0.085, 0.2, m.lencol); else bola(g, (cab === "x" ? x0 + 0.24 : x1 - 0.24), Y + 0.67, cz + d, 0.2, 0.085, 0.31, m.lencol);
    const t = cone(g, 0.055, 0.055, 0.34, 0, Y + 0.665, 0, m.toalha); if (cab === "z") { t.rotation.z = Math.PI / 2; t.position.set(cx + d, Y + 0.665, z1 + 0.62); } else { t.rotation.x = Math.PI / 2; t.position.set(cab === "x" ? x0 + 0.62 : x1 - 0.62, Y + 0.665, cz + d); }
  }
  if (cab === "z") bloco(g, x0 - 0.012, x1 + 0.012, Y + 0.612, Y + 0.625, z0 + 0.012, z0 - 0.42, m.lencol); else { const a = cab === "x" ? x1 : x0; bloco(g, a - (cab === "x" ? 0.42 : 0.012), a + (cab === "x" ? 0.012 : 0.42), Y + 0.612, Y + 0.625, z0 + 0.012, z1 - 0.012, m.lencol); }
}
export function ventilador(g, x, y, z, m) {
  cone(g, 0.02, 0.02, 0.2, x, y - 0.1, z, m); cone(g, 0.09, 0.09, 0.08, x, y - 0.23, z, m); cone(g, 0.045, 0.07, 0.11, x, y - 0.33, z, new THREE.MeshBasicMaterial({ color: 0xfff6e4 }));
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.6, p = caixa(g, 0.42, 0.012, 0.12, x + Math.cos(a) * 0.3, y - 0.22, z - Math.sin(a) * 0.3, m); p.rotation.y = a; }
}
// prateleira com toalhas enroladas e cabides; normal da parede em x (s) ou z
function prateleira(g, x, y, z, eixo, s, m) {
  const t = new THREE.Group(); caixa(t, 0.62, 0.13, 0.03, 0, 0, 0.18, m.preto); caixa(t, 0.62, 0.02, 0.2, 0, -0.06, 0.1, m.preto);
  [[-0.2, 0], [0, 0], [0.2, 0], [-0.1, 1], [0.1, 1]].forEach(([a, l]) => { const c = cone(t, 0.085, 0.085, 0.24, a, 0.05 + l * 0.15, 0.12, m.marrom); c.rotation.x = Math.PI / 2; });
  [-0.12, 0, 0.12].forEach((a) => caixa(t, 0.012, 0.012, 0.36, a + 0.1, -0.16, 0.16, m.preto));
  t.position.set(x, y, z); t.rotation.y = eixo === "x" ? (s * Math.PI) / 2 : s > 0 ? 0 : Math.PI; assentar(g, t);
}

export function segundoAndar(g, p2, jan) {
  const branco = mat(0xf2f0ed), teto = mat(0xf6f4f1), piso = new THREE.MeshStandardMaterial({ map: ladrilho("#eadfce", "#7a6d62", 2), roughness: 0.25 }), PISO = [0.46, 0.46], esc = madeira();
  const preto = mat(0x17171a, { roughness: 0.4 }), degrau = mat(0xe3d9c9, { roughness: 0.4 }), mos = mosaico(), bege = azulejoBege();
  const m = { lencol: mat(0xf4f4f6, { roughness: 0.95 }), toalha: mat(0xe9eaee, { roughness: 1 }), preto, marrom: mat(0x7a4a2c, { roughness: 1 }), saia: new THREE.MeshStandardMaterial({ roughness: 1, map: textura(256, 32, (c) => { for (let x = 0; x < 256; x++) { const v = 214 + Math.sin(x * 0.295) * 22; c.fillStyle = `rgb(${v},${v},${v + 4})`; c.fillRect(x, 0, 1, 32); } }) }) };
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
  const trilho = mat(0x8f9398, { metalness: 0.4, roughness: 0.35 });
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
  cama(g, 0.38, 2.38, -2.78, -4.12, Y2, "-x", m); cama(g, 0.42, 2.38, -1.8, -2.62, Y2, "-x", m);
  cortina(g, p2[0] - 0.3, p2[0] + 0.12, Y2 + 0.03, Y2 + 2.25, -1.6, 0x9fb0c2, 0); cortina(g, p2[2] - 0.12, p2[2] + 0.28, Y2 + 0.03, Y2 + 2.25, -1.6, 0x9fb0c2, 0); caixa(g, 2.5, 0.022, 0.022, 0.87, Y2 + 2.27, -1.6, branca);
  prateleira(g, D - 0.03, Y2 + 1.62, -2.9, "x", -1, m); ventilador(g, 0.55, T2, -3.0, branca);
  const tv2 = caixa(g, 0.05, 0.5, 0.86, XP + 0.3, Y2 + 2.0, -3.1, preto); tv2.rotation.z = -0.15; caixa(g, 0.2, 0.05, 0.05, XP + 0.2, Y2 + 2.02, -3.1, preto);

  // QUARTO 1 (fundos)
  cama(g, E + 0.05, -1.56, -6.1, -7.98, Y2, "z", m); cama(g, -0.12, 1.85, -7.26, -8.6, Y2, "x", m); cama(g, -0.12, 1.85, -5.74, -6.56, Y2, "x", m); // 70 cm entre as duas (medida de Rizzo)
  bloco(g, jq[0] - 0.1, jq[2] + 0.1, jq[1] - 0.1, jq[3] + 0.1, ZF - 0.12, ZF - 0.13, new THREE.MeshBasicMaterial({ color: 0xe6edf6 })); const al = mat(0x9a9088, { roughness: 0.4 }); esquadria(g, ...jq, ZF - 0.05, al); [0.25, 0.75].forEach((k) => caixa(g, 0.035, 0.94, 0.05, jq[0] + 1.7 * k, (jq[1] + jq[3]) / 2, ZF - 0.05, al));
  cortina(g, jq[0] - 0.3, jq[0] + 0.02, Y2 + 0.5, Y2 + 2.2, ZF + 0.1, 0xe9e9f1, 0); cortina(g, jq[2] - 0.02, jq[2] + 0.28, Y2 + 0.5, Y2 + 2.2, ZF + 0.1, 0xe9e9f1, 0); caixa(g, 2.4, 0.018, 0.018, 0.65, Y2 + 2.22, ZF + 0.1, branca);
  const tv1 = caixa(g, 0.05, 0.52, 0.9, D - 0.2, Y2 + 1.85, -7.4, preto); tv1.rotation.z = 0.18; caixa(g, 0.16, 0.05, 0.05, D - 0.1, Y2 + 1.87, -7.4, preto);
  prateleira(g, 1.85, Y2 + 1.62, ZB - 0.11, "z", -1, m); ventilador(g, 0.4, T2, -7.0, branca);
  // as fotos são de antes da mudança das camas; o layout atual é o do esboço (dito por Rizzo)
  bloco(g, -0.85, -0.3, Y2, Y2 + 0.012, -7.4, -8.25, tapeteListrado(), [0.55, 0.85]);

  // banheiro do quarto 1
  bloco(g, E, E + 0.02, Y2, T2, ZF - 0.1, FB, bege, AZ); uvMetro(parede(g, E, Y2, -0.5, T2, FB + 0.02, 0.1, [], mos), AZ); bloco(g, -0.52, -0.42, Y2, T2, ZF - 0.1, FB, bege, AZ);
  loucas(g, E + 0.02, 1, Y2, ZF - 0.42, ZF - 1.0); chuveiro(g, E + 0.02, 1, Y2, FB + 0.3); bloco(g, E + 0.02, -1.55, Y2 + 0.02, Y2 + 1.9, -9.82, -9.828, mat(0xcfe3e4, { transparent: true, opacity: 0.28, roughness: 0.05 }));
  bloco(g, -1.55, -1.05, Y2, Y2 + 0.012, -9.1, -9.55, tapeteListrado(), [0.5, 0.45]); caixa(g, 0.24, 0.3, 0.2, E + 0.16, Y2 + 0.15, ZF - 0.7, preto);

  // banheiro do quarto 2: comprido, com o chuveiro sob a janelinha da fachada
  bloco(g, E, E + 0.02, Y2, T2, -0.18, -2.65, bege, AZ); uvMetro(parede(g, E, Y2, -0.85, T2, -0.18, 0.02, [jan], mos), AZ); bloco(g, -0.87, -0.85, Y2, T2, -0.2, -1.35, bege, AZ); bloco(g, XP, -0.85, Y2, T2, -1.33, -1.35, bege, AZ);
  uvMetro(paredeX(g, XP - 0.02, -1.35, -2.65, Y2, T2, 0.02, [[-1.65, Y2, -2.35, Y2 + 2.08]], bege), AZ); bloco(g, E, XP, Y2, T2, -2.63, -2.65, bege, AZ);
  // porta comum clara, como o batente da foto, aberta para o quarto ao lado da cortina
  const clara = mat(0xdcdadd, { roughness: 0.55 }), xb = [XP - 0.03, XP + 0.12];
  bloco(g, ...xb, Y2, Y2 + 2.12, -1.6, -1.68, clara); bloco(g, ...xb, Y2, Y2 + 2.12, -2.32, -2.4, clara); bloco(g, ...xb, Y2 + 2.04, Y2 + 2.12, -1.6, -2.4, clara);
  bloco(g, XP + 0.12, XP + 0.76, Y2 + 0.01, Y2 + 2.04, -1.63, -1.665, clara); caixa(g, 0.1, 0.018, 0.03, XP + 0.68, Y2 + 1.0, -1.69, mat(0x8f9398, { metalness: 0.4, roughness: 0.35 }));
  loucas(g, E + 0.02, 1, Y2, -2.3, -1.68); chuveiro(g, E + 0.02, 1, Y2, -0.6); bloco(g, -1.85, -1.55, Y2, Y2 + 0.012, -1.1, -1.65, tapeteListrado(), [0.3, 0.55]);
  vaso(g, -1.2, jan[1] + 0.05, -0.22, 0.04, 0xa8743a); planta(g, -1.2, jan[1] + 0.07, -0.22, 0.1, 0x3f9a3c, 20);

  // ESCADA CARACOL: 16 degraus de ferro, uma volta e um quarto, saindo para o fundo
  const ferro = mat(0x5a2c1d, { roughness: 0.45, metalness: 0.15, side: THREE.DoubleSide }), cx = 0.95, cz = -4.95, N = 16, sobe = 8.9 - Y2, pts = [];
  cone(g, 0.04, 0.04, sobe + 0.95, cx, Y2 + (sobe + 0.95) / 2, cz, ferro);
  for (let i = 0; i < N; i++) {
    const a = ((270 - 30 * i) * Math.PI) / 180, y = Y2 + (sobe * (i + 1)) / N, w = 0.56;
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.035, 5, 1, false, a - w / 2, w), ferro); d.position.set(cx, y - 0.018, cz); d.castShadow = d.receiveShadow = true; g.add(d);
    const x = cx + Math.sin(a) * 0.5, z = cz + Math.cos(a) * 0.5; caixa(g, 0.016, 0.85, 0.016, x, y + 0.42, z, ferro); pts.push(new THREE.Vector3(x, y + 0.85, z));
  }
  const cor = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.014, 6), ferro); g.add(cor);
  bloco(g, 1.1, 1.5, 8.85, 8.9, -4.95, ZB, ferro); bloco(g, 1.5, D, 8.85, 8.9, -4.7, ZB, ferro);
  vaso(g, 1.95, Y2 + 0.18, -5.1, 0.19, 0xb5562f); planta(g, 1.95, Y2 + 0.32, -5.1, 0.32, 0x4a9a38, 60, 0.4);
}

// tijolinho em metros: cores, rejunte e tamanho da peça
export const tijolo = (cores, rejunte) => new THREE.MeshStandardMaterial({ roughness: 0.85, map: textura(512, 512, (c) => {
  c.fillStyle = rejunte; c.fillRect(0, 0, 512, 512);
  for (let l = 0; l < 12; l++) for (let k = -1; k < 4; k++) { c.fillStyle = cores[Math.floor(rnd() * cores.length)]; c.fillRect(k * 128 + (l % 2) * 64 + 2, l * 42.67 + 2, 124, 38.6); }
}) });

export function terceiroAndar(g) {
  const branco = mat(0xf2f1ee), teto = mat(0xf5f4f1), areia = mat(0xa79a88, { roughness: 0.95 }), capa = mat(0xdcbfa9), reboco = mat(0xb8ab98, { roughness: 1 }), esc = madeira(), preto = mat(0x18181b, { roughness: 0.5 }), louca = mat(0xf7f7f5, { roughness: 0.2 }), aco = mat(0xb4b7ba, { metalness: 0.3, roughness: 0.35 });
  const piso = new THREE.MeshStandardMaterial({ map: ladrilho("#eeebe6", "#a98f7c", 2), roughness: 0.22 }), PISO = [0.55, 0.55];
  const pedra = tijolo(["#8f6f5e", "#7f5c4c", "#a18a76", "#a9a4a0", "#83807f", "#6e4c3e", "#ab9a84"], "#8d8175"), vermelho = tijolo(["#8f2516", "#9a2c1c", "#832013"], "#cfc4b9");
  const chao = (x0, x1, z0, z1, y) => { bloco(g, x0, x1, T2 + 0.12, y - 0.02, z0, z1, branco); bloco(g, x0, x1, y - 0.02, y, z0, z1, piso, PISO); };
  chao(E, D, -0.18, -4.2, Y3); chao(E, -0.07, -4.2, -7.5, S3); chao(-0.07, 1.5, ZB, -7.5, S3); chao(1.5, D, -6.06, -7.5, S3); chao(E, -0.6, -7.5, -9.1, S3);
  bloco(g, 1.5, D, T2, 9.09, ZB, -5.78, piso, PISO); bloco(g, 1.5, D, T2, 9.28, -5.78, -6.06, piso, PISO);
  // muretas do terraço, coluna e cobertura
  bloco(g, E, E + 0.02, Y3, 10.35, -0.18, -4.2, reboco); bloco(g, D - 0.02, D, Y3, 10.35, -0.18, -3.0, reboco); bloco(g, E, D, Y3, 10.35, -0.18, -0.2, reboco);
  bloco(g, E - 0.18, D + 0.18, T3, T3 + 0.02, -4.1, -9.2, teto); bloco(g, -0.07, D + 0.18, T3, T3 + 0.02, -2.95, -4.1, teto); bloco(g, E - 0.18, D + 0.18, T3 + 0.02, T3 + 0.15, -4.1, -9.2, capa); bloco(g, -0.07, D + 0.18, T3 + 0.02, T3 + 0.15, -2.95, -4.1, capa); bloco(g, E, D, T3 - 0.22, T3, -5.75, -5.95, teto);
  // paredes: barra areia até meia altura e branco em cima, como nas fotos
  const faixa = (f) => { f(S3, S3 + 1.05, areia); f(S3 + 1.05, T3, branco); };
  faixa((a, b, m) => bloco(g, E, E + 0.02, a, b, -4.2, -7.4, m)); faixa((a, b, m) => bloco(g, D - 0.02, D, a, b, ZB, -7.4, m)); bloco(g, D - 0.02, D, T2 - 0.1, T3, -4.4, ZB, branco);
  const pb = [-1.9, S3, -1.2, S3 + 2.1]; parede(g, E, S3, D, T3, -7.4, 0.1, [pb], branco); bloco(g, E, pb[0], S3, S3 + 1.05, -7.39, -7.4, areia); bloco(g, pb[2], D, S3, S3 + 1.05, -7.39, -7.4, areia);
  batente(g, pb[0], pb[2], S3, 2.1, -7.38, -7.52, esc); bloco(g, pb[2] - 0.08, pb[2] - 0.04, S3 + 0.01, S3 + 2.06, -7.53, -8.2, esc);
  // poço da escada: parede da churrasqueira e muretas
  bloco(g, -0.07, D, T2, T3, -4.25, -4.4, branco); bloco(g, -0.07, 0.05, T2, 10.82, -4.4, ZB, areia); bloco(g, -0.07, 1.45, T2, 10.82, ZB, ZB - 0.12, areia); bloco(g, 1.45, 1.5, T2, 10.82, ZB, -6.06, areia); bloco(g, -0.09, 1.52, 10.82, 10.84, -4.4, ZB - 0.13, branco);
  bloco(g, -0.07, D, Y3, 11.5, -4.2, -4.25, pedra, [0.95, 0.95]); bloco(g, -0.07, D, 11.5, T3, -4.2, -4.25, branco); bloco(g, D - 0.15, D, Y3, 11.5, -3.0, -4.2, pedra, [0.95, 0.95]); bloco(g, D - 0.15, D, 11.5, T3, -3.0, -4.2, branco); cone(g, 0.045, 0.045, T3 - Y3, D - 0.08, (T3 + Y3) / 2, -2.95, louca);
  // dois spots
  caixa(g, 0.4, 0.05, 0.06, 0.95, 11.78, -4.16, preto); [0.78, 1.12].forEach((x) => bola(g, x, 11.75, -4.08, 0.045, 0.045, 0.045, new THREE.MeshBasicMaterial({ color: 0xfff4d8 })));

  // CHURRASQUEIRA
  const cx = 0.58; bloco(g, 0.26, 0.9, Y3, Y3 + 0.95, -3.7, -4.2, vermelho, [0.62, 0.62]); bloco(g, 0.24, 0.92, Y3 + 0.95, Y3 + 0.98, -3.68, -4.2, aco);
  bloco(g, 0.26, 0.33, Y3 + 0.98, Y3 + 1.55, -3.7, -4.2, vermelho, [0.62, 0.62]); bloco(g, 0.83, 0.9, Y3 + 0.98, Y3 + 1.55, -3.7, -4.2, vermelho, [0.62, 0.62]); bloco(g, 0.33, 0.83, Y3 + 0.98, Y3 + 1.55, -4.1, -4.2, mat(0x6f6a66)); bloco(g, 0.26, 0.9, Y3 + 1.52, Y3 + 1.58, -3.7, -4.2, aco);
  [1.12, 1.3].forEach((h) => { for (let i = 0; i < 6; i++) caixa(g, 0.5, 0.01, 0.01, cx, Y3 + h, -3.78 - i * 0.055, aco); }); [0.45, 0.7].forEach((x) => { const e = cone(g, 0.018, 0.018, 0.2, x, Y3 + 1.31, -3.62, aco); e.rotation.x = Math.PI / 2; });
  bloco(g, 0.42, 0.74, Y3 + 0.7, Y3 + 0.82, -3.685, -3.7, aco); bloco(g, 0.36, 0.8, Y3 + 0.08, Y3 + 0.55, -3.69, -3.71, mat(0x57504b));
  const tronco = new THREE.CylinderGeometry(0.15, 0.45, 0.5, 4, 1); tronco.rotateY(Math.PI / 4); const uv = tronco.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 0.8);
  const ch = new THREE.Mesh(tronco, vermelho); ch.scale.z = 0.8; ch.position.set(cx, Y3 + 1.83, -3.95); ch.castShadow = true; g.add(ch); bloco(g, cx - 0.12, cx + 0.12, Y3 + 2.06, Y3 + 2.25, -3.85, -4.05, vermelho, [0.62, 0.62]); bloco(g, cx - 0.2, cx + 0.2, Y3 + 2.25, Y3 + 2.29, -3.78, -4.12, mat(0xbdb5aa));

  // bancada de granito com a base de tijolinho, armário branco e banquetas
  const granito = new THREE.MeshStandardMaterial({ roughness: 0.25, map: textura(256, 256, (c) => { c.fillStyle = "#6f7274"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { c.fillStyle = ["#3f4244", "#93979a", "#5a5d60", "#b5b8ba"][Math.floor(rnd() * 4)]; c.fillRect(rnd() * 256, rnd() * 256, 2.5, 2.5); } }) });
  bloco(g, -0.85, 0.26, Y3, Y3 + 0.98, -3.92, -4.12, pedra, [0.95, 0.95]); bloco(g, -1.15, 0.26, Y3 + 0.98, Y3 + 1.02, -3.62, -4.14, granito, [0.7, 0.7]);
  bloco(g, -0.8, -0.09, S3, S3 + 0.84, -4.14, -5.55, louca); bloco(g, -0.83, -0.08, S3 + 0.84, S3 + 0.88, -4.14, -5.57, mat(0x8a5f3f, { roughness: 0.5 })); [0, 1, 2].forEach((i) => { bloco(g, -0.815, -0.8, S3 + 0.62, S3 + 0.81, -4.2 - i * 0.45, -4.62 - i * 0.45, louca); caixa(g, 0.015, 0.015, 0.18, -0.825, S3 + 0.72, -4.41 - i * 0.45, aco); });
  cone(g, 0.07, 0.04, 0.09, -0.45, S3 + 0.925, -4.5, louca); cone(g, 0.17, 0.18, 0.02, -0.45, S3 + 0.98, -4.5, louca);
  cone(g, 0.12, 0.15, 0.17, -0.02, Y3 + 1.105, -3.85, mat(0xe8b21c, { roughness: 0.4 })); cone(g, 0.155, 0.155, 0.045, -0.02, Y3 + 1.21, -3.85, louca); caixa(g, 0.34, 0.015, 0.24, -0.45, Y3 + 1.03, -3.8, preto);
  [-0.72, -0.12].forEach((x) => { caixa(g, 0.38, 0.05, 0.38, x, Y3 + 0.72, -3.38, preto); [-0.17, 0.17].forEach((a) => { caixa(g, 0.025, 0.7, 0.025, x + a, Y3 + 0.35, -3.55, preto); caixa(g, 0.025, 1.1, 0.025, x + a, Y3 + 0.55, -3.21, preto); }); [0.86, 0.96, 1.06].forEach((h) => caixa(g, 0.36, 0.05, 0.02, x, Y3 + h, -3.21, preto)); [-3.55, -3.21].forEach((z) => caixa(g, 0.34, 0.02, 0.02, x, Y3 + 0.25, z, preto)); });
  // enfeites sobre a mureta da escada
  [[-4.6, 0x3a211a, 0.3], [-5.0, 0x3a211a, 0.24]].forEach(([z, c, h]) => { const w = mat(c, { roughness: 0.5 }); cone(g, 0.07, 0.07, 0.04, -0.01, 10.86, z, w); cone(g, 0.025, 0.05, h * 0.6, -0.01, 10.88 + h * 0.3, z, w); const b = bola(g, -0.01, 10.88 + h * 0.75, z, 0.05, 0.11, 0.06, w); b.rotation.x = 0.4; });
  [-4.8, -5.2, -5.38].forEach((z, i) => { vaso(g, -0.01, 10.9, z, 0.065, i === 1 ? 0x8a5a34 : 0x4a3428); planta(g, -0.01, 10.94, z, 0.2, 0x3f8a38, 26, 0.3); });
  // tanque e lixeira
  bloco(g, 1.45, 2.1, Y3 + 0.62, Y3 + 0.88, -3.68, -4.2, louca); bloco(g, 1.51, 2.04, Y3 + 0.875, Y3 + 0.885, -3.74, -4.12, mat(0xd2d4d5)); cone(g, 0.1, 0.13, 0.62, 1.78, Y3 + 0.31, -4.0, louca); caixa(g, 0.03, 0.03, 0.12, 1.78, Y3 + 1.15, -4.14, aco); cone(g, 0.13, 0.16, 0.5, 1.18, Y3 + 0.25, -4.0, preto);

  // MESA CHURRASCO com quatro cadeiras de plástico
  const mx = -0.45, mz = -2.0; caixa(g, 0.74, 0.03, 0.74, mx, Y3 + 0.73, mz, preto); [[-1, 1], [1, -1]].forEach(([a, b]) => [-0.28, 0.28].forEach((d) => { const p = caixa(g, 0.03, 0.88, 0.03, mx + d, Y3 + 0.36, mz, preto); p.rotation.x = a * 0.6 * b * b; }));
  vaso(g, mx, Y3 + 0.82, mz, 0.09, 0x5a4334); planta(g, mx, Y3 + 0.87, mz, 0.2, 0x5da33c, 40);
  const plast = mat(0x1d2126, { roughness: 0.42, side: THREE.DoubleSide });
  const cadeira = (x, z, rot) => {
    const t = new THREE.Group(); caixa(t, 0.44, 0.035, 0.42, 0, 0.43, 0, plast); [[-0.21, 0.19], [0.21, 0.19], [-0.2, -0.2], [0.2, -0.2]].forEach(([a, b]) => { const p = cone(t, 0.028, 0.035, 0.44, a, 0.22, b, plast); p.rotation.set(b * 0.5, 0, -a * 0.4); });
    const e = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.25, 0.36, 18, 1, true, Math.PI * 0.62, Math.PI * 0.76), plast); e.position.set(0, 0.66, 0.04); e.castShadow = true; t.add(e);
    [-0.25, 0.25].forEach((a) => { caixa(t, 0.05, 0.025, 0.42, a, 0.65, 0.0, plast); caixa(t, 0.035, 0.24, 0.05, a, 0.54, 0.19, plast); }); t.position.set(x, Y3, z); t.rotation.y = rot; assentar(g, t);
  };
  cadeira(mx, mz - 0.62, 0); cadeira(mx, mz + 0.62, Math.PI); cadeira(mx - 0.64, mz, Math.PI / 2); cadeira(mx + 0.64, mz, -Math.PI / 2);

  // MESA COM CADEIRAS: conjunto de bambu com almofadas floridas
  const bambu = mat(0xc08d4c, { roughness: 0.5 }), no = mat(0x5a2418, { roughness: 0.6 });
  const flor = new THREE.MeshStandardMaterial({ roughness: 1, map: textura(512, 512, (c) => {
    c.fillStyle = "#1d2219"; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) { c.save(); c.translate(rnd() * 512, rnd() * 512); c.rotate(rnd() * 6.3); c.fillStyle = ["#4f6a2c", "#38511f", "#6d7d34"][i % 3]; c.beginPath(); c.ellipse(0, 0, 40, 11, 0, 0, 7); c.fill(); c.restore(); }
    for (let i = 0; i < 46; i++) { const x = rnd() * 512, y = rnd() * 512, r = 22 + rnd() * 20; c.fillStyle = ["#f0a01c", "#e4641b", "#c9281b", "#f4bd35"][i % 4]; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * 1.257) * r * 0.6, y + Math.sin(k * 1.257) * r * 0.6, r * 0.55, r * 0.34, k * 1.257, 0, 7); c.fill(); } c.fillStyle = "#7a1a10"; c.beginPath(); c.arc(x, y, r * 0.2, 0, 7); c.fill(); }
  }) });
  const vara = (t, a, b, r = 0.021) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), l = A.distanceTo(B), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 8), bambu); c.position.copy(A).lerp(B, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); c.castShadow = true; t.add(c); };
  const poltrona = (x, z, rot, w) => {
    const t = new THREE.Group(), h = w / 2, n = w > 0.8 ? 2 : 1;
    [-h, h].forEach((a) => { vara(t, [a, 0, 0.3], [a, 0.62, 0.3], 0.025); vara(t, [a, 0, -0.26], [a, 0.62, -0.26], 0.025); vara(t, [a, 0.6, 0.33], [a, 0.6, -0.32]); vara(t, [a, 0.16, 0.3], [a, 0.16, -0.26]); vara(t, [a, 0.16, 0.28], [a, 0.5, -0.24], 0.015); vara(t, [a * 0.96, 0.32, -0.14], [a * 0.96, 0.98, -0.42]); [[0.6, 0.3], [0.16, 0.3], [0.6, -0.26]].forEach(([y, q]) => { const k = cone(t, 0.031, 0.031, 0.07, a, y, q, no); k.castShadow = false; }); });
    [[0.34, 0.3], [0.16, 0.3], [0.34, -0.2], [0.16, -0.26]].forEach(([y, q]) => vara(t, [-h, y, q], [h, y, q])); vara(t, [-h, 0.96, -0.41], [h, 0.96, -0.41]);
    for (let i = 0; i < n; i++) { const c = (i - (n - 1) / 2) * (w / n), l = w / n - 0.06; const as = bola(t, c, 0.42, 0.06, l * 0.56, 0.085, 0.31, flor); as.rotation.x = 0.04; const en = bola(t, c, 0.75, -0.27, l * 0.55, 0.36, 0.08, flor); en.rotation.x = -0.38; }
    t.position.set(x, S3, z); t.rotation.y = rot; assentar(g, t);
  };
  poltrona(0.55, -6.98, 0, 1.12); poltrona(-0.72, -6.3, 1.35, 0.58); poltrona(1.95, -6.72, -1.2, 0.58);
  { const t = new THREE.Group(); [-0.24, 0.24].forEach((a) => { [-0.2, 0.2].forEach((b) => { vara(t, [a, 0, b], [a, 0.4, b], 0.024); }); vara(t, [a, 0.4, -0.22], [a, 0.4, 0.22]); vara(t, [a, 0.12, -0.2], [a, 0.12, 0.2], 0.015); }); for (let i = 0; i < 9; i++) vara(t, [-0.25, 0.41, -0.2 + i * 0.05], [0.25, 0.41, -0.2 + i * 0.05], 0.012); t.position.set(0.55, S3, -6.12); assentar(g, t); }
  cone(g, 0.12, 0.16, 0.34, 1.55, S3 + 0.17, -7.18, mat(0x6b3426)); planta(g, 1.55, S3 + 0.36, -7.18, 0.72, 0x1f5f35, 70, 0.1);
  [-6.75, -6.25, -5.75].forEach((z) => { caixa(g, 0.02, 0.4, 0.02, D - 0.04, S3 + 1.95, z, preto); caixa(g, 0.24, 0.015, 0.015, D - 0.14, S3 + 2.1, z, preto); caixa(g, 0.006, 0.42, 0.006, D - 0.24, S3 + 1.9, z, preto); vaso(g, D - 0.24, S3 + 1.65, z, 0.09, 0x17171a); planta(g, D - 0.24, S3 + 1.7, z, 0.24, 0x5a9a3a, 34, 1.2); });
  [0, 1, 2].forEach((i) => { vaso(g, E + 0.14, S3 + 1.95 - i * 0.2, -4.75 + (i % 2) * 0.12, 0.07, i ? 0x17171a : 0x8a4a2c); planta(g, E + 0.14, S3 + 1.99 - i * 0.2, -4.75 + (i % 2) * 0.12, 0.13, 0x4a8f38, 20); });
  vaso(g, E + 0.25, S3 + 0.28, -7.15, 0.1, 0x17171a); planta(g, E + 0.25, S3 + 0.33, -7.15, 0.18, 0x6f9a5a, 40); bloco(g, -1.85, -1.25, S3, S3 + 0.014, -6.95, -7.33, mat(0x25405f, { roughness: 1 }));

  // banheiro do 3º andar: azulejo branco até 1,5 m
  const az = azulejoBranco(), h = S3 + 1.5; const lado = (x0, x1, z0, z1) => { bloco(g, x0, x1, S3, h, z0, z1, az, AZ); bloco(g, x0, x1, h, T3, z0, z1, branco); };
  lado(E, E + 0.02, -7.5, -9.0); lado(E, -0.6, -8.98, -9.1); lado(-0.62, -0.5, -7.5, -9.1);
  loucas(g, E + 0.02, 1, S3, -7.86, -8.4); cone(g, 0.045, 0.03, 0.06, E + 0.3, S3 + 2.1, -8.8, aco); caixa(g, 0.28, 0.02, 0.02, E + 0.16, S3 + 2.14, -8.8, aco);
  bola(g, -0.9, T3 - 0.06, -6.6, 0.06, 0.06, 0.06, new THREE.MeshBasicMaterial({ color: 0xfff6e2 })); bola(g, -1.5, T3 - 0.06, -4.8, 0.06, 0.06, 0.06, new THREE.MeshBasicMaterial({ color: 0xfff6e2 }));
}

// vista do terraço (foto de Rizzo): Santuário Nacional, morros e telhados, só em volumes
export function vista() {
  const g = new THREE.Group(), tij = new THREE.MeshStandardMaterial({ roughness: 0.95, map: textura(128, 512, (c) => { c.fillStyle = "#a9714d"; c.fillRect(0, 0, 128, 512); c.fillStyle = "#7d5038"; for (let y = 16; y < 500; y += 26) for (let x = 12; x < 120; x += 27) c.fillRect(x, y, 13, 15); }) }), claro = mat(0xc99a74), azul = mat(0x33475c), verde = mat(0x4c6b3f), verde2 = mat(0x5f7f49);
  const X = 36, Z = -40; caixa(g, 4, 23, 4, X, 11.5, Z, tij); caixa(g, 4.4, 0.4, 4.4, X, 23.1, Z, claro); caixa(g, 0.12, 1.8, 0.12, X, 24.2, Z, azul); caixa(g, 0.8, 0.12, 0.12, X, 24.5, Z, azul);
  caixa(g, 13, 13, 9, X + 9, 6.5, Z - 1, claro); caixa(g, 13.2, 0.5, 9.2, X + 9, 13.2, Z - 1, azul); bola(g, X + 6, 13.4, Z - 6, 4, 4.2, 4, azul); caixa(g, 5, 10, 1, X + 13, 6, Z + 3.6, mat(0x8a5c42));
  [[70, -95, 60, 15, verde], [10, -120, 70, 17, verde], [-60, -110, 60, 14, verde2], [110, -60, 40, 13, verde2], [45, -75, 40, 9, verde]].forEach(([x, z, r, h, m]) => bola(g, x, 0, z, r, h, r * 0.4, m));
  const cores = [0xc9c4bb, 0xb98f7d, 0xa9b7c2, 0xd6c7a9, 0x9aa79a, 0xc48e6b]; for (let i = 0; i < 46; i++) { const x = -40 + rnd() * 100, z = -16 - rnd() * 34; if (Math.abs(x) < 9 && z > -20) continue; const h = 4 + rnd() * 4.5, w = 5 + rnd() * 4; caixa(g, w, h, w, x, h / 2, z, mat(cores[i % 6])); caixa(g, w + 0.5, 0.25, w + 0.5, x, h + 0.1, z, mat(i % 2 ? 0x8a5442 : 0x77797c)); }
  caixa(g, 8, 17, 7, 24, 8.5, -58, mat(0xc6c8c8)); const ch = new THREE.Mesh(new THREE.PlaneGeometry(260, 150), mat(0x77806a)); ch.rotation.x = -Math.PI / 2; ch.position.set(10, -0.3, -80); g.add(ch);
  g.children.forEach((m) => { m.castShadow = m.receiveShadow = false; }); return g;
}
// posição e força das luzes do 2º e do 3º andar
export const LUZES_23 = [
  [0.2, 8.5, -3.0, 7], [-1.8, 8.6, -1.5, 3.2], [-1.96, 8.5, -3.8, 3.5], [-0.7, 8.6, -4.95, 3], [1.2, 11.3, -4.95, 6], [-0.3, 8.5, -7.0, 7], [-1.5, 8.6, -9.5, 3.2],
  [-1.2, 11.5, -5.3, 6], [0.4, 11.5, -6.6, 6], [-1.4, 11.6, -8.3, 3.2], [0.95, 11.5, -3.2, 2],
];
