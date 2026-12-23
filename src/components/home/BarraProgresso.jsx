import { useEffect, useRef } from "react";

// Barra fina de progresso de leitura. Atualiza o estilo direto no elemento para não renderizar a cada rolagem.
function BarraProgresso() {
  const ref = useRef(null);

  useEffect(() => {
    let quadro = 0;
    const atualizar = () => {
      quadro = 0;
      const { scrollHeight, clientHeight } = document.documentElement;
      const total = scrollHeight - clientHeight;
      const p = total > 0 ? Math.min(Math.max(window.scrollY / total, 0), 1) : 0;
      if (ref.current) ref.current.style.transform = `scaleX(${p})`;
    };
    const agendar = () => {
      quadro ||= requestAnimationFrame(atualizar);
    };

    agendar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    return () => {
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
      cancelAnimationFrame(quadro);
    };
  }, []);

  return (
    <div className="rc-progresso" aria-hidden="true">
      <span ref={ref} />
    </div>
  );
}

export default BarraProgresso;
