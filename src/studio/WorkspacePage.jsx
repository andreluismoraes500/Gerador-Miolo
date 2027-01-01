// Workspace do Estúdio: rail à esquerda, canvas central (zoom, desfazer/refazer, wire-o) e inspector à direita.
// O estado vive em lib/documento.js (mm); aqui só há visual.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { toast } from "react-hot-toast";
import { MdViewModule, MdArticle, MdTextFields, MdGesture, MdBorderOuter, MdGridOn, MdCategory, MdUndo, MdRedo, MdZoomIn, MdZoomOut, MdSave, MdFolderOpen } from "react-icons/md";
import Faixa from "../components/ui/Faixa";
import { useHistorico } from "../lib/historico";
import { avisos, carregar, documentoStore, ENCADERNACOES, ESTILOS_DOC, FORMATOS_DOC, GRAMATURAS, medidas, normalizar, serializar } from "../lib/documento";
import { baixarBytes, gerarPdfDocumento } from "../lib/pdfDocumento";
import { TEMPLATE_CATEGORIAS, TEMPLATE_MANIFEST } from "../templates/manifest";
import { EVT_EXPORTAR } from "./shell/EstudioShell";
import { tl } from "../i18n";

const MM = 3.7795;
const ABAS = () => [
  ["modelos", tl("Modelos"), MdViewModule], ["paginas", tl("Páginas"), MdArticle], ["textos", tl("Textos"), MdTextFields],
  ["caligrafia", tl("Caligrafia"), MdGesture], ["margens", tl("Margens/Sangria"), MdBorderOuter], ["grid", tl("Grid"), MdGridOn], ["elementos", tl("Elementos"), MdCategory],
];
const entrada = "h-9 w-full rounded-lg border border-[#E5E8EF] bg-white px-2 text-sm tabular-nums";
const Campo = ({ rotulo, children }) => (<label className="flex flex-col gap-1 text-[11px] font-semibold text-[#697386]"><span>{rotulo}</span>{children}</label>);
const Linha = ({ rotulo, valor }) => (<div className="flex justify-between text-xs"><span className="text-[#697386]">{rotulo}</span><b className="tabular-nums text-[#202938]">{valor}</b></div>);

function Pagina({ d, m, esq }) {
  const e = d.sangria, u = m.util;
  const lombadaX = d.encadernacao === "colada" ? 4 : 0;
  const x0 = esq ? m.w - u.x - u.w + lombadaX : u.x;
  const itens = [];
  if (d.estilo === "pautado") for (let y = u.y + d.espaco; y <= u.y + u.h + 0.01; y += d.espaco) itens.push(<line key={`h${y}`} x1={x0} x2={x0 + u.w} y1={y} y2={y} />);
  if (d.estilo === "quadriculado") {
    for (let y = u.y; y <= u.y + u.h + 0.01; y += d.espaco) itens.push(<line key={`h${y}`} x1={x0} x2={x0 + u.w} y1={y} y2={y} />);
    for (let x = x0; x <= x0 + u.w + 0.01; x += d.espaco) itens.push(<line key={`v${x}`} x1={x} x2={x} y1={u.y} y2={u.y + u.h} />);
  }
  if (d.estilo === "pontilhado") for (let y = u.y; y <= u.y + u.h + 0.01; y += d.espaco) for (let x = x0; x <= x0 + u.w + 0.01; x += d.espaco) itens.push(<circle key={`${x}-${y}`} cx={x} cy={y} r="0.28" fill={d.cor} stroke="none" />);
  return (
    <svg viewBox={`${-e} ${-e} ${m.wS} ${m.hS}`} width={m.wS * MM} height={m.hS * MM} style={{ background: "#fff", display: "block" }}>
      <rect x={-e} y={-e} width={m.wS} height={m.hS} fill="none" stroke="#e11d48" strokeWidth="0.25" strokeDasharray="1.2 1" />
      <rect x="0" y="0" width={m.w} height={m.h} fill="none" stroke="#111" strokeWidth="0.2" />
      <rect x={x0} y={u.y} width={u.w} height={u.h} fill="none" stroke="#3b82f6" strokeWidth="0.2" strokeDasharray="1.5 1" />
      <g stroke={d.cor} strokeWidth="0.18">{itens}</g>
      {d.titulo && !esq && <text x={x0} y={u.y - 3} fontSize="5" fill="#24344D" fontWeight="700">{d.titulo}</text>}
      {d.numerar && <text x={m.w / 2} y={m.h - Math.max(3, d.margem / 3)} fontSize="3.2" textAnchor="middle" fill={d.cor}>{esq ? 1 : 2}</text>}
    </svg>
  );
}
function Furos({ d, m, lado }) {
  if (d.encadernacao !== "wireo" && d.encadernacao !== "espiral") return null;
  const n = Math.floor(m.h / (d.encadernacao === "wireo" ? 8.46 : 6.35)); // 3:1 wire-o · 4:1 espiral (passo em mm)
  const passo = m.h / n;
  return <svg className="pointer-events-none absolute top-0" style={{ [lado]: -8, width: 16, height: m.h * MM }} viewBox={`0 0 16 ${m.h * MM}`}>{Array.from({ length: n }, (_, i) => (<g key={i}><circle cx="8" cy={(i + 0.5) * passo * MM} r="3" fill="#cbd5e1" stroke="#64748b" /><rect x={lado === "right" ? 0 : 8} y={(i + 0.5) * passo * MM - 1.6} width="8" height="3.2" rx="1.6" fill="#94a3b8" /></g>))}</svg>;
}

