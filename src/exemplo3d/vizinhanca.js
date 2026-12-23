// Vizinhança genérica: casas, calçada, rua, postes, árvores e carros inventados, só para dar contexto.
// Nenhuma destas casas representa um imóvel real; só o vizinho da esquerda do Recanto 2 lembra o que a foto mostra.
import * as THREE from "three";
import { mat, malha, caixa, textura, planta, vaso, rnd, superficie, torno, tubo, hera, cone, bola, grupo, esquadria, arbusto } from "./pecas.js";
import { tijolos } from "./acabamento.js";

const feitos = {}, uma = (k, f) => () => (feitos[k] ||= f());
const branco = uma("br", () => mat(0xefede8, { roughness: 0.45 })), grafite = uma("gr", () => mat(0x2c2d30, { roughness: 0.5, metalness: 0.4 })), concreto = uma("co", () => mat(0x9d9a94, { roughness: 1, tipo: "cimento" })), fio = uma("fi", () => mat(0x17171a, { roughness: 0.7 })), cromado = uma("cr", () => mat(0xc4c7ca, { metalness: 0.85, roughness: 0.25 }));
const cobre = { barro: uma("tb", () => mat(0xb4694a, { roughness: 0.95, tipo: "telha", side: THREE.DoubleSide })), fibro: uma("tf", () => mat(0x77767a, { roughness: 0.95, tipo: "fibro", side: THREE.DoubleSide })), velha: uma("tv", () => mat(0x4b494d, { roughness: 0.95, tipo: "fibro", side: THREE.DoubleSide })) };

// três vidraças: escura, com cortina e a que acende à noite
const pintaVidro = (cort, quente) => textura(256, 256, (c) => {
  const q = c.createLinearGradient(0, 0, 160, 256); q.addColorStop(0, quente ? "#ffdf9f" : "#7f95a6"); q.addColorStop(0.45, quente ? "#ffc873" : "#33424d"); q.addColorStop(1, quente ? "#d98f45" : "#161d23"); c.fillStyle = q; c.fillRect(0, 0, 256, 256);
  if (cort) for (let x = 0; x < 256; x += 4) { const k = 0.5 + 0.5 * Math.sin(x * 0.42 + Math.sin(x * 0.07) * 2), meio = Math.abs(x - 128) < 26; if (meio) continue; c.fillStyle = `rgba(${200 + 40 * k},${194 + 40 * k},${182 + 40 * k},.88)`; c.fillRect(x, 0, 4, 256); }
});
const VID = [uma("v0", () => new THREE.MeshStandardMaterial({ map: pintaVidro(false), roughness: 0.1, envMapIntensity: 1.6 })), uma("v1", () => new THREE.MeshStandardMaterial({ map: pintaVidro(true), roughness: 0.14, envMapIntensity: 1.3 })), uma("v2", () => { const m = pintaVidro(true); return new THREE.MeshStandardMaterial({ map: m, emissiveMap: pintaVidro(true, true), emissive: 0xffc27a, emissiveIntensity: 0, roughness: 0.14 }); })];
const lampada = uma("lp", () => new THREE.MeshStandardMaterial({ color: 0xf2efe6, emissive: 0xffd9a0, emissiveIntensity: 0, roughness: 0.4, map: textura(4, 4, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 4, 4); }) }));
export const noiteNaRua = (k) => { VID[2]().emissiveIntensity = 1.5 * k; lampada().emissiveIntensity = 5 * k; };

