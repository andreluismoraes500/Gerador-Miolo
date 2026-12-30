// Meus projetos: visão geral de tudo o que foi salvo neste navegador, com backup em arquivo.
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { MdDeleteOutline, MdDownload, MdEdit, MdFolderOpen, MdCopyAll, MdUpload } from "react-icons/md";
import { duplicarProjeto, excluirProjeto, exportarProjetos, importarProjetos, listarTodosProjetos, renomearProjeto } from "../lib/projetos";
import { tl } from "../i18n";

// tipo salvo → nome e rota da ferramenta
const FERRAMENTAS = {
  capas: [tl("Capas"), "/capas"], embalagens: [tl("Embalagens"), "/embalagens"], encarte: [tl("Encarte"), "/encarte"],
  etiquetas: [tl("Etiquetas escolares"), "/etiquetas"], adesivos: [tl("Adesivos"), "/adesivos"], bottons: [tl("Bottons"), "/bottons"],
  cartazes: [tl("Cartazes"), "/cartazes"], cardapios: [tl("Cardápios"), "/cardapios"], polaroides: [tl("Polaroides"), "/polaroides"], calendario: [tl("Calendários"), "/calendarios"], cartao: [tl("Cartão de visita"), "/cartao-de-visita"],
  talonario: [tl("Talonário"), "/talonario"], passatempos: [tl("Passatempos"), "/passatempos"], mockup: [tl("Mockup de agenda"), "/mockup-catalogo"],
};

const btn = "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D8CBA8] bg-white text-xs font-semibold text-[#24344D] hover:bg-[#EFE4C8]";

export default function ProjetosPage() {
  const nav = useNavigate();
  const [lista, setLista] = useState(null);
  const arq = useRef(null);
  const recarregar = () => listarTodosProjetos().then(setLista).catch(() => setLista([]));
  useEffect(() => { recarregar(); }, []);

  const abrir = (p) => {
    const f = FERRAMENTAS[p.tipo];
    if (!f) return toast.error(tl("Ferramenta desconhecida para este projeto."));
    try { sessionStorage.setItem("abrir-projeto", `${p.tipo}:${p.id}`); } catch { /* ok */ }
    nav(f[1]);
  };
  const renomear = async (p) => { const n = window.prompt(tl("Novo nome do projeto:"), p.nome); if (n && n.trim()) { await renomearProjeto(p.id, n.trim()); recarregar(); } };
  const duplicar = async (p) => { await duplicarProjeto(p.id); toast.success(tl("Projeto duplicado.")); recarregar(); };
  const excluir = async (p) => { if (!window.confirm(tl("Excluir o projeto “{0}”?", { 0: p.nome }))) return; await excluirProjeto(p.id); recarregar(); };
  const baixarBackup = async () => {
    try {
      const txt = await exportarProjetos();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([txt], { type: "application/json" }));
      a.download = `meus-projetos-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch { toast.error(tl("Não consegui gerar o backup.")); }
  };
  const importar = async (e) => {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f) return;
    try { const n = await importarProjetos(await f.text()); toast.success(tl("{0} projeto(s) importado(s).", { 0: n })); recarregar(); }
    catch { toast.error(tl("Arquivo inválido. Use um backup baixado aqui.")); }
  };

  const grupos = {};
  (lista || []).forEach((p) => { (grupos[p.tipo] = grupos[p.tipo] || []).push(p); });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-[#24344D]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{tl("Meus projetos")}</h1>
          <p className="text-sm text-[#6B6458] mt-1 max-w-xl">{tl("Tudo o que você salvou fica guardado só neste navegador. Baixe um backup para não perder ao trocar de computador ou limpar os dados do navegador.")}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={baixarBackup} disabled={!lista?.length}><MdDownload />{" "}{tl("Baixar backup")}</button>
          <button type="button" className={btn} onClick={() => arq.current?.click()}><MdUpload />{" "}{tl("Importar backup")}</button>
          <input ref={arq} type="file" accept="application/json,.json" className="hidden" onChange={importar} />
        </div>
      </header>

      {lista === null && <p className="text-sm text-[#6B6458]">{tl("Carregando…")}</p>}
      {lista && lista.length === 0 && (
        <div className="text-center text-sm text-[#6B6458] py-12 border border-dashed border-[#D8CBA8] rounded-2xl bg-[#FBF8F1]/60">{tl("Nenhum projeto salvo ainda. Em qualquer ferramenta, use")}{" "}<b>{tl("Projetos")}</b>{" "}{tl("na barra de baixo para salvar o que está na tela.")}<div className="mt-3"><Link to="/" className={btn}>{tl("Ver ferramentas")}</Link></div>
        </div>
      )}

      {Object.entries(grupos).map(([tipo, itens]) => (
        <section key={tipo} className="flex flex-col gap-2">
          <h2 className="text-xs uppercase tracking-[0.18em] font-bold text-[#8B6A1F]">{FERRAMENTAS[tipo]?.[0] || tipo}</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {itens.map((p) => (
              <div key={p.id} className="rounded-xl border border-[#D8CBA8] bg-white p-3 flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-2">
                  <b className="text-sm text-[#24344D] truncate">{p.nome}</b>
                  <span className="text-[10px] text-[#8a8272] shrink-0">{new Date(p.atualizado).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" className={`${btn} !bg-[#24344D] !text-white`} onClick={() => abrir(p)}><MdFolderOpen />{" "}{tl("Abrir")}</button>
                  <button type="button" className={btn} onClick={() => duplicar(p)}><MdCopyAll />{" "}{tl("Duplicar")}</button>
                  <button type="button" className={btn} onClick={() => renomear(p)}><MdEdit />{" "}{tl("Renomear")}</button>
                  <button type="button" className={`${btn} !text-[#8B2E3F]`} onClick={() => excluir(p)}><MdDeleteOutline />{" "}{tl("Excluir")}</button>
                </div>
              </div>))}
          </div>
        </section>))}
    </div>
  );
}
