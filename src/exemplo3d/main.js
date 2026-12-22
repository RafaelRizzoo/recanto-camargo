// Exemplo isolado: passeio 3D pelos dois recantos, só com as fotos reais do site.
// Cada foto é um plano num espaço 3D (CSS perspective); a rolagem move a câmera pelo corredor.
import R1Frente from "../assets/img/comodos/Frente.webp";
import R1Sala from "../assets/img/comodos/Sala.webp";
import R1Cozinha from "../assets/img/comodos/Cozinha.webp";
import R1Q1 from "../assets/img/comodos/QuartoUm.webp";
import R1Q2 from "../assets/img/comodos/QuartoDois.webp";
import R1Banheiro from "../assets/img/comodos/Banheiro.webp";
import R1Jardim from "../assets/img/comodos/JardimInverno.webp";
import R1Churras from "../assets/img/comodos/Churrasqueira.webp";
import R2Fachada from "../assets/img/recanto2/fachada.webp";
import R2Sala from "../assets/img/recanto2/sala.webp";
import R2Estar from "../assets/img/recanto2/estar.webp";
import R2Cozinha from "../assets/img/recanto2/cozinha.webp";
import R2Escada from "../assets/img/recanto2/escada.webp";
import R2Q1 from "../assets/img/recanto2/quarto1.webp";
import R2Q2 from "../assets/img/recanto2/quarto2.webp";
import R2Banheiro from "../assets/img/recanto2/banheiro.webp";
import R2Varanda from "../assets/img/recanto2/varanda.webp";
import R2Gourmet from "../assets/img/recanto2/gourmet.webp";

const COR = { 1: "#FF751F", 2: "#4f8cff" };
const NOME = { 1: "Recanto Camargo 1", 2: "Recanto Camargo 2" };
const cenas = [
  [1, "Entrada", R1Frente], [1, "Sala de estar", R1Sala], [1, "Cozinha", R1Cozinha],
  [1, "Quarto 1", R1Q1], [1, "Quarto 2", R1Q2], [1, "Banheiro", R1Banheiro],
  [1, "Jardim de inverno", R1Jardim], [1, "Área da churrasqueira", R1Churras],
  [2, "Fachada", R2Fachada], [2, "Sala", R2Sala], [2, "Estar", R2Estar],
  [2, "Cozinha", R2Cozinha], [2, "Escada", R2Escada], [2, "Quarto 1", R2Q1],
  [2, "Quarto 2", R2Q2], [2, "Banheiro", R2Banheiro], [2, "Varanda", R2Varanda],
  [2, "Área gourmet", R2Gourmet],
].map(([rec, nome, src]) => ({ rec, nome, src }));
const N = cenas.length;

const $ = (id) => document.getElementById(id);
const palco = $("palco"), mundo = $("mundo"), hero = $("hero"), fim = $("final");
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
$("linkReserva").href = import.meta.env.BASE_URL + "#/reserva";
$("marca").href = import.meta.env.BASE_URL;
$("linkTopo").addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: reduzir ? "auto" : "smooth" }); });

// --- planos
let LARG = 0, ALT = 0, PASSO = 0, DESLOC = 0;
const planos = cenas.map((c) => {
  const f = document.createElement("figure");
  f.className = "plano";
  f.innerHTML = `<img alt="${NOME[c.rec]}: ${c.nome}" src="${c.src}" draggable="false"><figcaption><small>${NOME[c.rec]}</small>${c.nome}</figcaption>`;
  mundo.appendChild(f);
  return f;
});
const lado = (i) => (i % 2 ? 1 : -1);

function medir() {
  const W = innerWidth, H = innerHeight, estreito = W < 820;
  LARG = Math.min(W * (estreito ? 0.9 : 0.62), H * (estreito ? 0.5 : 0.62) * 16 / 9 * 1.1);
  ALT = LARG * 9 / 16;
  PASSO = 900;
  DESLOC = estreito ? 0 : W * 0.13;
  planos.forEach((p) => { p.style.width = LARG + "px"; p.style.height = ALT + "px"; p.style.marginLeft = -LARG / 2 + "px"; p.style.marginTop = -ALT / 2 + "px"; });
}