// desgaste de parede externa: respingo de chuva embaixo e escorrido leve em cima
const desgaste = uma("dg", () => { const map = textura(1024, 512, (c, w, h) => { c.clearRect(0, 0, w, h); for (let x = 0; x < w; x += 3) { const a = 60 + 34 * Math.sin(x * 0.021) + 22 * Math.sin(x * 0.067) + rnd() * 26, q = c.createLinearGradient(0, h, 0, h - a); q.addColorStop(0, "rgba(70,60,48,.42)"); q.addColorStop(1, "rgba(70,60,48,0)"); c.fillStyle = q; c.fillRect(x, h - a, 3, a); } for (let i = 0; i < 70; i++) { const x = rnd() * w, l = 40 + rnd() * 170, q = c.createLinearGradient(0, 0, 0, l); q.addColorStop(0, "rgba(62,56,48," + (0.1 + rnd() * 0.16) + ")"); q.addColorStop(1, "rgba(62,56,48,0)"); c.fillStyle = q; c.fillRect(x, 0, 3 + rnd() * 12, l); } }); return new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); });
const gasta = (g, w, h, y, z) => { const p = malha(g, new THREE.PlaneGeometry(w, h), desgaste(), 0, y, z); p.castShadow = false; };
const moldura = (g, x, y, w, h, z, m) => { [-1, 1].forEach((k) => { caixa(g, 0.1, h + 0.28, 0.05, x + k * (w / 2 + 0.1), y, z + 0.01, m); }); caixa(g, w + 0.36, 0.12, 0.07, x, y + h / 2 + 0.11, z + 0.015, m); };
function janela(g, x, y, w, h, z, tipo, m = branco(), grade = false) {
  const p = malha(g, new THREE.PlaneGeometry(w, h), VID[tipo](), x, y, z + 0.006); p.castShadow = false;
  esquadria(g, x - w / 2 - 0.03, y - h / 2 - 0.03, x + w / 2 + 0.03, y + h / 2 + 0.03, z + 0.01, m); caixa(g, w + 0.24, 0.05, 0.16, x, y - h / 2 - 0.06, z + 0.04, concreto());
  if (grade) { const n = Math.round(w / 0.13); for (let i = 0; i <= n; i++) caixa(g, 0.014, h + 0.06, 0.014, x - w / 2 + (w * i) / n, y, z + 0.1, m); [-0.32, 0.32].forEach((k) => caixa(g, w + 0.06, 0.02, 0.02, x, y + h * k, z + 0.1, m)); }
}
function portaCasa(g, x, z, cor, h = 2.1) {
  const m = mat(cor, { roughness: 0.5, tipo: "madeira" }); caixa(g, 0.84, h, 0.05, x, h / 2, z + 0.01, m); [0.55, 1.45].forEach((y) => caixa(g, 0.6, 0.66, 0.02, x, y, z + 0.042, m));
  [-0.46, 0.46].forEach((d) => caixa(g, 0.08, h + 0.06, 0.12, x + d, h / 2, z + 0.02, branco())); caixa(g, 1.0, 0.08, 0.12, x, h + 0.05, z + 0.02, branco()); bola(g, x + 0.33, 1.02, z + 0.07, 0.03, 0.03, 0.03, cromado()); caixa(g, 1.1, 0.06, 0.34, x, 0.03, z + 0.16, concreto());
}
function enrolar(g, x, z, w, h, cor) { const m = mat(cor, { roughness: 0.55, metalness: 0.5, tipo: "inox" }); for (let i = 0; i < h / 0.12; i++) { const r = caixa(g, w, 0.112, 0.04, x, 0.06 + i * 0.12, z, m); r.rotation.x = 0.26; } [-1, 1].forEach((k) => caixa(g, 0.08, h + 0.1, 0.1, x + k * (w / 2 + 0.03), h / 2, z + 0.02, concreto())); }
function portao(g, x, z, w, h, cor) { const m = mat(cor, { roughness: 0.55, metalness: 0.35 }), n = Math.round(w / 0.115); [0.1, h * 0.42, h - 0.05].forEach((y) => caixa(g, w, 0.05, 0.04, x, y, z, m)); caixa(g, w, h * 0.34, 0.02, x, h * 0.24, z - 0.01, m); for (let i = 0; i <= n; i++) caixa(g, 0.022, h, 0.022, x - w / 2 + (w * i) / n, h / 2, z + 0.012, m); caixa(g, 0.05, h, 0.06, x, h / 2, z + 0.01, m); }

// telhado de duas águas, cumeeira paralela à rua; as telhas são onduladas de verdade
export function telhado(g, w, p, H, alt, tipo, beira = 0.5, ond = true) {
  const m = cobre[tipo](), per = tipo === "barro" ? 0.22 : 0.177, amp = tipo === "barro" ? 0.034 : 0.024, W = w + 0.5, nu = ond ? Math.round((W / per) * 6) : 1, meia = p / 2 + beira, base = H - (alt * beira) / (p / 2), incl = Math.hypot(meia, H + alt - base), nv = ond && tipo === "barro" ? Math.round(incl / 0.4) * 2 : 1;
  [1, -1].forEach((k) => malha(g, superficie(nu, nv, (u, v) => { const q = k > 0 ? u : 1 - u, a = ond ? Math.sin((q * W * 6.283) / per) * amp : 0, deg = nv > 1 ? 0.03 * (Math.round(v * nv) % 2) : 0; return [(q - 0.5) * W, base + 0.05 + v * (H + alt - base) + a + deg, -p / 2 + k * meia * (1 - v)]; }, [W, incl]), m));
  }
function oitao(g, w, p, H, alt, m) { const s = new THREE.Shape(); s.moveTo(0, H - 0.02); s.lineTo(-p, H - 0.02); s.lineTo(-p / 2, H + alt - 0.04); s.closePath(); const e = malha(g, new THREE.ExtrudeGeometry(s, { depth: w - 0.02, bevelEnabled: false }), m, w / 2 - 0.01, 0, 0); e.rotation.y = -Math.PI / 2; e.geometry.computeVertexNormals(); }
const caixaDagua = (g, x, y, z) => { torno(g, [[0, 0], [0.62, 0], [0.78, 0.8], [0.8, 0.82], [0.8, 0.88], [0.5, 1.02], [0.16, 1.06], [0, 1.06]], x, y + 0.25, z, mat(0x2f6fa8, { roughness: 0.5 })); caixa(g, 1.5, 0.25, 1.5, x, y + 0.125, z, concreto()); tubo(g, [[x + 0.7, y + 0.5, z], [x + 0.95, y + 0.45, z], [x + 1, y, z]], 0.02, branco()); };
const antena = (g, x, y, z) => { const m = cromado(); cone(g, 0.02, 0.02, 1.7, x, y + 0.85, z, m); caixa(g, 1.1, 0.02, 0.02, x, y + 1.6, z, m); for (let i = 0; i < 7; i++) caixa(g, 0.012, 0.012, 0.5 - i * 0.045, x - 0.5 + i * 0.16, y + 1.61, z, m); };
const parabolica = (g, x, y, z) => { const d = malha(g, new THREE.SphereGeometry(0.42, 24, 8, 0, 6.283, 0, 0.75), mat(0xb9bcc0, { side: THREE.DoubleSide, roughness: 0.5 }), x, y + 0.75, z + 0.1); d.rotation.x = -2.2; tubo(g, [[x, y, z - 0.1], [x, y + 0.4, z - 0.1], [x, y + 0.5, z]], 0.025, grafite()); };

