// Módulo de Caligrafia & Alfabeto Cursivo: painel (palavra, fonte, modo, pauta), folha A4 central e inspector.
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { Pauta, distribuir, larguraTexto, LARGURA, FONTE_CURSIVA } from "../components/layouts/caligrafia/base";
import Faixa from "../components/ui/Faixa";
import { baixarPdfLeveFolhas } from "../lib/pdfDaTela";
import { usePersistedState } from "../hooks/usePersistedState";
import { EVT_EXPORTAR } from "./shell/EstudioShell";
import { tl } from "../i18n";

const FONTES = () => [[FONTE_CURSIVA, "Playwrite CL (escolar)"], ["'Dancing Script', cursive", "Dancing Script"], ["'Caveat', cursive", "Caveat"]];
const MODOS = () => [["tracejado", tl("Contornos")], ["pontos", tl("Pontos para cobrir")], ["solido", tl("Modelo sólido")]];
const PAUTAS = () => [["escolar", tl("Pauta escolar")], ["simples", tl("Linha simples")], ["livre", tl("Sem guias")]];
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const PADRAO = { texto: "Aa", fonte: FONTE_CURSIVA, modo: "pontos", pauta: "escolar", tam: 14, opac: 1, corLinha: "#93c5fd", corBase: "#3b82f6", reps: 0, linhas: 8, alfabeto: false };
const entrada = "h-9 w-full rounded-lg border border-[#E5E8EF] bg-white px-2 text-sm";
const Campo = ({ rotulo, children }) => (<label className="flex flex-col gap-1 text-[11px] font-semibold text-[#697386]"><span>{rotulo}</span>{children}</label>);

function Folha({ c, texto }) {
  const itens = c.alfabeto ? [...ABC].flatMap((l) => [l, l.toLowerCase()]) : null;
  const guias = c.pauta === "livre" ? { corLinha: "transparent", corBase: "transparent" } : c.pauta === "simples" ? { corLinha: "transparent", corBase: c.corBase } : { corLinha: c.corLinha, corBase: c.corBase };
  const linhas = [];
  const h = Math.max(22, c.tam * 1.85 + 3);
  if (itens) {
    for (let i = 0; i < itens.length; i += 6) linhas.push(<Pauta key={i} h={h} fs={c.tam} fonte={c.fonte} {...guias} itens={distribuir(itens.slice(i, i + 6), c.modo)} />);
  } else {
    const t = (texto || "Aa").trim();
    const un = larguraTexto(t, 1);
    const fs = Math.min(c.tam, (LARGURA - 4) / un);
    const auto = Math.max(1, Math.min(6, Math.floor(LARGURA / (un * fs + 8))));
    const reps = c.reps > 0 ? c.reps : auto;
    const hh = Math.max(22, fs * 1.85 + 3);
    for (let i = 0; i < c.linhas; i += 1) {
      const m = i === 0 ? "solido" : i < 3 ? c.modo : i === 3 ? "tracejado" : null;
      linhas.push(<Pauta key={i} h={hh} fs={fs} fonte={c.fonte} {...guias} itens={m ? distribuir(Array(reps).fill(t), m) : []} />);
    }
  }
  return <div style={{ width: "210mm", height: "297mm", padding: "16mm 17mm", boxSizing: "border-box", background: "#fff", opacity: 1 }}><div style={{ opacity: c.opac }} className="flex flex-col gap-1.5 overflow-hidden h-full">{linhas}</div></div>;
}

