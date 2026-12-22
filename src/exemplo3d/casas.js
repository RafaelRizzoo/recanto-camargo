// Exemplo isolado: chegada em 3D (maquete com medidas estimadas) e interiores com as fotos reais.
import * as THREE from "three";
import { recanto1, recanto2 } from "./maquete.js";
import fachada from "../assets/img/recanto2/fachada.webp";
import r2sala from "../assets/img/recanto2/sala.webp";
import r2escada from "../assets/img/recanto2/escada.webp";
import r2banho1 from "./banheiro-sala.webp";
import r2quarto1 from "./quarto-1.webp";
import r2banhoQ1 from "./banheiro-quarto-1.webp";
import r2quarto2 from "./quarto-2.webp";
import r2banhoQ2 from "./banheiro-quarto-2.webp";
import r2estar from "./estar-3-andar.webp";
import r2banho3 from "./banheiro-3-andar.webp";
import r2churras from "./churrasqueira.webp";
import r2cozinha from "../assets/img/recanto2/cozinha.webp";
import r2fogao from "./fogao.webp";
import r2gourmet from "../assets/img/recanto2/gourmet.webp";
import r1entrada from "./r1-entrada.webp";
import r1sala from "./r1-sala.webp";
import r1quarto1 from "./r1-quarto-1.webp";
import r1banho from "./r1-banheiro.webp";
import r1quarto2 from "./r1-quarto-2.webp";
import r1jardim from "./r1-jardim.webp";
import r1cozinha from "./r1-cozinha.webp";
import r1gourmet from "./r1-gourmet.webp";
import r1churras from "./r1-churrasqueira.webp";

