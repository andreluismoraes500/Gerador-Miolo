// Camadas livres: textos, campos do produto, emojis, formas, faixas e imagens que o usuário arrasta onde quiser.
// CamadasRender desenha por cima de qualquer base (cartaz, cardápio, polaroide); EditorCamadas é o painel de edição.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-hot-toast";
import { MdAdd, MdDeleteOutline, MdContentCopy, MdUploadFile, MdFlipToFront, MdFlipToBack } from "react-icons/md";
import { Forma, FORMAS_ADORNO } from "../etiqueta/Etiqueta";
import { EMOJIS } from "../../lib/stickers";
import { lerImagem } from "../../lib/lerImagem";
import OpcoesFonte from "../ui/OpcoesFonte";
import Faixa from "../ui/Faixa";
import { FONTES_PAR } from "../../lib/fontes";
import { tl } from "../../i18n";

const MM = 3.7795;
const mm = (v) => `${v}mm`;
export const novoIdCam = () => Math.random().toString(36).slice(2, 9);
const entrada = "w-full rounded-lg border border-[#D8CBA8] bg-white px-2 py-1.5 text-sm";
const Btn = ({ children, ...p }) => <button type="button" {...p} className={`inline-flex items-center gap-1 rounded-lg border border-[#D8CBA8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#24344D] ${p.className || ""}`}>{children}</button>;
const sub = (t, vars) => String(t ?? "").replace(/\{(\w+)\}/g, (m, k) => (k in vars ? (vars[k] ?? "") : m));

