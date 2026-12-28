// Botão de paleta no cabeçalho: abre a lista de temas com uma amostra de cada um.
import { useEffect, useRef, useState } from "react";
import { MdPalette, MdCheck, MdBrightnessAuto } from "react-icons/md";
import { TEMAS, useTema } from "../lib/tema";
import { tl } from "../i18n";

export default function SeletorTema() {
  const [escolha, trocar] = useTema();
  const [aberto, setAberto] = useState(false);
  const raiz = useRef(null);
  useEffect(() => {
    const fora = (e) => { if (raiz.current && !raiz.current.contains(e.target)) setAberto(false); };
    const esc = (e) => { if (e.key === "Escape") setAberto(false); };
    document.addEventListener("pointerdown", fora); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", fora); document.removeEventListener("keydown", esc); };
  }, []);
  return (
    <div ref={raiz} className="relative shrink-0">
      <button type="button" aria-haspopup="dialog" aria-expanded={aberto} onClick={() => setAberto(!aberto)} title={tl("Trocar o tema")}
        className="flex items-center gap-2 h-10 px-3 rounded-lg border border-[#D8CBA8] bg-[#F1EADB] text-[#24344D] text-xs font-semibold hover:border-[#24344D]">
        <MdPalette className="w-[18px] h-[18px]" /><span className="hidden 2xl:inline">{tl("Tema")}</span>
      </button>
      {aberto && (
        <div role="dialog" aria-label={tl("Escolher tema")} className="absolute right-0 top-full mt-2 z-50 w-[300px] max-w-[88vw] rounded-2xl border border-[#D8CBA8] bg-[#FBF8F1] p-3 shadow-2xl">
          <div className="px-1 pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8B6A1F]">{tl("Aparência")}</div>
          <div className="grid grid-cols-2 gap-2">
            {TEMAS.map((t) => {
              const on = escolha === t.id;
              return (
                <button key={t.id} type="button" onClick={() => trocar(t.id)} aria-pressed={on}
                  className={`group relative flex flex-col gap-2 rounded-xl border-2 p-2 text-left ${on ? "border-[#24344D]" : "border-[#E8DFC8] hover:border-[#B8933D]"}`}>
                  <span className="relative block h-12 w-full overflow-hidden rounded-lg border border-black/10" style={{ background: t.cores[0] }}>
                    <span className="absolute left-2 top-2 h-2 w-10 rounded-full" style={{ background: t.cores[1] }} />
                    <span className="absolute left-2 top-5 h-1.5 w-16 rounded-full opacity-50" style={{ background: t.cores[1] }} />
                    <span className="absolute left-2 bottom-1.5 h-3 w-7 rounded-md" style={{ background: t.cores[2] }} />
                    <span className="absolute right-2 bottom-1.5 h-4 w-4 rounded-full" style={{ background: t.cores[1] }} />
                  </span>
                  <span className="flex items-center justify-between gap-1">
                    <span><span className="block text-xs font-bold text-[#24344D]">{t.nome}</span><span className="block text-[10px] text-[#6B6458]">{t.dica}</span></span>
                    {on && <span className="grid h-5 w-5 place-items-center rounded-full bg-[#24344D] text-[#F6F1E7]"><MdCheck className="h-3.5 w-3.5" /></span>}
                  </span>
                </button>
              );
            })}
          </div>
          <button type="button" onClick={() => trocar("auto")} aria-pressed={escolha === "auto"}
            className={`mt-2 flex w-full items-center gap-2 rounded-xl border-2 px-3 py-2 text-xs font-semibold text-[#24344D] ${escolha === "auto" ? "border-[#24344D]" : "border-[#E8DFC8] hover:border-[#B8933D]"}`}>
            <MdBrightnessAuto className="h-4 w-4" />{" "}{tl("Automático (segue o seu dispositivo)")}{escolha === "auto" && <MdCheck className="ml-auto h-4 w-4" />}
          </button>
        </div>
      )}
    </div>
  );
}
