// Peças de banheiro repetidas nos banheiros dos dois recantos (conforme as fotos).
import * as THREE from "three";
import { mat, malha, caixa, cone, textura, rnd, torno, tubo, superficie, grupo } from "./pecas.js";
import { ceramica, campo } from "./acabamento.js";
import { M, macio, tapete } from "./moveis.js";

const guardado = {}, uma = (k, f) => () => (guardado[k] ||= f());
// pastilhas: cor sorteada por peça, com relevo e brilho de vidro
// as pastilhas escuras ficam soltas entre as claras, em xadrez incompleto, como na foto
const pastilhas = (n, rejunte, paleta, solta = 0.72) => { const cor = {}, f = (u, v) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), b = Math.min(x - i, 1 - x + i, y - j, 1 - y + j); return [i, j, Math.min(1, Math.max(0, b * 14 - 0.7))]; }, h = (a) => [1, 3, 5].map((k) => parseInt(a.slice(k, k + 2), 16) / 255), P = paleta.map(([c, p]) => [h(c), p]), R = h(rejunte), pega = (i, j) => (cor[i * 99 + j] ||= (() => { const pe = P[0][1] + P[1][1], par = i % 2 === 0 && j % 2 === (i / 2) % 2; let r = par && rnd() < solta ? rnd() * pe : pe + rnd() * (1 - pe), k = 0; while (k < P.length - 1 && r > P[k][1]) r -= P[k++][1]; const q = 0.93 + rnd() * 0.1; return P[k][0].map((x) => Math.min(1, x * q)); })()); return new THREE.MeshStandardMaterial({ roughness: 0.13, map: campo(512, 512, (u, v) => { const [i, j, k] = f(u, v), c = pega(i, j); return c.map((x, a) => x * k + R[a] * (1 - k)); }, true), bumpMap: campo(512, 512, (u, v) => f(u, v)[2]), bumpScale: 0.0025 }); };
export const mosaico = uma("mos", () => pastilhas(14, "#b9a88f", [["#5b4030", 0.13], ["#8d7763", 0.07], ["#f3ecdf", 0.3], ["#faf6ee", 0.5]]));
export const mosaicoCinza = uma("mosc", () => pastilhas(14, "#bdbdba", [["#4c4a48", 0.13], ["#85827e", 0.13], ["#dcdcda", 0.3], ["#efefee", 0.44]]));
export const azulejoBege = uma("bege", () => { const m = ceramica("#ead9c3", "#a58c74", 1, 0.008, 0.14); return m; });
export const azulejoBranco = uma("branco", () => { const m = ceramica("#f4f2ee", "#c4a58d", 4, 0.014, 0.14); [m.map, m.bumpMap].forEach((t) => t.repeat.set(1, 1)); return m; });

// superfície em anéis elípticos: [altura, meia largura (z), meio comprimento (x), deslocamento em x]
const aneis = (g, P, m, n = 36) => malha(g, superficie(n, (P.length - 1) * 5, (u, v) => { const q = v * (P.length - 1), i = Math.min(P.length - 2, Math.floor(q)), k = q - i, s = k * k * (3 - 2 * k), l = (a) => P[i][a] + (P[i + 1][a] - P[i][a]) * s, a = -u * Math.PI * 2; return [l(3) + Math.cos(a) * l(2), l(0), Math.sin(a) * l(1)]; }), m);
const L2 = uma("l2", () => mat(0xf7f7f5, { roughness: 0.08, side: THREE.DoubleSide, envMapIntensity: 1.15 }));