// Substitui {campo} pelos dados do produto/cardápio/foto.
export function CamadasRender({ camadas = [], vars = {}, foto, ed }) {
  return (
    <>
      {camadas.map((x) => {
        if (x.oculta) return null;
        const sel = ed?.sel?.id === x.id;
        let corpo = null;
        if (x.tipo === "texto") {
          corpo = (
            <div style={{ fontFamily: x.fonte || "'Montserrat', sans-serif", fontSize: mm(x.tam), color: x.c || "#111", fontWeight: x.negrito ? 800 : 400, fontStyle: x.italico ? "italic" : "normal", textTransform: x.maiusc ? "uppercase" : "none", textAlign: x.alinha || "center", lineHeight: 1.08, width: x.larg ? mm(x.larg) : "max-content", whiteSpace: x.larg ? "pre-wrap" : "pre", textShadow: x.sombra ? "0.4mm 0.4mm 0.8mm rgba(0,0,0,.35)" : "none" }}>{sub(x.v, vars)}</div>
          );
        } else if (x.tipo === "emoji") corpo = <div style={{ fontSize: mm(x.tam), lineHeight: 1 }}>{x.v}</div>;
        else if (x.tipo === "forma") corpo = <Forma k={x.v} cor={x.c || "#e30613"} tam={x.tam} />;
        else if (x.tipo === "faixa") corpo = <div style={{ width: mm(x.tam), height: mm(x.alt || 10), background: x.c || "#e30613", borderRadius: mm(x.raio || 0) }} />;
        else if (x.tipo === "img") corpo = <img src={x.v} alt="" style={{ width: mm(x.tam), height: x.alt ? mm(x.alt) : "auto", objectFit: "contain", display: "block" }} />;
        else if (x.tipo === "foto") {
          corpo = (
            <div style={{ width: mm(x.tam), height: mm(x.alt || x.tam), display: "grid", placeItems: "center", overflow: "hidden", borderRadius: mm(x.raio || 0) }}>
              {foto ? <img src={foto} alt="" style={{ width: "100%", height: "100%", objectFit: x.modo === "preencher" ? "cover" : "contain" }} />
                : ed ? <div className="cz-ph" style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", border: "0.5mm dashed #888", boxSizing: "border-box", color: "#888", fontSize: mm(Math.min(x.tam, x.alt || x.tam) * 0.1), fontFamily: "Arial" }}>{tl("FOTO DO PRODUTO")}</div> : null}
            </div>
          );
        }
        return (
          <div key={x.id} onPointerDown={ed ? (e) => ed.down(e, { id: x.id }) : undefined}
            style={{ position: "absolute", left: `${x.x}%`, top: `${x.y}%`, transform: `translate(-50%, -50%) rotate(${x.rot || 0}deg)`, opacity: (x.op ?? 100) / 100, pointerEvents: ed ? "auto" : "none", cursor: ed ? "move" : "default", outline: sel ? "0.5mm dashed #1d6fe0" : "none", outlineOffset: "0.6mm", touchAction: "none" }}>
            <div style={{ pointerEvents: "none" }}>{corpo}</div>
          </div>
        );
      })}
    </>
  );
}

const TIPOS_FIXOS = ["texto"];
export default function EditorCamadas({ camadas, onChange, w, h, render, campos = [], temFoto = false, fonteIni, corIni = "#111111", ajuda, slot, zoom, onMontado }) {
  const cvRef = useRef(null), inp = useRef(null);
  const [sel, setSel] = useState(null);
  const [aba, setAba] = useState("texto");
  const Z = slot && zoom ? zoom : Math.min(1.6, 360 / (w * MM), 420 / (h * MM));
  useEffect(() => { onMontado?.(true); return () => onMontado?.(false); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const m = Math.min(w, h);
  const cur = useRef(camadas); cur.current = camadas;
  const upd = (id, p) => onChange(cur.current.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const x = camadas.find((c) => c.id === sel?.id);

  const down = (e, s) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.stopPropagation(); e.preventDefault();
    setSel(s);
    const rect = cvRef.current.getBoundingClientRect();
    const ini = cur.current.find((c) => c.id === s.id) || {};
    const x0 = e.clientX, y0 = e.clientY, alvo = e.currentTarget;
    try { alvo.setPointerCapture(e.pointerId); } catch { /* ignora */ }
    let q = 0, ult = null, fim = false;
    const aplicar = () => { q = 0; if (!ult) return; upd(s.id, { x: Math.min(100, Math.max(0, Math.round((ini.x + (ult.x / rect.width) * 100) * 10) / 10)), y: Math.min(100, Math.max(0, Math.round((ini.y + (ult.y / rect.height) * 100) * 10) / 10)) }); };
    const mover = (ev) => { ult = { x: ev.clientX - x0, y: ev.clientY - y0 }; if (!q) q = requestAnimationFrame(aplicar); };
    const soltar = () => {
      if (fim) return; fim = true; cancelAnimationFrame(q); aplicar();
      ["pointermove", "pointerup", "pointercancel", "lostpointercapture"].forEach((n) => alvo.removeEventListener(n, n === "pointermove" ? mover : soltar));
    };
    alvo.addEventListener("pointermove", mover);
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => alvo.addEventListener(n, soltar));
  };

  const adicionar = (p) => {
    const n = cur.current.length;
    const novo = { id: novoIdCam(), x: 50 + ((n * 9) % 36) - 18, y: 50 + ((n * 13) % 30) - 15, tam: Math.max(4, Math.round(m * 0.12)), rot: 0, op: 100, ...p };
    onChange([...cur.current, novo]); setSel({ id: novo.id });
  };
  const duplicar = () => { if (!x) return; const n = { ...x, id: novoIdCam(), x: Math.min(100, x.x + 5), y: Math.min(100, x.y + 5) }; onChange([...camadas, n]); setSel({ id: n.id }); };
  const excluir = () => { if (!x) return; onChange(camadas.filter((c) => c.id !== x.id)); setSel(null); };
  const ordem = (frente) => { if (!x) return; const l = camadas.filter((c) => c.id !== x.id); onChange(frente ? [...l, x] : [x, ...l]); };
  const mexer = (dx, dy) => x && upd(x.id, { x: Math.min(100, Math.max(0, x.x + dx)), y: Math.min(100, Math.max(0, x.y + dy)) });
  const enviarImg = async (f) => { try { adicionar({ tipo: "img", v: await lerImagem(f, 900), tam: Math.round(m * 0.4) }); } catch { toast.error(tl("Não foi possível ler a imagem.")); } };
  const abas = [["texto", tl("🔤 Texto")], ...(campos.length ? [["campos", tl("🏷️ Campos")]] : []), ["emoji", tl("😀 Emojis")], ["forma", tl("⭐ Formas")], ["faixa", tl("▬ Faixa")], ["img", tl("🖼️ Imagem")], ...(temFoto ? [["foto", tl("📷 Foto")]] : [])];
  const fonte = fonteIni || "'Montserrat', sans-serif";

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[11px] text-[#8B6A1F]">{ajuda || tl("Arraste qualquer item na prévia para posicionar. Clique para ajustar tamanho, giro e cor.")}</p>
      {slot ? (
        <>
          <div className="rounded-lg bg-[#FBF4E0] border border-[#DEC98B] px-3 py-2 text-xs text-[#24344D]">{tl("👉 Arraste os itens direto na pré-visualização ao lado (ou acima, no celular).")}</div>
          {createPortal(<div ref={cvRef} style={{ zoom: Z, width: "fit-content", boxShadow: "0 4px 16px #0004" }} onPointerDown={() => setSel(null)}>{render({ sel, down })}</div>, slot)}
        </>
      ) : (
      <div className="grid place-items-center overflow-auto rounded-xl bg-[repeating-conic-gradient(#e9e4d6_0%_25%,#f6f2e6_0%_50%)] [background-size:16px_16px] p-4" onPointerDown={() => setSel(null)}>
        <div ref={cvRef} style={{ zoom: Z, width: "fit-content", boxShadow: "0 3px 14px #0004" }}>{render({ sel, down })}</div>
      </div>
      )}

      {x && (
        <div className="rounded-xl border border-[#D8CBA8] bg-white p-3 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <b className="text-xs text-[#24344D]">{tl("Item selecionado")}</b>
            <span className="ml-auto flex gap-1">{[["←", -2, 0], ["↑", 0, -2], ["↓", 0, 2], ["→", 2, 0]].map(([c, dx, dy]) => <Btn key={c} onClick={() => mexer(dx, dy)} className="w-8 justify-center">{c}</Btn>)}</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Faixa rotulo={x.tipo === "texto" ? tl("Tamanho da letra") : tl("Tamanho")} valor={x.tam} min={1} max={Math.max(60, Math.round(Math.max(w, h)))} step={0.5} un=" mm" onChange={(v) => upd(x.id, { tam: v })} />
            <Faixa rotulo={tl("Giro")} valor={x.rot || 0} min={-180} max={180} un="°" onChange={(v) => upd(x.id, { rot: v })} />
            <Faixa rotulo={tl("Opacidade")} valor={x.op ?? 100} min={10} max={100} un="%" onChange={(v) => upd(x.id, { op: v })} />
            {["faixa", "foto", "img"].includes(x.tipo) && <Faixa rotulo={tl("Altura")} valor={x.alt || (x.tipo === "img" ? 0 : 10)} min={x.tipo === "img" ? 0 : 1} max={Math.round(h)} step={0.5} un=" mm" onChange={(v) => upd(x.id, { alt: v })} />}
            {["faixa", "foto"].includes(x.tipo) && <Faixa rotulo={tl("Cantos arredondados")} valor={x.raio || 0} min={0} max={50} un=" mm" onChange={(v) => upd(x.id, { raio: v })} />}
            {x.tipo === "texto" && <Faixa rotulo={tl("Largura da caixa (0 = livre)")} valor={x.larg || 0} min={0} max={Math.round(w)} un=" mm" onChange={(v) => upd(x.id, { larg: v || undefined })} />}
            {["texto", "forma", "faixa"].includes(x.tipo) && <label className="flex flex-col gap-0.5 text-xs font-semibold text-[#24344D]">{tl("Cor")}<input type="color" className="h-8 w-full rounded" value={x.c || corIni} onChange={(e) => upd(x.id, { c: e.target.value })} /></label>}
          </div>
          {x.tipo === "texto" && (
            <div className="grid gap-2">
              <textarea rows={2} className={entrada} value={x.v} onChange={(e) => upd(x.id, { v: e.target.value })} />
              <select className={entrada} value={x.fonte || fonte} onChange={(e) => upd(x.id, { fonte: e.target.value })}><OpcoesFonte lista={FONTES_PAR} /></select>
              <div className="flex flex-wrap gap-1.5">
                <Btn onClick={() => upd(x.id, { negrito: !x.negrito })} className={x.negrito ? "bg-[#24344D] !text-white" : ""}><b>N</b></Btn>
                <Btn onClick={() => upd(x.id, { italico: !x.italico })} className={x.italico ? "bg-[#24344D] !text-white" : ""}><i>I</i></Btn>
                <Btn onClick={() => upd(x.id, { maiusc: !x.maiusc })} className={x.maiusc ? "bg-[#24344D] !text-white" : ""}>AA</Btn>
                <Btn onClick={() => upd(x.id, { sombra: !x.sombra })} className={x.sombra ? "bg-[#24344D] !text-white" : ""}>{tl("Sombra")}</Btn>
                {["left", "center", "right"].map((a) => <Btn key={a} onClick={() => upd(x.id, { alinha: a })} className={(x.alinha || "center") === a ? "bg-[#24344D] !text-white" : ""}>{a === "left" ? "⟸" : a === "right" ? "⟹" : "⟺"}</Btn>)}
              </div>
            </div>
          )}
          {x.tipo === "foto" && <Btn onClick={() => upd(x.id, { modo: x.modo === "preencher" ? "caber" : "preencher" })}>{x.modo === "preencher" ? tl("Foto: preencher") : tl("Foto: caber inteira")}</Btn>}
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => upd(x.id, { x: 50 })}>{tl("Centralizar ↔")}</Btn>
            <Btn onClick={() => upd(x.id, { y: 50 })}>{tl("Centralizar ↕")}</Btn>
            <Btn onClick={() => ordem(true)}><MdFlipToFront size={14} />{" "}{tl("Frente")}</Btn>
            <Btn onClick={() => ordem(false)}><MdFlipToBack size={14} />{" "}{tl("Trás")}</Btn>
            <Btn onClick={duplicar}><MdContentCopy size={13} />{" "}{tl("Duplicar")}</Btn>
            <Btn onClick={excluir}><MdDeleteOutline size={15} />{" "}{tl("Excluir")}</Btn>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[#E8DFC8] bg-[#FBF8F1] p-3 flex flex-col gap-2">
        <div className="flex flex-wrap gap-1.5">
          {abas.map(([k, n]) => (
            <button key={k} type="button" onClick={() => setAba(k)} className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${aba === k ? "border-[#24344D] bg-[#24344D] text-white" : "border-[#D8CBA8] bg-white text-[#24344D]"}`}>{n}</button>
          ))}
          {camadas.length > 0 && <button type="button" className="ml-auto text-[11px] text-[#8B1D2C] underline" onClick={() => { if (window.confirm(tl("Remover todos os itens livres?"))) { onChange([]); setSel(null); } }}>{tl("Limpar tudo ({0})", { 0: camadas.length })}</button>}
        </div>
        {aba === "texto" && <Btn onClick={() => adicionar({ tipo: "texto", v: tl("Seu texto"), tam: Math.max(3, Math.round(m * 0.06)), c: corIni, fonte, negrito: true })}><MdAdd size={15} />{" "}{tl("Adicionar texto")}</Btn>}
        {aba === "campos" && (
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap gap-1.5">{campos.map(([k, n, ex]) => <Btn key={k} onClick={() => adicionar({ tipo: "texto", v: `{${k}}`, tam: Math.max(3, Math.round(m * 0.07)), c: corIni, fonte, negrito: true, ...(ex || {}) })}>{n}</Btn>)}</div>
            <span className="text-[11px] text-[#8B6A1F]">{tl("Os campos entre chaves são trocados pelos dados de cada item. Você também pode escrever neles, como: R$ {0}", { 0: "{por}" })}</span>
          </div>
        )}
        {aba === "emoji" && <div className="flex max-h-40 flex-wrap gap-1 overflow-auto">{EMOJIS.map((e) => <button key={e} type="button" onClick={() => adicionar({ tipo: "emoji", v: e, tam: Math.round(m * 0.14) })} className="h-9 w-9 rounded-lg border border-[#E8DFC8] bg-white text-xl hover:bg-[#F3ECD8]">{e}</button>)}</div>}
        {aba === "forma" && <div className="flex flex-wrap gap-2">{Object.entries(FORMAS_ADORNO).map(([k, f]) => (
          <button key={k} type="button" onClick={() => adicionar({ tipo: "forma", v: k, c: "#e30613", tam: Math.round(m * 0.18) })} className="flex w-16 flex-col items-center gap-1 rounded-lg border border-[#E8DFC8] bg-white p-1.5 text-[10px]"><svg viewBox="0 0 24 24" width="26" height="26" style={{ overflow: "visible" }}><Forma_Mini k={k} /></svg>{f.nome}</button>))}</div>}
        {aba === "faixa" && <Btn onClick={() => adicionar({ tipo: "faixa", c: "#e30613", tam: Math.round(w * 0.8), alt: Math.round(h * 0.08), raio: 2 })}><MdAdd size={15} />{" "}{tl("Adicionar faixa / caixa colorida")}</Btn>}
        {aba === "foto" && <Btn onClick={() => adicionar({ tipo: "foto", tam: Math.round(w * 0.7), alt: Math.round(h * 0.4), modo: "caber" })}><MdAdd size={15} />{" "}{tl("Adicionar a foto do produto")}</Btn>}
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
void TIPOS_FIXOS;
function Forma_Mini({ k }) { const f = FORMAS_ADORNO[k]; return f?.flor ? <circle cx="12" cy="12" r="8" fill="#e30613" /> : f?.arco ? <path d="M3 18A9 9 0 0 1 21 18" stroke="#e30613" strokeWidth="3" fill="none" /> : <path d={f?.d} fill="#e30613" />; }
