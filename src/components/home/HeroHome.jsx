import PropTypes from "prop-types";
import { usePreferencias } from "../../hooks/usePreferencias";
import { fotosHero } from "../../data/conteudoSite";
import BuscaDisponibilidade from "./BuscaDisponibilidade";
import LinkAncora from "./LinkAncora";

function HeroHome({ consulta }) {
  const { t } = usePreferencias();
  return (
    <div id="topo" className="rc-hero">
      <div className="rc-hero-img">
        <img className="rc-hero-foco" src={fotosHero.src} alt={t(fotosHero.alt)} fetchpriority="high" decoding="async" />
        <div className="rc-hero-copy">
          <h1 className="rc-entra">{t("Sua casa em Aparecida.")}</h1>
          <p className="rc-sub rc-entra" style={{ "--i": 1 }}>{t("Conforto para toda a família a poucos minutos da Basílica Nacional.")}</p>
          <div className="rc-hero-cta rc-entra" style={{ "--i": 2 }}>
            <LinkAncora para="reservar" className="rc-btn rc-btn-primary rc-btn-brilho">{t("Consultar disponibilidade")}</LinkAncora>
            <LinkAncora para="hospedagens" className="rc-btn rc-btn-ghost">{t("Conhecer as hospedagens")}</LinkAncora>
          </div>
          <span className="rc-pin rc-entra" style={{ "--i": 3 }}>
            <i className="bi bi-geo-alt-fill" aria-hidden="true" /> {t("Aparecida, SP • A cerca de 5 minutos da Basílica")}
          </span>
        </div>
      </div>
      <BuscaDisponibilidade origem="hero" {...consulta} rotuloBotao={t("Consultar disponibilidade")} />
    </div>
  );
}

HeroHome.propTypes = {
  consulta: PropTypes.object.isRequired,
};

export default HeroHome;
