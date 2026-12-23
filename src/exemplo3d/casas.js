// Exemplo isolado: um passeio 3D por página (maquete com medidas estimadas). A casa vem de data-casa no <body>.
import * as THREE from "three";
import { recanto1, recanto2 } from "./maquete.js";
import { criarImagem, criarCeu, criarReflexo } from "./render.js";
import { pintarTexturas } from "./acabamento.js";
import { trilhaCamera } from "./trilha.js";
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

export async function iniciar() {
const CASA = document.body.dataset.casa === "1" ? 1 : 2, $ = (i) => document.getElementById(i);
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rampa = (t, a, b) => { const x = lim((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;

// [momento, posição xyz, alvo xyz]; a duração real de cada giro é calculada em trilha.js
const CAM_R2 = [
  [0, 4.6, 1.7, 15.5, -2.6, 4.9, 0], [1.1, 4.0, 1.7, 14, -2.1, 4.9, 0], [2.4, -0.9, 1.65, 5.6, -1.65, 1.6, 0], [3.2, -1.75, 1.62, 1.5, -1.76, 1.7, -2.2],
  // porta da rua, escada, patamar e chegada à sala
  [3.8, -1.86, 1.95, -0.9, -1.86, 2.7, -4.4], [4.6, -1.88, 3.45, -3.9, -1.3, 4.0, -5.0], [5.1, -1.5, 3.85, -4.62, 0.6, 4.35, -4.6], [5.7, -0.1, 4.95, -4.66, 2.0, 4.5, -5.5],
  // banheiro da sala, sala, cozinha e pia
  [6.3, 0.1, 4.95, -3.75, 1.7, 4.35, -6.6], [6.9, 0.35, 4.95, -4.2, 1.6, 4.3, -7.0],
  // sai do banheiro devagar, passando pelos quadros, pela mesinha e pela televisão
  [7.1, 0.62, 4.97, -4.55, 2.4, 4.55, -5.4], [7.3, 0.95, 4.99, -4.95, 2.45, 4.5, -3.6], [7.6, 1.45, 5.0, -5.35, 0.9, 4.35, -2.1], [8.2, 1.66, 5.0, -5.35, 0.1, 4.3, -2.2],
  [8.9, 0.55, 5.0, -4.6, -0.9, 4.55, -7.0], [9.6, 0.0, 5.0, -5.15, -1.3, 4.35, -7.4], [10.35, -1.38, 4.95, -5.95, -1.75, 4.3, -8.4], [10.75, -1.5, 4.93, -6.85, -1.68, 4.25, -8.7], [11.1, -1.92, 4.9, -7.45, -1.55, 4.15, -8.9], [11.5, -1.92, 4.88, -7.6, -1.55, 4.15, -8.95],
  // volta pela sala até a escada do 2º andar
  [11.75, -1.48, 4.92, -6.75, -0.2, 4.4, -7.5], [12.0, -1.3, 4.95, -5.78, 0.8, 4.6, -5.2], [12.6, 0.35, 4.95, -5.3, 0.3, 4.5, -2.2], [13.2, 0.4, 4.95, -2.9, -1.4, 4.7, -1.8], [13.8, -1.55, 4.95, -1.84, -2.1, 5.2, -3.2], [14.3, -1.96, 5.0, -2.1, -1.96, 5.8, -4.4],
  [14.9, -1.96, 6.12, -3.2, -1.7, 7.1, -5.4], [15.5, -1.98, 7.72, -4.75, 0.9, 7.7, -4.95], [16.1, -1.55, 7.95, -4.95, 0.95, 7.65, -4.95],
  // quarto 1 e banheiro
  [16.8, -0.62, 8.05, -5.2, -0.4, 7.5, -8.4], [17.2, -0.68, 8.15, -6.0, -1.0, 7.35, -8.6], [17.75, -1.3, 8.35, -7.95, 0.9, 7.15, -6.75], [18.1, -1.32, 8.35, -8.0, 0.95, 7.15, -6.8], [18.4, -1.28, 8.2, -8.05, 0.2, 7.4, -9.4], [18.75, -1.22, 8.05, -8.2, -1.85, 7.35, -10.3], [19.05, -1.24, 8.05, -8.62, -1.9, 7.3, -10.3],
  [19.45, -0.9, 7.95, -7.5, 0.9, 7.4, -7.0], [19.9, -0.64, 8.0, -6.1, -0.5, 7.5, -3.5],
  // quarto 2 e banheiro
  [20.5, -0.58, 8.05, -4.6, 0.4, 7.75, -1.6], [21.0, -0.62, 8.1, -4.2, 0.45, 7.65, -1.6], [21.4, -0.62, 8.1, -4.15, 0.45, 7.65, -1.6], [21.95, -0.95, 8.05, -2.15, -2.0, 7.5, -1.5], [22.5, -1.62, 8.05, -2.06, -1.9, 7.35, -0.7],
  [22.95, -0.85, 8.0, -2.12, -1.35, 7.75, -4.2], [23.3, -0.58, 8.0, -3.95, -0.3, 7.7, -5.5], [23.8, -0.5, 7.95, -4.9, 1.1, 8.1, -4.95],
  // sobe pelo vão da escada caracol
  [24.15, 0.24, 8.2, -4.72, 1.25, 8.6, -5.0], [24.6, 0.27, 9.35, -4.66, 1.5, 9.45, -5.1], [25.05, 0.42, 10.75, -4.72, 1.8, 10.0, -5.6], [25.45, 1.82, 11.05, -5.2, 1.85, 10.35, -7.2], [25.75, 1.72, 11.05, -6.0, 0.9, 10.3, -8.1],
  // área coberta e banheiro do 3º andar
  [26.1, 0.8, 11.1, -6.3, -0.4, 10.2, -8.2], [26.6, -1.72, 11.05, -5.35, 0.3, 10.0, -7.7], [27.1, -1.78, 11.05, -5.3, 0.3, 10.0, -7.7], [27.7, -1.55, 11.0, -8.1, -1.9, 10.35, -10.1], [28.1, -1.52, 11.0, -8.55, -1.95, 10.3, -10.1],
  [28.55, -1.65, 11.0, -7.1, -0.1, 10.3, -7.1], [29.0, -1.65, 11.0, -5.0, -1.0, 10.4, -2.4],
  // terraço, churrasqueira e vista
  [29.6, -1.75, 10.95, -2.8, 0.5, 10.3, -2.2], [30.2, -1.5, 10.95, -0.75, 0.3, 10.1, -4.2], [30.8, -1.3, 10.95, -0.7, 0.35, 10.1, -4.2], [31.6, 0.55, 10.95, -1.75, 0.2, 10.15, -4.2], [32.0, 0.7, 10.95, -1.85, 0.25, 10.15, -4.2],
  [32.7, 1.1, 11.1, -1.2, 7.4, 11.9, -7.6], [33.5, 1.3, 11.15, -0.9, 7.6, 12.0, -7.3],
];
const FIM_R2 = [[0, 4.4, 1.8, 13.4, -2.4, 4.9, 0], [2.4, 5.0, 1.7, 15.8, -2.8, 4.9, 0]];
const CAM_R1 = [
  // entrada e sala
  [0, -1.6, 1.7, 12.6, -2.2, 2.1, 3.4], [0.7, -0.2, 1.64, 7.6, 0.25, 1.6, 2], [1.4, 0.75, 1.62, 6.0, 0.95, 1.5, 1], [1.9, 1.15, 1.62, 3.2, 1.35, 1.45, 0], [2.4, 1.38, 1.58, 0.7, 1.35, 1.45, -2], [3.1, 1.37, 1.6, -0.45, 0.2, 1.3, -2.2], [3.8, 1.3, 1.65, -0.75, -1.2, 1.15, -2.2], [4.4, 1.25, 1.65, -0.85, -1.3, 1.15, -2.2],
  // corredor e quarto 1: primeiro a cama de solteiro, depois a de casal e a janela do jardim
  [5.1, 1.42, 1.6, -2.0, 1.4, 1.45, -6.0], [5.7, 1.52, 1.6, -3.75, 0.4, 1.35, -5.1], [6.3, 1.2, 1.62, -4.55, -1.2, 0.95, -4.55], [6.9, 0.62, 1.72, -4.7, -1.6, 0.8, -4.1], [7.3, 0.6, 1.72, -4.5, -1.6, 0.85, -5.2], [7.7, 0.62, 1.7, -4.45, -1.4, 0.95, -6.3],
  // banheiro
  [8.1, 1.4, 1.62, -4.75, 0.9, 1.4, -6.6], [8.7, 1.52, 1.62, -6.5, 0.2, 1.35, -7.5], [9.3, 1.36, 1.65, -7.15, -0.5, 1.1, -7.62], [9.8, 1.16, 1.68, -7.24, -0.4, 0.98, -7.64], [10.3, 1.13, 1.68, -7.24, -0.4, 0.98, -7.64],
  // quarto 2 e jardim de inverno
  [10.9, 1.45, 1.62, -7.5, 0.7, 1.4, -8.8], [11.4, 1.52, 1.62, -8.3, 0.2, 1.2, -9.6], [12.0, 1.1, 1.65, -8.95, -1.2, 0.9, -10.2], [12.6, 0.66, 1.7, -8.85, -0.9, 0.8, -10.4], [13.1, 0.6, 1.7, -8.83, -0.95, 0.8, -10.4],
  [13.6, -0.3, 1.6, -8.95, -1.9, 1.35, -8.9], [14.1, -1.1, 1.55, -8.95, -1.7, 1.75, -7.3], [14.7, -1.28, 1.5, -8.42, -2.15, 1.95, -7.3], [15.2, -1.26, 1.5, -8.3, -2.1, 2.0, -7.35],
  // sai do jardim de ré, bem devagar, e só então vira para a porta do quarto
  [15.5, -1.2, 1.54, -8.7, -1.6, 1.8, -7.3], [15.7, -0.95, 1.57, -8.92, -0.4, 1.5, -8.0], [15.9, -0.5, 1.6, -9.0, 0.8, 1.42, -8.85], [16.3, 0.45, 1.6, -9.0, 1.9, 1.45, -9.2], [16.75, 1.4, 1.6, -9.06, 1.7, 1.42, -11.1],
  // cozinha
  [17.5, 1.5, 1.65, -11.0, 0.2, 1.15, -13.8], [18.1, 1.45, 1.7, -11.75, -0.65, 1.05, -13.7], [18.7, 1.42, 1.7, -11.85, -0.75, 1.05, -13.7], [19.4, 1.55, 1.62, -13.2, 1.35, 1.35, -16.4], [20.0, 1.55, 1.6, -14.55, 0.9, 1.2, -17.1],
  // área gourmet e churrasqueira
  [20.7, 1.5, 1.72, -15.2, 0.0, 0.95, -17.2], [21.3, 1.45, 1.74, -15.15, 0.1, 0.95, -17.3], [22.1, 0.75, 1.55, -15.65, 1.4, 1.25, -17.7], [23.2, 0.72, 1.62, -15.75, 1.42, 1.4, -17.7],
];
const FIM_R1 = [[0, 0.1, 1.62, 6.4, 0.5, 1.7, 0], [2.4, -1.4, 1.7, 12.0, -2.2, 2.05, 3.4]];
// trechos do passeio: [início, nome, foto real do mesmo lugar]
const TRECHOS_R2 = [[0, "Fachada"], [2.3, "Entrada"], [5.6, "Banheiro da sala", r2banho1], [7.25, "Sala", r2sala], [8.7, "Cozinha", r2cozinha], [10.4, "Pia e fogão", r2fogao], [11.8, "Escada para o 2º andar"], [15.3, "Escada caracol", r2escada],
  [16.7, "Quarto 1", r2quarto1, "Foto antiga, camas em outra posição"], [18.45, "Banheiro do quarto 1", r2banhoQ1], [19.5, "2º andar"], [20.3, "Quarto 2", r2quarto2], [21.8, "Banheiro do quarto 2", r2banhoQ2], [22.8, "2º andar"], [24.3, "Subida ao 3º andar"],
  [25.8, "Área coberta", r2estar], [27.5, "Banheiro do 3º andar", r2banho3], [28.6, "Terraço"], [30.0, "Terraço", r2gourmet], [31.3, "Churrasqueira", r2churras], [32.4, "Vista do terraço"],
];
const TRECHOS_R1 = [[0, "Entrada", r1entrada], [2.7, "Sala de estar", r1sala], [4.8, "Corredor"], [6.0, "Quarto 1", r1quarto1], [7.9, "Corredor"], [9.0, "Banheiro", r1banho], [10.7, "Corredor"], [11.7, "Quarto 2", r1quarto2], [13.9, "Jardim de inverno", r1jardim], [15.5, "Quarto 2", r1quarto2], [16.6, "Corredor"], [17.2, "Cozinha", r1cozinha], [19.8, "Área gourmet", r1gourmet], [21.7, "Churrasqueira", r1churras]];
const MOMENTOS = CASA === 1 ? CAM_R1 : CAM_R2, TRECHOS = CASA === 1 ? TRECHOS_R1 : TRECHOS_R2, passeio = trilhaCamera(MOMENTOS, 46), fim = trilhaCamera(CASA === 1 ? FIM_R1 : FIM_R2, 46);
const K = passeio.total, T = K + 2.4; // K: volta à entrada para encerrar
$("rolagem").style.height = `${Math.round(T * 78 + 100)}vh`;
const TAGS = (CASA === 1 ? [["Entrada, nº 76", 1.38, 2.0, 0.05, 1.35, 2.0]] : [["Entrada do Recanto 2", -1.75, 2.75, 0, 1.75, 2.9], ["Santuário Nacional", 36, 27.2, -40, 32.5, 33.5]]).map(([txt, x, y, z, a, b]) => { const d = document.createElement("div"); d.className = "tag"; d.innerHTML = `<span>${txt}</span><i></i><b></b>`; $("tags").appendChild(d); return { d, p: new THREE.Vector3(x, y, z), a, b }; });

$("marca").href = import.meta.env.BASE_URL; $("voltar").href = import.meta.env.BASE_URL + "#/?ir=passeio3d"; $("reservar").href = import.meta.env.BASE_URL + "#/reserva?unidade=" + CASA;
$("rever").addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: "auto" }); });