export default function CaligrafiaStudio() {
  const [c, setC] = usePersistedState("estudio-caligrafia", PADRAO);
  const set = (p) => setC((o) => ({ ...o, ...p }));
  const cur = useRef(c); cur.current = c;
  const [zoom, setZoom] = useState(0.6);
  const mini = useMemo(() => <div style={{ zoom: 0.16, pointerEvents: "none" }}><Folha c={c} texto={c.texto} /></div>, [c]);

  const exportar = async () => {
    const t = toast.loading(tl("Gerando PDF…"));
    try { await baixarPdfLeveFolhas({ raiz: ".cl-print", folhas: ".cl-folha", nome: "caligrafia", aoProgresso: () => {} }); toast.success(tl("PDF pronto."), { id: t }); } catch (e) { console.error(e); toast.error(tl("Não foi possível gerar o PDF."), { id: t }); }
  };
  useEffect(() => { window.addEventListener(EVT_EXPORTAR, exportar); return () => window.removeEventListener(EVT_EXPORTAR, exportar); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="grid min-h-[calc(100vh-9rem)] grid-cols-1 bg-[#F7F8FA] lg:grid-cols-[260px_minmax(0,1fr)_260px]">
      <style>{`.cl-print{position:absolute;left:-20000px;top:0}@media print{@page{size:210mm 297mm;margin:0}.cl-tela{display:none!important}.cl-print{position:static!important}.cl-print .cl-folha{break-after:page}}`}</style>
      <aside className="cl-tela flex flex-col gap-3 border-b border-[#E5E8EF] bg-white p-4 lg:border-b-0 lg:border-r">
        <h2 className="text-sm font-bold text-[#24344D]">{tl("Caligrafia Cursiva")}</h2>
        <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={c.alfabeto} onChange={(e) => set({ alfabeto: e.target.checked })} />{tl("Alfabeto completo (A–Z)")}</label>
        {!c.alfabeto && <Campo rotulo={tl("Letra / palavra")}><input className={entrada} value={c.texto} maxLength={24} onChange={(e) => set({ texto: e.target.value })} /></Campo>}
        <Campo rotulo={tl("Fonte")}><select className={entrada} value={c.fonte} onChange={(e) => set({ fonte: e.target.value })}>{FONTES().map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></Campo>
        <fieldset className="flex flex-col gap-1.5"><legend className="mb-1 text-[11px] font-semibold text-[#697386]">{tl("Contornos para cobrir")}</legend>{MODOS().map(([v, n]) => (<label key={v} className="flex items-center gap-2 text-xs"><input type="radio" name="modo" checked={c.modo === v} onChange={() => set({ modo: v })} />{n}</label>))}</fieldset>
        <fieldset className="flex flex-col gap-1.5"><legend className="mb-1 text-[11px] font-semibold text-[#697386]">{tl("Pauta")}</legend>{PAUTAS().map(([v, n]) => (<label key={v} className="flex items-center gap-2 text-xs"><input type="radio" name="pauta" checked={c.pauta === v} onChange={() => set({ pauta: v })} />{n}</label>))}</fieldset>
        <button type="button" onClick={() => setC(PADRAO)} className="mt-auto h-9 rounded-lg border border-[#E5E8EF] text-xs font-semibold">{tl("Restaurar padrão")}</button>
      </aside>

      <section className="cl-tela flex min-w-0 flex-col">
        <div className="flex items-center gap-2 border-b border-[#E5E8EF] bg-white px-3 py-2 text-xs"><span className="font-semibold text-[#24344D]">A4 · 210 × 297 mm</span><span className="ml-auto text-[#697386]">{tl("Zoom")}</span><input aria-label={tl("Zoom")} type="range" min="0.3" max="1.2" step="0.05" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} /><span className="w-10 tabular-nums">{Math.round(zoom * 100)}%</span></div>
        <div className="flex-1 overflow-auto bg-[repeating-conic-gradient(#eceef3_0%_25%,#f6f7fa_0%_50%)] [background-size:18px_18px] p-6"><div className="mx-auto w-max shadow-xl" style={{ zoom }}><Folha c={c} texto={c.texto} /></div></div>
      </section>

      <aside className="cl-tela flex flex-col gap-3 border-t border-[#E5E8EF] bg-white p-4 lg:border-l lg:border-t-0">
        <h2 className="text-sm font-bold text-[#24344D]">{tl("Layout")}</h2>
        <Faixa rotulo={tl("Tamanho da letra")} valor={c.tam} min={8} max={24} step={0.5} un=" mm" onChange={(v) => set({ tam: v })} />
        <Faixa rotulo={tl("Opacidade")} valor={Math.round(c.opac * 100)} min={20} max={100} un="%" onChange={(v) => set({ opac: v / 100 })} />
        <Faixa rotulo={tl("Repetição por linha (0 = automático)")} valor={c.reps} min={0} max={6} onChange={(v) => set({ reps: v })} />
        <Faixa rotulo={tl("Linhas por folha")} valor={c.linhas} min={3} max={12} onChange={(v) => set({ linhas: v })} />
        <div className="flex gap-3 text-xs"><label className="flex items-center gap-2">{tl("Guia")}<input type="color" value={c.corLinha} onChange={(e) => set({ corLinha: e.target.value })} /></label><label className="flex items-center gap-2">{tl("Base")}<input type="color" value={c.corBase} onChange={(e) => set({ corBase: e.target.value })} /></label></div>
        <div><div className="mb-1 text-[11px] font-semibold text-[#697386]">{tl("Prévia da exportação")}</div><div className="overflow-hidden rounded-lg border border-[#E5E8EF]" style={{ width: 34 * 3.78 * 1, height: 297 * 0.16 * 3.78 * 1 }}>{mini}</div></div>
        <button type="button" onClick={exportar} className="mt-auto h-10 rounded-lg bg-[#24344D] text-sm font-semibold text-white hover:bg-[#354B6B]">{tl("Exportar PDF")}</button>
        <button type="button" onClick={() => window.print()} className="h-9 rounded-lg border border-[#E5E8EF] text-xs font-semibold">{tl("Imprimir")}</button>
      </aside>
      <div className="cl-print"><div className="cl-folha" style={{ width: "210mm", height: "297mm" }}><Folha c={c} texto={c.texto} /></div></div>
    </div>
  );
}