// S: começa o Recanto 1; K: volta à fachada para encerrar
const S = 33.5, K = S + 23.2, T = K + 2.2, $ = (i) => document.getElementById(i);
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rampa = (t, a, b) => { const x = lim((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;

// [tempo, posição xyz, alvo xyz]
const CAM_R2 = [
  [0, 4.6, 1.7, 15.5, -2.6, 4.9, 0], [1.1, 4.0, 1.7, 14, -2.1, 4.9, 0], [2.4, -0.9, 1.65, 5.6, -1.65, 1.6, 0], [3.2, -1.75, 1.62, 1.5, -1.76, 1.7, -2.2],
  // porta da rua, escada, patamar e chegada à sala
  [3.8, -1.86, 1.95, -0.9, -1.86, 2.7, -4.4], [4.6, -1.88, 3.45, -3.9, -1.3, 4.0, -5.0], [5.1, -1.5, 3.85, -4.62, 0.6, 4.35, -4.6], [5.7, -0.1, 4.95, -4.66, 2.0, 4.5, -5.5],
  // banheiro da sala, sala, cozinha e pia
  [6.3, 0.1, 4.95, -3.75, 1.7, 4.35, -6.6], [6.9, 0.35, 4.95, -4.2, 1.6, 4.3, -7.0],
  [7.6, 1.72, 5.0, -5.5, 0.2, 4.3, -2.1], [8.2, 1.6, 5.0, -5.2, 0.1, 4.3, -2.2],
  [8.9, 0.55, 5.0, -4.6, -0.9, 4.55, -7.0], [9.6, 0.0, 5.0, -5.15, -1.3, 4.35, -7.4], [10.4, -1.62, 4.95, -6.0, -1.8, 4.3, -8.4], [11.1, -2.02, 4.9, -7.45, -1.55, 4.15, -8.9], [11.5, -2.02, 4.88, -7.6, -1.55, 4.15, -8.95],
  // volta pela sala até a escada do 2º andar
  [12.0, -1.4, 4.95, -5.78, 0.8, 4.6, -5.2], [12.6, 0.35, 4.95, -5.3, 0.3, 4.5, -2.2], [13.2, 0.4, 4.95, -2.9, -1.4, 4.7, -1.8], [13.8, -1.55, 4.95, -1.84, -2.1, 5.2, -3.2], [14.3, -1.96, 5.0, -2.1, -1.96, 5.8, -4.4],
  [14.9, -1.96, 6.12, -3.2, -1.7, 7.1, -5.4], [15.5, -1.98, 7.72, -4.75, 0.9, 7.7, -4.95], [16.1, -1.55, 7.95, -4.95, 0.95, 7.65, -4.95],
  // quarto 1 e banheiro
  [16.8, -0.62, 8.05, -5.2, -0.4, 7.5, -8.4], [17.2, -0.68, 8.15, -6.0, -1.0, 7.35, -8.6], [17.75, -1.3, 8.35, -7.95, 0.9, 7.15, -6.75], [18.1, -1.32, 8.35, -8.0, 0.95, 7.15, -6.8], [18.4, -1.28, 8.2, -8.05, 0.2, 7.4, -9.4], [18.75, -1.22, 8.05, -8.2, -1.85, 7.35, -10.3], [19.05, -1.24, 8.05, -8.62, -1.9, 7.3, -10.3],
  [19.45, -0.9, 7.95, -7.5, 0.9, 7.4, -7.0], [19.9, -0.64, 8.0, -6.1, -0.5, 7.5, -3.5],
  // quarto 2 e banheiro
  [20.5, -0.58, 8.05, -4.6, 0.4, 7.75, -1.6], [21.0, -0.62, 8.1, -4.2, 0.45, 7.65, -1.6], [21.4, -0.62, 8.1, -4.15, 0.45, 7.65, -1.6], [21.95, -0.95, 8.05, -2.15, -2.0, 7.5, -1.5], [22.5, -1.62, 8.05, -2.2, -1.9, 7.35, -0.7],
  [22.95, -0.85, 8.0, -2.3, -1.35, 7.75, -4.2], [23.3, -0.58, 8.0, -3.95, -0.3, 7.7, -5.5], [23.8, -0.45, 8.0, -4.9, 0.95, 8.2, -4.95],
  // sobe pelo vão da escada caracol
  [24.4, 0.1, 9.0, -4.55, 1.6, 9.7, -5.3], [25.0, 0.2, 10.75, -4.7, 1.9, 10.0, -5.7], [25.5, 1.9, 10.95, -5.25, 1.55, 10.2, -7.2],
  // área coberta e banheiro do 3º andar
  [26.0, 0.9, 11.15, -5.8, -0.4, 10.2, -7.3], [26.6, -1.5, 11.0, -4.95, 0.35, 10.1, -7.1], [27.1, -1.55, 11.0, -4.9, 0.35, 10.1, -7.1], [27.7, -1.55, 11.0, -7.0, -1.9, 10.35, -9.0], [28.1, -1.52, 11.0, -7.45, -1.95, 10.3, -9.0],
  [28.55, -1.65, 11.0, -6.3, -0.1, 10.3, -6.4], [29.0, -1.65, 11.0, -5.0, -1.0, 10.4, -2.4],
  // terraço, churrasqueira e vista
  [29.6, -1.75, 10.95, -2.8, 0.5, 10.3, -2.2], [30.2, -1.5, 10.95, -0.75, 0.3, 10.1, -4.2], [30.8, -1.3, 10.95, -0.7, 0.35, 10.1, -4.2], [31.6, 0.55, 10.95, -1.75, 0.2, 10.15, -4.2], [32.0, 0.7, 10.95, -1.85, 0.25, 10.15, -4.2],
  [32.7, 1.1, 11.1, -1.2, 7.4, 11.9, -7.6], [33.5, 1.3, 11.15, -0.9, 7.6, 12.0, -7.3],
  [K, 4.4, 1.8, 13.4, -2.4, 4.9, 0], [T, 5.0, 1.7, 15.8, -2.8, 4.9, 0],
];
const CAM_R1 = [
  // entrada e sala
  [0, 0.3, 1.65, 3.3, 0.5, 1.45, 0], [1.2, 0.6, 1.62, 2.5, 0.9, 1.4, 0], [2.4, 1.38, 1.58, 0.7, 1.35, 1.45, -2], [3.1, 1.37, 1.6, -0.45, 0.2, 1.3, -2.2], [3.8, 1.3, 1.65, -0.75, -1.2, 1.15, -2.2], [4.4, 1.25, 1.65, -0.85, -1.3, 1.15, -2.2],
  // corredor e quarto 1
  [5.1, 1.42, 1.6, -2.0, 1.4, 1.45, -6.0], [5.7, 1.52, 1.6, -3.5, 0.4, 1.35, -4.9], [6.3, 1.2, 1.62, -4.3, -1.2, 0.9, -4.45], [6.9, 0.66, 1.7, -4.4, -1.5, 0.8, -4.2], [7.5, 0.62, 1.7, -4.42, -1.5, 0.8, -4.3],
  // banheiro
  [8.1, 1.45, 1.62, -4.6, 0.6, 1.4, -5.9], [8.7, 1.52, 1.62, -5.6, 0.2, 1.35, -6.6], [9.3, 1.36, 1.65, -6.25, -0.5, 1.1, -6.72], [9.8, 1.16, 1.68, -6.34, -0.4, 0.98, -6.74], [10.3, 1.13, 1.68, -6.34, -0.4, 0.98, -6.74],
  // quarto 2 e jardim de inverno
  [10.9, 1.45, 1.62, -6.6, 0.7, 1.4, -7.9], [11.4, 1.52, 1.62, -7.4, 0.2, 1.2, -8.7], [12.0, 1.1, 1.65, -8.05, -1.2, 0.9, -9.3], [12.6, 0.66, 1.7, -7.95, -0.9, 0.8, -9.5], [13.1, 0.6, 1.7, -7.93, -0.95, 0.8, -9.5],
  [13.6, -0.3, 1.6, -8.05, -1.9, 1.3, -8.2], [14.1, -1.05, 1.55, -8.1, -1.5, 1.8, -6.3], [14.7, -1.22, 1.45, -7.5, -1.8, 1.95, -6.35], [15.2, -1.22, 1.45, -7.42, -1.8, 2.0, -6.4],
  [15.8, -0.7, 1.55, -8.05, 0.6, 1.4, -7.8], [16.3, 0.45, 1.6, -8.1, 1.9, 1.45, -8.3], [16.75, 1.4, 1.6, -8.16, 1.7, 1.42, -10.2],
  // cozinha
  [17.5, 1.5, 1.65, -10.1, 0.2, 1.15, -12.9], [18.1, 1.45, 1.7, -10.85, -0.65, 1.05, -12.8], [18.7, 1.42, 1.7, -10.95, -0.75, 1.05, -12.8], [19.4, 1.55, 1.62, -12.3, 1.35, 1.35, -15.5], [20.0, 1.55, 1.6, -13.65, 0.9, 1.2, -16.2],
  // área gourmet e churrasqueira
  [20.7, 1.5, 1.72, -14.3, 0.0, 0.95, -16.3], [21.3, 1.45, 1.74, -14.25, 0.1, 0.95, -16.4], [22.1, 0.75, 1.55, -14.75, 1.4, 1.25, -16.8], [23.2, 0.72, 1.62, -14.85, 1.42, 1.4, -16.8],
].map(([t, ...r]) => [t + S, ...r]);
// trechos do passeio: [início, nome, foto real do mesmo lugar]
const TRECHOS = [[0, "Fachada"], [2.3, "Entrada"], [5.6, "Banheiro da sala", r2banho1], [7.25, "Sala", r2sala], [8.7, "Cozinha", r2cozinha], [10.4, "Pia e fogão", r2fogao], [11.8, "Escada para o 2º andar"], [15.3, "Escada caracol", r2escada],
  [16.7, "Quarto 1", r2quarto1, "Foto antiga, camas em outra posição"], [18.45, "Banheiro do quarto 1", r2banhoQ1], [19.5, "2º andar"], [20.3, "Quarto 2", r2quarto2], [21.8, "Banheiro do quarto 2", r2banhoQ2], [22.8, "2º andar"], [24.3, "Subida ao 3º andar"],
  [25.8, "Área coberta", r2estar], [27.5, "Banheiro do 3º andar", r2banho3], [28.6, "Terraço"], [30.0, "Terraço", r2gourmet], [31.3, "Churrasqueira", r2churras], [32.4, "Vista do terraço"],
  ...[[0, "Entrada", r1entrada], [2.7, "Sala de estar", r1sala], [4.8, "Corredor"], [6.0, "Quarto 1", r1quarto1], [7.9, "Corredor"], [9.0, "Banheiro", r1banho], [10.7, "Corredor"], [11.7, "Quarto 2", r1quarto2], [13.9, "Jardim de inverno", r1jardim], [15.5, "Quarto 2", r1quarto2], [16.6, "Corredor"], [17.2, "Cozinha", r1cozinha], [19.8, "Área gourmet", r1gourmet], [21.7, "Churrasqueira", r1churras]].map(([t, ...r]) => [t + S, ...r]),
  [K, "Fachada"]];
const TAGS = [
  ["Entrada do Recanto 2", -1.75, 2.75, 0, 1.75, 2.9, 2], ["Santuário Nacional", 36, 24, -40, 32.5, 33.25, 2], ["Entrada, nº 76", 1.38, 2.0, 0.05, S + 0.4, S + 1.9, 1],
].map(([txt, x, y, z, a, b, casa]) => { const d = document.createElement("div"); d.className = "tag"; d.innerHTML = `<span>${txt}</span><i></i><b></b>`; $("tags").appendChild(d); return { d, p: new THREE.Vector3(x, y, z), a, b, casa }; });

$("marca").href = import.meta.env.BASE_URL; $("reservar").href = import.meta.env.BASE_URL + "#/reserva";
$("rever").addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: "auto" }); });