// uma casa de frente para +z, com a fachada em z = 0 e centrada em x
function casaRua(g, o) {
  const { w, p = 9, n = 1, cor, barra = 0x8d857c, telha = "barro", frente = "porta", sacada, acende = 0, fer = branco(), ond = true } = o, H = n * 2.85 + 0.2, m = mat(cor), b = mat(barra), z0 = o.recuo ? -o.recuo : 0;
  const c = new THREE.Group(); caixa(c, w, H, p, 0, H / 2, -p / 2, m); caixa(c, w + 0.03, 0.55, 0.03, 0, 0.275, 0.005, b); gasta(c, w, H, H / 2, 0.003); gasta(c, w, 0.55, 0.275, 0.022); if (telha !== "laje") { caixa(c, w + 0.02, 0.09, 0.12, 0, H - 0.12, 0.04, b); caixa(c, w + 0.02, 0.05, 0.07, 0, H - 0.2, 0.02, b); } const luzes = (i) => (i % 3 === acende ? 2 : i % 2);
  const jan = Math.max(1, Math.floor(w / 3.1));
  for (let a = 0; a < n; a++) {
    const y = a * 2.85 + 1.62;
    if (a === 0 && !o.recuo) {
      if (frente === "loja") { enrolar(c, -w * 0.17, 0.03, w * 0.5, 2.6, o.enr || 0x8f9296); portaCasa(c, w * 0.32, 0, o.porta || 0x6b4a35); }
      else if (frente === "garagem") { portao(c, -w * 0.2, 0.05, w * 0.44, 2.45, o.ferro || 0x3b3d42); caixa(c, w * 0.46, 2.5, 0.02, -w * 0.2, 1.25, 0.005, grafite()); janela(c, w * 0.27, y, 1.2, 1.1, 0, luzes(1), fer, true); }
      else { portaCasa(c, -w * 0.08, 0, o.porta || 0x5a3a2a); janela(c, -w * 0.33, y, 1.1, 1.1, 0, luzes(0), fer, true); janela(c, w * 0.26, y, 1.3, 1.1, 0, luzes(2), fer, true); moldura(c, -w * 0.33, y, 1.1, 1.1, 0, b); moldura(c, w * 0.26, y, 1.3, 1.1, 0, b); }
    } else for (let i = 0; i < jan; i++) { const x = (i - (jan - 1) / 2) * (w / jan); if (a === 0 && i === 0 && o.recuo) portaCasa(c, x, 0, o.porta || 0x5a3a2a); else { janela(c, x, y, 1.35, 1.15, 0, luzes(i + a), fer); moldura(c, x, y, 1.35, 1.15, 0, b); } }
    if (a) { caixa(c, w + 0.04, 0.12, 0.05, 0, a * 2.85 + 0.1, 0.01, b); if (sacada) { caixa(c, w * 0.62, 0.12, 0.95, 0, a * 2.85 + 0.1, 0.47, m); const k = w * 0.62, yy = a * 2.85 + 0.16; caixa(c, k, 0.05, 0.05, 0, yy + 0.98, 0.9, fer); [[-0.38, 0x4c8a3a, "comum"], [0.36, 0x6f9a45, "fina"]].forEach(([d, co, tp]) => { vaso(c, k * d, yy + 0.13, 0.6, 0.17, 0xa5573a, "barro"); planta(c, k * d, yy + 0.24, 0.6, 0.44, co, 34, 0.5, tp); }); const q = Math.round(k / 0.15); for (let i = 0; i <= q; i++) caixa(c, 0.02, 0.96, 0.02, -k / 2 + (k * i) / q, yy + 0.48, 0.9, fer); [-1, 1].forEach((s) => { caixa(c, 0.05, 0.05, 0.9, (s * k) / 2, yy + 0.98, 0.46, fer); for (let i = 1; i < 6; i++) caixa(c, 0.02, 0.96, 0.02, (s * k) / 2, yy + 0.48, i * 0.15, fer); }); } }
  }
  if (telha === "laje") { [[w, 0.14, 0, -0.07], [w, 0.14, 0, -p + 0.07]].forEach(([a, d, x, z]) => caixa(c, a, 0.75, d, x, H + 0.37, z, m)); [-1, 1].forEach((s) => caixa(c, 0.14, 0.75, p, s * (w / 2 - 0.07), H + 0.37, -p / 2, m)); caixa(c, w + 0.1, 0.07, 0.24, 0, H + 0.78, -0.07, concreto()); caixaDagua(c, w * 0.2, H, -p * 0.55); antena(c, -w * 0.25, H, -p * 0.4); }
  else { const alt = p * (telha === "barro" ? 0.2 : 0.11); telhado(c, w, p, H, alt, telha, 0.5, ond); oitao(c, w, p, H, alt, m); if (telha === "barro") { const k = cone(c, 0.11, 0.11, w + 0.5, 0, H + alt + 0.03, -p / 2, cobre.barro()); k.rotation.z = Math.PI / 2; } if (rnd() > 0.45) parabolica(c, w * 0.28, H + alt * 0.4, -1.4); }
  // cano de descida, caixa de luz e luminária
  tubo(c, [[w / 2 - 0.14, H - 0.1, 0.07], [w / 2 - 0.14, H / 2, 0.07], [w / 2 - 0.14, 0.12, 0.07]], 0.04, branco(), 4); caixa(c, 0.3, 0.42, 0.1, -w / 2 + 0.3, 1.5, 0.04, mat(0x9ea1a3, { roughness: 0.6 })); torno(c, [[0, 0], [0.07, 0.02], [0.08, 0.1], [0.05, 0.16], [0, 0.17]], w * 0.1, 2.35, 0.1, lampada(), 14);
  c.children.forEach((q) => { q.position.z += z0; }); [...c.children].forEach((q) => g.add(q));
  if (o.recuo) {
    const alto = 1.75, mu = mat(o.muro || cor), pw = 2.5; caixa(g, w - pw - 1.1, alto, 0.15, -w / 2 + (w - pw - 1.1) / 2, alto / 2, -0.08, mu); caixa(g, w - pw - 1.1, 0.06, 0.24, -w / 2 + (w - pw - 1.1) / 2, alto + 0.03, -0.08, concreto()); [w / 2 - pw - 1.05, w / 2 - pw - 0.08, w / 2 - 0.1].forEach((x) => { caixa(g, 0.2, alto + 0.35, 0.2, x, (alto + 0.35) / 2, -0.08, mu); caixa(g, 0.28, 0.06, 0.28, x, alto + 0.38, -0.08, concreto()); });
    portao(g, w / 2 - pw / 2 - 0.1, -0.08, pw - 0.2, 1.95, o.ferro || 0x4a2f28); portao(g, w / 2 - pw - 0.56, -0.08, 0.8, 1.95, o.ferro || 0x4a2f28);
    arbusto(g, -w / 2 + 1.0, 1.35, -0.95, 0.85, 0x4c8a3a, 420); arbusto(g, -w / 2 + 2.2, 1.45, -1.0, 0.72, 0x6a9a3f, 340, 0xc04a7c); for (let i = 0; i < 9; i++) hera(g, -w / 2 + 0.4 + i * 0.24, alto + 0.08, 0.0, 0.35 + rnd() * 0.5, 0, 1, 0x4c8a3a, 0.09);
  }
  if (o.toldo) { const L = w * 0.62, tx = textura(256, 64, (c2) => { for (let i = 0; i < 8; i++) { c2.fillStyle = i % 2 ? "#e9e4d8" : o.toldo; c2.fillRect(i * 32, 0, 32, 64); } }), mt = new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: 0.9 }); malha(g, superficie(24, 4, (u, v) => [-w * 0.17 + (u - 0.5) * L, 3.02 - v * 0.55 - Math.sin(v * 3.14) * 0.04, 0.04 + v * 1.15]), mt); malha(g, superficie(48, 2, (u, v) => [-w * 0.17 + (u - 0.5) * L, 2.47 - v * (0.16 + 0.05 * Math.abs(Math.sin(u * 25.1))), 1.19]), mt); [-1, 1].forEach((k) => tubo(g, [[-w * 0.17 + k * L * 0.48, 2.3, 0.04], [-w * 0.17 + k * L * 0.48, 2.47, 1.17]], 0.014, cromado())); }
  if (o.vasos) o.vasos.forEach(([x, r, c2, t]) => { vaso(g, x, r * 0.75, 0.34, r, 0xa5573a, "barro"); planta(g, x, r * 1.3, 0.34, r * 2.6, c2, 40, 0.5, t); });
}

