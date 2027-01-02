// Caligrafia para adultos — capa, guia, aquecimento, alfabeto, palavras, frases,
// meses/dias, nome e assinatura, pautas (inclinada e livre), carta e progresso de 30 dias.
import {
  AdCapa, AdGuia, AdAquecimento, AdAlfabeto, AdPalavras, PALAVRAS_ADULTO, AdFrases, FRASES_ADULTO,
  AdMeses, AdDiasNumeros, AdNome, AdPautaLivre, AdProgresso,
} from "../components/layouts/caligrafia/Adulto";
import { tl } from "../i18n";

function chunk(a, n) { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; }
const FRASES = chunk(FRASES_ADULTO, 4);

function paginas(r) {
  const p = [];
  const add = (key, el) => p.push({ key, el });
  add("capa", <AdCapa {...r} />);
  add("guia", <AdGuia {...r} />);
  [0, 1].forEach((i) => add(`aq${i}`, <AdAquecimento parte={i} {...r} />));
  [0, 1, 2].forEach((i) => add(`min${i}`, <AdAlfabeto parte={i} {...r} />));
  [0, 1, 2].forEach((i) => add(`mai${i}`, <AdAlfabeto maiusculas parte={i} {...r} />));
  PALAVRAS_ADULTO.forEach((g, i) => add(`pal${i}`, <AdPalavras grupo={g} {...r} />));
  FRASES.forEach((f, i) => add(`fr${i}`, <AdFrases frases={f} parte={i} total={FRASES.length} {...r} />));
  add("meses", <AdMeses {...r} />);
  add("dias", <AdDiasNumeros {...r} />);
  add("nome", <AdNome {...r} />);
  add("incl", <AdPautaLivre titulo={tl("Pauta inclinada")} sub={tl("Guia de inclinação para manter a letra uniforme")} inclinada {...r} />);
  add("carta", <AdPautaLivre titulo={tl("Carta para mim")} sub={tl("Escrita livre")} prompt={tl("Escreva como você está hoje e o que deseja para os próximos meses.")} {...r} />);
  add("livre", <AdPautaLivre titulo={tl("Pauta livre")} sub={tl("Pratique como quiser")} {...r} />);
  add("prog", <AdProgresso {...r} />);
  return p;
}

export default {
  nome: tl("Caligrafia para Adultos"),
  layout: (props) => {
    const { printing, ...rest } = props;
    if (!printing) return <AdCapa {...rest} />;
    return (
      <div className="print-container">
        {paginas(rest).map(({ key, el }) => <div key={key} className="page-break">{el}</div>)}
      </div>
    );
  },
};
