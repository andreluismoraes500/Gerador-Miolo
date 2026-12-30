// Uma etiqueta escolar desenhada em milímetros (w × h). O desenho muda conforme cfg.layout.
import { createContext, useContext } from "react";
import { ajustar, fundoPadrao, pesoFonteEt } from "../../lib/etiquetas";
import { tl } from "../../i18n";

const APOIO = "'Nunito', 'Quicksand', sans-serif";
const EMOJI_FONTE = "'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji',sans-serif";
const Ctx = createContext({ cfg: {}, ed: null });

// Posição/tamanho/rotação/cor escolhidos no editor livre para cada peça (nome, matéria, série, escola, ícone).
function usePeca(id) {
  const { cfg, ed } = useContext(Ctx);
  const o = id ? cfg.pecas?.[id] : null;
  const style = {}, props = {};
  if (o) {
    style.transform = `translate(${o.dx || 0}mm, ${o.dy || 0}mm) rotate(${o.r || 0}deg) scale(${o.s || 1})`;
    if (o.off) { if (ed) style.opacity = 0.25; else style.display = "none"; }
  }
  if (ed && id) {
    props["data-peca"] = id;
    props.onPointerDown = (e) => ed.down(e, { tipo: "peca", id });
    style.cursor = "move"; style.touchAction = "none"; style.pointerEvents = "auto";
    if (ed.sel?.tipo === "peca" && ed.sel.id === id) { style.outline = "0.35mm dashed #e11d48"; style.outlineOffset = "0.6mm"; }
    else style.outline = "0.15mm dotted #94a3b8aa";
  }
  return { style, props, cor: o?.c };
}

function EmoS({ children }) {
  const P = usePeca("emoji");
  return <span {...P.props} style={{ display: "inline-block", lineHeight: 1, fontFamily: EMOJI_FONTE, ...P.style }}>{children}</span>;
}
function Emo({ style, children }) {
  return <div style={style}><EmoS>{children}</EmoS></div>;
}

// texto de apoio de uma linha que cabe na caixa W × H
function Apoio({ txt, id, x, y, w, h, cor, peso = 700, fator = 0.56, max, up, ls, alin, fonte, it }) {
  const P = usePeca(id);
  if (!txt) return null;
  const s = Math.min(max || h, h / 1.15, w / (String(txt).length * (up ? fator + 0.1 : fator)));
  return (
    <div style={{ position: "absolute", left: `${x}mm`, top: `${y}mm`, width: `${w}mm`, height: `${h}mm`, display: "flex", alignItems: "center", justifyContent: alin === "left" ? "flex-start" : "center", overflow: id ? "visible" : "hidden" }}>
      <span {...P.props} style={{ fontSize: `${Math.max(s, 1)}mm`, lineHeight: 1.1, color: P.cor || cor, fontWeight: peso, fontFamily: fonte || APOIO, whiteSpace: "nowrap", textTransform: up ? "uppercase" : undefined, letterSpacing: ls ? `${ls}mm` : undefined, fontStyle: it ? "italic" : undefined, ...P.style }}>{txt}</span>
    </div>
  );
}

function Nome({ cfg, id, nome, x, y, w, h, cor, alin = "center", linhas = 2 }) {
  const P = usePeca(id);
  const txt = cfg.nomeVazio ? "" : nome;
  const fator = cfg.maiusculas ? 0.76 : 0.62;
  const a = ajustar(cfg.maiusculas ? String(txt).toUpperCase() : txt, w, h, fator, linhas);
  return (
    <div style={{ position: "absolute", left: `${x}mm`, top: `${y}mm`, width: `${w}mm`, height: `${h}mm`, display: "flex", alignItems: "center", justifyContent: alin === "left" ? "flex-start" : "center", overflow: "visible" }}>
      <div {...P.props} style={{ display: "flex", flexDirection: "column", alignItems: alin === "left" ? "flex-start" : "center", minWidth: `${a.size * 3}mm`, minHeight: `${a.size}mm`, ...P.style }}>
        {a.linhas.map((l, i) => (
          <div key={i} style={{ fontSize: `${a.size}mm`, lineHeight: 1.08, color: P.cor || cor, fontFamily: cfg.fonte, fontWeight: pesoFonteEt(cfg.fonte), whiteSpace: "nowrap", textTransform: cfg.maiusculas ? "uppercase" : undefined }}>{l}</div>
        ))}
      </div>
    </div>
  );
}