// pia, vaso e espelho encostados na parede x = xp; s = 1 quando ficam virados para +x
export function loucas(g, xp, s, Y, zPia, zVaso, o = {}) {
  const L = L2(), P = M.preto(), C = M.cromo(), rot = s > 0 ? 0 : Math.PI;
  if (o.pia !== false) grupo(g, xp, Y, zPia, rot, (t) => {
    aneis(t, [[0, 0.1, 0.105, 0.17], [0.03, 0.098, 0.1, 0.17], [0.09, 0.072, 0.078, 0.17], [0.5, 0.062, 0.07, 0.16], [0.68, 0.09, 0.1, 0.17]], L);
    aneis(t, [[0.66, 0.07, 0.08, 0.18], [0.72, 0.19, 0.16, 0.2], [0.8, 0.258, 0.205, 0.225], [0.84, 0.272, 0.216, 0.228], [0.852, 0.268, 0.213, 0.228], [0.85, 0.238, 0.172, 0.245], [0.81, 0.215, 0.152, 0.25], [0.755, 0.12, 0.085, 0.25], [0.742, 0.02, 0.02, 0.25]], L); macio(t, 0.09, 0.075, 0.44, 0.045, 0.818, 0, L, 0.03); torno(t, [[0, 0], [0.02, 0], [0.02, 0.004], [0, 0.005]], 0.25, 0.742, 0, C, 18);
    torno(t, [[0, 0], [0.024, 0], [0.02, 0.012], [0.012, 0.02], [0.011, 0.07]], 0.065, 0.852, 0, C, 20); tubo(t, [[0.065, 0.9, 0], [0.065, 1.0, 0], [0.09, 1.055, 0], [0.14, 1.06, 0], [0.175, 1.02, 0]], 0.0085, C, 26); caixa(t, 0.012, 0.01, 0.055, 0.065, 0.925, 0.03, C);
    torno(t, [[0, 0], [0.03, 0], [0.032, 0.09], [0.014, 0.1], [0.01, 0.125], [0, 0.126]], 0.075, 0.855, -0.16, P, 22); tubo(t, [[0.075, 0.975, -0.16], [0.075, 0.985, -0.16], [0.11, 0.985, -0.16]], 0.005, P);
    if (o.espelho !== false) { const a = malha(t, new THREE.TorusGeometry(0.24, 0.011, 12, 48), P, 0.02, 1.52, 0); a.rotation.y = Math.PI / 2; const v = cone(t, 0.236, 0.236, 0.008, 0.012, 1.52, 0, M.espelho()); v.rotation.z = Math.PI / 2; const f = mat(0x1a1512, { roughness: 0.7, tipo: "couro" }); [-1, 1].forEach((k) => { const q = caixa(t, 0.008, 0.3, 0.02, 0.018, 1.87, k * 0.075, f); q.rotation.x = -k * 0.5; }); const pr = cone(t, 0.014, 0.014, 0.03, 0.015, 2.0, 0, P); pr.rotation.z = Math.PI / 2; }
  });
  if (o.vaso === false) return;
  grupo(g, xp, Y, zVaso, rot, (t) => {
    macio(t, 0.17, 0.35, 0.37, 0.095, 0.6, 0, L, 0.035); macio(t, 0.19, 0.035, 0.39, 0.097, 0.79, 0, L, 0.015); cone(t, 0.02, 0.018, 0.01, 0.097, 0.812, 0, C);
    aneis(t, [[0, 0.115, 0.17, 0.36], [0.03, 0.112, 0.165, 0.36], [0.12, 0.092, 0.14, 0.35], [0.24, 0.115, 0.165, 0.37], [0.34, 0.172, 0.225, 0.41], [0.39, 0.182, 0.238, 0.415], [0.4, 0.175, 0.23, 0.415]], L); macio(t, 0.2, 0.12, 0.2, 0.14, 0.34, 0, L, 0.05);
    aneis(t, [[0.4, 0.186, 0.245, 0.418], [0.412, 0.19, 0.25, 0.418], [0.422, 0.188, 0.247, 0.418], [0.424, 0.183, 0.24, 0.418]], L); aneis(t, [[0.426, 0.183, 0.24, 0.418], [0.438, 0.187, 0.245, 0.418], [0.449, 0.17, 0.225, 0.418], [0.454, 0.09, 0.12, 0.418], [0.455, 0.001, 0.001, 0.418]], L); [-0.07, 0.07].forEach((z) => { const c = cone(t, 0.012, 0.012, 0.03, 0.188, 0.436, z, C); c.rotation.x = Math.PI / 2; });
  });
  const zp = zPia === zVaso ? zVaso + s * 0.34 : (zPia + zVaso) / 2; grupo(g, xp, Y + 0.7, zp, rot, (t) => { tubo(t, [[0.004, 0.03, 0.07], [0.06, 0.03, 0.07], [0.075, 0, 0.07], [0.075, 0, -0.06]], 0.005, P); const r = cone(t, 0.052, 0.052, 0.1, 0.075, 0, 0, M.toalha()); r.rotation.x = Math.PI / 2; const f = malha(t, superficie(1, 5, (u, v) => [0.128 + 0.004 * Math.sin(v * 4), -v * 0.13, (u - 0.5) * 0.098], [0.1, 0.13]), M.toalha()); f.castShadow = false; });
}
export function chuveiro(g, xp, s, Y, z) {
  const L = M.plastico(), C = M.cromo(); grupo(g, xp, Y, z, s > 0 ? 0 : Math.PI, (t) => {
    const b = cone(t, 0.011, 0.011, 0.32, 0.16, 2.14, 0, L); b.rotation.z = Math.PI / 2; const p = cone(t, 0.03, 0.03, 0.01, 0.005, 2.14, 0, C); p.rotation.z = Math.PI / 2; torno(t, [[0, 0.11], [0.03, 0.105], [0.046, 0.08], [0.05, 0.04], [0.075, 0.012], [0.078, 0], [0.07, -0.004], [0, -0.004]], 0.35, 2.05, 0, L, 32);
    tubo(t, [[0.33, 2.15, 0], [0.2, 2.2, 0.015], [0.03, 2.22, 0.02]], 0.003, mat(0xc04030)); tubo(t, [[0.37, 2.06, 0], [0.4, 1.9, 0.02], [0.36, 1.6, 0.03], [0.2, 1.42, 0.02], [0.03, 1.55, 0]], 0.0065, L); [1.15].forEach((y) => { const r = torno(t, [[0, 0], [0.032, 0], [0.03, 0.008], [0.013, 0.014], [0.013, 0.035], [0.024, 0.04], [0.02, 0.06], [0, 0.062]], 0, y, 0, C, 20); r.rotation.z = -Math.PI / 2; });
  });
}
const listras = uma("lis", () => textura(256, 512, (c) => { c.fillStyle = "#1b2433"; c.fillRect(0, 0, 256, 512); for (let y = 0; y < 512; y += 4) { c.fillStyle = `rgba(${y % 8 ? "255,255,255,.05" : "0,0,0,.2"})`; c.fillRect(0, y, 256, 2); } c.fillStyle = "#d9dde2"; for (let y = 34; y < 512; y += 78) { c.fillRect(0, y, 256, 9); c.fillRect(0, y + 14, 256, 3); } }));
export const tapeteListrado = (g, x0, x1, z0, z1, Y) => tapete(g, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z0 - z1, Y, listras());
export const lixeira = (g, x, y, z) => { macio(g, 0.2, 0.26, 0.22, x, y + 0.13, z, M.preto(), 0.025); macio(g, 0.21, 0.035, 0.23, x, y + 0.275, z, M.preto(), 0.014); };
export const vidroBox = uma("vb", () => new THREE.MeshStandardMaterial({ color: 0xd3e6e4, transparent: true, opacity: 0.16, roughness: 0.03, metalness: 0.1, depthWrite: false, envMapIntensity: 1.8 }));