// o vizinho da esquerda do Recanto 2, inspirado na foto da fachada: sacada de laje e telhado escuro
function sobradoAntigo(g, w) {
  const creme = mat(0xd9c49a), cinza = mat(0xc9cac8), marca = mat(0xa9a196, { tipo: "cimento", roughness: 1 }), marrom = 0x6b3328, p = 10;
  caixa(g, w, 2.95, p, 0, 1.475, -p / 2 - 0.9, creme); caixa(g, w, 2.75, p, 0, 4.45, -p / 2 - 0.9, cinza); caixa(g, w + 0.03, 0.5, 0.03, 0, 0.25, -0.895, mat(0x9b8a6d));
  caixa(g, w, 0.2, 1.25, 0, 3.02, -0.35, marca); caixa(g, w, 0.1, 0.04, 0, 2.9, 0.27, marca); [-w / 2 + 0.2, w / 2 - 0.2].forEach((x) => { const e = caixa(g, 0.16, 0.16, 0.95, x, 2.72, -0.55, creme); e.rotation.x = -0.5; });
  janela(g, -0.2, 4.6, 1.7, 1.2, -0.9, 1); janela(g, w * 0.34, 4.6, 0.9, 1.2, -0.9, 2); portaCasa(g, -w * 0.12, -0.9, 0x4b2f25); janela(g, -w * 0.34, 1.6, 1.1, 1.1, -0.9, 1, mat(marrom), true); janela(g, w * 0.24, 1.6, 1.2, 1.1, -0.9, 0, mat(marrom), true);
  gasta(g, w, 2.9, 1.48, -0.897); gasta(g, w, 2.7, 4.48, -0.897); gasta(g, w, 0.5, 0.25, -0.876);
  grupo(g, 0, 0, -0.9, 0, (t) => { telhado(t, w, p, 5.85, 1.0, "velha", 1.25); }); oitaoRecuado(g, w, p, 5.85, 1.0, cinza, -0.9);
  // grade marrom com barras cruzadas na divisa com a calçada
  const f = mat(marrom, { roughness: 0.6 }), n = 5; caixa(g, w - 0.1, 0.05, 0.05, 0, 1.35, 0.1, f); caixa(g, w - 0.1, 0.05, 0.05, 0, 0.14, 0.1, f); for (let i = 0; i <= n; i++) caixa(g, 0.05, 1.4, 0.05, -w / 2 + 0.05 + ((w - 0.1) * i) / n, 0.7, 0.1, f);
  for (let i = 0; i < n * 3; i++) { const l = (w - 0.1) / n / 3, x = -w / 2 + 0.05 + (i + 0.5) * l, d = caixa(g, 0.022, Math.hypot(1.18, l), 0.022, x, 0.745, 0.1, f); d.rotation.z = Math.atan2(l, 1.18) * (Math.floor(i / 3) % 2 ? 1 : -1); }
  [[-w * 0.4, 0.2, 0x5a8a3d, "comum"], [w * 0.05, 0.17, 0x7d8a45, "fina"], [w * 0.42, 0.22, 0x3f7f35, "larga"]].forEach(([x, r, c, t]) => { vaso(g, x, r * 0.75, -0.55, r, 0xa5573a, "barro"); planta(g, x, r * 1.3, -0.55, r * 2.8, c, 40, 0.5, t); });
}
const oitaoRecuado = (g, w, p, H, alt, m, z) => { const t = new THREE.Group(); oitao(t, w, p, H, alt, m); [...t.children].forEach((c) => { c.position.z += z; g.add(c); }); };

