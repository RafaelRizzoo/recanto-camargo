import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";

const DURACAO_MS = 1400;

// Conta de zero até o valor quando entra na tela. Valores não numéricos (ex.: "+") ficam parados.
function ContadorNumero({ valor }) {
  const ref = useRef(null);
  const [exibido, setExibido] = useState(valor);

  useEffect(() => {
    setExibido(valor);
    const alvo = Number(valor);
    const reduzir = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!Number.isFinite(alvo) || reduzir || !("IntersectionObserver" in window)) return undefined;

    let quadro = 0;
    let inicio = null;
    const contar = (agora) => {
      inicio ??= agora;
      const p = Math.min((agora - inicio) / DURACAO_MS, 1);
      setExibido(String(Math.round(alvo * (1 - (1 - p) ** 3))));
      if (p < 1) quadro = requestAnimationFrame(contar);
    };

    const observador = new IntersectionObserver((entradas) => {
      if (!entradas.some((e) => e.isIntersecting)) return;
      observador.disconnect();
      quadro = requestAnimationFrame(contar);
    });
    setExibido("0");
    observador.observe(ref.current);

    return () => {
      observador.disconnect();
      cancelAnimationFrame(quadro);
    };
  }, [valor]);

  return <b ref={ref} aria-hidden="true">{exibido}</b>;
}

ContadorNumero.propTypes = {
  valor: PropTypes.string.isRequired,
};

export default ContadorNumero;
