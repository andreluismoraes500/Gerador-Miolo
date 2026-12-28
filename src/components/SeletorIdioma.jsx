// Botão de idioma/país no cabeçalho. "Automático" segue o idioma do navegador.
import { useEffect, useRef, useState } from "react";
import { MdLanguage, MdCheck } from "react-icons/md";
import { PAIS, PAISES, CFG, idiomaCfg, trocarIdioma, tl } from "../i18n";

const ROTULO = { pt: tl("Português"), en: "English", es: "Español" };

export default function SeletorIdioma() {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef(null);
  const { escolha } = idiomaCfg.useStore();
  useEffect(() => {
    const fora = (e) => { if (raiz.current && !raiz.current.contains(e.target)) setAberto(false); };
    const esc = (e) => { if (e.key === "Escape") setAberto(false); };
    document.addEventListener("pointerdown", fora); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", fora); document.removeEventListener("keydown", esc); };
  }, []);
  const grupos = ["pt", "en", "es"].map((l) => [l, Object.entries(PAISES).filter(([, v]) => v.lang === l)]);
  const item = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-left text-[#24344D] hover:bg-[#EFE4C8]";
  return (
    <div ref={raiz} className="relative shrink-0">
      <button type="button" aria-haspopup="dialog" aria-expanded={aberto} onClick={() => setAberto(!aberto)} title={tl("Idioma e país")}
        className="flex items-center gap-1.5 h-10 px-3 rounded-lg border border-[#D8CBA8] bg-[#F1EADB] text-[#24344D] text-xs font-semibold hover:border-[#24344D]">
        <MdLanguage className="w-[18px] h-[18px]" /><span>{CFG.locale.split("-")[0].toUpperCase()}</span>
      </button>
      {aberto && (
        <div role="dialog" aria-label={tl("Idioma e país")} className="absolute right-0 top-full mt-2 z-50 w-[250px] max-w-[88vw] max-h-[75vh] overflow-y-auto rounded-2xl border border-[#D8CBA8] bg-[#FBF8F1] p-2 shadow-xl">
          <button type="button" className={item} onClick={() => trocarIdioma("auto")} aria-pressed={escolha === "auto"}>
            {tl("Automático (idioma do navegador)")}{escolha === "auto" && <MdCheck className="ml-auto h-4 w-4" />}
          </button>
          {grupos.map(([l, lista]) => (
            <div key={l}>
              <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8B6A1F]">{ROTULO[l]}</div>
              {lista.map(([cod, v]) => (
                <button key={cod} type="button" className={item} onClick={() => trocarIdioma(cod)} aria-pressed={escolha === cod}>
                  {v.nome}<span className="text-[10px] font-normal text-[#6B6458]">{v.locale}</span>
                  {(escolha === cod || (escolha === "auto" && PAIS === cod)) && <MdCheck className="ml-auto h-4 w-4" />}
                </button>))}
            </div>))}
          <p className="px-3 pt-2 text-[10px] text-[#6B6458] leading-snug">{tl("O país define o idioma, o papel (A4 ou Letter), o primeiro dia da semana e os feriados dos PDFs.")}</p>
        </div>
      )}
    </div>
  );
}