function poste(g, x, z, luz = true) {
  const m = concreto(); cone(g, 0.17, 0.1, 8.6, x, 4.3, z, m); [7.9, 7.1].forEach((y) => { caixa(g, 0.1, 0.1, 1.5, x, y, z, mat(0x6d5a48, { tipo: "madeira" })); [-0.65, -0.25, 0.25, 0.65].forEach((d) => torno(g, [[0, 0], [0.04, 0], [0.055, 0.05], [0.03, 0.07], [0.05, 0.11], [0, 0.15]], x, y + 0.05, z + d, mat(0x5a3a30, { roughness: 0.25 }), 10)); });
  torno(g, [[0, 0], [0.24, 0.01], [0.26, 0.05], [0.26, 0.75], [0.2, 0.82], [0, 0.84]], x, 5.9, z + 0.42, mat(0x8b9092, { roughness: 0.5, metalness: 0.4 }), 18); caixa(g, 0.34, 0.5, 0.18, x, 1.6, z + 0.18, mat(0xb4b6b5));
  if (luz) { tubo(g, [[x, 6.6, z], [x, 6.9, z + 0.9], [x, 6.95, z + 1.9]], 0.03, m); caixa(g, 0.2, 0.09, 0.55, x, 6.93, z + 2.1, mat(0xa0a3a5, { roughness: 0.5 })); caixa(g, 0.15, 0.04, 0.42, x, 6.87, z + 2.1, lampada()); }
}
// fio com a barriga natural entre dois pontos
export const cabo = (g, a, b, cai = 0.5, r = 0.009) => { const p = []; for (let i = 0; i <= 10; i++) { const k = i / 10; p.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - cai * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k]); } const t = tubo(g, p, r, fio(), 14); t.castShadow = false; };

