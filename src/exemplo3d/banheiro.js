// Peças de banheiro repetidas nos banheiros dos dois recantos (conforme as fotos).
import * as THREE from "three";
import { mat, caixa, textura, rnd, cone } from "./pecas.js";

const guardado = {}, uma = (k, f) => () => (guardado[k] ||= f());
export const mosaico = uma("mos", () => new THREE.MeshStandardMaterial({ roughness: 0.3, map: textura(512, 512, (c) => {
  c.fillStyle = "#b9a88f"; c.fillRect(0, 0, 512, 512); const n = 14, p = 508 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = rnd(); c.fillStyle = r < 0.13 ? "#5b4030" : r < 0.2 ? "#8d7763" : r < 0.5 ? "#f3ecdf" : "#faf6ee"; c.fillRect(2 + x * p + 1.5, 2 + y * p + 1.5, p - 3, p - 3); }
}) }));
export const mosaicoCinza = uma("mosc", () => new THREE.MeshStandardMaterial({ roughness: 0.25, map: textura(512, 512, (c) => {
  c.fillStyle = "#c9c9c6"; c.fillRect(0, 0, 512, 512); const n = 14, p = 508 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = rnd(); c.fillStyle = r < 0.12 ? "#55524f" : r < 0.24 ? "#8f8c88" : r < 0.55 ? "#e4e4e1" : "#efefed"; c.fillRect(2 + x * p + 1.5, 2 + y * p + 1.5, p - 3, p - 3); }
}) }));
export const azulejoBege = uma("bege", () => new THREE.MeshStandardMaterial({ roughness: 0.22, map: textura(256, 256, (c) => { c.fillStyle = "#a58c74"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#ead9c3"; c.fillRect(2, 2, 252, 252); }) }));
export const azulejoBranco = uma("branco", () => new THREE.MeshStandardMaterial({ roughness: 0.22, map: textura(256, 256, (c) => {
  c.fillStyle = "#c9a88f"; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { c.fillStyle = rnd() < 0.5 ? "#f6f4f0" : "#efece6"; c.fillRect(2 + x * 42, 2 + y * 31.5, 42, 31.5); }
}) }));
const louca = uma("louca", () => mat(0xf7f7f5, { roughness: 0.18 })), preto = uma("preto", () => mat(0x17171a, { roughness: 0.5 })), metal = uma("metal", () => mat(0xc6c9cd, { metalness: 0.3, roughness: 0.25 })), espelho = uma("esp", () => mat(0xbfc8d2, { metalness: 0.2, roughness: 0.08 }));

// pia, vaso e espelho encostados na parede x = xp; s = 1 quando ficam virados para +x
export function loucas(g, xp, s, Y, zPia, zVaso, o = {}) {
  const L = louca(), P = preto(), M = metal();
  if (o.pia !== false) {
  cone(g, 0.1, 0.075, 0.7, xp + s * 0.2, Y + 0.35, zPia, L); const cuba = cone(g, 0.1, 0.25, 0.17, xp + s * 0.23, Y + 0.76, zPia, L); cuba.scale.x = 0.92;
  const fundo = cone(g, 0.17, 0.19, 0.012, xp + s * 0.26, Y + 0.842, zPia, mat(0xdadbd9, { roughness: 0.2 })); fundo.scale.x = 0.85;
  caixa(g, 0.02, 0.2, 0.02, xp + s * 0.07, Y + 0.94, zPia, M); caixa(g, 0.13, 0.02, 0.02, xp + s * 0.13, Y + 1.04, zPia, M); caixa(g, 0.02, 0.05, 0.02, xp + s * 0.19, Y + 1.02, zPia, M);
  cone(g, 0.032, 0.032, 0.12, xp + s * 0.07, Y + 0.9, zPia - 0.15, P);
  }
  if (o.pia !== false && o.espelho !== false) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.017, 8, 36), P); aro.rotation.y = Math.PI / 2; aro.position.set(xp + s * 0.025, Y + 1.5, zPia); g.add(aro);
    const v = cone(g, 0.235, 0.235, 0.01, xp + s * 0.015, Y + 1.5, zPia, espelho()); v.rotation.z = Math.PI / 2;
    [-1, 1].forEach((k) => { const f = caixa(g, 0.012, 0.32, 0.018, xp + s * 0.02, Y + 1.83, zPia + k * 0.085, P); f.rotation.x = -k * 0.55; });
  }
  if (o.vaso === false) return;
  caixa(g, 0.18, 0.36, 0.38, xp + s * 0.1, Y + 0.6, zVaso, L); caixa(g, 0.2, 0.035, 0.4, xp + s * 0.1, Y + 0.795, zVaso, L);
  cone(g, 0.13, 0.17, 0.38, xp + s * 0.4, Y + 0.19, zVaso, L).scale.x = 1.3; cone(g, 0.19, 0.19, 0.05, xp + s * 0.42, Y + 0.41, zVaso, L).scale.x = 1.28;
  const papel = cone(g, 0.05, 0.05, 0.1, xp + s * 0.08, Y + 0.68, (zPia + zVaso) / 2, L); papel.rotation.x = Math.PI / 2;
}
export function chuveiro(g, xp, s, Y, z) {
  const M = metal(), b = caixa(g, 0.38, 0.025, 0.025, xp + s * 0.19, Y + 2.12, z, louca()); b.castShadow = false; cone(g, 0.085, 0.045, 0.1, xp + s * 0.4, Y + 2.09, z, louca()); cone(g, 0.025, 0.025, 0.05, xp + s * 0.03, Y + 1.25, z, M).rotation.z = Math.PI / 2; caixa(g, 0.008, 0.85, 0.008, xp + s * 0.36, Y + 1.62, z, louca());
}
export const tapeteListrado = uma("tap", () => new THREE.MeshStandardMaterial({ roughness: 1, map: textura(128, 256, (c) => { c.fillStyle = "#1b2433"; c.fillRect(0, 0, 128, 256); c.fillStyle = "#d9dde2"; for (let y = 22; y < 256; y += 42) c.fillRect(0, y, 128, 5); }) }));