export default function WorkspacePage() {
  const d = normalizar(documentoStore.useStore());
  const set = (p) => documentoStore.set(normalizar({ ...documentoStore.get(), ...p }));
  const hist = useHistorico(documentoStore);
  const [aba, setAba] = useState("modelos");
  const [zoom, setZoom] = useState(0.62);
  const arq = useRef(null);
  const ctx = useOutletContext();
  const navigate = useNavigate();
  const usarModelo = (k) => { if (ctx?.settings?.setTemplate) { ctx.settings.setTemplate(k); navigate("/config"); } else navigate("/templates"); };
  const m = useMemo(() => medidas(d), [d]);
  const av = avisos(d);
  const doc = useRef(d); doc.current = d;

  const exportar = async () => { const t = toast.loading(tl("Gerando PDF…")); try { baixarBytes(await gerarPdfDocumento(doc.current), `${(doc.current.titulo || "documento").replace(/[^\p{L}\p{N}-]+/gu, "-")}.pdf`); toast.success(tl("PDF pronto para impressão."), { id: t }); } catch (e) { console.error(e); toast.error(tl("Não foi possível gerar o PDF."), { id: t }); } };
  useEffect(() => { window.addEventListener(EVT_EXPORTAR, exportar); return () => window.removeEventListener(EVT_EXPORTAR, exportar); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const salvar = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([serializar(d)], { type: "application/json" })); a.download = "documento-miolo.json"; a.click(); };
  const abrir = async (f) => { try { documentoStore.set(carregar(await f.text())); toast.success(tl("Documento aberto.")); } catch { toast.error(tl("Arquivo inválido.")); } };

  const painel = {
    modelos: (<div className="flex flex-col gap-3">{TEMPLATE_CATEGORIAS.slice(0, 6).map((c) => (<div key={c.id}><div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#697386]">{c.nome}</div><div className="flex flex-col gap-1">{Object.entries(TEMPLATE_MANIFEST).filter(([, v]) => v.categoria === c.id).slice(0, 6).map(([k, v]) => (<button key={k} type="button" onClick={() => usarModelo(k)} className="rounded-lg px-2 py-1.5 text-left text-xs text-[#202938] hover:bg-[#F1F3F8]">{v.nome}</button>))}</div></div>))}<Link to="/templates" className="text-xs font-semibold text-[#24344D] underline">{tl("Ver todos os modelos")}</Link></div>),
    paginas: (<div className="flex flex-col gap-3"><Faixa rotulo={tl("Número de páginas")} valor={d.paginas} min={1} max={400} onChange={(v) => set({ paginas: v })} /><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={d.numerar} onChange={(e) => set({ numerar: e.target.checked })} />{tl("Numerar páginas")}</label></div>),
    textos: (<Campo rotulo={tl("Título da primeira página")}><input className={entrada} value={d.titulo} onChange={(e) => set({ titulo: e.target.value })} /></Campo>),
    caligrafia: (<div className="flex flex-col gap-2 text-xs text-[#697386]"><p>{tl("Pautas, alfabeto cursivo e nome em cursiva têm um módulo próprio.")}</p><Link to="/estudio/caligrafia" className="inline-flex h-9 items-center justify-center rounded-lg bg-[#24344D] px-3 font-semibold text-white">{tl("Abrir Caligrafia")}</Link></div>),
    margens: (<div className="flex flex-col gap-3"><Faixa rotulo={tl("Sangria")} valor={d.sangria} min={0} max={10} step={0.5} un=" mm" onChange={(v) => set({ sangria: v })} /><Faixa rotulo={tl("Margem")} valor={d.margem} min={0} max={40} step={0.5} un=" mm" onChange={(v) => set({ margem: v })} /></div>),
    grid: (<div className="flex flex-col gap-3"><Campo rotulo={tl("Estilo")}><select className={entrada} value={d.estilo} onChange={(e) => set({ estilo: e.target.value })}>{Object.entries(ESTILOS_DOC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo><Faixa rotulo={tl("Espaçamento")} valor={d.espaco} min={3} max={20} step={0.5} un=" mm" onChange={(v) => set({ espaco: v })} /><label className="flex items-center gap-2 text-xs">{tl("Cor das linhas")}<input type="color" value={d.cor} onChange={(e) => set({ cor: e.target.value })} /></label></div>),
    elementos: (<div className="flex flex-col gap-2 text-xs"><label className="flex items-center gap-2"><input type="checkbox" checked={d.marcas} onChange={(e) => set({ marcas: e.target.checked })} />{tl("Marcas de corte no PDF")}</label><label className="flex items-center gap-2"><input type="checkbox" checked={d.numerar} onChange={(e) => set({ numerar: e.target.checked })} />{tl("Numeração de páginas")}</label></div>),
  }[aba];

  return (
    <div className="grid min-h-[calc(100vh-9rem)] grid-cols-1 bg-[#F7F8FA] lg:grid-cols-[230px_minmax(0,1fr)_270px]">
      <aside className="border-b border-[#E5E8EF] bg-white lg:border-b-0 lg:border-r">
        <div role="tablist" aria-label={tl("Ferramentas")} className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-visible">
          {ABAS().map(([id, nome, I]) => (<button key={id} role="tab" aria-selected={aba === id} type="button" onClick={() => setAba(id)} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${aba === id ? "bg-[#24344D] text-white" : "text-[#202938] hover:bg-[#F1F3F8]"}`}><I className="h-4 w-4" />{nome}</button>))}
        </div>
        <div className="border-t border-[#E5E8EF] p-3 lg:max-h-[55vh] lg:overflow-auto">{painel}</div>
      </aside>

      <section className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E8EF] bg-white px-3 py-2 text-xs">
          <button type="button" onClick={() => setZoom((z) => Math.max(0.25, +(z - 0.1).toFixed(2)))} aria-label={tl("Diminuir zoom")} className="grid h-8 w-8 place-items-center rounded-lg border border-[#E5E8EF]"><MdZoomOut /></button>
          <span className="w-12 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(2, +(z + 0.1).toFixed(2)))} aria-label={tl("Aumentar zoom")} className="grid h-8 w-8 place-items-center rounded-lg border border-[#E5E8EF]"><MdZoomIn /></button>
          <span className="mx-1 h-5 w-px bg-[#E5E8EF]" />
          <button type="button" onClick={hist.desfazer} disabled={!hist.podeDesfazer} aria-label={tl("Desfazer")} className="grid h-8 w-8 place-items-center rounded-lg border border-[#E5E8EF] disabled:opacity-35"><MdUndo /></button>
          <button type="button" onClick={hist.refazer} disabled={!hist.podeRefazer} aria-label={tl("Refazer")} className="grid h-8 w-8 place-items-center rounded-lg border border-[#E5E8EF] disabled:opacity-35"><MdRedo /></button>
          <span className="ml-auto rounded-full bg-[#F1F3F8] px-3 py-1 font-semibold tabular-nums text-[#24344D]">{d.formato} · {m.w} × {m.h} mm</span>
          <button type="button" onClick={salvar} className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E8EF] px-2"><MdSave />{tl("Salvar")}</button>
          <button type="button" onClick={() => arq.current?.click()} className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E8EF] px-2"><MdFolderOpen />{tl("Abrir")}</button>
          <input ref={arq} type="file" accept=".json,application/json" hidden onChange={(e) => { const f = e.target.files[0]; e.target.value = ""; if (f) abrir(f); }} />
        </div>
        <div className="min-h-[420px] flex-1 overflow-auto bg-[repeating-conic-gradient(#eceef3_0%_25%,#f6f7fa_0%_50%)] [background-size:18px_18px] p-8">
          <div className="mx-auto flex w-max" style={{ zoom }}>
            <div className="relative shadow-xl"><Pagina d={d} m={m} esq /><Furos d={d} m={m} lado="right" /></div>
            <div className="relative shadow-xl"><Pagina d={d} m={m} esq={false} /></div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#697386]"><span><i className="mr-1 inline-block h-0 w-4 border-t border-dashed border-[#e11d48]" />{tl("Sangria")}</span><span><i className="mr-1 inline-block h-0 w-4 border-t border-black" />{tl("Corte")}</span><span><i className="mr-1 inline-block h-0 w-4 border-t border-dashed border-[#3b82f6]" />{tl("Margem")}</span></div>
        </div>
      </section>

      <aside className="border-t border-[#E5E8EF] bg-white p-4 lg:border-l lg:border-t-0">
        <h2 className="mb-3 text-sm font-bold text-[#24344D]">{tl("Contextual")}</h2>
        <div className="flex flex-col gap-3">
          <Campo rotulo={tl("Formato")}><select className={entrada} value={d.formato} onChange={(e) => set({ formato: e.target.value })}>{Object.keys(FORMATOS_DOC).map((k) => <option key={k} value={k}>{k} ({FORMATOS_DOC[k][0]} × {FORMATOS_DOC[k][1]} mm)</option>)}</select></Campo>
          <Campo rotulo={tl("Sangria (mm)")}><input type="number" step="0.5" min="0" max="10" className={entrada} value={d.sangria} onChange={(e) => set({ sangria: e.target.value })} /></Campo>
          <Campo rotulo={tl("Margem (mm)")}><input type="number" step="0.5" min="0" max="40" className={entrada} value={d.margem} onChange={(e) => set({ margem: e.target.value })} /></Campo>
          <Campo rotulo={tl("Encadernação")}><select className={entrada} value={d.encadernacao} onChange={(e) => set({ encadernacao: e.target.value })}>{Object.entries(ENCADERNACOES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo>
          <Campo rotulo={tl("Gramatura")}><select className={entrada} value={GRAMATURAS.includes(d.gramatura) ? d.gramatura : 90} onChange={(e) => set({ gramatura: e.target.value })}>{GRAMATURAS.map((g) => <option key={g} value={g}>{g} g/m²</option>)}</select></Campo>
          <Campo rotulo={tl("Estilo")}><select className={entrada} value={d.estilo} onChange={(e) => set({ estilo: e.target.value })}>{Object.entries(ESTILOS_DOC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo>
        </div>
        <div className="mt-4 flex flex-col gap-1.5 rounded-xl bg-[#F7F8FA] p-3">
          <Linha rotulo={tl("Com sangria")} valor={`${+m.wS.toFixed(1)} × ${+m.hS.toFixed(1)} mm`} />
          <Linha rotulo={tl("Área útil")} valor={`${+m.util.w.toFixed(1)} × ${+m.util.h.toFixed(1)} mm`} />
          <Linha rotulo={tl("Papel")} valor={`${d.gramatura} g/m²`} />
        </div>
        <ul className="mt-3 flex flex-col gap-1.5" aria-live="polite">
          {av.length === 0 ? <li className="rounded-lg bg-[#ECFDF3] px-3 py-2 text-xs font-semibold text-[#067647]">✓ {tl("Pronto para impressão")}</li> : av.map((a) => <li key={a} className="rounded-lg bg-[#FFF6E5] px-3 py-2 text-xs text-[#8A5A00]">⚠ {a}</li>)}
        </ul>
        <button type="button" onClick={exportar} className="mt-4 h-10 w-full rounded-lg bg-[#24344D] text-sm font-semibold text-white hover:bg-[#354B6B]">{tl("Exportar PDF")}</button>
        <Link to="/templates" className="mt-2 block text-center text-xs font-semibold text-[#24344D] underline">{tl("Preciso de um miolo com conteúdo? Abrir o gerador")}</Link>
      </aside>
    </div>
  );
}