function arvore(g, x, z, alt, cor, cheia = 1, flor) {
  const tr = mat(0x5e4a3a, { roughness: 1, tipo: "areia" }), topo = alt * 0.5; tubo(g, [[x, 0, z], [x + 0.06, topo * 0.5, z + 0.03], [x - 0.04, topo, z], [x, alt * 0.72, z]], 0.11, tr, 12); cone(g, 0.2, 0.11, 0.4, x, 0.2, z, tr);
  const r = alt * 0.24; for (let i = 0; i < 7; i++) { const a = i * 2.4, d = i ? r * 0.95 : 0, bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d, by = alt * 0.7 + (i ? ((i % 3) - 0.8) * r * 0.5 : r * 0.75); if (i) tubo(g, [[x, topo * 0.95, z], [(x + bx) / 2, (topo + by) / 2 + 0.1, (z + bz) / 2], [bx, by, bz]], 0.045, tr, 6); arbusto(g, bx, by, bz, r * (0.85 + rnd() * 0.3), cor, Math.round(420 * cheia), flor); }
}
// carro popular de quatro portas, de lado para a rua (comprimento em x)
function carro(g, x, z, cor, rot = 0) {
  grupo(g, x, 0, z, rot, (t) => {
    const lata = mat(cor, { roughness: 0.22, metalness: 0.35, envMapIntensity: 1.5 }), preto = mat(0x141518, { roughness: 0.6 }), vid = mat(0x10161b, { roughness: 0.06, metalness: 0.3 }), pneu = mat(0x1b1b1d, { roughness: 0.9, tipo: "couro" });
    const corpo = new THREE.Shape(); corpo.moveTo(-1.95, 0.3); corpo.lineTo(-1.62, 0.26); corpo.absarc(-1.24, 0.3, 0.36, Math.PI, 0, true); corpo.lineTo(0.86, 0.24); corpo.absarc(1.24, 0.3, 0.36, Math.PI, 0, true); corpo.lineTo(1.95, 0.3); corpo.quadraticCurveTo(2.02, 0.5, 1.94, 0.68); corpo.quadraticCurveTo(1.7, 0.84, 0.95, 0.92); corpo.lineTo(-1.72, 0.96); corpo.quadraticCurveTo(-2.0, 0.92, -1.99, 0.7); corpo.closePath();
    const e = new THREE.ExtrudeGeometry(corpo, { depth: 1.5, bevelEnabled: true, bevelSize: 0.055, bevelThickness: 0.07, bevelSegments: 4, curveSegments: 14 }); malha(t, e, lata, 0, 0.02, -0.75);
    const cab = new THREE.Shape(); cab.moveTo(-1.72, 0.94); cab.quadraticCurveTo(-1.6, 1.36, -1.25, 1.44); cab.quadraticCurveTo(-0.5, 1.51, 0.12, 1.43); cab.quadraticCurveTo(0.55, 1.24, 0.98, 0.92); cab.closePath(); malha(t, new THREE.ExtrudeGeometry(cab, { depth: 1.26, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.07, bevelSegments: 3, curveSegments: 12 }), vid, 0, 0, -0.63);
    const teto = superficie(14, 6, (u, v) => { const X = -1.42 + u * 1.62; return [X, 1.475 + 0.035 * Math.sin(u * 3.14) + 0.02 * Math.sin(v * 3.14) - 0.05 * Math.pow(Math.abs(u - 0.45) * 2, 4), (0.5 - v) * 1.36]; }); malha(t, teto, mat(cor, { roughness: 0.22, metalness: 0.35, side: THREE.DoubleSide, envMapIntensity: 1.5 }));
    [-1, 1].forEach((k) => { [[-0.35, 0.94, -0.35, 1.46], [0.15, 1.44, 0.96, 0.95], [-1.36, 1.42, -1.7, 0.96]].forEach(([a, b, c, d]) => tubo(t, [[a, b, k * 0.705], [(a + c) / 2, (b + d) / 2 + (a > 0 ? 0.03 : 0), k * 0.71], [c, d, k * 0.705]], 0.026, lata, 6)); [-0.55, 0.42].forEach((d) => caixa(t, 0.17, 0.028, 0.03, d, 0.8, k * 0.835, preto)); [-0.36, 0.72, -1.2].forEach((d) => caixa(t, 0.008, 0.5, 0.004, d, 0.62, k * 0.823, preto)); bola(t, 0.86, 0.99, k * 0.86, 0.07, 0.065, 0.1, lata); });
    [-1.24, 1.24].forEach((X) => [-1, 1].forEach((k) => { const r = torno(t, [[0.17, -0.09], [0.28, -0.1], [0.305, -0.06], [0.305, 0.06], [0.28, 0.1], [0.17, 0.09]], X, 0.305, k * 0.73, pneu, 26); r.rotation.x = Math.PI / 2; const c = torno(t, [[0, 0.02], [0.05, 0.03], [0.17, 0.0], [0.195, 0.03]], X, 0.305, k * 0.8, cromado(), 20); c.rotation.x = (k * Math.PI) / 2; for (let i = 0; i < 5; i++) { const b = caixa(t, 0.03, 0.3, 0.02, X, 0.305, k * 0.825, cromado()); b.rotation.z = i * 0.628; } }));
    [-1, 1].forEach((k) => { bola(t, 1.88, 0.67, k * 0.58, 0.1, 0.075, 0.17, mat(0xe8eef2, { roughness: 0.05 })); bola(t, -1.93, 0.74, k * 0.62, 0.07, 0.12, 0.13, mat(0x9c1f1c, { roughness: 0.15 })); }); caixa(t, 0.03, 0.13, 0.42, 2.03, 0.42, 0, mat(0xd8dadb)); caixa(t, 0.05, 0.13, 0.9, 2.0, 0.55, 0, preto); caixa(t, 0.03, 0.13, 0.42, -2.03, 0.52, 0, mat(0xd8dadb)); caixa(t, 3.6, 0.1, 1.4, 0, 0.22, 0, preto);
  });
}
// serra recortada no horizonte, entre os ângulos a0 e a1, sumindo nas pontas
export function serra(g, r, alt, a0, a1, sem, cor) {
  const m = mat(cor, { tipo: "mata", side: THREE.DoubleSide });
  malha(g, superficie(160, 5, (u, v) => { const a = a0 + u * (a1 - a0), s = a * 5, k = 0.62 + 0.24 * Math.sin(s * 0.8 + sem) + 0.1 * Math.sin(s * 1.9 + sem * 2) + 0.025 * Math.sin(s * 5.3 + sem), b = Math.min(1, u * 5, (1 - u) * 5), q = r * (1 - 0.24 * v); return [Math.cos(a) * q, -2 + Math.pow(1 - v, 1.25) * alt * k * b * (2 - b), Math.sin(a) * q]; }), m).castShadow = false;
}
const lixeiraRua = (g, x, z) => { const m = mat(0x4b5a50, { roughness: 0.6 }); [-0.3, 0.3].forEach((d) => cone(g, 0.02, 0.02, 1.0, x + d, 0.5, z, m)); caixa(g, 0.8, 0.02, 0.4, x, 0.78, z, m); for (let i = 0; i < 7; i++) [-0.2, 0.2].forEach((d) => caixa(g, 0.015, 0.34, 0.015, x - 0.39 + i * 0.13, 0.94, z + d, m)); bola(g, x - 0.1, 0.92, z, 0.2, 0.17, 0.16, mat(0x1c1c20, { roughness: 0.3 })); };

