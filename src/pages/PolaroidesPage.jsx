// Polaroides e fotos reveladas: envie várias fotos, escolha o formato e imprima tudo de uma vez.
import NumInput from "../components/ui/NumInput";
import { useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { MdUploadFile } from "react-icons/md";
import Polaroide from "../components/polaroide/Polaroide";
import { CORES_PL, FITAS_PL, fotoPl, MODELOS_PL, polaroideCfg, unidadesDe } from "../lib/polaroide";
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
import { ordemNatural } from "../lib/fotosCartaz";
import { tl } from "../i18n";

const MM = 3.7795;
const entrada = "w-full rounded-lg border border-[#D8CBA8] bg-white px-2 py-1.5 text-sm";
const Campo = ({ rotulo, children }) => (<div className="flex flex-col gap-1 text-xs text-[#24344D]"><span className="font-semibold">{rotulo}</span>{children}</div>);
const Cor = ({ rotulo, valor, onChange }) => (<label className="flex items-center gap-2 text-xs text-[#24344D]"><input type="color" value={valor} onChange={(e) => onChange(e.target.value)} className="h-7 w-10 rounded" />{rotulo}</label>);

export default function PolaroidesPage() {
  const cfg = polaroideCfg.useStore();
  const set = (p) => polaroideCfg.set(p);
  const abas = useAbaMobile();
  const hist = useHistorico(polaroideCfg);
  const [fotos, setFotos] = useState([]);
  const [selId, setSelId] = useState(null);
  const [data, setData] = useState("");
  const inp = useRef(null);

  const m = MODELOS_PL[cfg.modelo] || MODELOS_PL.polaroid;
  const sel = fotos.find((f) => f.id === selId) || fotos[0];
  const setFoto = (id, p) => setFotos((l) => l.map((f) => (f.id === id ? { ...f, ...p } : f)));
  const P = PAPEIS[cfg.papel] || PAPEIS.a4;
  const N = useMemo(() => encaixar(cfg.papel, m.w, m.h, cfg.margem, cfg.espaco), [cfg.papel, m.w, m.h, cfg.margem, cfg.espaco]);
  const unidades = useMemo(() => unidadesDe(fotos, m.n), [fotos, m.n]);
  const folhas = useMemo(() => { const f = []; if (!N.porFolha) return f; for (let i = 0; i < unidades.length; i += N.porFolha) f.push(unidades.slice(i, i + N.porFolha)); return f; }, [N, unidades]);
  void P;

  const enviar = async (arquivos) => {
    const lista = Array.from(arquivos || []).filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp)$/i.test(f.name)).slice(0, 300).sort(ordemNatural);
    if (!lista.length) return;
    const tid = toast.loading(tl("Lendo {0} foto(s)…", { 0: lista.length }));
    const novas = [];
    for (const f of lista) { try { novas.push(fotoPl({ src: await lerImagem(f, 1400), nome: f.name })); } catch { /* ignora */ } }
    setFotos((l) => [...l, ...novas]); if (novas[0]) setSelId((s) => s || novas[0].id);
    toast.dismiss(tid); toast.success(tl("{0} foto(s) enviada(s).", { 0: novas.length }));
  };
  const legendaNome = () => setFotos((l) => l.map((f) => ({ ...f, legenda: f.nome.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") })));
  const aplicarAjuste = () => { if (!sel) return; setFotos((l) => l.map((f) => ({ ...f, zoom: sel.zoom, x: sel.x, y: sel.y }))); toast.success(tl("Ajuste aplicado a todas as fotos.")); };
  const limpar = () => { if (!window.confirm(tl("Remover todas as fotos?"))) return; setFotos([]); setSelId(null); };
  const imprimir = () => { if (!folhas.length) { toast.error(tl("Envie fotos que caibam no papel.")); return; } window.print(); };
  const escala = Math.min(1.6, 300 / (m.w * MM), 340 / (m.h * MM));
  const uni = (u, k) => <Polaroide key={k} cfg={cfg} m={m} fotos={u} data={data} />;
  const adaptador = {
    nome: tl("Polaroides"), imgs: () => ({ fotos }), aplicarImgs: (i) => setFotos(i?.fotos || []), vazio: () => !fotos.length,
    ler: () => ({ cfg: polaroideCfg.get(), imgs: { fotos, data }, stk: [] }),
    aplicar: (pr) => { setFotos(pr.imgs?.fotos || []); setData(pr.imgs?.data || ""); setSelId(null); polaroideCfg.set(pr.cfg); },
  };

  return (
    <div className="cz-raiz mx-auto max-w-7xl px-4 pt-6 pb-28">
      <style>{`
        .cz-print { position: absolute; left: -20000px; top: 0; }
        @media print {
          @page { size: ${N.W}mm ${N.H}mm; margin: 0; }
          html, body { width: ${N.W}mm !important; height: auto !important; }
          .cz-raiz { padding: 0 !important; margin: 0 !important; max-width: none !important; }
          .cz-tela { display: none !important; }
          .cz-print { position: static !important; display: block !important; }
          .cz-print .cz-folha { break-after: page; page-break-after: always; }
          .cz-print .cz-folha:last-child { break-after: auto; page-break-after: auto; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>
      <input ref={inp} type="file" accept="image/*,.jpg,.jpeg,.png,.webp" multiple hidden onChange={(e) => { enviar(e.target.files); e.target.value = ""; }} />
      <div className="cz-tela grid gap-5 lg:grid-cols-[400px_minmax(0,1fr)]">
        <BarraEditor tipo="polaroides" abas={abas} historico={hist} onImprimir={imprimir} onPdfLeve={comAviso((prog) => baixarPdfLeveFolhas({ raiz: ".cz-print", folhas: ".cz-folha", nome: "polaroides", aoProgresso: prog }))} rotuloImprimir={tl(folhas.length === 1 ? "Imprimir · {0} folha" : "Imprimir · {0} folhas", { 0: folhas.length })} adaptador={adaptador} aoRestaurar={() => {}} />
        <Fluxo cls={`flex flex-col gap-4 min-w-0 ${abas.clsEditar}`}>
          <Painel titulo={tl("📷 Suas fotos")}>
            <p className="text-[11px] text-[#6B6458] leading-relaxed">{tl("Envie todas as fotos de uma vez (selecione vários arquivos). Cada foto vira uma polaroide; imprima tudo junto, aproveitando a folha.")}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => inp.current?.click()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#24344D] text-white text-xs font-semibold"><MdUploadFile size={15} />{" "}{tl("Enviar fotos")}</button>
              <button type="button" onClick={legendaNome} disabled={!fotos.length} className="px-3 py-1.5 rounded-lg border border-[#D8CBA8] bg-white text-xs disabled:opacity-40">{tl("Legenda = nome do arquivo")}</button>
              <button type="button" onClick={limpar} disabled={!fotos.length} className="px-3 py-1.5 rounded-lg border border-[#E9A7A7] bg-white text-[#8B2E3F] text-xs disabled:opacity-40">{tl("Remover todas")}</button>
            </div>
            <div className="text-xs text-[#24344D]">{tl("{0} foto(s)", { 0: fotos.length })}</div>
            <div className="flex flex-wrap gap-1.5 max-h-52 overflow-auto">
              {fotos.map((f) => (
                <div key={f.id} className={`relative w-16 h-16 rounded border overflow-hidden ${sel?.id === f.id ? "ring-2 ring-[#8B1D2C]" : "border-[#D8CBA8]"}`}>
                  <button type="button" onClick={() => setSelId(f.id)} className="w-full h-full" aria-label={tl("Selecionar foto")}><img src={f.src} alt="" className="w-full h-full object-cover" /></button>
                  <button type="button" onClick={() => setFotos((l) => l.filter((x) => x.id !== f.id))} className="absolute top-0 right-0 w-5 h-5 bg-white/90 text-[#8B2E3F] text-xs leading-none rounded-bl" aria-label={tl("Remover a foto")}>✕</button>
                </div>))}
            </div>
            {sel && (
              <div className="rounded-xl border border-dashed border-[#D8CBA8] bg-[#FBF8F1] p-3 flex flex-col gap-2">
                <Campo rotulo={tl("Legenda desta foto")}><input className={entrada} value={sel.legenda} onChange={(e) => setFoto(sel.id, { legenda: e.target.value })} /></Campo>
                <div className="grid grid-cols-2 gap-3">
                  <Faixa rotulo={tl("Zoom")} valor={sel.zoom} min={1} max={3} step={0.05} un="×" onChange={(v) => setFoto(sel.id, { zoom: v })} />
                  <Campo rotulo={tl("Cópias")}><NumInput min={1} max={100} className={entrada} value={sel.copias} onChange={(e) => setFoto(sel.id, { copias: Math.max(1, Number(e.target.value) || 1) })} /></Campo>
                  <Faixa rotulo={tl("Foto ↔")} valor={sel.x} min={-50} max={50} onChange={(v) => setFoto(sel.id, { x: v })} />
                  <Faixa rotulo={tl("Foto ↕")} valor={sel.y} min={-50} max={50} onChange={(v) => setFoto(sel.id, { y: v })} />
                </div>
                <button type="button" onClick={aplicarAjuste} className="self-start px-3 py-1.5 rounded-lg border border-[#D8CBA8] bg-white text-xs">{tl("Aplicar este ajuste a todas")}</button>
              </div>)}
          </Painel>

          <Painel titulo={tl("🖼️ Formato")}>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(MODELOS_PL).map(([k, v]) => (
                <button key={k} type="button" onClick={() => set({ modelo: k })} className={`rounded-lg border-2 p-1.5 bg-white flex flex-col items-center gap-1 ${cfg.modelo === k ? "border-[#8B1D2C]" : "border-[#E8DFC8]"}`}>
                  <div style={{ height: 56, display: "flex", alignItems: "center" }}><div style={{ width: v.w * (56 / Math.max(v.w, v.h)), height: v.h * (56 / Math.max(v.w, v.h)), background: "#fff", border: "1px solid #bbb", position: "relative", boxShadow: "0 1px 3px #0003" }}><div style={{ position: "absolute", left: `${(v.foto.x / v.w) * 100}%`, top: `${(v.foto.y / v.h) * 100}%`, width: `${(v.foto.w / v.w) * 100}%`, height: `${((v.foto.h + (v.foto.passo || 0) * (v.n - 1)) / v.h) * 100}%`, background: "#cfd6dd" }} /></div></div>
                  <span className="text-[10px] text-[#24344D] leading-tight text-center">{v.nome}</span>
                </button>))}
            </div>
          </Painel>

          <Painel titulo={tl("🎛️ Moldura e legenda")}>
            <div className="flex flex-wrap gap-2 items-center">
              {CORES_PL.map((c) => <button key={c} type="button" onClick={() => set({ cor: c })} className={`w-7 h-7 rounded-full border-2 ${cfg.cor === c ? "border-[#8B1D2C]" : "border-[#D8CBA8]"}`} style={{ background: c }} aria-label={c} />)}
              <Cor rotulo={tl("Cor da moldura")} valor={cfg.cor} onChange={(v) => set({ cor: v })} />
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
              <label className="flex gap-2 items-center"><input type="checkbox" checked={cfg.mostrarLegenda} onChange={(e) => set({ mostrarLegenda: e.target.checked })} />{tl("Mostrar legenda")}</label>
              <label className="flex gap-2 items-center"><input type="checkbox" checked={cfg.sombra} onChange={(e) => set({ sombra: e.target.checked })} />{tl("Sombra leve")}</label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo={tl("Fonte da legenda")}><select className={entrada} value={cfg.fonte} onChange={(e) => set({ fonte: e.target.value })}><OpcoesFonte lista={FONTES_PAR} /></select></Campo>
              <Campo rotulo={tl("Data em todas (opcional)")}><input className={entrada} value={data} onChange={(e) => setData(e.target.value)} placeholder="12/2026" /></Campo>
              <Faixa rotulo={tl("Tamanho da legenda")} valor={cfg.tam} min={0.5} max={2} step={0.05} un="×" onChange={(v) => set({ tam: v })} />
              <Campo rotulo={tl("Decoração")}><select className={entrada} value={cfg.fita} onChange={(e) => set({ fita: e.target.value })}>{Object.entries(FITAS_PL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Cor rotulo={tl("Cor da legenda")} valor={cfg.legendaCor} onChange={(v) => set({ legendaCor: v })} />
              <Cor rotulo={tl("Cor da fita")} valor={cfg.fitaCor} onChange={(v) => set({ fitaCor: v })} />
            </div>
          </Painel>
        </Fluxo>

        <div className={`pre-fixa flex flex-col gap-4 min-w-0 ${abas.clsVer}`}>
          <Painel titulo={tl("📄 Papel e impressão")}>
            <BotaoPadrao onClick={() => { polaroideCfg.resetar(["papel", "margem", "espaco", "guias"]); toast.success(tl("Medidas padrão restauradas")); }} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Campo rotulo={tl("Papel da impressora")}><select className={entrada} value={cfg.papel} onChange={(e) => set({ papel: e.target.value })}>{Object.entries(PAPEIS).map(([k, v]) => <option key={k} value={k}>{v.nome}</option>)}</select></Campo>
              <Campo rotulo={tl("Margem (mm)")}><NumInput min={0} className={entrada} value={cfg.margem} onChange={(e) => set({ margem: Math.max(0, Number(e.target.value) || 0) })} /></Campo>
              <Campo rotulo={tl("Espaço (mm)")}><NumInput min={0} className={entrada} value={cfg.espaco} onChange={(e) => set({ espaco: Math.max(0, Number(e.target.value) || 0) })} /></Campo>
              <label className="flex gap-2 items-center text-xs"><input type="checkbox" checked={cfg.guias} onChange={(e) => set({ guias: e.target.checked })} />{tl("Guias de corte")}</label>
            </div>
            <div className="text-xs text-[#24344D]">{N.porFolha ? <><b>{unidades.length}</b> {unidades.length === 1 ? tl("unidade") : tl("unidades")} · <b>{tl("{0} por folha", { 0: N.porFolha })}</b> → <b>{folhas.length}</b> {folhas.length === 1 ? tl("folha") : tl("folhas")}</> : <span className="text-[#8B1D2C] font-semibold">{tl("Não cabe nesse papel.")}</span>}</div>
          </Painel>
          <Painel titulo={tl("👀 Pré-visualização")} cls="pre-fixa">
            <div className="overflow-auto rounded-lg bg-[#ddd] p-4 flex justify-center"><div style={{ zoom: escala, width: "fit-content" }}>{uni(unidades[0] || (sel ? [sel] : []), 0)}</div></div>
          </Painel>
        </div>
      </div>
      <div className="cz-print">
        {folhas.map((f, i) => (
          <div key={i} className="cz-folha" style={{ position: "relative", width: `${N.W}mm`, height: `${N.H}mm`, background: "#fff", overflow: "hidden" }}>
            {f.map((u, k) => N.pos[k] && (
              <div key={k} style={{ position: "absolute", left: `${N.pos[k].x}mm`, top: `${N.pos[k].y}mm`, outline: cfg.guias ? "0.1mm dashed #999" : "none", outlineOffset: "0.6mm" }}>{uni(u, k)}</div>))}
          </div>))}
      </div>
    </div>
  );
}
