import { useEffect } from "react";

// Tempo para a última etapa da cascata terminar (atraso + duração em home.css).
const FIM_CASCATA_MS = 1900;

// Revela ".rc-rv" ao entrar na tela. O efeito de cada um (subir, cortina, desfoque, cascata) fica no home.css.
// O conteúdo só fica oculto quando o JS está ativo, e aparece todo se o observador não responder.
export function useRevelar() {
  useEffect(() => {
    const raiz = document.documentElement;
    const elementos = [...document.querySelectorAll(".rc-rv")];
    const revelarTodos = () => elementos.forEach((el) => el.classList.add("rc-on"));

    if (!("IntersectionObserver" in window)) {
      revelarTodos();
      return undefined;
    }

    raiz.classList.add("rc-js");
    const temporizadores = [setTimeout(revelarTodos, 2500)];
    const [fallback] = temporizadores;

    const observador = new IntersectionObserver(
      (entradas) => {
        // O observador respondeu: o fallback não pode revelar o que ainda está fora da tela.
        clearTimeout(fallback);
        entradas.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          target.classList.add("rc-on");
          observador.unobserve(target);
          // Encerrada a cascata, itens trocados por filtro ou aba entram sem animação.
          if (target.classList.contains("rc-cascata")) {
            temporizadores.push(setTimeout(() => target.classList.add("rc-fim"), FIM_CASCATA_MS));
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    elementos.forEach((el) => observador.observe(el));

    return () => {
      observador.disconnect();
      temporizadores.forEach(clearTimeout);
      raiz.classList.remove("rc-js");
    };
  }, []);
}
