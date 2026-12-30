// Uma unidade (polaroide, instax, tira de cabine…) em mm: moldura, fotos com zoom/posição, legenda e fita.
const mm = (v) => `${v}mm`;

export default function Polaroide({ cfg: c, m, fotos = [], data }) {
  const { w, h, n, foto: j } = m;
  const lista = Array.from({ length: n }, (_, k) => fotos[k] || null);
  const fim = j.y + (j.passo || 0) * (n - 1) + j.h;
  const faixa = h - fim; // espaço inferior (onde vai a legenda)
  const tam = Math.min(Math.max(2.5, faixa * 0.38), 9) * (Number(c.tam) || 1);
  const leg = (lista.find((f) => f?.legenda)?.legenda) || "";
  return (
    <div style={{ position: "relative", width: mm(w), height: mm(h), background: c.cor, borderRadius: mm(1.2), boxSizing: "border-box", overflow: c.fita === "nenhuma" ? "hidden" : "visible", boxShadow: c.sombra ? "0 0.6mm 2mm #0003" : "none", outline: c.cor.toLowerCase() === "#ffffff" ? "0.1mm solid #e4e4e4" : "none" }}>
      {lista.map((f, k) => (
        <div key={k} style={{ position: "absolute", left: mm(j.x), top: mm(j.y + (j.passo || 0) * k), width: mm(j.w), height: mm(j.h), overflow: "hidden", background: "#e9e9e9" }}>
          {f?.src && <img src={f.src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translate(${f.x || 0}%, ${f.y || 0}%) scale(${f.zoom || 1})`, display: "block" }} />}
        </div>
      ))}
      {c.mostrarLegenda && faixa > 6 && (leg || data) && (
        <div style={{ position: "absolute", left: mm(j.x), right: mm(j.x), top: mm(fim), height: mm(faixa), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", lineHeight: 1.05, overflow: "hidden", color: c.legendaCor, fontFamily: c.fonte, fontSize: mm(tam) }}>
          {leg && <div style={{ maxWidth: "100%" }}>{leg}</div>}
          {data && <div style={{ fontSize: "0.65em", opacity: 0.75 }}>{data}</div>}
        </div>
      )}
      {c.fita === "washi" && <div style={{ position: "absolute", left: "50%", top: mm(-2.5), width: mm(Math.min(24, w * 0.4)), height: mm(6), background: c.fitaCor, opacity: 0.85, transform: "translateX(-50%) rotate(-3deg)", backgroundImage: "repeating-linear-gradient(45deg, #ffffff55 0 0.6mm, transparent 0.6mm 1.6mm)" }} />}
      {c.fita === "cantos" && [[-2, -2, -40], [null, -2, 40]].map(([l, t, r], i) => <div key={i} style={{ position: "absolute", left: l === null ? undefined : mm(l), right: l === null ? mm(-2) : undefined, top: mm(t), width: mm(14), height: mm(5), background: c.fitaCor, opacity: 0.85, transform: `rotate(${r}deg)` }} />)}
      {c.fita === "clipe" && <div style={{ position: "absolute", left: "50%", top: mm(1.6), width: mm(3), height: mm(3), borderRadius: "50%", background: "#d9d9d9", border: "0.2mm solid #aaa", transform: "translateX(-50%)" }} />}
    </div>
  );
}