let R = null, casa, hemi, sol, ceu, imagem;
const celular = matchMedia("(max-width: 820px), (pointer: coarse)").matches;
const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, 0.08, 230);
try {
  R = new THREE.WebGLRenderer({ canvas: $("cena"), antialias: false, powerPreference: "high-performance" });
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;
  casa = (CASA === 1 ? recanto1 : recanto2)(celular); ceu = criarCeu(); cena.add(casa.grupo, ceu.malha); cena.environment = criarReflexo(R);
  hemi = new THREE.HemisphereLight(0xcfd9ff, 0xa08a78, 0.6); sol = new THREE.DirectionalLight(0xffcfa0, 3.4);
  sol.position.set(...(CASA === 1 ? [7, 15, -2] : [-9, 15, 14])); sol.target.position.set(0, CASA === 1 ? 0 : 4, CASA === 1 ? -8 : 0); sol.castShadow = true; sol.shadow.mapSize.setScalar(celular ? 2048 : 4096); sol.shadow.autoUpdate = false; sol.shadow.needsUpdate = true;
  Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.025;
  cena.add(hemi, sol, sol.target); imagem = criarImagem(R, cena, camera, celular);
} catch (e) {
  // sem WebGL: a foto real da entrada ocupa o lugar da maquete
  if (import.meta.env.DEV) console.error(e);
  R = null; document.body.classList.add("sem3d"); $("palco").style.background = `center/cover url("${CASA === 1 ? r1entrada : fachada}")`;
}

