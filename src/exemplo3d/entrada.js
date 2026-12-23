// A capa (imagem da casa) aparece primeiro; a maquete só começa a ser montada depois que ela está na tela.
import { iniciar } from "./casas.js";

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
abrir();
async function abrir() {
  await Promise.race([document.querySelector("#capa img").decode().catch(() => {}), espera(1500)]);
  await Promise.race([new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), espera(300)]);
  iniciar();
}