// --- trilho
const trilho = $("trilho");
const pontos = cenas.map((c, i) => {
  const b = document.createElement("button");
  b.className = (c.rec === 2 ? "r2" : "") + (i > 0 && c.rec !== cenas[i - 1].rec ? " sep" : "");
  b.innerHTML = `<span>${c.nome}</span>`;
  b.setAttribute("aria-label", `${NOME[c.rec]}: ${c.nome}`);
  b.addEventListener("click", () => irPara(i));
  trilho.appendChild(b);
  return b;
});

const LEAD = 1.25, TAIL = 1.0, TOTAL = N - 1 + LEAD + TAIL;
const max = () => document.documentElement.scrollHeight - innerHeight;
function irPara(i) {
  const prog = (i + LEAD) / TOTAL;
  scrollTo({ top: prog * max() * 0.96, behavior: reduzir ? "auto" : "smooth" });
}

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x) => x * x * (3 - 2 * x);
let alvo = 0, atual = 0, ultimoIdx = -1;

function render(tc) {
  const k = lim(Math.floor(tc), 0, N - 2), fr = lim(tc - k, 0, 1);
  const i0 = lim(k, 0, N - 1), i1 = lim(k + 1, 0, N - 1);
  const e = suave(lim(tc < 0 ? 0 : tc > N - 1 ? 1 : fr));
  const camX = tc <= 0 ? lado(0) * DESLOC : tc >= N - 1 ? lado(N - 1) * DESLOC : lado(i0) * DESLOC * (1 - e) + lado(i1) * DESLOC * e;
  const camY = Math.sin(tc * 1.3) * 10; // leve balanço de quem caminha
  mundo.style.transform = `translate3d(${-camX}px,${-camY}px,${tc * PASSO}px)`;

  planos.forEach((p, i) => {
    const d = i - tc; // >0 à frente da câmera
    let o;
    if (d < 0) o = lim(1 + d / 0.5);            // passou por nós: some
    else o = lim(1 - (d - 0.9) / 2.6);          // neblina com a distância
    if (i === 0 && tc < 0) o = Math.max(o * 0.9, 0);
    const prox = lim(Math.abs(d), 0, 1);
    const rot = -lado(i) * 16 * prox;
    p.style.opacity = o.toFixed(3);
    p.style.visibility = o <= 0.003 ? "hidden" : "visible";
    p.style.transform = `translate3d(${lado(i) * DESLOC}px,0,${-i * PASSO}px) rotateY(${rot}deg)`;
    p.lastElementChild.style.opacity = lim(1 - (Math.abs(d) - 0.25) / 0.35);
  });

  const idx = lim(Math.round(tc), 0, N - 1);
  const dentro = tc > -0.35 && tc < N - 1 + 0.35;
  if (idx !== ultimoIdx) {
    ultimoIdx = idx;
    const c = cenas[idx];
    palco.dataset.rec = c.rec;
    palco.style.setProperty("--acc", COR[c.rec]);
    $("selo").textContent = NOME[c.rec];
    $("cRec").textContent = NOME[c.rec];
    $("cNome").textContent = c.nome;
    const base = cenas.findIndex((x) => x.rec === c.rec), tot = cenas.filter((x) => x.rec === c.rec).length;
    $("cNum").textContent = `${String(idx - base + 1).padStart(2, "0")}/${String(tot).padStart(2, "0")}`;
    pontos.forEach((b, j) => b.classList.toggle("on", j === idx));
  }
  const hk = lim((tc + LEAD) / 0.75);
  hero.style.opacity = 1 - hk;
  hero.style.filter = `blur(${hk * 8}px)`;
  hero.style.transform = `translateY(${-hk * 30}px)`;
  hero.style.pointerEvents = hk > 0.5 ? "none" : "auto";
  const vis = dentro ? 1 : 0;
  ["selo", "contador", "trilho"].forEach((id) => { $(id).style.opacity = id === "selo" ? vis : vis; });
  fim.classList.toggle("on", tc > N - 1 + 0.4);
  if (tc > N - 1 + 0.4) $("selo").style.opacity = 0;
}

function quadro() {
  const m = max();
  alvo = lim(scrollY / (m * 0.96 || 1)) * TOTAL - LEAD;
  atual = reduzir || Math.abs(alvo - atual) < 0.0005 ? alvo : atual + (alvo - atual) * 0.085;
  render(atual);
  requestAnimationFrame(quadro);
}

medir();
addEventListener("resize", medir);
requestAnimationFrame(quadro);
