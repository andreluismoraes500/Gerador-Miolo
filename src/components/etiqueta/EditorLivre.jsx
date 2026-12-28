// Editor livre da etiqueta: arraste cada detalhe (nome, matéria, série, escola, ícone) e cole stickers
// (emojis, formas, fitas, textos e imagens). O que você fizer vale para todas as etiquetas da folha.
import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { MdAdd, MdDeleteOutline, MdContentCopy, MdUploadFile, MdFlipToFront, MdFlipToBack, MdRestartAlt, MdVisibility, MdVisibilityOff } from "react-icons/md";
import Etiqueta, { FORMAS_ADORNO } from "./Etiqueta";
import { EMOJIS, WASHI } from "../../lib/stickers";
import { etiquetasCfg, FONTES_ET, novoIdEt, PECAS_ET } from "../../lib/etiquetas";
import { lerImagem } from "../../lib/lerImagem";
import OpcoesFonte from "../ui/OpcoesFonte";
import { tl } from "../../i18n";

const MM = 3.7795;
const entrada = "w-full rounded-lg border border-[#D8CBA8] bg-white px-2 py-1.5 text-sm";
// Campo numérico que aceita digitar livremente (inclusive "-" e valores parciais) e só aplica números válidos.
function Num({ valor, min, max, step, onChange }) {
  const [txt, setTxt] = useState(String(Math.round(valor * 10) / 10));
  const ref = useRef(null);
  useEffect(() => { if (document.activeElement !== ref.current) setTxt(String(Math.round(valor * 10) / 10)); }, [valor]);
  return (
    <input ref={ref} type="text" inputMode="decimal" value={txt} className="w-16 rounded-lg border border-[#D8CBA8] bg-white px-1.5 py-0.5 text-center text-xs"
      onChange={(e) => { setTxt(e.target.value); const n = Number(e.target.value.replace(",", ".")); if (e.target.value.trim() !== "" && Number.isFinite(n)) onChange(Math.min(max, Math.max(min, n))); }}
      onBlur={() => setTxt(String(Math.round(valor * 10) / 10))}
      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); e.stopPropagation(); }} />
  );
}
const Faixa = ({ rotulo, valor, min, max, step = 1, un = "", onChange }) => (
  <div className="flex flex-col gap-0.5 text-xs text-[#24344D]">
    <div className="flex items-center justify-between gap-2"><span className="font-semibold">{rotulo}</span><span className="flex items-center gap-1"><Num valor={valor} min={min} max={max} step={step} onChange={onChange} />{un}</span></div>
    <input type="range" min={min} max={max} step={step} value={Math.min(max, Math.max(min, valor))} onChange={(e) => onChange(Number(e.target.value))} />
  </div>
);
const Btn = ({ children, ...p }) => <button type="button" {...p} className={`inline-flex items-center gap-1 rounded-lg border border-[#D8CBA8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#24344D] hover:border-[#24344D] ${p.className || ""}`}>{children}</button>;

const MAIS_EMOJIS = ["🎒", "📏", "✂️", "🖍️", "🖊️", "📐", "🧮", "🔬", "🌎", "🚀", "🦄", "🦖", "🐼", "🦊", "🐥", "🐸", "🦁", "🐢", "👑", "🏅", "⚽", "🏀", "🎸", "🎤", "🧩", "🪁", "🍎", "🍌", "🍦", "🍪"];
const TODOS_EMOJIS = [...new Set([...EMOJIS, ...MAIS_EMOJIS])];

