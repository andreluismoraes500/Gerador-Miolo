// Sílabas e Palavras — capa, 20 consonantes (B a Z) e 6 folhas de leitura.
import { CapaMundo, SilabaPage, LeituraPage, CONSOANTES, LEITURAS } from "../components/layouts/caligrafia/Silabas";
import { tl } from "../i18n";

const capa = (rest) => <CapaMundo chip={tl("Atividades de Caligrafia")} linha1={tl("Sílabas")} linha2={tl("Palavras")} emojis={["🅱️", "📖", "🏠"]} {...rest} />;

export default {
  nome: tl("Sílabas e Palavras"),
  layout: (props) => {
    const { printing, ...rest } = props;
    if (!printing) return capa(rest);
    return (
      <div className="print-container">
        <div className="page-break">{capa(rest)}</div>
        {CONSOANTES.map((item) => <div key={item.c} className="page-break"><SilabaPage item={item} {...rest} /></div>)}
        {LEITURAS.map((item) => <div key={item.titulo} className="page-break"><LeituraPage item={item} {...rest} /></div>)}
      </div>
    );
  },
};