// interpolação cúbica monótona por canal: movimento contínuo, sem passar do ponto
function trilha(ks) {
  const n = ks.length, m = ks.map(() => []);
  for (let c = 1; c < 7; c++) {
    const d = []; for (let i = 0; i < n - 1; i++) d.push((ks[i + 1][c] - ks[i][c]) / (ks[i + 1][0] - ks[i][0]));
    for (let i = 0; i < n; i++) m[i][c] = i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  }
  return (t) => {
    t = lim(t, ks[0][0], ks[n - 1][0]); let i = 0; while (i < n - 2 && t > ks[i + 1][0]) i++;
    const h = ks[i + 1][0] - ks[i][0], s = (t - ks[i][0]) / h, r = [];
    for (let c = 1; c < 7; c++) r.push((1 + 2 * s) * (1 - s) ** 2 * ks[i][c] + s * (1 - s) ** 2 * h * m[i][c] + s * s * (3 - 2 * s) * ks[i + 1][c] + s * s * (s - 1) * h * m[i + 1][c]);
    return r;
  };
}
const cam1 = trilha(CAM_R1), cam2 = trilha(CAM_R2);

let R = null, casa1, casa2, hemi, sol;
const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, 0.08, 230);
try {
  R = new THREE.WebGLRenderer({ canvas: $("cena"), antialias: true, alpha: true });
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;
  casa1 = recanto1(); casa2 = recanto2(); cena.add(casa1.grupo, casa2.grupo);
  hemi = new THREE.HemisphereLight(0xc9d4ff, 0x9a8474, 1.7); sol = new THREE.DirectionalLight(0xffcfa6, 2.6);
  sol.position.set(-9, 15, 14); sol.target.position.set(0, 4, 0); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -13, right: 13, top: 13, bottom: -11, near: 1, far: 50 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.03;
  cena.add(hemi, sol, sol.target);
} catch {
  // sem WebGL: a foto real da fachada ocupa o lugar da maquete
  document.body.classList.add("sem3d"); $("palco").style.background = `center/cover url("${fachada}")`;
}