function medir() {
  const W = innerWidth, H = innerHeight; camera.aspect = W / H;
  if (R) imagem.tamanho(W, H);
  sujo = true;
}

// botão que compara a maquete com a foto real do mesmo lugar
let fotoAtual = null;
function mostrarFoto(on) {
  if (on) $("real").src = fotoAtual;
  $("real").classList.toggle("on", on); $("verFoto").textContent = on ? "Voltar ao 3D" : "Ver foto real"; $("verFoto").setAttribute("aria-pressed", on); sujo = true;
}
$("verFoto").addEventListener("click", () => mostrarFoto(!$("real").classList.contains("on")));

// dentro de casa o piso claro devolve luz para o teto; na rua, o calçamento devolve bem menos
const chaoRua = new THREE.Color(0xa08a78), chaoCasa = new THREE.Color(0xf4ebe0);
// espelhos: cada um guarda uma imagem do próprio cômodo, feita quando a câmera chega perto (e refeita uma vez, já ao lado)
const espelhos = [], olho = new THREE.Vector3();
if (R) casa.grupo.traverse((m) => { if (m.material?.userData?.espelho) { const alvo = new THREE.WebGLCubeRenderTarget(celular ? 256 : 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), caixa = new THREE.Box3().setFromObject(m), c = caixa.getCenter(new THREE.Vector3()), longe = caixa.max.y - caixa.min.y > 0.6 ? 2.6 : 0.8; // distância estimada até a parede em frente
  m.material.onBeforeCompile = (p) => { p.uniforms.uMeio = { value: c }; p.uniforms.uLonge = { value: longe }; p.vertexShader = p.vertexShader.replace("void main() {", "uniform vec3 uMeio; uniform float uLonge;\nvoid main() {").replace("#include <envmap_vertex>", "#include <envmap_vertex>\n#ifdef USE_ENVMAP\n vReflect = worldPosition.xyz - uMeio + vReflect * uLonge / max(0.05, dot(vReflect, worldNormal));\n#endif"); };
  m.material.envMap = alvo.texture; m.material.needsUpdate = true; const cubo = new THREE.CubeCamera(0.03, 60, alvo); cubo.position.copy(c); espelhos.push({ m, c, cubo, feito: 0 }); } });
