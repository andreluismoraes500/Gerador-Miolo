// Números e Traçados — capa, páginas 0–9 (cubra, escreva, conte, traçados, pinte),
// quantidade 0–9, sequências e certificado.
import { CapaMundo } from "../components/layouts/caligrafia/Silabas";
import {
  NumeroTracadoPage, NumeroQuantidadePage, SequenciaPage, AntesDepoisPage,
  OrdemCrescentePage, LiguePontosPage, CertificadoPage,
} from "../components/layouts/caligrafia/Numeros";
import { tl } from "../i18n";

const N = Array.from({ length: 10 }, (_, i) => i);
const capa = (rest) => <CapaMundo chip={tl("Atividades de Caligrafia")} linha1={tl("Números")} linha2={tl("Traçados")} destaque emojis={["1", "2", "3"].map((n, i) => <b key={n} style={{ color: ["#38bdf8", "#84cc16", "#fb7185"][i] }}>{n}</b>)} {...rest} />;

export default {
  nome: tl("Números e Traçados"),
  layout: (props) => {
    const { printing, ...rest } = props;
    if (!printing) return capa(rest);
    const extras = [SequenciaPage, AntesDepoisPage, OrdemCrescentePage, LiguePontosPage];
    return (
      <div className="print-container">
        <div className="page-break">{capa(rest)}</div>
        {N.map((n) => <div key={`a${n}`} className="page-break"><NumeroTracadoPage numero={n} {...rest} /></div>)}
        {N.map((n) => <div key={`b${n}`} className="page-break"><NumeroQuantidadePage numero={n} {...rest} /></div>)}
        {extras.map((P, i) => <div key={i} className="page-break"><P {...rest} /></div>)}
        <div className="page-break"><CertificadoPage {...rest} /></div>
      </div>
    );
  },
};
