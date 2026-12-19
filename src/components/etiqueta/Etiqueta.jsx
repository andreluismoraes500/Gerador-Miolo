// Uma etiqueta escolar desenhada em milímetros (w × h). O desenho muda conforme cfg.layout.
import { ajustar, fundoPadrao, pesoFonteEt } from "../../lib/etiquetas";

const APOIO = "'Nunito', 'Quicksand', sans-serif";

// texto simples que cabe numa caixa (1 linha) — usado nos textos de apoio
function Apoio({ txt, x, y, w, h, cor, peso = 700, fator = 0.56, max, up, ls, alin, fonte, it }) {
  if (!txt) return null;
  const s = Math.min(max || h, h / 1.15, w / (String(txt).length * (up ? fator + 0.1 : fator)));
  return (
    <div style={{ position: "absolute", left: `${x}mm`, top: `${y}mm`, width: `${w}mm`, height: `${h}mm`, display: "flex", alignItems: "center", justifyContent: alin === "left" ? "flex-start" : "center", overflow: "hidden" }}>
      <span style={{ fontSize: `${Math.max(s, 1)}mm`, lineHeight: 1.1, color: cor, fontWeight: peso, fontFamily: fonte || APOIO, whiteSpace: "nowrap", textTransform: up ? "uppercase" : undefined, letterSpacing: ls ? `${ls}mm` : undefined, fontStyle: it ? "italic" : undefined }}>{txt}</span>
    </div>
  );
}

function Nome({ cfg, nome, x, y, w, h, cor, alin = "center", linhas = 2 }) {
  const txt = cfg.nomeVazio ? "" : nome;
  const fator = cfg.maiusculas ? 0.76 : 0.62;
  const a = ajustar(cfg.maiusculas ? String(txt).toUpperCase() : txt, w, h, fator, linhas);
  return (
    <div style={{ position: "absolute", left: `${x}mm`, top: `${y}mm`, width: `${w}mm`, height: `${h}mm`, display: "flex", flexDirection: "column", alignItems: alin === "left" ? "flex-start" : "center", justifyContent: "center", overflow: "hidden" }}>
      {a.linhas.map((l, i) => (
        <div key={i} style={{ fontSize: `${a.size}mm`, lineHeight: 1.08, color: cor, fontFamily: cfg.fonte, fontWeight: pesoFonteEt(cfg.fonte), whiteSpace: "nowrap", textTransform: cfg.maiusculas ? "uppercase" : undefined }}>{l}</div>
      ))}
    </div>
  );
}

const juntar = (...a) => a.filter(Boolean).join(" · ");

