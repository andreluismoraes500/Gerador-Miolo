// Mockup reutilizável: <PlannerNoiva titulo="…" subtitulo="…" corCapa="#f6efe4" corEspiral="rose-gold" tema="carvalho" />
// tema: "carvalho" | "marmore" | "linho" | "estudio" | "escritorio". corEspiral: silver/gold/rose-gold/black/bronze ou hex.
import { forwardRef } from "react";
import CenaMockup from "./CenaMockup";
import { PRESETS_CENA } from "../../lib/cenas";
import { tl } from "../../i18n";

const TEMAS = { carvalho: "madeira", marmore: "marmore", linho: "noiva", estudio: "catalogo", escritorio: "office" };

const PlannerNoiva = forwardRef(function PlannerNoiva({ titulo = tl("Planner da Noiva"), subtitulo = "2026", corCapa = "#f6efe4", corDestaque = "#c4788a", corEspiral = "gold", tipo = "spiral", aneis = 22, tema = "carvalho", capaUrl = null, className = "" }, ref) {
  const cena = PRESETS_CENA.find((p) => p.id === (TEMAS[tema] || tema)) || PRESETS_CENA[1];
  return (
    <div className={className}>
      <CenaMockup ref={ref} cena={cena} capaUrl={capaUrl} titulo={titulo} subtitulo={subtitulo} corCapa={corCapa} corDestaque={corDestaque} tipo={tipo} metal={corEspiral} aneis={aneis} />
    </div>
  );
});
export default PlannerNoiva;