export default function EditorLivre({ cfg, it, sel, setSel }) {
  const cvRef = useRef(null);
  const inp = useRef(null);
  const [aba, setAba] = useState("emoji");
  const m = Math.min(cfg.w, cfg.h);
  const Z = Math.min(6, 560 / (cfg.w * MM), 340 / (cfg.h * MM));
  const set = (p) => etiquetasCfg.set(p);
  const cur = () => etiquetasCfg.get();

  const updPeca = (id, p) => set({ pecas: { ...cur().pecas, [id]: { ...(cur().pecas[id] || {}), ...p } } });
  const updExtra = (id, p) => set({ extras: cur().extras.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  const extra = sel?.tipo === "extra" ? cfg.extras.find((x) => x.id === sel.id) : null;
  const peca = sel?.tipo === "peca" ? { ...(cfg.pecas[sel.id] || {}) } : null;

  const down = (e, s) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.stopPropagation(); e.preventDefault();
    setSel(s);
    const rect = cvRef.current.getBoundingClientRect();
    const pxmm = rect.width / cfg.w;
    const st = cur();
    const ini = s.tipo === "peca" ? { dx: st.pecas[s.id]?.dx || 0, dy: st.pecas[s.id]?.dy || 0 } : (() => { const x = st.extras.find((q) => q.id === s.id); return { x: x?.x ?? 50, y: x?.y ?? 50 }; })();
    const x0 = e.clientX, y0 = e.clientY, alvo = e.currentTarget;
    try { alvo.setPointerCapture(e.pointerId); } catch { /* ignora */ }
    let q = 0, ult = null, fim = false;
    const aplicar = () => {
      q = 0; if (!ult) return;
      if (s.tipo === "peca") updPeca(s.id, { dx: Math.round((ini.dx + ult.x / pxmm) * 10) / 10, dy: Math.round((ini.dy + ult.y / pxmm) * 10) / 10 });
      else updExtra(s.id, { x: Math.min(100, Math.max(0, Math.round((ini.x + (ult.x / rect.width) * 100) * 10) / 10)), y: Math.min(100, Math.max(0, Math.round((ini.y + (ult.y / rect.height) * 100) * 10) / 10)) });
    };
    const mover = (ev) => { ult = { x: ev.clientX - x0, y: ev.clientY - y0 }; if (!q) q = requestAnimationFrame(aplicar); };
    const soltar = () => {
      if (fim) return; fim = true; cancelAnimationFrame(q); aplicar();
      ["pointermove", "pointerup", "pointercancel", "lostpointercapture"].forEach((n) => alvo.removeEventListener(n, n === "pointermove" ? mover : soltar));
    };
    alvo.addEventListener("pointermove", mover);
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => alvo.addEventListener(n, soltar));
  };

  const adicionar = (parcial) => {
    const n = cur().extras.length;
    const x = { id: novoIdEt(), x: 50 + ((n * 9) % 36) - 18, y: 50 + ((n * 13) % 30) - 15, tam: Math.max(4, Math.round(m * 0.28)), rot: 0, op: 100, ...parcial };
    set({ extras: [...cur().extras, x] });
    setSel({ tipo: "extra", id: x.id });
  };
  const duplicar = () => { if (!extra) return; const x = { ...extra, id: novoIdEt(), x: Math.min(100, extra.x + 6), y: Math.min(100, extra.y + 6) }; set({ extras: [...cur().extras, x] }); setSel({ tipo: "extra", id: x.id }); };
  const excluir = () => { if (!extra) return; set({ extras: cur().extras.filter((x) => x.id !== extra.id) }); setSel(null); };
  const ordem = (frente) => { if (!extra) return; const l = cur().extras.filter((x) => x.id !== extra.id); set({ extras: frente ? [...l, extra] : [extra, ...l] }); };
  const enviarImg = async (f) => {
    try { const src = await lerImagem(f, 500); adicionar({ tipo: "img", v: src, tam: Math.round(m * 0.55) }); }
    catch { toast.error(tl("Não foi possível ler a imagem.")); }
  };
  const mexer = (dx, dy) => {
    if (extra) updExtra(extra.id, { x: Math.min(100, Math.max(0, extra.x + dx)), y: Math.min(100, Math.max(0, extra.y + dy)) });
    else if (peca) updPeca(sel.id, { dx: (peca.dx || 0) + dx * 0.5, dy: (peca.dy || 0) + dy * 0.5 });
  };
  const Seta = ({ c, dx, dy }) => <Btn onClick={() => mexer(dx, dy)} className="w-8 justify-center">{c}</Btn>;

  const ed = { sel, down };
  return (
    <div className="flex flex-col gap-3">
      <style>{".et-ed *{pointer-events:none}"}</style>
      <p className="text-[11px] text-[#8B6A1F]">{tl("Arraste qualquer detalhe da etiqueta (nome, matéria, série, escola, ícone) ou os stickers. Clique para ajustar tamanho, giro e cor. Vale para todas as etiquetas.")}</p>
      <div className="grid place-items-center overflow-auto rounded-xl bg-[repeating-conic-gradient(#e9e4d6_0%_25%,#f6f2e6_0%_50%)] [background-size:16px_16px] p-5" onPointerDown={() => setSel(null)}>
        <div ref={cvRef} style={{ zoom: Z, width: "fit-content", boxShadow: "0 3px 14px #0004" }}>
          <Etiqueta cfg={cfg} it={it} ed={ed} />
        </div>
      </div>

      {(extra || peca) && (
        <div className="rounded-xl border border-[#D8CBA8] bg-white p-3 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <b className="text-xs text-[#24344D]">{peca ? PECAS_ET[sel.id] : "Sticker selecionado"}</b>
            <span className="ml-auto flex gap-1"><Seta c="←" dx={-2} dy={0} /><Seta c="↑" dx={0} dy={-2} /><Seta c="↓" dx={0} dy={2} /><Seta c="→" dx={2} dy={0} /></span>
          </div>
          {peca && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Faixa rotulo={tl("Tamanho")} valor={(peca.s || 1) * 100} min={30} max={300} un="%" onChange={(v) => updPeca(sel.id, { s: v / 100 })} />
                <Faixa rotulo={tl("Giro")} valor={peca.r || 0} min={-90} max={90} un="°" onChange={(v) => updPeca(sel.id, { r: v })} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {sel.id !== "emoji" && <label className="flex items-center gap-1 text-xs">{tl("Cor")}{" "}<input type="color" className="h-7 w-10 rounded" value={peca.c || "#000000"} onChange={(e) => updPeca(sel.id, { c: e.target.value })} /></label>}
                {peca.c && <Btn onClick={() => updPeca(sel.id, { c: undefined })}>{tl("Cor original")}</Btn>}
                <Btn onClick={() => updPeca(sel.id, { off: !peca.off })}>{peca.off ? <><MdVisibility size={14} />{" "}{tl("Mostrar")}</> : <><MdVisibilityOff size={14} />{" "}{tl("Ocultar")}</>}</Btn>
                <Btn onClick={() => { const p = { ...cur().pecas }; delete p[sel.id]; set({ pecas: p }); }}><MdRestartAlt size={14} />{" "}{tl("Voltar ao lugar")}</Btn>
              </div>
            </>
          )}
          {extra && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Faixa rotulo={tl("Tamanho")} valor={extra.tam} min={1} max={Math.max(40, Math.round(m * 1.6))} step={0.5} un=" mm" onChange={(v) => updExtra(extra.id, { tam: v })} />
                <Faixa rotulo={tl("Giro")} valor={extra.rot || 0} min={-180} max={180} un="°" onChange={(v) => updExtra(extra.id, { rot: v })} />
                <Faixa rotulo={tl("Opacidade")} valor={extra.op ?? 100} min={10} max={100} un="%" onChange={(v) => updExtra(extra.id, { op: v })} />
                {(extra.tipo === "forma" || extra.tipo === "texto") && <label className="flex flex-col gap-0.5 text-xs font-semibold text-[#24344D]">{tl("Cor")}<input type="color" className="h-8 w-full rounded" value={extra.c || cfg.cor1} onChange={(e) => updExtra(extra.id, { c: e.target.value })} /></label>}
              </div>
              {extra.tipo === "texto" && (
                <div className="grid grid-cols-2 gap-3">
                  <input className={entrada} value={extra.v} onChange={(e) => updExtra(extra.id, { v: e.target.value })} />
                  <select className={entrada} value={extra.fonte || cfg.fonte} onChange={(e) => updExtra(extra.id, { fonte: e.target.value })}><OpcoesFonte lista={FONTES_ET} /></select>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Btn onClick={() => updExtra(extra.id, { x: 50 })}>{tl("Centralizar ↔")}</Btn>
                <Btn onClick={() => updExtra(extra.id, { y: 50 })}>{tl("Centralizar ↕")}</Btn>
                <Btn onClick={() => ordem(true)}><MdFlipToFront size={14} />{" "}{tl("Frente")}</Btn>
                <Btn onClick={() => ordem(false)}><MdFlipToBack size={14} />{" "}{tl("Trás")}</Btn>
                <Btn onClick={duplicar}><MdContentCopy size={13} />{" "}{tl("Duplicar")}</Btn>
                <Btn onClick={excluir}><MdDeleteOutline size={15} />{" "}{tl("Excluir")}</Btn>
              </div>
            </>
          )}
        </div>
      )}

      <div className="rounded-xl border border-[#E8DFC8] bg-[#FBF8F1] p-3 flex flex-col gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[["emoji", "😀 Emojis"], ["forma", "⭐ Formas"], ["washi", "🎀 Fitas"], ["texto", "🔤 Texto"], ["img", "🖼️ Imagem"]].map(([k, n]) => (
            <button key={k} type="button" onClick={() => setAba(k)} className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${aba === k ? "border-[#24344D] bg-[#24344D] text-white" : "border-[#D8CBA8] bg-white text-[#24344D]"}`}>{n}</button>
          ))}
          {cfg.extras.length > 0 && <button type="button" className="ml-auto text-[11px] text-[#8B1D2C] underline" onClick={() => { set({ extras: [] }); setSel(null); }}>{tl("Limpar stickers ({0})", { 0: cfg.extras.length })}</button>}
        </div>
        {aba === "emoji" && <div className="flex max-h-40 flex-wrap gap-1 overflow-auto">{TODOS_EMOJIS.map((e) => <button key={e} type="button" onClick={() => adicionar({ tipo: "emoji", v: e })} className="h-9 w-9 rounded-lg border border-[#E8DFC8] bg-white text-xl hover:border-[#24344D]">{e}</button>)}</div>}
        {aba === "forma" && <div className="flex flex-wrap gap-2">{Object.entries(FORMAS_ADORNO).map(([k, f]) => (
          <button key={k} type="button" onClick={() => adicionar({ tipo: "forma", v: k, c: cfg.cor1 })} className="flex w-16 flex-col items-center gap-1 rounded-lg border border-[#E8DFC8] bg-white p-1.5 text-[10px] font-semibold text-[#24344D] hover:border-[#24344D]">
            <svg viewBox="0 0 24 24" width="26" height="26">{f.flor ? <g fill={cfg.cor1}>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="12" cy="6.4" rx="3.8" ry="5" transform={`rotate(${r} 12 12)`} />)}</g> : f.arco ? <g fill="none" strokeWidth="2.4" strokeLinecap="round">{[["#ff6b6b", 10], ["#ffd23f", 7.4], ["#4ecb71", 4.8]].map(([c, r]) => <path key={c} d={`M${12 - r} 18 A${r} ${r} 0 0 1 ${12 + r} 18`} stroke={c} />)}</g> : <path d={f.d} fill={cfg.cor1} />}</svg>{f.nome}
          </button>))}</div>}
        {aba === "washi" && <div className="flex flex-wrap gap-2">{[...WASHI, cfg.cor1, cfg.cor2].map((c, i) => <button key={c + i} type="button" onClick={() => adicionar({ tipo: "washi", v: c, tam: Math.max(4, Math.round(m * 0.22)), rot: -8 })} className="h-7 w-16 rounded border border-[#D8CBA8]" style={{ background: `repeating-linear-gradient(45deg, ${c}, ${c} 2mm, ${c}cc 2mm, ${c}cc 4mm)` }} />)}</div>}
        {aba === "texto" && <Btn onClick={() => adicionar({ tipo: "texto", v: tl("Texto"), tam: Math.max(3, Math.round(m * 0.18)), c: cfg.cor1, fonte: cfg.fonte })}><MdAdd size={15} />{" "}{tl("Adicionar texto livre")}</Btn>}
        {aba === "img" && (
          <div className="flex flex-wrap items-center gap-2">
            <Btn onClick={() => inp.current?.click()}><MdUploadFile size={16} />{" "}{tl("Enviar imagem / logo")}</Btn>
            <input ref={inp} type="file" accept="image/*" hidden onChange={(e) => { if (e.target.files[0]) enviarImg(e.target.files[0]); e.target.value = ""; }} />
            <span className="text-[11px] text-[#8B6A1F]">{tl("PNG com fundo transparente fica melhor.")}</span>
          </div>
        )}
      </div>
    </div>
  );
}