// casa simples para a distância, com telhado, portas e janelas em todas as faces visíveis
export function casaLonge(g, x, z, w, p, n, cor, telha, rot = 0) {
  grupo(g, x, 0, z, rot, (t) => {
    const H = n * 2.8 + 0.2, m = mat(cor); caixa(t, w, H, p, 0, H / 2, -p / 2, m); const q = Math.max(2, Math.round(w / 2.6));
    for (let a = 0; a < n; a++) for (let i = 0; i < q; i++) [[0.02, 0], [-p - 0.02, Math.PI]].forEach(([zz, ry]) => { const X = (i - (q - 1) / 2) * (w / q), Y = a * 2.8 + 1.6, k = malha(t, new THREE.PlaneGeometry(1.15, 1.1), VID[(i * 5 + a * 3 + n) % 4 === 0 ? 2 : (i + a) % 2](), X, Y, zz); k.rotation.y = ry; caixa(t, 1.32, 0.08, 0.1, X, Y - 0.6, zz, concreto()); caixa(t, 1.32, 0.07, 0.07, X, Y + 0.58, zz, branco()); caixa(t, 0.04, 1.1, 0.05, X, Y, zz, branco()); });
    if (telha === "laje") { caixa(t, w, 0.7, 0.14, 0, H + 0.35, -0.07, m); caixa(t, w, 0.7, 0.14, 0, H + 0.35, -p + 0.07, m); [-1, 1].forEach((k) => caixa(t, 0.14, 0.7, p, k * (w / 2 - 0.07), H + 0.35, -p / 2, m)); caixaDagua(t, w * 0.2, H, -p / 2); } else { const alt = p * (telha === "barro" ? 0.21 : 0.13); telhado(t, w, p, H, alt, telha, 0.4, false); oitao(t, w, p, H, alt, m); if (rnd() > 0.6) caixaDagua(t, 0, H + alt - 0.2, -p / 2); }
  });
}
const PAREDES = [0xd9cbb0, 0xc99f86, 0xaebcc4, 0xe0d6c4, 0xa9b59f, 0xcf9f72, 0xd8d5cf, 0xc7b06f, 0xb98078, 0x9fb0a8];
export const corCasa = (i) => PAREDES[((i % 10) + 10) % 10];