function refletir() {
  espelhos.forEach((e) => {
    const d = olho.copy(camera.position).sub(e.c).length(), etapa = d < 1.7 ? 2 : d < 4.2 ? 1 : 0; if (etapa <= e.feito) return;
    e.feito = etapa; e.m.visible = false; e.cubo.update(R, cena); e.m.visible = true;
  });
}
const v = new THREE.Vector3(); let sujo = true, atual = null;
function render(t, desenhar = true) {
  const final = t >= K, u = final ? 1e3 : passeio.momento(t), retrato = camera.aspect < 0.8, noite = final ? 1 : 0;
  // na volta à entrada a imagem escurece e clareia, para não haver um corte seco
  const escuro = lim(Math.abs(t - K) / 0.4);
  if (R) {
    const c = final ? fim.camera(t - K) : passeio.camera(t), aberta = CASA === 2 && (u < 1.8 || final), nasRuas = c[2] > (CASA === 1 ? 11 : 8);
    if (retrato && aberta) { const k = u < 1.8 ? 1 - rampa(u, 0.8, 1.8) : 1; c[2] += 4 * k; c[3] += (0 - c[3]) * k; c[4] += 1.6 * k; c[0] *= 1 - 0.6 * k; }
    if (retrato && CASA === 1 && (u < 1.6 || final)) { const k = final ? 1 : 1 - rampa(u, 0.5, 1.6); c[0] += 1.2 * k; c[2] += 1.6 * k; c[3] += 2.3 * k; c[4] += 0.5 * k; }
    camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]);
    const base = retrato ? 66 : camera.aspect < 1.25 ? 54 : 45, dentro = CASA === 1 ? (final ? 0 : rampa(u, 0.9, 2.2)) : final ? 0 : rampa(u, 2.6, 3.6) * (1 - rampa(u, 32.0, 32.7));
    camera.fov = base + (Math.max(base, retrato ? 78 : 64) - base) * dentro; camera.updateProjectionMatrix();
    ceu.noite(noite); sol.intensity = 3.4 - 3.1 * noite; sol.color.set(noite ? 0x8fa6e0 : 0xffcfa0); hemi.intensity = 0.75 - 0.5 * noite - 0.06 * dentro; hemi.groundColor.copy(chaoRua).lerp(chaoCasa, dentro); cena.environmentIntensity = (0.5 - 0.1 * dentro) * (1 - 0.65 * noite);
    if (casa.iluminar(c[0], c[1], c[2])) R.shadowMap.needsUpdate = true;
    casa.bairro.frente.visible = !nasRuas;
    if (CASA === 1) { casa.abrir(final ? 0 : rampa(u, 1.75, 2.35)); if (casa.abrirPortao(final ? 0 : rampa(u, 0.75, 1.5))) sol.shadow.needsUpdate = R.shadowMap.needsUpdate = true; casa.noite(noite); casa.bairro.g.visible = u < 4.6 || final; if (u > 4.6) casa.bairro.frente.visible = false; }
    else {
      casa.abrir(final || u > 16 ? 0 : rampa(u, 2.6, 3.4)); casa.noite(noite);
      // só os andares que podem aparecer; ao refazer a sombra do sol, a casa inteira entra
      const fora = u < 3.4 || final, [a1, a2, a3] = casa.andar, tudo = sol.shadow.needsUpdate;
      a1.visible = tudo || fora || u < 15.9; a2.visible = tudo || fora || (u > 13.4 && u < 26.4); a3.visible = tudo || fora || u > 15; casa.vista.visible = u > 24.8 && !final;
    }
    if (desenhar) { refletir(); imagem.desenhar(escuro); }
  }
  TAGS.forEach((g) => {
    const on = R && u > g.a && u < g.b; g.d.classList.toggle("on", !!on);
    if (on) { v.copy(g.p).project(camera); const m = g.d.offsetWidth / 2 + 10; g.d.style.transform = `translate(${lim((v.x + 1) / 2 * innerWidth, m, innerWidth - m)}px,${(1 - v.y) / 2 * innerHeight}px) translate(-50%,-100%)`; }
  });
  const h = 1 - rampa(u, 0.9, 1.7); $("hero").style.opacity = h; $("hero").style.visibility = h ? "visible" : "hidden"; $("hero").style.transform = `translateY(${(h - 1) * 30}px)`;
  const trecho = final ? [0, TRECHOS[0][1]] : [...TRECHOS].reverse().find((x) => u >= x[0]);
  $("tipo").textContent = $("real").classList.contains("on") ? trecho[3] || "Foto real" : R ? "Maquete 3D, medidas estimadas" : "Foto real";
  $("lCasa").textContent = `Recanto Camargo ${CASA}`; $("lNome").textContent = trecho[1];
  const real = trecho[2]; $("verFoto").classList.toggle("on", !!real); if (real !== fotoAtual) { fotoAtual = real; mostrarFoto(false); }
  $("legenda").style.opacity = u > 1.6 && !final ? 1 : 0;
  $("final").classList.toggle("on", t > K + 0.8); $("barra").firstElementChild.style.transform = `scaleX(${t / T})`;
}
let antes = 0, lentos = 0;
const alvoRolagem = () => lim(scrollY / ((document.documentElement.scrollHeight - innerHeight) * 0.97)) * T;
function quadro(agora = 0) {
  const dt = Math.min(0.25, (agora - antes) / 1000); antes = agora;
  const alvo = alvoRolagem();
  const novo = atual === null || reduzir || Math.abs(alvo - atual) < 0.0008 ? alvo : atual + (alvo - atual) * (1 - Math.exp(-5.3 * dt));
  if (novo !== atual || sujo) {
    // se o aparelho não acompanha durante a rolagem, baixa a qualidade um degrau
    lentos = dt > 0.045 && dt < 0.2 && !document.hidden ? lentos + 1 : Math.max(0, lentos - 0.5); if (lentos > 24 && R) { lentos = 0; imagem.piorar(); }
    atual = novo; sujo = false; render(atual);
  }
  requestAnimationFrame(quadro);
}
if (import.meta.env.DEV) Object.assign(window, { irPara: (u) => scrollTo(0, (passeio.tempo(u) / T) * (document.documentElement.scrollHeight - innerHeight) * 0.97), passeio3d: { passeio, K, T, get imagem() { return imagem; }, R, cena, camera }, medirCena: (u) => { const t = passeio.tempo(u), g = R.getContext(), px = new Uint8Array(4), a = performance.now(); for (let i = 0; i < 20; i++) { render(t + i * 1e-4); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } return (performance.now() - a) / 20; } });
addEventListener("resize", medir); medir();
// a capa só sai depois que o primeiro quadro da maquete está pronto
if (R) { render(alvoRolagem(), false); await Promise.all([imagem.preparar(), pintarTexturas()]); }
requestAnimationFrame((t) => { quadro(t); requestAnimationFrame(() => document.body.classList.add("pronto")); });
}
