// Cardápios: modelos prontos, seções e itens, papel e impressão, e montagem livre com carimbos/textos/imagens.
import NumInput from "../components/ui/NumInput";
import { useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { MdAdd, MdDeleteOutline, MdArrowUpward, MdArrowDownward, MdUploadFile } from "react-icons/md";
import Cardapio from "../components/cardapio/Cardapio";
import EditorCamadas from "../components/camadas/Camadas";
import { cardapioCfg, CAMPOS_CD, exemploSecoes, FORMATOS_CD, ESTILOS_ITEM, itemCd, MODELOS_CD, MOLDURAS_CD, PADROES_CD, paginasDe, secaoCd, SEPARADORES_CD } from "../lib/cardapio";
import { encaixar } from "../lib/calendario";
import { PAPEIS } from "../lib/cartaoVisita";
import { lerImagem } from "../lib/lerImagem";
import BotaoPadrao from "../components/BotaoPadrao";
import Painel from "../components/ui/Painel";
import { Fluxo } from "../components/ui/Etapa";
import Faixa from "../components/ui/Faixa";
import OpcoesFonte from "../components/ui/OpcoesFonte";
import { FONTES_PAR } from "../lib/fontes";
import { baixarPdfLeveFolhas, comAviso } from "../lib/pdfDaTela";
import BarraEditor, { useAbaMobile } from "../components/ui/BarraEditor";
import { useHistorico } from "../lib/historico";
import { tl } from "../i18n";

const MM = 3.7795;
const entrada = "w-full rounded-lg border border-[#D8CBA8] bg-white px-2 py-1.5 text-sm";
const Campo = ({ rotulo, children }) => (<div className="flex flex-col gap-1 text-xs text-[#24344D]"><span className="font-semibold">{rotulo}</span>{children}</div>);
const Cor = ({ rotulo, valor, onChange }) => (<label className="flex items-center gap-2 text-xs text-[#24344D]"><input type="color" value={valor} onChange={(e) => onChange(e.target.value)} className="h-7 w-10 rounded" />{rotulo}</label>);
const Sel = ({ valor, onChange, obj }) => <select className={entrada} value={valor} onChange={(e) => onChange(e.target.value)}>{Object.entries(obj).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>;
const Mini = ({ children, ...p }) => <button type="button" {...p} className="inline-flex items-center justify-center w-7 h-7 rounded border border-[#D8CBA8] bg-white text-[#24344D] disabled:opacity-30">{children}</button>;

export default function CardapiosPage() {
  const cfg = cardapioCfg.useStore();
  const set = (p) => cardapioCfg.set(p);
  const abas = useAbaMobile();
  const hist = useHistorico(cardapioCfg);
  const fundoInp = useRef(null);
  const [pg, setPg] = useState(0);
  const [slot, setSlot] = useState(null);
  const [editando, setEditando] = useState(false);
  const [selSec, setSelSec] = useState(cfg.secoes[0]?.id);

  const secoes = cfg.secoes;
  const sec = secoes.find((s) => s.id === selSec) || secoes[0];
  const setSec = (p) => set({ secoes: secoes.map((s) => (s.id === sec.id ? { ...s, ...p } : s)) });
  const setItem = (iid, p) => setSec({ itens: sec.itens.map((i) => (i.id === iid ? { ...i, ...p } : i)) });
  const novaSecao = () => { const n = secaoCd(); set({ secoes: [...secoes, n] }); setSelSec(n.id); };
  const removerSecao = () => { if (secoes.length < 2) { toast.error(tl("Mantenha pelo menos uma seção.")); return; } const r = secoes.filter((s) => s.id !== sec.id); set({ secoes: r }); setSelSec(r[0].id); };
  const mover = (d) => { const i = secoes.findIndex((s) => s.id === sec.id), j = i + d; if (j < 0 || j >= secoes.length) return; const r = [...secoes]; [r[i], r[j]] = [r[j], r[i]]; set({ secoes: r }); };
  const moverItem = (k, d) => { const r = [...sec.itens], j = k + d; if (j < 0 || j >= r.length) return; [r[k], r[j]] = [r[j], r[k]]; setSec({ itens: r }); };
  const aplicarModelo = (m) => { const { id, nome, ...e } = m; void nome; set({ ...e, modelo: id }); };

  const P = PAPEIS[cfg.papel] || PAPEIS.a4;
  const [, fw0, fh0] = FORMATOS_CD[cfg.formato] || FORMATOS_CD.a4;
  const [fw, fh] = cfg.orient === "paisagem" ? [Math.max(fw0, fh0), Math.min(fw0, fh0)] : [Math.min(fw0, fh0), Math.max(fw0, fh0)];
  const paginas = useMemo(() => paginasDe(secoes), [secoes]);
  const pgAtual = Math.min(pg, paginas.length - 1);
  const igual = (fw === P.w && fh === P.h) || (fw === P.h && fh === P.w);
  const N = useMemo(() => encaixar(cfg.papel, fw, fh, igual ? 0 : cfg.margemFolha, igual ? 0 : cfg.espaco), [cfg.papel, fw, fh, igual, cfg.margemFolha, cfg.espaco]);
  const todas = useMemo(() => { const c = Math.max(1, Number(cfg.copias) || 1); return paginas.flatMap((p, i) => Array.from({ length: c }, () => ({ p, i }))); }, [paginas, cfg.copias]);
  const folhas = useMemo(() => { const f = []; if (!N.porFolha) return f; for (let i = 0; i < todas.length; i += N.porFolha) f.push(todas.slice(i, i + N.porFolha)); return f; }, [N, todas]);
  const escala = Math.min(1, 560 / (fw * MM), 700 / (fh * MM));
  const escalaRef = useRef(1); escalaRef.current = escala;
  const cur = useRef(cfg); cur.current = cfg;
  const arrastar = (e, k) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const o = (cur.current.pos || {})[k] || { x: 0, y: 0 };
    const x0 = e.clientX, y0 = e.clientY, f = MM * (escalaRef.current || 1);
    const alvo = e.currentTarget;
    try { alvo.setPointerCapture(e.pointerId); } catch { /* ignora */ }
    const mv = (ev) => set({ pos: { ...(cur.current.pos || {}), [k]: { x: Math.round((o.x + (ev.clientX - x0) / f) * 10) / 10, y: Math.round((o.y + (ev.clientY - y0) / f) * 10) / 10 } } });
    const up = () => { alvo.removeEventListener("pointermove", mv); alvo.removeEventListener("pointerup", up); alvo.removeEventListener("pointercancel", up); };
    alvo.addEventListener("pointermove", mv); alvo.addEventListener("pointerup", up); alvo.addEventListener("pointercancel", up);
  };
  const renderPg = (p, i, ed, mv) => <Cardapio cfg={cfg} secoes={p} primeira={i === 0} ultima={i === paginas.length - 1} w={fw} h={fh} ed={ed} mover={mv === false ? undefined : arrastar} />;
  const imprimir = () => { if (!folhas.length) { toast.error(tl("O cardápio não cabe nesse papel.")); return; } window.print(); };
  const enviarFundo = async (f) => { if (!f) return; try { set({ fundoImg: await lerImagem(f, 1800) }); toast.success(tl("Imagem carregada.")); } catch { toast.error(tl("Não foi possível ler a imagem.")); } };

  const adaptador = {
    nome: tl("Cardápios"), imgs: () => ({}), aplicarImgs: () => {}, vazio: () => !cfg.fundoImg,
    ler: () => ({ cfg: cardapioCfg.get(), imgs: {}, stk: [] }),
    aplicar: (pr) => { setSelSec(pr.cfg.secoes?.[0]?.id); setPg(0); cardapioCfg.set(pr.cfg); },
  };

  return (
    <div className="cz-raiz mx-auto max-w-7xl px-4 pt-6 pb-28">
      <style>{`
        .cz-print { position: absolute; left: -20000px; top: 0; }
        @media print {
          @page { size: ${N.W}mm ${N.H}mm; margin: 0; }
          html, body { width: ${N.W}mm !important; height: auto !important; }
          .cz-raiz { padding: 0 !important; margin: 0 !important; max-width: none !important; }
          .cz-tela, .cz-ph { display: none !important; }
          .cz-print { position: static !important; display: block !important; }
          .cz-print .cz-folha { break-after: page; page-break-after: always; }
          .cz-print .cz-folha:last-child { break-after: auto; page-break-after: auto; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>
      <input ref={fundoInp} type="file" accept="image/*" hidden onChange={(e) => { enviarFundo(e.target.files[0]); e.target.value = ""; }} />
      <div className="cz-tela grid gap-5 lg:grid-cols-[400px_minmax(0,1fr)]">
        <BarraEditor tipo="cardapios" abas={abas} historico={hist} onImprimir={imprimir} onPdfLeve={comAviso((prog) => baixarPdfLeveFolhas({ raiz: ".cz-print", folhas: ".cz-folha", nome: "cardapio", aoProgresso: prog }))} rotuloImprimir={tl(folhas.length === 1 ? "Imprimir · {0} folha" : "Imprimir · {0} folhas", { 0: folhas.length })} adaptador={adaptador} aoRestaurar={() => {}} />
        <Fluxo cls={`flex flex-col gap-4 min-w-0 ${abas.clsEditar}`}>
          <Painel titulo={tl("🎨 Modelos prontos")}>
            <div className="grid grid-cols-3 gap-2">
              {MODELOS_CD.map((m) => (
                <button key={m.id} type="button" onClick={() => aplicarModelo(m)} className={`rounded-lg overflow-hidden border-2 text-left bg-white ${cfg.modelo === m.id ? "border-[#8B1D2C]" : "border-[#E8DFC8]"}`}>
                  <div style={{ zoom: 0.2, pointerEvents: "none" }}><Cardapio cfg={{ ...cfg, ...m, camadas: [], pos: {}, fundoImg: "", semConteudo: false, colunas: 1 }} secoes={exemploSecoes().slice(0, 2)} w={210} h={297} /></div>
                  <div className="px-1.5 py-1 text-[11px] font-semibold text-[#24344D] truncate">{m.nome}</div>
                </button>))}
            </div>
          </Painel>

          <Painel titulo={tl("📝 Conteúdo")}>
            <Campo rotulo={tl("Título")}><input className={entrada} value={cfg.titulo} onChange={(e) => set({ titulo: e.target.value })} /></Campo>
            <Campo rotulo={tl("Subtítulo")}><input className={entrada} value={cfg.subtitulo} onChange={(e) => set({ subtitulo: e.target.value })} /></Campo>
            <Campo rotulo={tl("Rodapé (endereço, telefone, aviso…)")}><input className={entrada} value={cfg.rodape} onChange={(e) => set({ rodape: e.target.value })} /></Campo>
            <div className="text-xs font-semibold text-[#24344D]">{tl("Seções")}</div>
            <div className="flex flex-wrap gap-1.5">
              {secoes.map((s) => <button key={s.id} type="button" onClick={() => setSelSec(s.id)} className={`px-2.5 py-1 rounded-lg text-xs border ${s.id === sec.id ? "bg-[#24344D] text-white border-[#24344D]" : "bg-white border-[#D8CBA8]"}`}>{s.nome.slice(0, 16)}</button>)}
            </div>
            <div className="flex gap-2 items-center">
              <button type="button" onClick={novaSecao} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#24344D] text-white text-xs font-semibold"><MdAdd size={15} />{" "}{tl("Nova seção")}</button>
              <Mini onClick={() => mover(-1)} aria-label={tl("Subir seção")}><MdArrowUpward size={15} /></Mini>
              <Mini onClick={() => mover(1)} aria-label={tl("Descer seção")}><MdArrowDownward size={15} /></Mini>
              <button type="button" onClick={removerSecao} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D8CBA8] text-xs"><MdDeleteOutline size={15} />{" "}{tl("Excluir seção")}</button>
            </div>
            <Campo rotulo={tl("Nome da seção")}><input className={entrada} value={sec.nome} onChange={(e) => setSec({ nome: e.target.value })} /></Campo>
            <label className="flex gap-2 items-center text-xs"><input type="checkbox" checked={!!sec.novaPagina} onChange={(e) => setSec({ novaPagina: e.target.checked })} />{tl("Começar em uma nova página")}</label>
            <div className="flex flex-col gap-2">
              {sec.itens.map((it, k) => (
                <div key={it.id} className="rounded-lg border border-[#E8DFC8] bg-white p-2 flex flex-col gap-1.5">
                  <div className="flex gap-1.5">
                    <input className={entrada} placeholder={tl("Nome do item")} value={it.nome} onChange={(e) => setItem(it.id, { nome: e.target.value })} />
                    <input className={`${entrada} !w-24`} placeholder={tl("Preço")} inputMode="decimal" value={it.preco} onChange={(e) => setItem(it.id, { preco: e.target.value })} />
                  </div>
                  <div className="flex gap-1.5 items-center">
                    <input className={entrada} placeholder={tl("Descrição (opcional)")} value={it.desc} onChange={(e) => setItem(it.id, { desc: e.target.value })} />
                    <Mini onClick={() => moverItem(k, -1)} disabled={k === 0} aria-label={tl("Subir")}><MdArrowUpward size={14} /></Mini>
                    <Mini onClick={() => moverItem(k, 1)} disabled={k === sec.itens.length - 1} aria-label={tl("Descer")}><MdArrowDownward size={14} /></Mini>
                    <Mini onClick={() => setSec({ itens: sec.itens.filter((i) => i.id !== it.id) })} aria-label={tl("Excluir")}><MdDeleteOutline size={14} /></Mini>
                  </div>
                </div>))}
            </div>
            <button type="button" onClick={() => setSec({ itens: [...sec.itens, itemCd()] })} className="self-start inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#24344D] text-white text-xs font-semibold"><MdAdd size={15} />{" "}{tl("Adicionar item")}</button>
          </Painel>

          <Painel titulo={tl("🎛️ Estilo")}>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo={tl("Itens")}><Sel valor={cfg.estiloItem} onChange={(v) => set({ estiloItem: v })} obj={ESTILOS_ITEM} /></Campo>
              <Campo rotulo={tl("Títulos das seções")}><Sel valor={cfg.separador} onChange={(v) => set({ separador: v })} obj={SEPARADORES_CD} /></Campo>
              <Campo rotulo={tl("Fundo")}><Sel valor={cfg.padrao} onChange={(v) => set({ padrao: v })} obj={PADROES_CD} /></Campo>
              <Campo rotulo={tl("Moldura")}><Sel valor={cfg.moldura} onChange={(v) => set({ moldura: v })} obj={MOLDURAS_CD} /></Campo>
              <Campo rotulo={tl("Fonte dos títulos")}><select className={entrada} value={cfg.fonteTitulo} onChange={(e) => set({ fonteTitulo: e.target.value })}><OpcoesFonte lista={FONTES_PAR} /></select></Campo>
              <Campo rotulo={tl("Fonte do texto")}><select className={entrada} value={cfg.fonteCorpo} onChange={(e) => set({ fonteCorpo: e.target.value })}><OpcoesFonte lista={FONTES_PAR} /></select></Campo>
              <Campo rotulo={tl("Colunas")}><select className={entrada} value={cfg.colunas} onChange={(e) => set({ colunas: Number(e.target.value) })}>{[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}</select></Campo>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Cor rotulo={tl("Fundo")} valor={cfg.fundo} onChange={(v) => set({ fundo: v })} />
              <Cor rotulo={tl("Textos")} valor={cfg.texto} onChange={(v) => set({ texto: v })} />
              <Cor rotulo={tl("Destaque")} valor={cfg.destaque} onChange={(v) => set({ destaque: v })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Faixa rotulo={tl("Tamanho da letra")} valor={cfg.fonte} min={2} max={7} step={0.1} un="mm" onChange={(v) => set({ fonte: v })} />
              <Faixa rotulo={tl("Margem")} valor={cfg.margem} min={4} max={30} un="mm" onChange={(v) => set({ margem: v })} />
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
              <label className="flex gap-2 items-center"><input type="checkbox" checked={cfg.ajusteAuto} onChange={(e) => set({ ajusteAuto: e.target.checked })} />{tl("Ajustar a letra ao tamanho da página")}</label>
              <label className="flex gap-2 items-center"><input type="checkbox" checked={cfg.mostrarMoeda} onChange={(e) => set({ mostrarMoeda: e.target.checked })} />{tl("Mostrar símbolo da moeda")}</label>
              {cfg.mostrarMoeda && <input className={`${entrada} !w-16`} value={cfg.moeda} onChange={(e) => set({ moeda: e.target.value })} aria-label={tl("Moeda")} />}
            </div>
          </Painel>

          <Painel titulo={tl("✏️ Montar do seu jeito")}>
            <p className="text-[11px] text-[#6B6458] leading-relaxed">{tl("Coloque por cima do cardápio os seus textos, emojis, formas, faixas e imagens (logo, fotos, desenhos) e arraste para onde quiser. Para um cardápio todo seu, suba uma arte de fundo e marque “sem o conteúdo automático”.")}</p>
            <div className="flex flex-wrap gap-2 items-center">
              <button type="button" onClick={() => fundoInp.current?.click()} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#24344D] text-white text-xs font-semibold"><MdUploadFile size={16} />{" "}{tl("Arte de fundo")}</button>
              {cfg.fundoImg && <button type="button" onClick={() => set({ fundoImg: "" })} className="px-3 py-2 rounded-xl border border-[#D8CBA8] text-xs">{tl("Remover")}</button>}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
              <label className="flex gap-2 items-center"><input type="checkbox" checked={!!cfg.semConteudo} onChange={(e) => set({ semConteudo: e.target.checked })} />{tl("Sem o conteúdo automático (só o que eu montar)")}</label>
              <label className="flex gap-2 items-center"><input type="checkbox" checked={!!cfg.camPrimeira} onChange={(e) => set({ camPrimeira: e.target.checked })} />{tl("Itens só na primeira página")}</label>
            </div>
            <EditorCamadas slot={slot} zoom={escala} onMontado={setEditando} camadas={cfg.camadas || []} onChange={(l) => set({ camadas: l })} w={fw} h={fh} campos={CAMPOS_CD()} fonteIni={cfg.fonteTitulo} corIni={cfg.texto}
              ajuda={tl("Os campos entre chaves, como {0}, {1} e {2}, mostram o texto do cardápio.", { 0: "{titulo}", 1: "{subtitulo}", 2: "{rodape}" })}
              render={(ed) => renderPg(paginas[pgAtual], pgAtual, ed)} />
          </Painel>
        </Fluxo>

        <div className={`pre-fixa flex flex-col gap-4 min-w-0 ${abas.clsVer}`}>
          <Painel titulo={tl("📄 Papel e impressão")}>
            <BotaoPadrao onClick={() => { cardapioCfg.resetar(["formato", "orient", "papel", "margemFolha", "espaco", "guias", "copias"]); toast.success(tl("Medidas padrão restauradas")); }} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Campo rotulo={tl("Tamanho do cardápio")}><select className={entrada} value={cfg.formato} onChange={(e) => set({ formato: e.target.value })}>{Object.entries(FORMATOS_CD).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}</select></Campo>
              <Campo rotulo={tl("Posição")}><select className={entrada} value={cfg.orient} onChange={(e) => set({ orient: e.target.value })}><option value="retrato">{tl("Em pé")}</option><option value="paisagem">{tl("Deitado")}</option></select></Campo>
              <Campo rotulo={tl("Papel da impressora")}><select className={entrada} value={cfg.papel} onChange={(e) => set({ papel: e.target.value })}>{Object.entries(PAPEIS).map(([k, v]) => <option key={k} value={k}>{v.nome}</option>)}</select></Campo>
              <Campo rotulo={tl("Cópias")}><NumInput min={1} max={200} className={entrada} value={cfg.copias} onChange={(e) => set({ copias: Math.max(1, Number(e.target.value) || 1) })} /></Campo>
              {!igual && <Campo rotulo={tl("Margem (mm)")}><NumInput min={0} className={entrada} value={cfg.margemFolha} onChange={(e) => set({ margemFolha: Math.max(0, Number(e.target.value) || 0) })} /></Campo>}
              {!igual && <Campo rotulo={tl("Espaço (mm)")}><NumInput min={0} className={entrada} value={cfg.espaco} onChange={(e) => set({ espaco: Math.max(0, Number(e.target.value) || 0) })} /></Campo>}
              {!igual && <label className="flex gap-2 items-center text-xs mt-5"><input type="checkbox" checked={cfg.guias} onChange={(e) => set({ guias: e.target.checked })} />{tl("Guias de corte")}</label>}
            </div>
            <div className="text-xs text-[#24344D]">{N.porFolha ? <><b>{paginas.length}</b> {paginas.length === 1 ? tl("página") : tl("páginas")} · <b>{tl("{0} por folha", { 0: N.porFolha })}</b> → <b>{folhas.length}</b> {folhas.length === 1 ? tl("folha") : tl("folhas")}</> : <span className="text-[#8B1D2C] font-semibold">{tl("Não cabe nesse papel.")}</span>}</div>
          </Painel>
          <Painel titulo={tl("👀 Pré-visualização")} cls="pre-fixa">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6B6458]"><span>{tl("💡 Arraste o título, as seções e o rodapé direto na prévia.")}</span>{Object.keys(cfg.pos || {}).length > 0 && <button type="button" onClick={() => set({ pos: {} })} className="px-2 py-1 rounded border border-[#D8CBA8] bg-white text-[#24344D]">{tl("Desfazer posições")}</button>}</div>
            {paginas.length > 1 && <div className="flex flex-wrap gap-1.5">{paginas.map((_, i) => <button key={i} type="button" onClick={() => setPg(i)} className={`px-2.5 py-1 rounded-lg text-xs border ${i === pgAtual ? "bg-[#24344D] text-white border-[#24344D]" : "bg-white border-[#D8CBA8]"}`}>{tl("Página {0}", { 0: i + 1 })}</button>)}</div>}
            <div className="overflow-auto rounded-lg bg-[#ddd] p-3 flex justify-center"><div ref={setSlot} style={{ display: editando ? "block" : "none" }} /><div style={{ zoom: escala, width: "fit-content", boxShadow: "0 4px 16px #0004", display: editando ? "none" : "block" }}>{renderPg(paginas[pgAtual], pgAtual)}</div></div>
          </Painel>
        </div>
      </div>
      <div className="cz-print">
        {folhas.map((f, i) => (
          <div key={i} className="cz-folha" style={{ position: "relative", width: `${N.W}mm`, height: `${N.H}mm`, background: "#fff", overflow: "hidden" }}>
            {f.map((x, k) => N.pos[k] && (
              <div key={k} style={{ position: "absolute", left: `${N.pos[k].x}mm`, top: `${N.pos[k].y}mm`, outline: cfg.guias && !igual ? "0.1mm dashed #888" : "none" }}>{renderPg(x.p, x.i, undefined, false)}</div>))}
          </div>))}
      </div>
    </div>
  );
}