// Desenho dos adornos do tipo "forma" (viewBox 24 × 24)
function burst(n, r1, r2) { let d = ""; for (let i = 0; i < n * 2; i += 1) { const r = i % 2 ? r2 : r1, a = (Math.PI * i) / n - Math.PI / 2; d += `${i ? "L" : "M"}${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`; } return `${d}Z`; }
export const FORMAS_ADORNO = {
  estrela: { nome: tl("Estrela"), d: "M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z" },
  coracao: { nome: tl("Coração"), d: "M12 21s-8-5.3-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.7-8 11-8 11z" },
  bola: { nome: tl("Bola"), d: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" },
  nuvem: { nome: tl("Nuvem"), d: "M7 19a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 17.8 8.6 4.8 4.8 0 0 1 18 19z" },
  raio: { nome: tl("Raio"), d: "M13.5 2L4 14h6.2l-1.2 8L20 9.5h-6.3z" },
  lua: { nome: tl("Lua"), d: "M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" },
  gota: { nome: tl("Gota"), d: "M12 2s7 7.2 7 12a7 7 0 0 1-14 0c0-4.8 7-12 7-12z" },
  losango: { nome: tl("Losango"), d: "M12 2l9 10-9 10-9-10z" },
  sol: { nome: tl("Sol"), d: `${burst(12, 11, 7.6)}` },
  selo: { nome: tl("Selo"), d: `${burst(16, 11, 9.6)}` },
  flor: { nome: tl("Flor"), flor: true },
  arco: { nome: tl("Arco-íris"), arco: true },
};
export function Forma({ k, cor, tam }) {
  const f = FORMAS_ADORNO[k] || FORMAS_ADORNO.estrela;
  return (
    <svg viewBox="0 0 24 24" width={`${tam}mm`} height={`${tam}mm`} style={{ display: "block", overflow: "visible" }}>
      {f.flor ? (<g fill={cor}>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="12" cy="6.4" rx="3.8" ry="5" transform={`rotate(${r} 12 12)`} />)}<circle cx="12" cy="12" r="3.3" fill="#fff8" /></g>)
        : f.arco ? (<g fill="none" strokeWidth="2.4" strokeLinecap="round">{[["#ff6b6b", 10], ["#ffd23f", 7.4], ["#4ecb71", 4.8]].map(([c, r]) => <path key={c} d={`M${12 - r} 18 A${r} ${r} 0 0 1 ${12 + r} 18`} stroke={c} />)}</g>)
          : <path d={f.d} fill={cor} />}
    </svg>
  );
}

// Um adorno (sticker) solto sobre a etiqueta.
function Adorno({ x, ed, c1 }) {
  const sel = ed?.sel?.tipo === "extra" && ed.sel.id === x.id;
  let corpo;
  if (x.tipo === "emoji") corpo = <span style={{ fontSize: `${x.tam}mm`, lineHeight: 1, display: "block", fontFamily: EMOJI_FONTE }}>{x.v}</span>;
  else if (x.tipo === "forma") corpo = <Forma k={x.v} cor={x.c || c1} tam={x.tam} />;
  else if (x.tipo === "washi") corpo = <div style={{ width: `${x.tam * 3}mm`, height: `${x.tam * 0.6}mm`, background: `repeating-linear-gradient(45deg, ${x.v}, ${x.v} 2mm, ${x.v}cc 2mm, ${x.v}cc 4mm)`, opacity: 0.88, boxShadow: "0 0.3mm 0.8mm rgba(0,0,0,.18)" }} />;
  else if (x.tipo === "img") corpo = <img src={x.v} alt="" draggable={false} style={{ width: `${x.tam}mm`, maxWidth: "none", display: "block" }} />;
  else corpo = <span style={{ fontSize: `${x.tam}mm`, lineHeight: 1.1, whiteSpace: "nowrap", color: x.c || "#222", fontFamily: x.fonte || APOIO, fontWeight: x.peso || 700, display: "block" }}>{x.v}</span>;
  return (
    <div
      {...(ed ? { "data-extra": x.id, onPointerDown: (e) => ed.down(e, { tipo: "extra", id: x.id }) } : {})}
      style={{ position: "absolute", left: `${x.x}%`, top: `${x.y}%`, width: "max-content", transform: `translate(-50%,-50%) rotate(${x.rot || 0}deg)`, opacity: (x.op ?? 100) / 100, pointerEvents: ed ? "auto" : "none", cursor: ed ? "move" : "default", touchAction: "none", userSelect: "none", outline: ed ? (sel ? "0.35mm dashed #e11d48" : "0.15mm dotted #94a3b8aa") : "none", outlineOffset: "0.8mm" }}
    >
      {corpo}
    </div>
  );
}

