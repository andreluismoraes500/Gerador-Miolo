// Matemática por níveis — operações em trilhas (adição, subtração, multiplicação, divisão,
// frações, números e mistas). Opções no painel "Matemática por níveis" (lib/configMatematica).
import MatPagina from "../components/layouts/MatematicaLayout";
import { matCfg, montarFolhas } from "../lib/configMatematica";

export default {
  nome: "Matemática por Níveis",
  layout: (props) => {
    const { printing, ...rest } = props;
    const cfg = matCfg.get();
    const folhas = montarFolhas(cfg);
    const mostrar = printing ? folhas : folhas.slice(0, 3);
    return (
      <div className={printing ? "print-container" : "flex flex-col gap-6"}>
        {mostrar.map((item, i) => (
          <div key={i} className={printing ? "page-break" : undefined}><MatPagina item={item} cfg={cfg} {...rest} /></div>
        ))}
        {!printing && folhas.length > 3 && <p className="text-center text-xs text-gray-500">Mostrando 3 de {folhas.length} páginas; o arquivo completo terá todas.</p>}
      </div>
    );
  },
};
