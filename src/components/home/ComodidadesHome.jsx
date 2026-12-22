import { comodidadesGrupos, destaquesComodidades } from "../../data/conteudoSite";
import { usePreferencias } from "../../hooks/usePreferencias";

function ComodidadesHome() {
  const { t } = usePreferencias();
  return (
    <section className="rc-faixa rc-faixa-suave">
      <div className="rc-wrap">
        <div className="rc-rv">
          <span className="rc-eyebrow">{t("Comodidades")}</span>
          <h2>{t("Tudo o que você precisa.")}</h2>
        </div>
        <ul className="rc-am-destaques rc-rv">
          {destaquesComodidades.map((d) => (
            <li key={d.texto}>
              <i className={`bi ${d.icone}`} aria-hidden="true" />
              {t(d.texto)}
            </li>
          ))}
        </ul>
        <div className="rc-am rc-am-home">
          {comodidadesGrupos.map((g, i) => (
            <div className={`rc-g rc-g-${g.id} rc-rv`} style={{ "--i": i }} key={g.id}>
              <h3>
                <i className={`bi ${g.icone} rc-g-icone`} aria-hidden="true" />
                {t(g.titulo)}
              </h3>
              <ul>
                {g.itens.map((item) => (
                  <li key={item.texto}>
                    <i className={`bi ${item.icone}`} aria-hidden="true" />
                    {t(item.texto)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="rc-am-nota rc-rv">
          <span className="rc-am-nota-tit">
            <i className="bi bi-droplet-half" aria-hidden="true" />
            {t("Banheiros")}
          </span>
          <span className="rc-am-bn">
            <b>Recanto 1</b>
            {t("1 banheiro")}
          </span>
          <span className="rc-am-bn">
            <b>Recanto 2</b>
            {t("2 banheiros com chuveiro e 2 lavabos")}
          </span>
        </div>
      </div>
    </section>
  );
}

export default ComodidadesHome;
