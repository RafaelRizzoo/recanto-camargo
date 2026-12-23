import { usePreferencias } from "../../hooks/usePreferencias";
import { passeios3d } from "../../data/conteudoSite";

// Cada passeio abre em página própria (passeio-recanto-N.html): aqui só entram as capas.
function PasseioHome() {
  const { t } = usePreferencias();
  return (
    <section id="passeio3d" className="rc-faixa rc-faixa-suave">
      <div className="rc-wrap">
        <div className="rc-rv">
          <span className="rc-eyebrow">{t("Passeio 3D")}</span>
          <h2 className="rc-cortina">{t("Ande pela casa antes de reservar.")}</h2>
          <p className="rc-lead">
            {t("Role a página e a câmera entra pela porta e passa por cada cômodo. São maquetes 3D feitas a partir das fotos, com medidas estimadas.")}
          </p>
        </div>

        <div className="rc-units">
          {passeios3d.map((p, i) => (
            <a
              className="rc-passeio rc-rv"
              style={{ "--i": i }}
              href={`${import.meta.env.BASE_URL}passeio-recanto-${p.id}.html`}
              key={p.id}
            >
              <img src={p.capa} alt={t(p.alt)} width="1280" height="800" loading="lazy" decoding="async" />
              <span className="rc-passeio-base">
                <span>
                  <strong>{p.nome}</strong>
                  <span className="rc-passeio-resumo">{t(p.resumo)}</span>
                </span>
                <span className="rc-btn rc-btn-light">{t("Começar o passeio")}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PasseioHome;
