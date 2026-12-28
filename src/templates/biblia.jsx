// Bíblia: estudo e leitura (versões simplificada e completa). Ordem e quantidade vêm de lib/configBiblia.
import { PaginaBiblia } from "../components/layouts/BibliaLayout";
import { bibliaCfg, montarPaginasBiblia } from "../lib/configBiblia";
import { tl } from "../i18n";

const AMOSTRA = 12;

function Documento(props) {
  const { printing, ...rest } = props;
  const cfg = bibliaCfg.useStore(); // re-renderiza ao mudar as opções
  const paginas = montarPaginasBiblia(cfg);
  if (!printing) {
    const vistos = new Set();
    const amostra = [];
    paginas.forEach((it, i) => {
      const chave = it.tipo === "plano365" ? `${it.tipo}${it.parte}` : it.tipo === "capitulos" ? `${it.tipo}${it.parte > 1}` : it.tipo;
      if (!vistos.has(chave) && amostra.length < AMOSTRA) { vistos.add(chave); amostra.push([it, i]); }
    });
    return (
      <div className="flex flex-col gap-6">
        {amostra.map(([it, i]) => <PaginaBiblia key={i} item={it} idx={i} {...rest} />)}
        <p className="text-center text-xs text-gray-500">{tl("Amostra de {0} tipos de página. O arquivo completo terá {1} páginas.", { 0: amostra.length, 1: paginas.length })}</p>
      </div>
    );
  }
  return (
    <div className="print-container">
      {paginas.map((it, i) => <div key={i} className="page-break"><PaginaBiblia item={it} idx={i} {...rest} /></div>)}
    </div>
  );
}

export default { nome: tl("Bíblia: estudo e leitura"), layout: (props) => <Documento {...props} /> };