export default function Etiqueta({ cfg, it, guia }) {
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
        <Apoio txt={mat || cfg.escola || "Etiqueta escolar"} x={px + (emoji ? sh * 0.7 : 0)} y={0} w={iw - (emoji ? sh * 0.7 : 0)} h={sh} cor="#fff" up ls={0.15} max={sh * 0.5} />
        {emoji && <div style={{ position: "absolute", left: `${px}mm`, top: 0, height: `${sh}mm`, display: "flex", alignItems: "center", fontSize: `${sh * 0.55}mm` }}>{emoji}</div>}
        <Nome {...ctx} nome={it.nome} x={px} y={sh + h * 0.03} w={iw} h={h * 0.42} cor={tx} />
        <Apoio txt={mat ? sub : it.serie} x={px} y={h * 0.78} w={iw} h={h * 0.14} cor={c1} max={h * 0.1} />
      </>
    );
  } else if (layout === "lateral") {
    const bw = Math.min(h, w * 0.34);
    const ini = (it.nome || "?").trim()[0]?.toUpperCase();
    corpo = (
      <>
        <div style={{ position: "absolute", left: 0, top: 0, width: `${bw}mm`, height: `${h}mm`, background: c1, display: "flex", alignItems: "center", justifyContent: "center", fontSize: `${bw * 0.5}mm`, color: "#fff", fontFamily: cfg.fonte, fontWeight: pesoFonteEt(cfg.fonte) }}>{emoji || ini}</div>
        <div style={{ position: "absolute", left: `${bw}mm`, top: 0, width: `${Math.max(0.8, m * 0.04)}mm`, height: `${h}mm`, background: c2 }} />
        <Nome {...ctx} nome={it.nome} x={bw + m * 0.09} y={h * 0.08} w={w - bw - m * 0.17} h={h * 0.46} cor={tx} />
        <div style={{ position: "absolute", left: `${bw + m * 0.09}mm`, top: `${h * 0.58}mm`, width: `${w - bw - m * 0.17}mm`, height: "0.35mm", background: c2 }} />
        <Apoio txt={mat} x={bw + m * 0.09} y={h * 0.62} w={w - bw - m * 0.17} h={h * 0.15} cor={c1} max={h * 0.11} alin="left" />
        <Apoio txt={sub} x={bw + m * 0.09} y={h * (mat ? 0.78 : 0.66)} w={w - bw - m * 0.17} h={h * 0.13} cor={tx} peso={600} max={h * 0.085} alin="left" />
      </>
    );
  } else if (layout === "centro") {
    const e = h * 0.19, ing = Math.max(1.4, m * 0.05);
    const temE = !!emoji && h >= 28;
    corpo = (
      <>
        <div style={{ position: "absolute", inset: `${ing}mm`, border: `0.3mm dashed ${c1}`, borderRadius: redonda ? "50%" : pilula ? `${h / 2}mm` : raio ? `${Math.max(0.5, Math.min(w, h) * 0.12)}mm` : 0 }} />
        {temE && <div style={{ position: "absolute", left: 0, top: `${h * 0.08}mm`, width: `${w}mm`, textAlign: "center", fontSize: `${e}mm`, lineHeight: 1 }}>{emoji}</div>}
        <Nome {...ctx} nome={it.nome} x={px} y={temE ? h * 0.28 : h * 0.14} w={iw} h={temE ? h * 0.32 : h * 0.4} cor={tx} />
        <div style={{ position: "absolute", left: `${w * 0.3}mm`, top: `${h * (temE ? 0.64 : 0.6)}mm`, width: `${w * 0.4}mm`, height: "0.35mm", background: c2 }} />
        <Apoio txt={juntar(mat, it.serie)} x={px} y={h * (temE ? 0.67 : 0.63)} w={iw} h={h * 0.13} cor={c1} max={h * 0.09} />
        <Apoio txt={cfg.escola} x={px} y={h * (temE ? 0.8 : 0.77)} w={iw} h={h * 0.11} cor={tx} peso={600} max={h * 0.07} />
      </>
    );
  } else if (layout === "topo") {
    const bh = h * 0.55, d = h * 0.27;
    corpo = (
      <>
        <div style={{ position: "absolute", left: 0, top: 0, width: `${w}mm`, height: `${bh}mm`, background: c1 }} />
        <Nome {...ctx} nome={it.nome} x={px} y={h * 0.04} w={iw - (emoji ? d * 0.6 : 0)} h={bh - h * 0.08} cor="#fff" />
        {emoji && <div style={{ position: "absolute", right: `${px * 0.7}mm`, top: `${bh - d / 2}mm`, width: `${d}mm`, height: `${d}mm`, borderRadius: "50%", background: c2, border: "0.5mm solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: `${d * 0.55}mm` }}>{emoji}</div>}
        <Apoio txt={mat || cfg.escola} x={px} y={bh + h * 0.04} w={iw - (emoji ? d * 1.1 : 0)} h={h * 0.16} cor={c1} max={h * 0.13} alin="left" up={!!mat} ls={mat ? 0.1 : 0} />
        <Apoio txt={mat ? sub : it.serie} x={px} y={bh + h * 0.21} w={iw - (emoji ? d * 1.1 : 0)} h={h * 0.13} cor={tx} peso={600} max={h * 0.09} alin="left" />
      </>
    );
  } else if (layout === "campos") {
    const hh = h * 0.24, rh = (h - hh - py * 0.8) / 3;
    const linhas = [["Nome:", nomeTxt], ["Matéria:", mat], ["Série:", it.serie]];
    corpo = (
      <>
        <div style={{ position: "absolute", left: 0, top: 0, width: `${w}mm`, height: `${hh}mm`, background: c1 }} />
        <Apoio txt={cfg.escola || "Meu material escolar"} x={px} y={0} w={iw - hh} h={hh} cor="#fff" up ls={0.12} max={hh * 0.46} alin="left" />
        {emoji && <div style={{ position: "absolute", right: `${px}mm`, top: 0, height: `${hh}mm`, display: "flex", alignItems: "center", fontSize: `${hh * 0.62}mm` }}>{emoji}</div>}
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
        {emoji && <div style={{ position: "absolute", left: 0, top: `${h * 0.1}mm`, width: `${w}mm`, textAlign: "center", fontSize: `${h * 0.15}mm`, lineHeight: 1 }}>{emoji}</div>}
        <Apoio txt="Este livro pertence a" x={px} y={h * 0.27} w={iw} h={h * 0.09} cor={c1} it peso={600} max={h * 0.075} />
        <Nome {...ctx} nome={it.nome} x={px} y={h * 0.37} w={iw} h={h * 0.34} cor={tx} />
        <div style={{ position: "absolute", left: `${w * 0.22}mm`, top: `${h * 0.74}mm`, width: `${w * 0.56}mm`, height: "0.3mm", background: c1 }} />
        <Apoio txt={juntar(mat, sub)} x={px} y={h * 0.77} w={iw} h={h * 0.1} cor={tx} peso={600} max={h * 0.07} />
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
        {emoji && <div style={{ position: "absolute", left: 0, top: `${bh + h * 0.03}mm`, width: `${w}mm`, textAlign: "center", fontSize: `${w * 0.42}mm`, lineHeight: 1 }}>{emoji}</div>}
        <div style={{ position: "absolute", left: `${(w - larg) / 2}mm`, top: `${bh + h * 0.03 + (emoji ? w * 0.5 : 0)}mm`, width: `${larg}mm`, height: `${reg}mm`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", writingMode: "vertical-rl", transform: "rotate(180deg)" }}>
          {a.linhas.map((l, i) => <div key={i} style={{ fontSize: `${Math.min(a.size, larg / (a.linhas.length * 1.15))}mm`, lineHeight: 1.1, color: tx, fontFamily: cfg.fonte, fontWeight: pesoFonteEt(cfg.fonte), whiteSpace: "nowrap", textTransform: cfg.maiusculas ? "uppercase" : undefined }}>{l}</div>)}
        </div>
        <Apoio txt={mat} x={px * 0.5} y={h * 0.82} w={w - px} h={h * 0.06} cor={c1} max={h * 0.05} up ls={0.1} />
        <Apoio txt={it.serie} x={px * 0.5} y={h * 0.88} w={w - px} h={h * 0.06} cor={tx} peso={600} max={h * 0.05} />
        <div style={{ position: "absolute", left: 0, bottom: 0, width: `${w}mm`, height: `${h * 0.035}mm`, background: c2 }} />
      </>
    );
  } else if (layout === "mini") {
    const bw = h * 0.95;
    const ini = (it.nome || "?").trim()[0]?.toUpperCase();
    corpo = (
      <>
        <div style={{ position: "absolute", left: 0, top: 0, width: `${bw}mm`, height: `${h}mm`, background: c1, display: "flex", alignItems: "center", justifyContent: "center", fontSize: `${h * 0.56}mm`, color: "#fff", fontFamily: cfg.fonte, fontWeight: pesoFonteEt(cfg.fonte) }}>{emoji || ini}</div>
        <Nome {...ctx} nome={it.nome} x={bw + h * 0.15} y={h * 0.08} w={w - bw - h * 0.55 - (pilula ? h * 0.3 : 0)} h={h * 0.84} cor={tx} linhas={1} alin="left" />
        <div style={{ position: "absolute", right: `${h * (pilula ? 0.45 : 0.2)}mm`, top: `${h * 0.35}mm`, width: `${h * 0.3}mm`, height: `${h * 0.3}mm`, borderRadius: "50%", background: c2 }} />
      </>
    );
  } else { // selo
    const e = Math.min(w, h) * 0.2;
    const temE = !!emoji;
    corpo = (
      <>
        <div style={{ position: "absolute", inset: `${m * 0.06}mm`, border: `0.3mm dashed ${c2}`, borderRadius: "50%" }} />
        {temE && <div style={{ position: "absolute", left: 0, top: `${h * 0.14}mm`, width: `${w}mm`, textAlign: "center", fontSize: `${e}mm`, lineHeight: 1 }}>{emoji}</div>}
        <Nome {...ctx} nome={it.nome} x={px} y={temE ? h * 0.34 : h * 0.26} w={iw} h={h * 0.26} cor={tx} />
        <Apoio txt={mat || it.serie} x={px} y={h * (temE ? 0.62 : 0.54)} w={iw} h={h * 0.11} cor={c1} max={h * 0.085} up={!!mat} ls={0.08} />
        <Apoio txt={mat ? it.serie : cfg.escola} x={px} y={h * (temE ? 0.72 : 0.65)} w={iw} h={h * 0.1} cor={tx} peso={600} max={h * 0.07} />
      </>
    );
  }

  return (
    <div style={{ position: "relative", width: `${w}mm`, height: `${h}mm`, overflow: "hidden", borderRadius: raio, boxSizing: "border-box", color: tx, ...fundoPadrao(cfg.padrao, c1, c2, cfg.fundo) }}>
      {corpo}
      {cfg.borda > 0 && <div style={{ position: "absolute", inset: 0, border: `${cfg.borda}mm solid ${c1}`, borderRadius: raio, pointerEvents: "none" }} />}
      {guia && <div style={{ position: "absolute", inset: 0, border: "0.12mm solid #00000055", borderRadius: raio, pointerEvents: "none" }} />}
    </div>
  );
}
