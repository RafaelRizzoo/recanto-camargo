// Acabamentos: texturas de cor e relevo geradas em canvas, sempre em escala de metro.
import * as THREE from "three";

// ruído próprio, separado do sorteio das peças, para o desenho não mudar a posição delas
const TAB = new Uint8Array(512); { let s = 91; const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) TAB[i] = p[i & 255]; }
const NIVEL = Float64Array.from(TAB, (x) => x / 255);
// ruído de valor que se repete a cada P unidades
export function ruido(x, y, P = 256) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  let x0 = xi % P, y0 = yi % P, x1 = (xi + 1) % P, y1 = (yi + 1) % P; if (x0 < 0) x0 += P; if (y0 < 0) y0 += P; if (x1 < 0) x1 += P; if (y1 < 0) y1 += P;
  const p = TAB[x0 & 255], q = TAB[x1 & 255], a = NIVEL[(p + y0) & 255], b = NIVEL[(q + y0) & 255], c = NIVEL[(p + y1) & 255], d = NIVEL[(q + y1) & 255];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, P, o = 4) { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += a * ruido(x, y, P); t += a; x *= 2; y *= 2; P *= 2; a *= 0.5; } return s / t; }

// o desenho dos pixels fica numa fila, feita aos poucos enquanto a placa de vídeo prepara os materiais
const fila = [];
export async function pintarTexturas() { while (fila.length) { const ate = performance.now() + 24; while (fila.length && performance.now() < ate) fila.shift()(); await new Promise((r) => setTimeout(r)); } }
// textura a partir de uma função por pixel; f devolve cinza (número) ou [r,g,b], de 0 a 1
export function campo(w, h, f, cor = false) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  fila.push(() => { const x = c.getContext("2d"), im = x.createImageData(w, h), d = im.data; for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) { const v = f(i / w, j / h), a = Array.isArray(v); d[k] = 255 * (a ? v[0] : v); d[k + 1] = 255 * (a ? v[1] : v); d[k + 2] = 255 * (a ? v[2] : v); d[k + 3] = 255; }
    x.putImageData(im, 0, 0); });
  const t = new THREE.CanvasTexture(c); if (cor) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), feitos = {};
const uma = (k, f) => (feitos[k] ||= f());
const trama = (n) => (u, v) => { const x = u * n, y = v * n, ix = Math.floor(x), iy = Math.floor(y), a = Math.sin((x - ix) * Math.PI), b = Math.sin((y - iy) * Math.PI); return (ix + iy) % 2 ? a * (0.55 + 0.45 * b) : b * (0.55 + 0.45 * a); };