function medir() {
  const W = innerWidth, H = innerHeight; camera.aspect = W / H;
  if (R) { R.setPixelRatio(Math.min(devicePixelRatio, 1.75)); R.setSize(W, H, false); }
  sujo = true;
}

// botão que compara a maquete com a foto real do mesmo lugar
let fotoAtual = null;
function mostrarFoto(on) {
  if (on) $("real").src = fotoAtual;
  $("real").classList.toggle("on", on); $("verFoto").textContent = on ? "Voltar ao 3D" : "Ver foto real"; $("verFoto").setAttribute("aria-pressed", on); sujo = true;
}
$("verFoto").addEventListener("click", () => mostrarFoto(!$("real").classList.contains("on")));

const v = new THREE.Vector3(); let sujo = true, atual = null;
function render(t) {
  const emR1 = t >= S && t < K, retrato = camera.aspect < 0.8;
  const noite = rampa(t, K - 0.35, K + 0.1);
  // na troca de casa a imagem some e volta, para não haver um corte seco
  $("cena").style.opacity = lim(Math.min(Math.abs(t - S), Math.abs(t - K)) / 0.35);
  if (R) {
    if (casa1.grupo.visible !== emR1) R.shadowMap.needsUpdate = true;
    casa1.grupo.visible = emR1; casa2.grupo.visible = !emR1;
    const c = (emR1 ? cam1 : cam2)(t); const aberta = !emR1 && (t < 1.8 || t >= K);
    if (retrato && aberta) { const k = t < 1.8 ? 1 - rampa(t, 0.8, 1.8) : 1; c[2] += 4 * k; c[3] += (0 - c[3]) * k; c[4] += 1.6 * k; c[0] *= 1 - 0.6 * k; }
    camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]);
    const base = retrato ? 66 : camera.aspect < 1.25 ? 54 : 45, dentro = emR1 ? 1 : rampa(t, 2.6, 3.6) * (1 - rampa(t, 32.0, 32.7));
    camera.fov = base + (Math.max(base, retrato ? 78 : 64) - base) * dentro; camera.updateProjectionMatrix();
    casa2.abrir(t > 16 ? 0 : rampa(t, 2.6, 3.4)); casa2.noite(noite); casa1.abrir(rampa(t, S + 1.3, S + 2.2));
    sol.castShadow = !emR1; sol.intensity = emR1 ? 0.5 : 2.6 - 2.1 * noite; hemi.intensity = emR1 ? 1.5 : 1.7 - 0.95 * noite;
    // só os andares que podem aparecer; ao refazer a sombra, a casa inteira entra
    const fora = t < 3.4 || t >= K, [a1, a2, a3] = casa2.andar, tudo = R.shadowMap.needsUpdate;
    a1.visible = tudo || fora || t < 15.9; a2.visible = tudo || fora || (t > 13.4 && t < 26.4); a3.visible = tudo || fora || t > 15; casa2.vista.visible = t > 24.8 && t < K; (emR1 ? casa1 : casa2).iluminar(c[0], c[1], c[2]);
    R.render(cena, camera);
  }
  $("noite").style.opacity = noite;
  TAGS.forEach((g) => {
    const on = R && t > g.a && t < g.b && emR1 === (g.casa === 1); g.d.classList.toggle("on", !!on);
    if (on) { v.copy(g.p).project(camera); const m = g.d.offsetWidth / 2 + 10; g.d.style.transform = `translate(${lim((v.x + 1) / 2 * innerWidth, m, innerWidth - m)}px,${(1 - v.y) / 2 * innerHeight}px) translate(-50%,-100%)`; }
  });
  const h = 1 - rampa(t, 0.9, 1.7); $("hero").style.opacity = h; $("hero").style.visibility = h ? "visible" : "hidden"; $("hero").style.transform = `translateY(${(h - 1) * 30}px)`;
  const trecho = [...TRECHOS].reverse().find((x) => t >= x[0]);
  $("tipo").textContent = $("real").classList.contains("on") ? trecho[3] || "Foto real" : R ? "Maquete 3D, medidas estimadas" : "Foto real";
  $("lCasa").textContent = `Recanto Camargo ${emR1 ? 1 : 2}`; $("lNome").textContent = trecho[1];
  const real = trecho[2]; $("verFoto").classList.toggle("on", !!real); if (real !== fotoAtual) { fotoAtual = real; mostrarFoto(false); }
  $("legenda").style.opacity = t > 1.6 && t < K ? 1 : 0;
  $("final").classList.toggle("on", t > K + 0.8); $("barra").firstElementChild.style.transform = `scaleX(${t / T})`;
}
let antes = 0;
function quadro(agora = 0) {
  const dt = Math.min(0.25, (agora - antes) / 1000); antes = agora;
  const alvo = lim(scrollY / ((document.documentElement.scrollHeight - innerHeight) * 0.97)) * T;
  const novo = atual === null || reduzir || Math.abs(alvo - atual) < 0.0008 ? alvo : atual + (alvo - atual) * (1 - Math.exp(-5.3 * dt));
  if (novo !== atual || sujo) { atual = novo; sujo = false; render(atual); }
  requestAnimationFrame(quadro);
}
if (import.meta.env.DEV) window.medirCena = (t) => { const g = R.getContext(), px = new Uint8Array(4), a = performance.now(); for (let i = 0; i < 40; i++) { render(t + i * 1e-4); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } return { ms: (performance.now() - a) / 40, chamadas: R.info.render.calls, triangulos: R.info.render.triangles }; };
addEventListener("resize", medir); medir(); requestAnimationFrame(quadro);
