// Uma página do cardápio: fundo, moldura, título, seções em colunas (ajusta o tamanho para caber) e camadas livres por cima.
import { useLayoutEffect, useRef } from "react";
import { CamadasRender } from "../camadas/Camadas";
import { repartirColunas } from "../../lib/cardapio";

const FUNDOS = {
  pontos: (c) => ({ backgroundImage: `radial-gradient(${c}22 1px, transparent 1.2px)`, backgroundSize: "4mm 4mm" }),
  linhas: (c) => ({ backgroundImage: `repeating-linear-gradient(0deg, ${c}14 0 0.2mm, transparent 0.2mm 3.5mm)` }),
  papel: (c) => ({ backgroundImage: `radial-gradient(ellipse at 20% 15%, ${c}18, transparent 55%), radial-gradient(ellipse at 85% 90%, ${c}1f, transparent 50%)` }),
};
const preco = (c, p) => (p ? `${c.mostrarMoeda && c.moeda ? c.moeda + " " : ""}${p}` : "");

function Titulo({ c, s }) {
  const sep = c.separador;
  const t = <span style={{ fontFamily: c.fonteTitulo, color: sep === "caixa" ? c.fundo : c.destaque, fontSize: "1.45em", lineHeight: 1.15, letterSpacing: "0.02em" }}>{s.nome}</span>;
  if (sep === "caixa") return <div style={{ background: c.destaque, padding: "0.25em 0.7em", borderRadius: "0.3em", margin: "0.9em 0 0.5em", textAlign: "center" }}>{t}</div>;
  return (
    <div style={{ margin: "0.9em 0 0.5em", textAlign: sep === "nenhum" ? "left" : "center" }}>
      {t}
      {sep === "linha" && <div style={{ height: "0.08em", background: c.destaque, opacity: 0.7, marginTop: "0.2em" }} />}
      {sep === "florio" && <div style={{ color: c.destaque, fontSize: "0.9em", letterSpacing: "0.5em", marginTop: "0.1em" }}>✦ ✦ ✦</div>}
    </div>
  );
}
function Item({ c, it }) {
  const p = preco(c, it.preco);
  const nome = { fontFamily: c.fonteCorpo, fontWeight: 700, color: c.texto };
  const desc = it.desc ? <div style={{ fontFamily: c.fonteCorpo, fontSize: "0.78em", opacity: 0.75, lineHeight: 1.25, marginTop: "0.1em" }}>{it.desc}</div> : null;
  const pr = <span style={{ fontFamily: c.fonteTitulo, color: c.destaque, fontWeight: 700, whiteSpace: "nowrap" }}>{p}</span>;
  const box = { margin: "0 0 0.65em", color: c.texto, breakInside: "avoid" };
  if (c.estiloItem === "centro") return <div style={{ ...box, textAlign: "center" }}><div style={nome}>{it.nome}</div>{desc}<div style={{ marginTop: "0.1em" }}>{pr}</div></div>;
  if (c.estiloItem === "cartao") return <div style={{ ...box, background: `${c.destaque}18`, border: `0.15em solid ${c.destaque}55`, borderRadius: "0.5em", padding: "0.4em 0.7em" }}><div style={{ display: "flex", justifyContent: "space-between", gap: "0.6em", alignItems: "baseline" }}><span style={nome}>{it.nome}</span>{pr}</div>{desc}</div>;
  return (
    <div style={box}>
      <div style={{ display: "flex", alignItems: "baseline", gap: "0.35em" }}>
        <span style={nome}>{it.nome}</span>
        {c.estiloItem === "pontilhado" && <span style={{ flex: 1, borderBottom: `0.14em dotted ${c.texto}77`, transform: "translateY(-0.25em)", minWidth: "1em" }} />}
        {c.estiloItem !== "pontilhado" && <span style={{ flex: 1 }} />}
        {pr}
      </div>
      {desc}
    </div>
  );
}