// cada tipo: escala em metros e os mapas que recebe
const TIPOS = {
  parede: () => ({ e: [0.5, 0.5], bumpMap: campo(256, 256, (u, v) => 0.6 * fbm(u * 24, v * 24, 24, 3) + 0.4 * fbm(u * 5, v * 5, 5, 2)), bumpScale: 0.0022 }),
  areia: () => ({ e: [0.45, 0.45], bumpMap: campo(256, 256, (u, v) => fbm(u * 34, v * 34, 34, 3)), bumpScale: 0.008, map: campo(256, 256, (u, v) => 0.93 + 0.07 * fbm(u * 34, v * 34, 34, 3), true) }),
  tecido: () => ({ e: [0.09, 0.09], bumpMap: campo(256, 256, trama(28)), bumpScale: 0.0016, map: campo(256, 256, (u, v) => 0.72 + 0.2 * trama(28)(u, v) + 0.08 * fbm(u * 12, v * 12, 12, 2), true) }),
  estopa: () => ({ e: [0.16, 0.16], bumpMap: campo(256, 256, trama(20)), bumpScale: 0.003, map: campo(256, 256, (u, v) => 0.6 + 0.3 * trama(20)(u, v) + 0.1 * fbm(u * 10, v * 10, 10, 3), true) }),
  linho: () => ({ e: [0.9, 0.9], bumpMap: campo(512, 512, (u, v) => { const w = fbm(u * 3 + 7, v * 3, 3, 3) * 1.4; return 0.75 * Math.abs(fbm(u * 5 + w, v * 5 + w, 64, 3) - 0.5) * 2 + 0.25 * fbm(u * 9, v * 3, 9, 3); }), bumpScale: 0.03 }),
  atoalhado: () => ({ e: [0.07, 0.07], bumpMap: campo(128, 128, (u, v) => ruido(u * 26, v * 26, 26)), bumpScale: 0.0045, map: campo(128, 128, (u, v) => 0.88 + 0.12 * ruido(u * 26, v * 26, 26), true) }),
  madeira: () => { const f = (u, v) => { const w = fbm(u * 2, v * 4, 4, 3), an = 0.5 + 0.5 * Math.sin((v * 7 + w * 2.6) * 6.283), fi = fbm(u * 6, v * 90, 90, 3); return lim(0.24 * an + 0.56 * fi + 0.2 * ruido(u * 24, v * 220, 220)); }; return { e: [0.95, 0.42], map: campo(512, 512, (u, v) => { const k = f(u, v); return [0.6 + 0.42 * k, 0.56 + 0.45 * k, 0.52 + 0.47 * k].map((x) => lim(x)); }, true), bumpMap: campo(512, 512, f), bumpScale: 0.0009 }; },
  // porta envernizada: brilho com as ondas do verniz
  verniz: () => ({ e: [0.55, 1.6], bumpMap: campo(256, 256, (u, v) => 0.7 * fbm(u * 16, v * 3, 16, 3) + 0.3 * fbm(u * 40, v * 24, 40, 2)), bumpScale: 0.004 }),
  inox: () => ({ e: [0.5, 0.12], roughnessMap: campo(256, 256, (u, v) => 0.55 + 0.45 * ruido(u * 3, v * 128, 128)) }),
  couro: () => ({ e: [0.12, 0.12], bumpMap: campo(256, 256, (u, v) => 1 - Math.abs(fbm(u * 14, v * 14, 14, 2) - 0.5) * 2), bumpScale: 0.0018 }),
  bambu: () => ({ e: [0.5, 0.05], map: campo(256, 128, (u, v) => { const k = ruido(u * 4, v * 40, 40); return [0.78 + 0.22 * k, 0.72 + 0.26 * k, 0.62 + 0.3 * k]; }, true) }),
  barro: () => ({ e: [0.2, 0.2], map: campo(128, 128, (u, v) => 0.78 + 0.22 * fbm(u * 8, v * 8, 8, 3), true), bumpMap: campo(128, 128, (u, v) => fbm(u * 16, v * 16, 16, 2)), bumpScale: 0.0015 }),
  // telhas: 8 canais por 4 fiadas (barro) e placa ondulada com manchas de chuva (fibro)
  telha: () => ({ e: [1.76, 1.6], map: campo(512, 512, (u, v) => { const c = Math.floor(u * 8), l = Math.floor(v * 4), fy = v * 4 - l, on = 0.5 + 0.5 * Math.sin(u * 8 * 6.283), q = ruido(c * 3.7 + l * 11.3, l * 5.1, 256), s = lim(fy * 9), m = fbm(u * 9, v * 9, 9, 3), k = (0.62 + 0.38 * on) * (0.5 + 0.5 * s) * (0.76 + 0.3 * q) * (0.8 + 0.3 * m); return [k, k * (0.92 + 0.1 * q), k * (0.88 + 0.14 * m)].map((x) => lim(x)); }, true) }),
  fibro: () => ({ e: [1.77, 2.4], map: campo(512, 512, (u, v) => { const on = 0.5 + 0.5 * Math.sin(u * 10 * 6.283), m = fbm(u * 6, v * 3, 3, 4), r = fbm(u * 40, v * 3 + 5, 40, 3), l = lim(v * 60) * lim((1 - v) * 60 + 0.4); return lim((0.66 + 0.34 * on) * (0.62 + 0.5 * m) * (0.78 + 0.34 * r) * (0.6 + 0.4 * l)); }, true) }),
  cimento: () => ({ e: [1.6, 1.6], map: campo(256, 256, (u, v) => 0.68 + 0.26 * fbm(u * 6, v * 6, 6, 5) + 0.08 * ruido(u * 120, v * 120, 120), true), bumpMap: campo(256, 256, (u, v) => fbm(u * 30, v * 30, 30, 3)), bumpScale: 0.003 }),
  calcada: () => { const j = (u, v) => { const x = (u * 4) % 1, y = (v * 4) % 1; return lim(Math.min(x, 1 - x, y, 1 - y) * 22); }; return { e: [2.4, 2.4], map: campo(512, 512, (u, v) => (0.55 + 0.45 * j(u, v)) * (0.74 + 0.2 * fbm(u * 7, v * 7, 7, 4) + 0.1 * ruido(Math.floor(u * 4) * 3.3, Math.floor(v * 4) * 7.7, 256)), true), bumpMap: campo(256, 256, (u, v) => 0.7 * j(u, v) + 0.3 * fbm(u * 40, v * 40, 40, 2)), bumpScale: 0.006 }; },
  mata: () => ({ e: [9, 9], map: campo(512, 512, (u, v) => { const a = fbm(u * 18, v * 18, 18, 3), b = fbm(u * 5, v * 5, 5, 3), k = 0.35 + 0.75 * a * (0.5 + 0.8 * b); return [k * 0.95, k, k * 0.8].map((x) => lim(x)); }, true) }),
  trancado: () => ({ e: [0.11, 0.11], map: campo(128, 128, (u, v) => 0.5 + 0.5 * trama(8)(u, v), true), bumpMap: campo(128, 128, trama(8)), bumpScale: 0.006 }),
};
// tipo pedido no material, ou reboco fino para as superfícies foscas sem desenho próprio
export const tipoDe = (m) => (m.isMeshStandardMaterial ? m.userData.tipo || (!m.map && !m.transparent && m.roughness > 0.8 ? "parede" : null) : null);
export function vestir(m) {
  const tipo = tipoDe(m); if (!tipo || m.userData.vestido) return tipo && uma(tipo, TIPOS[tipo]).e;
  const { e, ...mapas } = uma(tipo, TIPOS[tipo]); Object.entries(mapas).forEach(([k, v]) => { if (!(k === "map" && m.map)) m[k] = v; }); m.userData.vestido = true; m.needsUpdate = true; return e;
}