const juntar = (...a) => a.filter(Boolean).join(" · ");

export default function Etiqueta({ cfg, it, guia, ed }) {
  const { w, h, layout } = cfg;
  const redonda = cfg.forma === "redonda", pilula = cfg.forma === "pilula";
  const raio = redonda ? "50%" : pilula ? `${Math.min(w, h) / 2}mm` : cfg.forma === "arred" ? `${Math.min(w, h) * 0.16}mm` : 0;
  const m = Math.min(w, h);
  const px = redonda ? w * 0.15 : pilula ? h * 0.42 : m * 0.09;
  const py = redonda ? h * 0.13 : pilula ? h * 0.12 : m * 0.07;
  const iw = w - 2 * px, ih = h - 2 * py;
  const c1 = cfg.cor1, c2 = cfg.cor2, tx = cfg.texto;
  const emoji = cfg.emoji;
  const sub = juntar(it.serie, cfg.escola);
  const mat = it.materia;
  const nomeTxt = cfg.nomeVazio ? "" : it.nome;
  const ctx = { cfg, nome: it.nome };
  let corpo = null;

  if (layout === "caixa") {
    const sh = h * 0.27;
    corpo = (
      <>
        <div style={{ position: "absolute", left: 0, top: 0, width: `${w}mm`, height: `${sh}mm`, background: c1 }} />
        <Apoio id="mat" txt={mat || cfg.escola || "Etiqueta escolar"} x={px + (emoji ? sh * 0.7 : 0)} y={0} w={iw - (emoji ? sh * 0.7 : 0)} h={sh} cor="#fff" up ls={0.15} max={sh * 0.5} />
        {emoji && <Emo style={{ position: "absolute", left: `${px}mm`, top: 0, height: `${sh}mm`, display: "flex", alignItems: "center", fontSize: `${sh * 0.55}mm` }}>{emoji}</Emo>}
        <Nome id="nome" {...ctx} nome={it.nome} x={px} y={sh + h * 0.03} w={iw} h={h * 0.42} cor={tx} />
        <Apoio id="sub" txt={mat ? sub : it.serie} x={px} y={h * 0.78} w={iw} h={h * 0.14} cor={c1} max={h * 0.1} />
      </>
    );
  } else if (layout === "lateral") {
    const bw = Math.min(h, w * 0.34);
    const ini = (it.nome || "?").trim()[0]?.toUpperCase();
    corpo = (
      <>
        <div style={{ position: "absolute", left: 0, top: 0, width: `${bw}mm`, height: `${h}mm`, background: c1, display: "flex", alignItems: "center", justifyContent: "center", fontSize: `${bw * 0.5}mm`, color: "#fff", fontFamily: cfg.fonte, fontWeight: pesoFonteEt(cfg.fonte) }}><EmoS>{emoji || ini}</EmoS></div>
        <div style={{ position: "absolute", left: `${bw}mm`, top: 0, width: `${Math.max(0.8, m * 0.04)}mm`, height: `${h}mm`, background: c2 }} />
        <Nome id="nome" {...ctx} nome={it.nome} x={bw + m * 0.09} y={h * 0.08} w={w - bw - m * 0.17} h={h * 0.46} cor={tx} />
        <div style={{ position: "absolute", left: `${bw + m * 0.09}mm`, top: `${h * 0.58}mm`, width: `${w - bw - m * 0.17}mm`, height: "0.35mm", background: c2 }} />
        <Apoio id="mat" txt={mat} x={bw + m * 0.09} y={h * 0.62} w={w - bw - m * 0.17} h={h * 0.15} cor={c1} max={h * 0.11} alin="left" />
        <Apoio id="sub" txt={sub} x={bw + m * 0.09} y={h * (mat ? 0.78 : 0.66)} w={w - bw - m * 0.17} h={h * 0.13} cor={tx} peso={600} max={h * 0.085} alin="left" />
      </>
    );
  } else if (layout === "centro") {
    const e = h * 0.19, ing = Math.max(1.4, m * 0.05);
    const temE = !!emoji && h >= 28;
    corpo = (
      <>
        <div style={{ position: "absolute", inset: `${ing}mm`, border: `0.3mm dashed ${c1}`, borderRadius: redonda ? "50%" : pilula ? `${h / 2}mm` : raio ? `${Math.max(0.5, Math.min(w, h) * 0.12)}mm` : 0 }} />
        {temE && <Emo style={{ position: "absolute", left: 0, top: `${h * 0.08}mm`, width: `${w}mm`, textAlign: "center", fontSize: `${e}mm`, lineHeight: 1 }}>{emoji}</Emo>}
        <Nome id="nome" {...ctx} nome={it.nome} x={px} y={temE ? h * 0.28 : h * 0.14} w={iw} h={temE ? h * 0.32 : h * 0.4} cor={tx} />
        <div style={{ position: "absolute", left: `${w * 0.3}mm`, top: `${h * (temE ? 0.64 : 0.6)}mm`, width: `${w * 0.4}mm`, height: "0.35mm", background: c2 }} />
        <Apoio id="mat" txt={juntar(mat, it.serie)} x={px} y={h * (temE ? 0.67 : 0.63)} w={iw} h={h * 0.13} cor={c1} max={h * 0.09} />
        <Apoio id="esc" txt={cfg.escola} x={px} y={h * (temE ? 0.8 : 0.77)} w={iw} h={h * 0.11} cor={tx} peso={600} max={h * 0.07} />
      </>
    );
  } else if (layout === "topo") {
    const bh = h * 0.55, d = h * 0.27;
    corpo = (
      <>
        <div style={{ position: "absolute", left: 0, top: 0, width: `${w}mm`, height: `${bh}mm`, background: c1 }} />
        <Nome id="nome" {...ctx} nome={it.nome} x={px} y={h * 0.04} w={iw - (emoji ? d * 0.6 : 0)} h={bh - h * 0.08} cor="#fff" />
        {emoji && <div style={{ position: "absolute", right: `${px * 0.7}mm`, top: `${bh - d / 2}mm`, width: `${d}mm`, height: `${d}mm`, borderRadius: "50%", background: c2, border: "0.5mm solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: `${d * 0.55}mm` }}><EmoS>{emoji}</EmoS></div>}
        <Apoio id="mat" txt={mat || cfg.escola} x={px} y={bh + h * 0.04} w={iw - (emoji ? d * 1.1 : 0)} h={h * 0.16} cor={c1} max={h * 0.13} alin="left" up={!!mat} ls={mat ? 0.1 : 0} />
        <Apoio id="sub" txt={mat ? sub : it.serie} x={px} y={bh + h * 0.21} w={iw - (emoji ? d * 1.1 : 0)} h={h * 0.13} cor={tx} peso={600} max={h * 0.09} alin="left" />
      </>
    );
  } else if (layout === "campos") {
    const hh = h * 0.24, rh = (h - hh - py * 0.8) / 3;
    const linhas = [[tl("Nome:"), nomeTxt], [tl("Matéria:"), mat], [tl("Série:"), it.serie]];
    corpo = (
      <>
        <div style={{ position: "absolute", left: 0, top: 0, width: `${w}mm`, height: `${hh}mm`, background: c1 }} />
        <Apoio id="esc" txt={cfg.escola || tl("Meu material escolar")} x={px} y={0} w={iw - hh} h={hh} cor="#fff" up ls={0.12} max={hh * 0.46} alin="left" />
        {emoji && <Emo style={{ position: "absolute", right: `${px}mm`, top: 0, height: `${hh}mm`, display: "flex", alignItems: "center", fontSize: `${hh * 0.62}mm` }}>{emoji}</Emo>}
        {linhas.map(([rot, val], i) => {
          const y = hh + py * 0.5 + i * rh;
          const lw = rot.length * rh * 0.3;
          return (
            <div key={rot}>
              <Apoio txt={rot} x={px} y={y} w={lw} h={rh} cor={c1} max={rh * 0.4} alin="left" fator={0.5} />
              <div style={{ position: "absolute", left: `${px + lw + 0.8}mm`, top: `${y + rh - 0.4}mm`, width: `${iw - lw - 0.8}mm`, borderBottom: `0.25mm solid ${c1}88` }} />
              <Apoio txt={val} x={px + lw + 1.2} y={y} w={iw - lw - 1.6} h={rh * 0.95} cor={tx} max={rh * 0.7} alin="left" fonte={cfg.fonte} peso={pesoFonteEt(cfg.fonte)} fator={0.5} />
            </div>
          );
        })}
      </>
    );
  } else if (layout === "exlibris") {
    corpo = (
      <>
        <div style={{ position: "absolute", inset: `${m * 0.05}mm`, border: `0.3mm solid ${c1}`, borderRadius: raio ? `${m * 0.1}mm` : 0 }} />
        <div style={{ position: "absolute", inset: `${m * 0.08}mm`, border: `0.15mm solid ${c2}`, borderRadius: raio ? `${m * 0.08}mm` : 0 }} />
        {emoji && <Emo style={{ position: "absolute", left: 0, top: `${h * 0.1}mm`, width: `${w}mm`, textAlign: "center", fontSize: `${h * 0.15}mm`, lineHeight: 1 }}>{emoji}</Emo>}
        <Apoio id="rotulo" txt={tl("Este livro pertence a")} x={px} y={h * 0.27} w={iw} h={h * 0.09} cor={c1} it peso={600} max={h * 0.075} />
        <Nome id="nome" {...ctx} nome={it.nome} x={px} y={h * 0.37} w={iw} h={h * 0.34} cor={tx} />
        <div style={{ position: "absolute", left: `${w * 0.22}mm`, top: `${h * 0.74}mm`, width: `${w * 0.56}mm`, height: "0.3mm", background: c1 }} />
        <Apoio id="sub" txt={juntar(mat, sub)} x={px} y={h * 0.77} w={iw} h={h * 0.1} cor={tx} peso={600} max={h * 0.07} />
      </>
    );
  } else if (layout === "marcador") {
    const bh = h * 0.2, hole = w * 0.17;
    const reg = h * 0.36, larg = w * 0.62;
    const a = ajustar(cfg.maiusculas ? String(nomeTxt).toUpperCase() : nomeTxt, reg, larg, cfg.maiusculas ? 0.76 : 0.62, 2);
    corpo = (
      <>
        <div style={{ position: "absolute", left: 0, top: 0, width: `${w}mm`, height: `${bh}mm`, background: c1 }} />
        <div style={{ position: "absolute", left: `${(w - hole) / 2}mm`, top: `${(bh - hole) / 2}mm`, width: `${hole}mm`, height: `${hole}mm`, borderRadius: "50%", background: "#fff", border: `0.4mm solid ${c2}` }} />
        {emoji && <Emo style={{ position: "absolute", left: 0, top: `${bh + h * 0.03}mm`, width: `${w}mm`, textAlign: "center", fontSize: `${w * 0.42}mm`, lineHeight: 1 }}>{emoji}</Emo>}
        <div style={{ position: "absolute", left: `${(w - larg) / 2}mm`, top: `${bh + h * 0.03 + (emoji ? w * 0.5 : 0)}mm`, width: `${larg}mm`, height: `${reg}mm`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", writingMode: "vertical-rl", transform: "rotate(180deg)" }}>
          {a.linhas.map((l, i) => <div key={i} style={{ fontSize: `${Math.min(a.size, larg / (a.linhas.length * 1.15))}mm`, lineHeight: 1.1, color: tx, fontFamily: cfg.fonte, fontWeight: pesoFonteEt(cfg.fonte), whiteSpace: "nowrap", textTransform: cfg.maiusculas ? "uppercase" : undefined }}>{l}</div>)}
        </div>
        <Apoio id="mat" txt={mat} x={px * 0.5} y={h * 0.82} w={w - px} h={h * 0.06} cor={c1} max={h * 0.05} up ls={0.1} />
        <Apoio id="sub" txt={it.serie} x={px * 0.5} y={h * 0.88} w={w - px} h={h * 0.06} cor={tx} peso={600} max={h * 0.05} />
        <div style={{ position: "absolute", left: 0, bottom: 0, width: `${w}mm`, height: `${h * 0.035}mm`, background: c2 }} />
      </>
    );
  } else if (layout === "mini") {
    const bw = h * 0.95;
    const ini = (it.nome || "?").trim()[0]?.toUpperCase();
    corpo = (
      <>
        <div style={{ position: "absolute", left: 0, top: 0, width: `${bw}mm`, height: `${h}mm`, background: c1, display: "flex", alignItems: "center", justifyContent: "center", fontSize: `${h * 0.56}mm`, color: "#fff", fontFamily: cfg.fonte, fontWeight: pesoFonteEt(cfg.fonte) }}><EmoS>{emoji || ini}</EmoS></div>
        <Nome id="nome" {...ctx} nome={it.nome} x={bw + h * 0.15} y={h * 0.08} w={w - bw - h * 0.55 - (pilula ? h * 0.3 : 0)} h={h * 0.84} cor={tx} linhas={1} alin="left" />
        <div style={{ position: "absolute", right: `${h * (pilula ? 0.45 : 0.2)}mm`, top: `${h * 0.35}mm`, width: `${h * 0.3}mm`, height: `${h * 0.3}mm`, borderRadius: "50%", background: c2 }} />
      </>
    );
  } else { // selo
    const e = Math.min(w, h) * 0.2;
    const temE = !!emoji;
    corpo = (
      <>
        <div style={{ position: "absolute", inset: `${m * 0.06}mm`, border: `0.3mm dashed ${c2}`, borderRadius: "50%" }} />
        {temE && <Emo style={{ position: "absolute", left: 0, top: `${h * 0.14}mm`, width: `${w}mm`, textAlign: "center", fontSize: `${e}mm`, lineHeight: 1 }}>{emoji}</Emo>}
        <Nome id="nome" {...ctx} nome={it.nome} x={px} y={temE ? h * 0.34 : h * 0.26} w={iw} h={h * 0.26} cor={tx} />
        <Apoio id="mat" txt={mat || it.serie} x={px} y={h * (temE ? 0.62 : 0.54)} w={iw} h={h * 0.11} cor={c1} max={h * 0.085} up={!!mat} ls={0.08} />
        <Apoio id="sub" txt={mat ? it.serie : cfg.escola} x={px} y={h * (temE ? 0.72 : 0.65)} w={iw} h={h * 0.1} cor={tx} peso={600} max={h * 0.07} />
      </>
    );
  }

  return (
    <Ctx.Provider value={{ cfg, ed }}>
    <div className={ed ? "et-ed" : undefined} style={{ position: "relative", width: `${w}mm`, height: `${h}mm`, overflow: "hidden", borderRadius: raio, boxSizing: "border-box", color: tx, ...fundoPadrao(cfg.padrao, c1, c2, cfg.fundo) }}>
      {corpo}
      {(cfg.extras || []).map((x) => <Adorno key={x.id} x={x} ed={ed} c1={c1} />)}
      {cfg.borda > 0 && <div style={{ position: "absolute", inset: 0, border: `${cfg.borda}mm solid ${c1}`, borderRadius: raio, pointerEvents: "none" }} />}
      {guia && <div style={{ position: "absolute", inset: 0, border: "0.12mm solid #00000055", borderRadius: raio, pointerEvents: "none" }} />}
    </div>
    </Ctx.Provider>
  );
}
