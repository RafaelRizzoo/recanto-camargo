// Trilha da câmera: posição e direção em curvas contínuas. A direção é interpolada em graus de giro,
// e todo giro largo ganha tempo extra, para a câmera nunca virar de repente.
export function trilhaCamera(ks, grausPorUnidade) {
  const n = ks.length, G = Math.PI / 180, dado = ks.map(([, x, y, z, a, b, c]) => { const dx = a - x, dy = b - y, dz = c - z, h = Math.hypot(dx, dz); return [x, y, z, Math.atan2(dx, -dz), Math.atan2(dy, h)]; });
  for (let i = 1; i < n; i++) while (Math.abs(dado[i][3] - dado[i - 1][3]) > Math.PI) dado[i][3] += dado[i][3] > dado[i - 1][3] ? -2 * Math.PI : 2 * Math.PI;
  const t = [0]; for (let i = 1; i < n; i++) { const giro = Math.hypot(dado[i][3] - dado[i - 1][3], dado[i][4] - dado[i - 1][4]) / G, anda = Math.hypot(...[0, 1, 2].map((k) => dado[i][k] - dado[i - 1][k])); t.push(t[i - 1] + Math.max(ks[i][0] - ks[i - 1][0], giro / grausPorUnidade, i > 3 ? anda / 2.6 : 0)); }
  const m = ks.map(() => []);
  for (let c = 0; c < 5; c++) { const d = []; for (let i = 0; i < n - 1; i++) d.push((dado[i + 1][c] - dado[i][c]) / (t[i + 1] - t[i])); for (let i = 0; i < n; i++) m[i][c] = i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]); }
  const acha = (v, l) => { let i = 0; while (i < n - 2 && v > l(i + 1)) i++; return i; }, prende = (v, a, b) => Math.min(b, Math.max(a, v));
  return {
    total: t[n - 1],
    camera(q) {
      q = prende(q, 0, t[n - 1]); const i = acha(q, (k) => t[k]), h = t[i + 1] - t[i], s = (q - t[i]) / h, r = [];
      for (let c = 0; c < 5; c++) r.push((1 + 2 * s) * (1 - s) ** 2 * dado[i][c] + s * (1 - s) ** 2 * h * m[i][c] + s * s * (3 - 2 * s) * dado[i + 1][c] + s * s * (s - 1) * h * m[i + 1][c]);
      const [x, y, z, g, e] = r, k = Math.cos(e) * 5; return [x, y, z, x + Math.sin(g) * k, y + Math.sin(e) * 5, z - Math.cos(g) * k];
    },
    // conversão entre o tempo da rolagem e o momento escrito na lista
    momento(q) { q = prende(q, 0, t[n - 1]); const i = acha(q, (k) => t[k]); return ks[i][0] + ((q - t[i]) / (t[i + 1] - t[i])) * (ks[i + 1][0] - ks[i][0]); },
    tempo(u) { const i = acha(u, (k) => ks[k][0]); return prende(t[i] + ((u - ks[i][0]) / (ks[i + 1][0] - ks[i][0])) * (t[i + 1] - t[i]), 0, t[n - 1]); },
  };
}