// rua inteira: a frente das casas fica em z = 0; [a, b] é o trecho da nossa casa
export function bairro(a, b, casa, celular) {
  const g = new THREE.Group(), frente = new THREE.Group();
  const E = casa === 2 ? [[5.6, (t, w) => sobradoAntigo(t, w)], [6.6, { n: 1, cor: 0xdfd2b4, telha: "barro", recuo: 3.2, muro: 0xcdb58c, barra: 0x9a7a5a }], [6.2, { n: 2, cor: 0x9fb3b0, telha: "laje", frente: "garagem", sacada: true, acende: 1 }], [7, { n: 1, cor: 0xc98f6e, telha: "barro", porta: 0x39576b }]] : [[6.2, { n: 1, cor: 0xe3d8c0, telha: "barro", barra: 0x8a6a52, porta: 0x3f5a4a, vasos: [[-0.55, 0.2, 0x4c8a3a, "comum"], [0.95, 0.18, 0x7a9a45, "fina"]] }], [6.6, { n: 2, cor: 0xb9c4c0, telha: "fibro", frente: "garagem", sacada: true, acende: 1 }], [7, { n: 1, cor: 0xcf9d7c, telha: "barro", recuo: 3 }]];
  const D = casa === 2 ? [[6.6, { n: 1, cor: 0xd6c3a5, telha: "fibro", frente: "loja", toldo: "#a83a2c", enr: 0x7f8a90, vasos: [[2.9, 0.2, 0x5a8a3d, "comum"]] }], [6.2, { n: 2, cor: 0xc7a78d, telha: "barro", frente: "garagem", sacada: true, acende: 2 }], [7.2, { n: 1, cor: 0xe2ddcf, telha: "barro", recuo: 3.4, muro: 0xb9886a }], [6, { n: 2, cor: 0xa3b1a4, telha: "laje", frente: "loja" }]] : [[6.4, { n: 2, cor: 0xd3bfa2, telha: "barro", frente: "garagem", sacada: true, acende: 2 }], [6.8, { n: 1, cor: 0xa9b8bb, telha: "barro", recuo: 3.2, muro: 0x93a3a6 }], [6.2, { n: 1, cor: 0xd9c9a8, telha: "fibro", frente: "loja", toldo: "#2f6b54" }]];
  const lado = (lista, x, k) => { lista.forEach(([w, o]) => { const cx = x + (k * w) / 2; grupo(g, cx, 0, 0, 0, (t) => (typeof o === "function" ? o(t, w) : casaRua(t, { w, ...o }))); x += k * (w + 0.12); }); for (let i = 0; Math.abs(x) < 62; i++) { const w = 5.6 + ((i * 7) % 4) * 0.8; casaLonge(g, x + (k * w) / 2, 0, w, 9, 1 + ((i + (k > 0 ? 1 : 0)) % 2), corCasa(i * 3 + (k > 0 ? 4 : 0)), ["barro", "fibro", "laje"][i % 3]); x += k * (w + 0.15); } };
  lado(E, a - 0.12, -1); lado(D, b + 0.12, 1);

  // calçada, meio-fio, rua e calçada do outro lado
  const piso = mat(0xb9b4ab, { roughness: 1, tipo: "calcada" }), guia = mat(0xc4c0b8, { roughness: 1, tipo: "cimento" });
  caixa(g, 130, 0.16, 2.0, 0, -0.08, 1.0, piso); caixa(g, 130, 0.2, 0.14, 0, -0.1, 2.07, guia); caixa(g, 130, 0.02, 0.32, 0, -0.145, 2.3, guia);
  caixa(frente, 130, 0.16, 2.0, 0, -0.08, 10.2, piso); caixa(frente, 130, 0.2, 0.14, 0, -0.1, 9.13, guia); caixa(frente, 130, 0.02, 0.32, 0, -0.145, 8.9, guia);
  const paver = tijolos(["#8a8780", "#959189", "#7d7a74", "#9d998f", "#85827c"], "#5f5c56", { nx: 8, ny: 16, gx: 0.05, gy: 0.06, relevo: 0.012 }); [paver.map, paver.bumpMap].forEach((t) => t.repeat.set(65, 17)); const rua = malha(g, new THREE.PlaneGeometry(130, 34), paver, 0, -0.15, 18); rua.rotation.x = -Math.PI / 2; rua.castShadow = false;
  const chao = malha(g, new THREE.PlaneGeometry(130, 60), mat(0x7d7f6c, { tipo: "mata" }), 0, -0.3, -29); chao.rotation.x = -Math.PI / 2; chao.castShadow = false; torno(g, [[0, 0], [0.34, 0], [0.36, 0.01], [0.3, 0.014], [0, 0.014]], a + 0.4, -0.148, 5.0, mat(0x55534f, { roughness: 0.8, metalness: 0.3, tipo: "cimento" }), 28);
  // matinho nas juntas do meio-fio e no pé dos muros, longe da nossa entrada
  for (let i = 0; i < (celular ? 26 : 54); i++) { const x = a - 20 + rnd() * (b - a + 40), junto = i % 3 === 0; if (junto && x > a - 0.3 && x < b + 0.3) continue; planta(g, x, junto ? 0 : -0.15, junto ? 0.05 : 2.16, 0.07 + rnd() * 0.08, i % 2 ? 0x6d8a3f : 0x557a35, 9, 0.2, "fina"); } caixa(g, 0.7, 0.02, 0.3, b + 1.5, -0.14, 2.32, grafite());

  // postes e fios: a rede atravessa a rua longe da fachada, para não cortar a vista da casa
  const px = a - 12.6, py = a - 36; poste(g, px, 1.55); poste(g, py, 1.55, false); poste(g, b + 21, 1.55); poste(g, b + 50, 1.55, false);
  [7.9, 7.1].forEach((y) => [-0.65, -0.25, 0.25, 0.65].forEach((d) => { cabo(g, [px, y + 0.2, 1.55 + d], [py, y + 0.2, 1.55 + d], 0.7); cabo(g, [b + 21, y + 0.2, 1.55 + d], [b + 50, y + 0.2, 1.55 + d], 0.7); }));
  if (casa === 2) [[6.7, -2.62, 5.75], [6.55, -2.6, 5.35], [6.4, -2.62, 5.2]].forEach(([y, x, yy], i) => cabo(g, [px, y, 1.5], [x, yy, 0.03], 0.35 + i * 0.12, 0.007)); else cabo(g, [px, 6.6, 1.5], [a + 0.1, 3.5, 0.03], 0.5, 0.007);
  cabo(g, [px, 6.5, 1.5], [px + 4.4, 4.6, -3.1], 0.3, 0.007);

  const ch = celular ? 0.55 : 1; arvore(g, a - 15.4, 1.35, 4.8, 0x4d7f35, ch); arvore(g, b + 13.4, 1.4, 4.4, 0x5f8f3b, ch, 0xb14f8f); arvore(g, b + 27, 1.4, 5.2, 0x477a35, ch * 0.7); arvore(g, a - 27, 1.4, 5, 0x5b8a3a, ch * 0.7);
  carro(g, a - 9.9, 3.35, 0x9a2f2a, Math.PI); carro(g, b + 8.3, 3.35, 0xb9bec4, 0); carro(g, b + 17.6, 3.35, 0x2f4a66, 0); lixeiraRua(g, b + 6.0, 1.6);

  // lado oposto: só aparece quando a câmera já passou dele
  for (let x = -46, i = 0; x < 46; i++) { const w = 5.8 + ((i * 5) % 4) * 0.7; casaLonge(frente, x + w / 2, 11.3, w, 9, 1 + ((i * 2 + 1) % 3 === 0 ? 1 : 0), corCasa(i * 3 + 1), ["barro", "laje", "barro", "fibro"][i % 4], Math.PI); x += w + 0.15; }
  arvore(frente, -9.5, 10.2, 4.6, 0x55873a, ch); arvore(frente, 8.6, 10.2, 5, 0x4a7d36, ch, 0xd9a92e); carro(frente, -3.6, 7.9, 0xe4e4e0, 0); carro(frente, 12.5, 7.9, 0x3a3d42, 0); poste(frente, 3.4, 10.0, false); poste(frente, -26, 10.0, false); [7.9, 7.1].forEach((y) => [-0.65, 0.25, 0.65].forEach((d) => cabo(frente, [3.4, y + 0.2, 10 + d], [-26, y + 0.2, 10 + d], 0.7)));
  serra(frente, 175, 25, 0.02, 3.12, 2.2, 0x8fa3ab); serra(frente, 135, 15, -0.02, 3.16, 5.1, 0x6f8a68); { const c = malha(frente, new THREE.PlaneGeometry(300, 150), mat(0x77806a, { tipo: "mata" }), 0, -0.35, 86); c.rotation.x = -Math.PI / 2; c.castShadow = false; }
  // telhados do outro lado da rua, vistos do terraço e das sacadas
  { const longe = new THREE.Group(); for (let l = 0, i = 0; l < (celular ? 3 : 5); l++) for (let x = -52 + (l % 2) * 4; x < 52; i++) { const w = 6.5 + ((i * 7) % 5) * 0.8; casaLonge(longe, x + w / 2, -(27 + l * 10), w, 7.5, 1 + ((i * 5 + l) % 4 === 0 ? 1 : 0), corCasa(i * 3 + l + 1), ["barro", "fibro", "barro", "laje", "velha"][(i + l * 2) % 5]); x += w + 0.5 + (i % 5 === 4 ? 2.5 : 0); } longe.rotation.y = Math.PI; frente.add(longe); longe.traverse((m) => { m.castShadow = false; }); }
  serra(g, 150, 17, -0.75, 0.7, 0.7, 0x6f8a68); serra(g, 150, 16, 2.45, 3.9, 4.2, 0x6f8a68);
  frente.children.forEach((m) => { m.castShadow = false; });
  return { g, frente };
}