// porcelanato imitando mármore: 2 x 2 peças, cada uma com um recorte diferente dos veios
export const marmoreNovo = (k, base, veio, forca) => uma("marm" + k, () => {
  const N = 1024;
  // veios em diagonal, quase retos, que somem e voltam ao longo da peça
  const crista = (n, l) => lim((1 - Math.abs(n - 0.5) * 2 - l) / (1 - l)), v1 = (x, y) => { const p = x * 0.9 + y * 0.44 + 9, q = y * 0.9 - x * 0.44 + 9, d = (fbm(x * 3, y * 3 + 9, 256, 3) - 0.5) * 0.12, m = lim((fbm(p * 1.1 + 11, q * 1.6, 256, 2) - 0.3) * 3.2), m2 = lim((fbm(p * 1.7, q * 2.3 + 31, 256, 2) - 0.32) * 3.4), n = fbm(p * 0.75, (q + d) * 3.4, 256, 3), n2 = fbm(p * 1.3 + 40, (q + d * 1.4) * 6.5, 256, 3); return [crista(n, 0.955) ** 1.5 * m, crista(n2, 0.95) ** 1.5 * m2, crista(n, 0.72) ** 2 * m]; };
  const f = (u, v) => {
    const a = Math.floor(u * 2), b = Math.floor(v * 2), fx = u * 2 - a, fy = v * 2 - b, bd = Math.min(fx, 1 - fx, fy, 1 - fy); if (bd < 0.0035) return [0.62, 0.61, 0.6];
    const x = fx * 1.5 + a * 7.3 + b * 3.1, y = fy * 1.5 + b * 5.7 + a * 2.2, [r, r2, largo] = v1(x, y), fino = r + 0.55 * r2, nuv = fbm(x * 2, y * 2, 256, 3);
    const t = lim(forca * (0.55 * fino + 0.22 * largo) + 0.05 * nuv); return base.map((c, i) => c * (1 - t) + veio[i] * t);
  };
  return new THREE.MeshStandardMaterial({ roughness: 0.16, map: campo(N, N, f, true), envMapIntensity: 1.2 });
});
// cerâmica com rejunte rebaixado e leve variação entre as peças
export const ceramica = (fundo, rejunte, n = 4, esp = 0.02, rug = 0.2) => {
  const c0 = new THREE.Color(fundo), c1 = new THREE.Color(rejunte), dentro = (u, v) => { const x = (u * n) % 1, y = (v * n) % 1; return lim(Math.min(x, 1 - x, y, 1 - y) / esp - 0.35); }, s = (c) => { const h = c.clone().convertLinearToSRGB(); return [h.r, h.g, h.b]; }, a = s(c0), b = s(c1);
  const map = campo(512, 512, (u, v) => { const k = lim(dentro(u, v) * 3), q = 0.965 + 0.035 * ruido(Math.floor(u * n) * 3.7, Math.floor(v * n) * 5.1, 256) + 0.02 * (fbm(u * 8, v * 8, 8, 3) - 0.5); return a.map((x, i) => lim((x * k + b[i] * (1 - k)) * q)); }, true);
  const bumpMap = campo(512, 512, (u, v) => lim(dentro(u, v))); [map, bumpMap].forEach((t) => t.repeat.set(1 / n, 1 / n));
  return new THREE.MeshStandardMaterial({ map, bumpMap, bumpScale: 0.0025, roughness: rug });
};
// tijolinho e revestimento: 8 peças por 12 fiadas, com relevo próprio
export const tijolos = (cores, rejunte, o = {}) => {
  const { nx = 4, ny = 12, gx = 0.02, gy = 0.05, relevo = 0.006, rug = 0.85, sombra = 0.09 } = o, paleta = [rejunte, ...cores].map((c) => { const k = new THREE.Color(c).convertLinearToSRGB(); return [k.r, k.g, k.b]; });
  const peca = (u, v) => { const l = Math.floor(v * ny), x = u * nx + (l % 2) * 0.5, i = ((Math.floor(x) % nx) + nx) % nx, fx = x - Math.floor(x), fy = v * ny - l; return [l, i, lim(Math.min(fx, 1 - fx) / gx), lim(Math.min(fy, 1 - fy) / gy)]; };
  const map = campo(1024, 1024, (u, v) => { const [l, i, a, b] = peca(u, v), k = Math.min(a, b), c = paleta[1 + (TAB[(l * 31 + i * 17) & 255] % cores.length)], fy = v * ny - l, luz = 1 + (sombra * (b < 1 ? (fy > 0.5 ? 1 : -1.6) : 0)) * k, q = (0.78 + 0.34 * fbm(u * 26 + l, v * 60 + i * 3, 256, 4) + 0.1 * ruido(l * 3.3, i * 7.7)) * luz; return c.map((x, n) => lim((x * k + paleta[0][n] * (1 - k)) * q)); }, true);
  const bumpMap = campo(512, 512, (u, v) => { const [l, i, a, b] = peca(u, v); return lim(Math.min(a, b) * (0.6 + 0.25 * ruido(l * 5.3, i * 2.9) + 0.25 * fbm(u * 30, v * 30, 30, 3))); });
  return new THREE.MeshStandardMaterial({ map, bumpMap, bumpScale: relevo, roughness: rug });
};
export const granitoNovo = (a, b, c, d) => { const k = [a, b, c, d].map((x) => { const q = new THREE.Color(x).convertLinearToSRGB(); return [q.r, q.g, q.b]; }); return new THREE.MeshStandardMaterial({ roughness: 0.14, map: campo(512, 512, (u, v) => { const n = ruido(u * 150, v * 150, 150) * 0.62 + fbm(u * 44, v * 44, 44, 2) * 0.38; return n < 0.36 ? k[0] : n < 0.52 ? k[1] : n < 0.68 ? k[2] : k[3]; }, true) }); };