export default function Cardapio({ cfg: c, secoes, primeira = true, ultima = true, w, h, ed, mover }) {
  const conteudo = useRef(null);
  const margem = Number(c.margem) || 0;
  const aw = w - 2 * margem, ah = h - 2 * margem;
  const cols = repartirColunas(secoes, c.colunas || 1);
  const vars = { titulo: c.titulo, subtitulo: c.subtitulo, rodape: c.rodape };
  const sig = JSON.stringify([secoes, c.colunas, c.fonte, c.estiloItem, c.separador, c.fonteCorpo, c.fonteTitulo, w, h, margem, c.titulo, c.subtitulo, c.rodape, c.ajusteAuto, primeira, ultima, c.semConteudo, c.pos]);

  useLayoutEffect(() => {
    const el = conteudo.current;
    if (!el) return undefined;
    let vivo = true;
    const ajusta = () => {
      if (!vivo || !el.isConnected) return;
      const mv = [...el.querySelectorAll("[data-mv]")];
      const guarda = mv.map((n) => n.style.transform);
      mv.forEach((n) => { n.style.transform = "none"; });
      const volta = () => mv.forEach((n, i) => { n.style.transform = guarda[i]; });
      let fs = Number(c.fonte) || 3.6;
      el.style.fontSize = `${fs}mm`;
      if (!c.ajusteAuto) { volta(); return; }
      let lo = fs * 0.35, hi = fs * 1.8;
      el.style.fontSize = `${hi}mm`;
      if (el.scrollHeight <= el.clientHeight + 0.5) { volta(); return; }
      for (let i = 0; i < 10; i += 1) {
        const mid = (lo + hi) / 2;
        el.style.fontSize = `${mid}mm`;
        if (el.scrollHeight <= el.clientHeight + 0.5) lo = mid; else hi = mid;
      }
      el.style.fontSize = `${lo}mm`;
      volta();
    };
    ajusta();
    if (document.fonts?.ready) document.fonts.ready.then(ajusta).catch(() => {});
    return () => { vivo = false; };
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps

  const molduraCss = c.moldura === "nenhuma" ? {} : {
    border: `${c.moldura === "dupla" ? 1.2 : 0.8}mm ${c.moldura === "dupla" ? "double" : "solid"} ${c.destaque}`,
    borderRadius: c.moldura === "redonda" ? "6mm" : 0,
  };
  const pos = c.pos || {};
  const M = (k, filho, extra = {}) => {
    const o = pos[k] || { x: 0, y: 0 };
    const mv = o.x || o.y;
    return (
      <div data-mv={mv ? "1" : undefined} onPointerDown={mover ? (e) => mover(e, k) : undefined}
        style={{ transform: mv ? `translate(${o.x}mm, ${o.y}mm)` : undefined, cursor: mover ? "move" : undefined, userSelect: mover ? "none" : undefined, touchAction: mover ? "none" : undefined, position: "relative", ...extra }}
        className={mover ? "hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#3b82f6]" : undefined}>{filho}</div>
    );
  };
  const mostrarCam = !(c.camPrimeira && !primeira);
  return (
    <div style={{ position: "relative", width: `${w}mm`, height: `${h}mm`, overflow: "hidden", background: c.fundo, color: c.texto, boxSizing: "border-box", ...(FUNDOS[c.padrao]?.(c.destaque) || {}) }}>
      {c.fundoImg && <img src={c.fundoImg} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
      {c.moldura !== "nenhuma" && <div style={{ position: "absolute", inset: "4mm", pointerEvents: "none", ...molduraCss }} />}
      {!c.semConteudo && (
        <div ref={conteudo} style={{ position: "absolute", left: `${margem}mm`, top: `${margem}mm`, width: `${aw}mm`, height: `${ah}mm`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          {primeira && (
            <div style={{ textAlign: "center", marginBottom: "0.4em", flexShrink: 0 }}>
              {M("titulo", <div style={{ fontFamily: c.fonteTitulo, color: c.destaque, fontSize: "2.4em", lineHeight: 1.1 }}>{c.titulo}</div>)}
              {c.subtitulo && M("subtitulo", <div style={{ fontFamily: c.fonteCorpo, fontStyle: "italic", opacity: 0.8, fontSize: "0.95em" }}>{c.subtitulo}</div>)}
            </div>
          )}
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))`, columnGap: "1.6em", alignItems: "start", flex: "0 0 auto", flexShrink: 0 }}>
            {cols.map((cs, k) => (<div key={k}>{cs.map((s) => (<div key={s.id}>{M("s:" + s.id, <><Titulo c={c} s={s} />{s.itens.map((it) => <Item key={it.id} c={c} it={it} />)}</>)}</div>))}</div>))}
          </div>
          {ultima && c.rodape && <div style={{ flexShrink: 0, marginTop: "auto", paddingTop: "0.8em" }}>{M("rodape", <div style={{ textAlign: "center", fontFamily: c.fonteCorpo, fontSize: "0.8em", opacity: 0.8 }}>{c.rodape}</div>)}</div>}
        </div>
      )}
      {mostrarCam && <CamadasRender camadas={c.camadas || []} vars={vars} ed={ed} />}
    </div>
  );
}
