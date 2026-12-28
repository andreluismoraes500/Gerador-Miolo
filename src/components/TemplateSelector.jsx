import { useEffect, useMemo, useRef, useState } from "react";
import { MdCheckCircle, MdSearch, MdStarOutline } from "react-icons/md";
import {
  TEMPLATE_MANIFEST,
  TEMPLATE_CATEGORIAS,
  getTemplatesPorCategoria,
} from "../templates/manifest";
import { staggerIn } from "../utils/gsapAnimations";
import MiniaturaModelo, { padraoDe, ROTULO_PADRAO, COR_CATEGORIA } from "./MiniaturaModelo";
import { tl } from "../i18n";

// Sugestões para quem está começando (aparecem no topo quando não há busca nem filtro).
const SUGESTOES = ["agendaAnual", "plannerDatado", "diario", "semanal", "mensalCompleto", "anualCompleto"];

export default function TemplateSelector({
  selected,
  onSelect,
  compact = false,
  grid = false,
}) {
  const gridRef = useRef(null);
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("todas");

  const grupos = useMemo(
    () =>
      getTemplatesPorCategoria(busca).filter(
        (g) => categoria === "todas" || g.id === categoria,
      ),
    [busca, categoria],
  );

  useEffect(() => {
    if (!grid) return;
    const tween = staggerIn(gridRef.current?.querySelectorAll("[data-tpl]"), {
      stagger: 0.02,
    });
    return () => tween?.kill();
  }, [grid, categoria]);

  if (grid) {
    const total = Object.keys(TEMPLATE_MANIFEST).length;
    const chip = (ativo) =>
      `px-3.5 py-2 rounded-full text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
        ativo
          ? "bg-[#24344D] text-[#F6F1E7] border-[#24344D] shadow-sm"
          : "bg-[#FBF8F1] text-[#6B6458] border-[#D8CBA8] hover:border-[#B8933D] hover:text-[#24344D]"
      }`;
    const contagem = (n, ativo) => (
      <span className={`text-[10px] px-1.5 rounded-full ${ativo ? "bg-white/20" : "bg-[#EFE4C8] text-[#8B6A1F]"}`}>{n}</span>
    );
    const mostraSugestoes = !busca.trim() && categoria === "todas";

    const Cartao = ({ chaveT, nome, categoriaId, grande }) => {
      const ativo = selected === chaveT;
      const cor = COR_CATEGORIA[categoriaId] || COR_CATEGORIA.agendas;
      const tipo = padraoDe(chaveT, categoriaId);
      return (
        <button
          key={chaveT}
          data-tpl
          onClick={() => onSelect(chaveT)}
          aria-pressed={ativo}
          className={`group relative text-left p-2.5 rounded-2xl border-2 transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24344D] ${
            ativo
              ? "border-[#24344D] bg-[#FBF8F1] shadow-[4px_4px_0_0_#24344D]"
              : "border-[#E3D8BC] bg-[#FBF8F1]/90 hover:border-[#B8933D] hover:shadow-md"
          }`}
        >
          <MiniaturaModelo tipo={tipo} categoria={categoriaId} tamanho={grande ? "lg" : "md"} />
          {ativo && (
            <span className="absolute top-4 right-4 w-6 h-6 rounded-full bg-[#24344D] text-[#F6F1E7] flex items-center justify-center shadow ring-2 ring-white" title={tl("Selecionado")}>
              <MdCheckCircle className="w-4 h-4" />
            </span>
          )}
          <div className="px-1.5 pt-2.5 pb-1">
            <div className="text-[13px] font-semibold text-[#2B2A28] leading-snug min-h-[2.5em]">{nome}</div>
            <span className="inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: cor.bg, color: cor.fg }}>
              {ROTULO_PADRAO[tipo]}
            </span>
          </div>
        </button>
      );
    };

    return (
      <div ref={gridRef} className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B6A1F]" />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder={tl("Buscar entre {0} modelos (ex.: diário, hábitos, receitas)…", { 0: total })}
              aria-label={tl("Buscar modelo")}
              className="w-full border border-[#D8CBA8] rounded-xl pl-10 pr-3 py-3 text-sm bg-[#FBF8F1] focus:ring-2 focus:ring-[#B8933D]/40 focus:border-[#B8933D] focus:outline-none transition"
            />
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label={tl("Categorias")}>
            <button role="tab" aria-selected={categoria === "todas"} onClick={() => setCategoria("todas")} className={chip(categoria === "todas")}>{tl("Todos {0}", { 0: contagem(total, categoria === "todas") })}</button>
            {TEMPLATE_CATEGORIAS.map((c) => {
              const n = Object.values(TEMPLATE_MANIFEST).filter((t) => t.categoria === c.id).length;
              return (
                <button key={c.id} role="tab" aria-selected={categoria === c.id} onClick={() => setCategoria(c.id)} className={chip(categoria === c.id)}>
                  {c.nome} {contagem(n, categoria === c.id)}
                </button>
              );
            })}
          </div>
        </div>

        {mostraSugestoes && (
          <section className="rounded-3xl border border-[#DEC98B] bg-gradient-to-br from-[#FBF3DC] to-[#F6EDD2] p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <MdStarOutline className="w-5 h-5 text-[#B8933D]" />
              <h3 className="text-sm font-bold text-[#24344D]">{tl("Sugestões para começar")}</h3>
              <span className="text-[11px] text-[#8B6A1F]">{tl("os modelos mais completos para uma agenda de verdade")}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {SUGESTOES.filter((k) => TEMPLATE_MANIFEST[k]).map((k) => (
                <Cartao key={k} chaveT={k} nome={TEMPLATE_MANIFEST[k].nome} categoriaId={TEMPLATE_MANIFEST[k].categoria} />
              ))}
            </div>
          </section>
        )}

        {grupos.length === 0 && (
          <p className="text-sm text-[#6B6458] py-8 text-center border border-dashed border-[#D8CBA8] rounded-2xl">{tl("Nenhum modelo encontrado para “{0}”. Tente outra palavra ou limpe a busca.", { 0: busca })}</p>
        )}

        {grupos.map((g) => {
          const cor = COR_CATEGORIA[g.id] || COR_CATEGORIA.agendas;
          return (
            <section key={g.id} className="flex flex-col gap-3">
              <div className="flex items-center gap-3 pb-2 border-b border-[#D8CBA8]">
                <span className="w-1.5 h-6 rounded-full" style={{ background: cor.fg }} />
                <h3 className="text-base font-bold text-[#24344D]">{g.nome}</h3>
                <span className="text-xs text-[#8B6A1F] hidden sm:inline">{g.descricao}</span>
                <span className="ml-auto text-[11px] text-[#6B6458]">{g.itens.length} {g.itens.length === 1 ? tl("modelo") : tl("modelos")}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                {g.itens.map(({ key, nome }) => <Cartao key={key} chaveT={key} nome={nome} categoriaId={g.id} />)}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={`flex gap-1 flex-wrap items-end ${compact ? "text-sm" : "mb-6 justify-center"}`}
    >
      {Object.entries(TEMPLATE_MANIFEST).map(([key, t]) => {
        const isActive = selected === key;
        return (
          <button
            key={key}
            onClick={() => onSelect(key)}
            className={`template-btn relative font-semibold tracking-wide transition-all rounded-t-md border border-b-0 ${
              compact ? "px-3 py-1.5 text-[11px]" : "px-4 py-2.5 rounded-t-lg"
            } ${
              isActive
                ? "bg-[#24344D] text-[#F6F1E7] border-[#24344D] -translate-y-0.5 shadow-[0_-2px_6px_rgba(36,52,77,0.25)] z-10"
                : "bg-[#F1EADB] text-[#6B6458] border-[#D8CBA8] hover:bg-[#EFE4C8] hover:text-[#24344D]"
            }`}
          >
            {t.nome}
            {isActive && (
              <span className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[#24344D]" />
            )}
          </button>
        );
      })}
    </div>
  );
}
