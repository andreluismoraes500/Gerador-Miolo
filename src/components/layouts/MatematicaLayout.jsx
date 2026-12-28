// Matemática por níveis: capa, folha de explicação (com desenho e passo a passo),
// folhas de treino (sempre novas) e gabarito. Tudo gerado por código.
import { PageShell, useVisual, TituloColorido, FONTE_INFANTIL } from "./caligrafia/base";
import { OPERACOES, respostaTexto, gerarProblemas, temVaiUm, temEmp } from "../../lib/configMatematica";
import { tl } from "../../i18n";

const AZUL = "#1e3a8a";
const S = (v) => String(v);

// ───── peças básicas ─────
function Digitos({ s, cor = "#111827", tam = "7.5mm", cinza }) {
  return (
    <span style={{ display: "inline-flex", fontSize: tam, color: cinza ? "#cbd5e1" : cor, lineHeight: 1.15, fontWeight: 700 }}>
      {[...S(s)].map((c, i) => <span key={i} style={{ display: "inline-block", width: c === "." ? "0.3em" : "0.62em", textAlign: "center" }}>{c}</span>)}
    </span>
  );
}
const Caixa = ({ w = "9mm", h = "9mm", cor = "#94a3b8", children, fill }) => (
  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: w, height: h, border: "none", borderBottom: `0.4mm solid ${cor}`, borderRadius: 0, background: fill || "transparent", verticalAlign: "middle", fontWeight: 700 }}>{children}</span>
);
function Fr({ n, d, cor = "#111827", tam = "7mm", brancoN, brancoD, corN }) {
  const bx = <Caixa w="0.95em" h="0.95em" cor={cor} />;
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", fontSize: tam, fontWeight: 700, lineHeight: 1.1, verticalAlign: "middle", color: cor }}>
      <span style={{ padding: "0 1mm", color: corN || cor }}>{brancoN ? bx : n}</span>
      <span style={{ width: "100%", borderTop: `0.55mm solid ${cor}`, margin: "0.6mm 0" }} />
      <span style={{ padding: "0 1mm" }}>{brancoD ? bx : d}</span>
    </span>
  );
}
const Sinal = ({ children, cor, tam = "7.5mm" }) => <span style={{ fontSize: tam, fontWeight: 800, color: cor, margin: "0 1.6mm" }}>{children}</span>;

// ───── contas ─────
function ContaV({ p, cor, resolvida, parciais, tam = "7.5mm" }) {
  const A = S(p.a), B = S(p.b), R = S(p.res), L = Math.max(A.length, B.length + 1, R.length);
  const ajuda = !parciais && ((p.op === "+" && temVaiUm(p.a, p.b)) || (p.op === "−" && temEmp(p.a, p.b)) || (p.op === "×" && B.length === 1 && A.length > 1));
  const pad = (t) => t.padStart(L, " ");
  const linha = (t, c) => <div style={{ display: "flex" }}>{[...pad(t)].map((ch, i) => <Digitos key={i} s={ch === " " ? " " : ch} cor={c} tam={tam} />)}</div>;
  const lin = <div style={{ borderTop: `0.6mm solid ${cor}`, margin: "0.6mm 0" }} />;
  const vazio = (c) => <div style={{ display: "flex" }}>{Array.from({ length: L }).map((_, i) => <Digitos key={i} s={" "} tam={tam} cor={c} />)}</div>;
  return (
    <div style={{ display: "inline-block", position: "relative", paddingLeft: "0.1em" }}>
      {ajuda && <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.4mm", marginBottom: "0.6mm" }}>{Array.from({ length: L - 1 }).map((_, i) => <span key={i} style={{ width: "0.62em", fontSize: tam, display: "inline-flex", justifyContent: "center" }}><span style={{ width: "3.4mm", height: "3.4mm", border: `0.3mm dashed ${cor}77`, borderRadius: "50%" }} /></span>)}</div>}
      {linha(A)}
      <div style={{ position: "relative" }}>{linha(B)}<span style={{ position: "absolute", left: "-1.1em", top: 0, fontSize: tam, fontWeight: 800, color: cor, lineHeight: 1.15 }}>{p.op}</span></div>
      {lin}
      {parciais ? <>{vazio()}{vazio()}{lin}</> : null}
      {resolvida ? linha(R, cor) : vazio()}
    </div>
  );
}
function Chave({ p, cor, resolvida, tam = "7mm" }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "stretch", fontSize: tam, fontWeight: 700 }}>
      <div style={{ padding: "0 2.4mm 0 0", textAlign: "right", minHeight: "17mm" }}><Digitos s={p.a} tam={tam} /></div>
      <div style={{ borderLeft: `0.6mm solid ${cor}` }}>
        <div style={{ borderBottom: `0.6mm solid ${cor}`, padding: "0 3mm" }}><Digitos s={p.b} tam={tam} /></div>
        <div style={{ padding: "0 3mm", minHeight: "1.2em" }}>{resolvida ? <Digitos s={p.res} cor={cor} tam={tam} /> : null}</div>
        {p.resto > 0 && <div style={{ fontSize: "3mm", color: "#64748b", padding: "0.5mm 3mm" }}>{tl("resto:")}{" "}{resolvida ? <b style={{ color: cor }}>{p.resto}</b> : "___"}</div>}
      </div>
    </div>
  );
}
function ContaH({ p, cor, resolvida, tam = "7.2mm" }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "nowrap", whiteSpace: "nowrap" }}>
      <Digitos s={p.a} tam={tam} /><Sinal cor={cor} tam={tam}>{p.op}</Sinal><Digitos s={p.b} tam={tam} /><Sinal cor={cor} tam={tam}>=</Sinal>
      {resolvida ? <Digitos s={p.res} cor={cor} tam={tam} /> : <Caixa w="1.9em" h="1.35em" cor={cor} />}
    </div>
  );
}

// ───── desenhos de fração ─────
function FracDesenho({ n, d, forma, cor, tam = 26 }) {
  if (forma === "b") {
    const w = tam * 1.9 / d;
    return <svg viewBox={`0 0 ${tam * 1.9} ${tam * 0.55}`} style={{ width: `${tam * 1.9 / 3.2}mm` }}>{Array.from({ length: d }).map((_, i) => <rect key={i} x={i * w} y={0.5} width={w} height={tam * 0.55 - 1} fill={i < n ? cor : "#fff"} fillOpacity={i < n ? 0.85 : 1} stroke={cor} strokeWidth="0.8" />)}</svg>;
  }
  const c = tam / 2, r = c - 1;
  const pt = (a) => [c + r * Math.cos(a - Math.PI / 2), c + r * Math.sin(a - Math.PI / 2)];
  return (
    <svg viewBox={`0 0 ${tam} ${tam}`} style={{ width: `${tam / 2.1}mm` }}>
      {Array.from({ length: d }).map((_, i) => {
        const a0 = (i / d) * 2 * Math.PI, a1 = ((i + 1) / d) * 2 * Math.PI, [x0, y0] = pt(a0), [x1, y1] = pt(a1);
        return <path key={i} d={d === 1 ? "" : `M${c} ${c} L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}Z`} fill={i < n ? cor : "#fff"} fillOpacity={i < n ? 0.85 : 1} stroke={cor} strokeWidth="0.8" />;
      })}
    </svg>
  );
}

// ───── uma questão ─────
const COLS = { h: 2, v: 4, mult: 3, div: 3, fd: 3, ff: 2, fe: 2, fs: 2, seq: 1, ade: 3, comp: 3, du: 2, falta: 2, prob: 1, txt: 2, tb: 2 };
// texto com frações empilhadas: "{3|4}" vira 3 sobre 4; "\n" quebra linha
function TxtMat({ t, tam = "5.4mm" }) {
  return <>{String(t).replace(/-(?=\d)/g, "−").split(/(\{[^}|]+\|[^}]+\})/).map((x, i) => { const m = x.match(/^\{([^}|]+)\|([^}]+)\}$/); return m ? <Fr key={i} n={m[1]} d={m[2]} tam={tam} /> : <span key={i}>{x}</span>; })}</>;
}
function TabelaFn({ p, cor, resolvida }) {
  const cel = { border: `0.35mm solid ${cor}88`, minWidth: "11mm", height: "8mm", textAlign: "center", fontSize: "4.2mm", fontWeight: 700 };
  return (
    <div className="flex flex-col items-center gap-1 w-full">
      <div style={{ fontSize: "5mm", fontWeight: 800, color: cor }}>{p.f}</div>
      <table style={{ borderCollapse: "collapse", background: "#fff" }}><tbody>
        <tr><td style={{ ...cel, background: `${cor}18`, color: cor }}>x</td>{p.xs.map((x, i) => <td key={i} style={cel}>{x < 0 ? `−${-x}` : x}</td>)}</tr>
        <tr><td style={{ ...cel, background: `${cor}18`, color: cor }}>y</td>{p.ys.map((y, i) => <td key={i} style={{ ...cel, color: cor }}>{resolvida ? String(y).replace("-", "−") : ""}</td>)}</tr>
      </tbody></table>
    </div>
  );
}
function Questao({ p, fmt, cor, resolvida }) {
  if (fmt === "tb") return <TabelaFn p={p} cor={cor} resolvida={resolvida} />;
  if (fmt === "txt") return (
    <div className="flex flex-col items-center justify-center gap-1 w-full px-1" style={{ fontSize: "5mm", fontWeight: 700, lineHeight: 1.35, textAlign: "center" }}>
      <div style={{ whiteSpace: "pre-line" }}><TxtMat t={p.q} /></div>
      <div className="flex items-end gap-1.5 justify-center w-full">{p.lbl !== "" && <span style={{ color: cor }}>{p.lbl}</span>}{resolvida ? <b style={{ color: cor }}>{p.res.replace(/-(?=\d)/g, "−")}</b> : <span style={{ borderBottom: "0.35mm solid #94a3b8", height: "6mm", width: p.lbl === "" ? "70%" : "45%" }} />}</div>
    </div>
  );
  if (fmt === "v") return <ContaV p={p} cor={cor} resolvida={resolvida} />;
  if (fmt === "mult") return <ContaV p={p} cor={cor} resolvida={resolvida} parciais />;
  if (fmt === "div") return <Chave p={p} cor={cor} resolvida={resolvida} />;
  if (fmt === "h") return <ContaH p={p} cor={cor} resolvida={resolvida} />;
  if (fmt === "fd") return (
    <div className="flex flex-col items-center gap-1"><FracDesenho {...p} cor={cor} /><span style={{ fontSize: "6mm", fontWeight: 700 }}>= {resolvida ? <Fr n={p.n} d={p.d} cor={cor} tam="6mm" /> : <Fr brancoN brancoD cor={cor} tam="6mm" />}</span></div>
  );
  if (fmt === "ff") return (
    <div className="flex items-center justify-center whitespace-nowrap"><Fr n={p.a} d={p.d} /><Sinal cor={cor}>{p.op}</Sinal><Fr n={p.b} d={p.d} /><Sinal cor={cor}>=</Sinal>{resolvida ? <Fr n={p.res} d={p.d} cor={cor} /> : <Fr brancoN brancoD cor={cor} />}</div>
  );
  if (fmt === "fe") return <div className="flex items-center justify-center whitespace-nowrap"><Fr n={p.n} d={p.d} /><Sinal cor={cor}>=</Sinal>{resolvida ? <Fr n={p.res} d={p.d * p.k} cor={cor} /> : <Fr brancoN d={p.d * p.k} cor={cor} />}</div>;
  if (fmt === "fs") return <div className="flex items-center justify-center whitespace-nowrap"><Fr n={p.a} d={p.b} /><Sinal cor={cor}>=</Sinal>{resolvida ? <Fr n={p.n} d={p.d} cor={cor} /> : <Fr brancoN brancoD cor={cor} />}</div>;
  if (fmt === "seq") return (
    <div className="flex items-center justify-center gap-2.5">{p.vals.map((v, i) => (p.vazios.includes(i) ? <Caixa key={i} w="11mm" h="11mm" cor={cor}>{resolvida ? <Digitos s={v} cor={cor} tam="6.5mm" /> : null}</Caixa> : <span key={i} className="rounded-lg inline-flex items-center justify-center" style={{ width: "11mm", height: "11mm", background: OPERACOES.numeros.bg, border: `0.4mm solid ${OPERACOES.numeros.cor}55` }}><Digitos s={v} tam="6.5mm" /></span>))}</div>
  );
  if (fmt === "ade") return (
    <div className="flex items-center justify-center gap-1.5 whitespace-nowrap">
      {p.modo !== "depois" && <><Caixa cor={cor}>{resolvida ? <Digitos s={p.n - 1} cor={cor} tam="6mm" /> : null}</Caixa><span>,</span></>}
      <span className="rounded-lg inline-flex items-center justify-center" style={{ width: "11mm", height: "11mm", background: OPERACOES.numeros.bg, border: `0.4mm solid ${cor}66` }}><Digitos s={p.n} tam="6.5mm" /></span>
      {p.modo !== "antes" && <><span>,</span><Caixa cor={cor}>{resolvida ? <Digitos s={p.n + 1} cor={cor} tam="6mm" /> : null}</Caixa></>}
    </div>
  );
  if (fmt === "comp") {
    const sinal = p.a > p.b ? ">" : p.a < p.b ? "<" : "=";
    return <div className="flex items-center justify-center gap-2"><Digitos s={p.a} /><Caixa w="10mm" h="10mm" cor={cor}>{resolvida ? <span style={{ color: cor, fontSize: "7mm" }}>{sinal}</span> : null}</Caixa><Digitos s={p.b} /></div>;
  }
  if (fmt === "du") return (
    <div className="flex items-center justify-center gap-1.5 whitespace-nowrap" style={{ fontSize: "5mm", fontWeight: 700 }}><Digitos s={p.n} tam="7mm" /><Sinal cor={cor}>=</Sinal><Caixa w="9mm" h="9mm" cor={cor}>{resolvida ? Math.floor(p.n / 10) : null}</Caixa><span style={{ fontSize: "3.6mm", color: "#475569" }}>{tl("dez.")}</span><span style={{ color: cor }}>+</span><Caixa w="9mm" h="9mm" cor={cor}>{resolvida ? p.n % 10 : null}</Caixa><span style={{ fontSize: "3.6mm", color: "#475569" }}>{tl("unid.")}</span></div>
  );
  if (fmt === "falta") return <div className="flex items-center justify-center whitespace-nowrap">{p.txt.map((t, i) => (t === "□" ? <Caixa key={i} w="1.7em" h="1.25em" cor={cor}>{resolvida ? <span style={{ color: cor }}>{p.res}</span> : null}</Caixa> : ["+", "−", "×", "÷", "="].includes(t) ? <Sinal key={i} cor={cor}>{t}</Sinal> : <Digitos key={i} s={t} tam="7.2mm" />))}</div>;
  if (fmt === "prob") return (
    <div className="flex flex-col gap-1.5 w-full px-2" style={{ fontSize: "4.1mm", lineHeight: 1.35, fontFamily: FONTE_INFANTIL }}>
      <div style={{ fontWeight: 600 }}>{p.txt}</div>
      <div className="flex items-end gap-6"><span className="flex items-end gap-1 flex-1">{tl("Conta:")}{" "}{resolvida ? <b style={{ color: cor }}>{p.conta} = {p.res}</b> : <span className="flex-1" style={{ borderBottom: "0.35mm solid #94a3b8", height: "6mm" }} />}</span><span className="flex items-end gap-1" style={{ flex: "0 0 40%" }}>{tl("Resposta:")}{" "}{resolvida ? <b style={{ color: cor }}>{p.res}</b> : <span className="flex-1" style={{ borderBottom: "0.35mm solid #94a3b8", height: "6mm" }} />}</span></div>
    </div>
  );
  return null;
}

// ───── cabeçalho de cada folha ─────
function Topo({ op, nivel, sub, ...rest }) {
  const { primaryColor } = useVisual(rest.colorTheme, rest.customColors, rest.fontFamily);
  const O = OPERACOES[op.id], N = O.niveis[nivel - 1];
  return (
    <div className="shrink-0 flex flex-col gap-1.5 mb-2" style={{ fontFamily: FONTE_INFANTIL }}>
      <div className="flex items-center gap-3">
        <span className="shrink-0 flex items-center justify-center text-white font-bold rounded-2xl" style={{ background: O.cor, width: "14mm", height: "14mm", fontSize: O.sim.length > 2 ? "5.2mm" : "9mm", boxShadow: `0 1mm 0 ${O.cor}55` }}>{O.sim}</span>
        <div className="flex-1 min-w-0">
          <div className="font-bold leading-tight" style={{ color: O.cor, fontSize: O.nome.length > 28 ? "5.4mm" : "7.4mm" }}>{O.nome}</div>
          <div className="text-[10pt] font-semibold truncate" style={{ color: "#475569" }}><span className="rounded-full px-2 py-0.5 mr-1.5 text-white" style={{ background: primaryColor || O.cor }}>{O.rotulo || tl("Nível")} {nivel}</span>{N.nome}</div>
        </div>
        {sub && <span className="font-bold rounded-full px-3 py-1 text-[10pt] shrink-0" style={{ background: O.bg, color: O.cor, border: `0.4mm solid ${O.cor}55` }}>{sub}</span>}
      </div>
    </div>
  );
}
const CamposTreino = ({ cor }) => (
  <div className="shrink-0 grid grid-cols-4 gap-2 mb-2 text-[8.5pt] font-bold" style={{ fontFamily: FONTE_INFANTIL, color: "#475569" }}>
    {[[tl("Nome"), 2], [tl("Data"), 1], [tl("Tempo"), 1]].map(([t, sp]) => (
      <div key={t} className="flex items-end gap-1" style={{ gridColumn: `span ${sp}`, borderBottom: `0.35mm solid ${cor}88`, paddingBottom: "0.5mm" }}>{t}:</div>
    ))}
  </div>
);

// ───── páginas ─────
export function MatCapa({ cfg, item, ...rest }) {
  const O = OPERACOES[cfg.operacao];
  const lista = O.niveis.map((n, i) => [i + 1, n.nome]).filter(([i]) => i >= item.de && i <= item.ate);
  return (
    <PageShell {...rest}>
      <div className="flex-1 flex flex-col items-center text-center relative overflow-hidden" style={{ fontFamily: FONTE_INFANTIL, background: `linear-gradient(180deg, ${O.bg}, #fff 55%)`, padding: "12mm 10mm 8mm" }}>
        {["1:7%:6%:16", "2:84%:5%:13", "3:90%:44%:11", "4:5%:50%:12", "5:80%:78%:14", "6:9%:80%:11"].map((s) => { const [n, l, t, z] = s.split(":"); return <span key={s} style={{ position: "absolute", left: l, top: t, fontSize: `${z}mm`, fontWeight: 800, color: O.cor, opacity: 0.16 }}>{n}</span>; })}
        <span className="rounded-full font-bold" style={{ background: "#fff", color: O.cor, border: `0.5mm solid ${O.cor}66`, fontSize: "5.4mm", padding: "1.4mm 8mm", marginTop: "4mm" }}>{tl("Treino por níveis")}</span>
        <div style={{ marginTop: "9mm" }}><TituloColorido texto={tl("Matemática")} tamanho="19mm" /></div>
        <div className="flex items-center gap-3" style={{ marginTop: "7mm" }}>
          <span className="flex items-center justify-center text-white font-bold rounded-3xl" style={{ background: O.cor, width: "26mm", height: "26mm", fontSize: O.sim.length > 2 ? "9mm" : "17mm", boxShadow: `0 1.6mm 0 ${O.cor}55` }}>{O.sim}</span>
          <span className="font-bold text-left" style={{ color: O.cor, fontSize: O.nome.length > 28 ? "6.4mm" : O.nome.length > 11 ? "9.5mm" : "13mm", lineHeight: 1.05, maxWidth: "100mm" }}>{O.nome}</span>
        </div>
        {O.desc && <div style={{ marginTop: "5mm", fontSize: "4mm", color: "#475569", maxWidth: "112mm", lineHeight: 1.4 }}>{O.desc}</div>}
        <div className="bg-white rounded-2xl text-left" style={{ marginTop: "7mm", border: `0.5mm solid ${O.cor}44`, padding: "4mm 6mm", fontSize: "4mm", lineHeight: 1.7, width: "100%", maxWidth: "112mm" }}>
          <div className="font-bold mb-0.5" style={{ color: O.cor, fontSize: "4.6mm" }}>{tl("Trilha de {0} {1}{2}", { 0: item.de === item.ate ? "1" : item.ate - item.de + 1, 1: O.rotulo ? "tópico" : "nível", 2: item.de === item.ate ? "" : O.rotulo ? "s" : "s" })}</div>
          {lista.map(([i, n]) => <div key={i} className="flex items-center gap-2"><span className="rounded-full text-white font-bold inline-flex items-center justify-center shrink-0" style={{ background: O.cor, width: "5.6mm", height: "5.6mm", fontSize: "3.2mm" }}>{i}</span><span className="truncate">{n}</span></div>)}
        </div>
        <div className="mt-auto w-full flex items-end gap-2" style={{ maxWidth: "112mm", fontSize: "5mm", fontWeight: 700, color: AZUL }}>{tl("Nome:")}<span className="flex-1" style={{ borderBottom: "0.4mm solid #64748b", height: "7mm" }} /></div>
      </div>
    </PageShell>
  );
}

const Bolinhas = ({ n, cor, riscar = 0, tam = "5.2mm" }) => (
  <span className="inline-flex flex-wrap gap-1" style={{ maxWidth: `${Math.min(n, 5) * 7.2}mm` }}>
    {Array.from({ length: n }).map((_, i) => <span key={i} style={{ width: tam, height: tam, borderRadius: "50%", background: i >= n - riscar ? "#fff" : cor, border: `0.5mm solid ${cor}`, position: "relative", display: "inline-block" }}>{i >= n - riscar && <span style={{ position: "absolute", inset: 0, color: "#e11d48", fontWeight: 800, fontSize: tam, lineHeight: tam, textAlign: "center" }}>✕</span>}</span>)}
  </span>
);
const Reta = ({ de, ate, cor, p }) => {
  const ns = []; if (p) for (let v = 0; v <= p * 8; v += p) ns.push(v); else for (let v = de; v <= ate; v += 1) ns.push(v);
  const w = 100 / (ns.length - 1);
  return (
    <svg viewBox="0 0 120 30" style={{ width: "100%", maxWidth: "120mm" }}>
      <line x1="4" x2="116" y1="18" y2="18" stroke={cor} strokeWidth="1" />
      {ns.map((v, i) => <g key={v}><line x1={10 + i * w * 1.06} x2={10 + i * w * 1.06} y1="14" y2="22" stroke={cor} strokeWidth="0.8" /><text x={10 + i * w * 1.06} y="29" textAnchor="middle" fontSize="5" fontWeight="700" fill="#111827">{v}</text></g>)}
      {p && ns.slice(0, -1).map((_, i) => <path key={i} d={`M${10 + i * w * 1.06} 16 Q${10 + (i + 0.5) * w * 1.06} 2 ${10 + (i + 1) * w * 1.06} 16`} fill="none" stroke={cor} strokeWidth="0.7" strokeDasharray="1.6 1" />)}
    </svg>
  );
};

function Visual({ ex, cor, bg, op }) {
  const fs = { fontSize: "6.5mm", fontWeight: 800 };
  if (ex.k === "lin") return (
    <div className="flex flex-col items-center gap-2 text-center" style={{ fontSize: "7mm", fontWeight: 800, lineHeight: 1.3 }}>
      {ex.lin.map((l, i) => <div key={i} style={{ color: i === ex.lin.length - 1 ? cor : "#111827", fontSize: i === ex.lin.length - 1 ? "8mm" : "7mm" }}><TxtMat t={l} tam="7mm" /></div>)}
      <div style={{ fontSize: "10mm" }}>✨</div>
    </div>
  );
  if (ex.k === "pit") return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 60 50" style={{ width: "50mm" }}><polygon points="8,44 52,44 8,8" fill="#fff" stroke={cor} strokeWidth="1.4" /><rect x="8" y="39" width="5" height="5" fill="none" stroke={cor} strokeWidth="0.8" /><text x="30" y="49" textAnchor="middle" fontSize="5" fontWeight="800">b</text><text x="3" y="28" fontSize="5" fontWeight="800">a</text><text x="34" y="22" fontSize="5" fontWeight="800" fill={cor}>h</text></svg>
      <div style={{ fontSize: "7mm", fontWeight: 800, lineHeight: 1.6 }}>a² + b² = <span style={{ color: cor }}>h²</span><div style={{ fontSize: "4.4mm", fontWeight: 600 }}>{tl("h é a hipotenusa")}<br />{tl("(o lado maior)")}</div></div>
    </div>
  );
  if (ex.k === "pontos") {
    const sub = ex.op === "−";
    return (
      <div className="flex items-center justify-center gap-4 flex-wrap">
        <Bolinhas n={ex.a} cor={cor} riscar={sub ? ex.b : 0} />
        {!sub && <><span style={{ ...fs, color: cor }}>+</span><Bolinhas n={ex.b} cor="#f59e0b" /></>}
        <span style={{ ...fs }}>=</span><span style={{ ...fs, color: cor }}>{sub ? ex.a - ex.b : ex.a + ex.b}</span>
      </div>
    );
  }
  if (ex.k === "dez") {
    const sub = ex.op === "−", c = 10 - (sub ? ex.a % 10 || 0 : ex.a), resto = sub ? ex.b - (ex.a - 10) : ex.b - c;
    return sub ? (
      <div className="flex flex-col items-center gap-2" style={fs}><div>{ex.a} − {ex.b}</div><div style={{ color: cor }}>{ex.a} − {ex.a - 10} = 10 &nbsp; e &nbsp; {ex.b} − {ex.a - 10} = {resto}</div><div>10 − {resto} = <span style={{ color: cor }}>{ex.a - ex.b}</span></div></div>
    ) : (
      <div className="flex flex-col items-center gap-2" style={fs}><div>{ex.a} + {ex.b}</div><div style={{ color: cor }}>{ex.a} + {c} = 10 &nbsp; e &nbsp; {ex.b} − {c} = {resto}</div><div>10 + {resto} = <span style={{ color: cor }}>{ex.a + ex.b}</span></div></div>
    );
  }
  if (ex.k === "col") {
    const p = { op: ex.op, a: ex.a, b: ex.b, res: ex.op === "+" ? ex.a + ex.b : ex.op === "−" ? ex.a - ex.b : ex.a * ex.b };
    return <div className="flex justify-center"><ContaV p={p} cor={cor} resolvida tam="11mm" /></div>;
  }
  if (ex.k === "grupos") return (
    <div className="flex flex-col items-center gap-2"><div className="flex gap-3 flex-wrap justify-center">{Array.from({ length: ex.a }).map((_, i) => <span key={i} className="rounded-2xl p-2" style={{ border: `0.5mm solid ${cor}88`, background: "#fff" }}><Bolinhas n={ex.b} cor={cor} tam="4.2mm" /></span>)}</div><div style={fs}>{ex.a} × {ex.b} = <span style={{ color: cor }}>{ex.a * ex.b}</span></div></div>
  );
  if (ex.k === "repartir") return (
    <div className="flex flex-col items-center gap-2"><Bolinhas n={ex.a} cor={cor} tam="4.2mm" /><div style={{ fontSize: "5mm" }}>{tl("↓ repartir em {0} grupos", { 0: ex.b })}</div><div className="flex gap-3">{Array.from({ length: ex.b }).map((_, i) => <span key={i} className="rounded-2xl p-2" style={{ border: `0.5mm solid ${cor}88`, background: "#fff" }}><Bolinhas n={ex.a / ex.b} cor={cor} tam="4.2mm" /></span>)}</div><div style={fs}>{ex.a} ÷ {ex.b} = <span style={{ color: cor }}>{ex.a / ex.b}</span></div></div>
  );
  if (ex.k === "tab") return (
    <div className="grid grid-cols-5 gap-x-3 gap-y-0.5 justify-items-start" style={{ fontSize: "5.3mm", fontWeight: 700 }}>
      {Array.from({ length: 10 }).map((_, i) => ex.inv ? <span key={i}>{ex.a * (i + 1)} ÷ {ex.a} = <b style={{ color: cor }}>{i + 1}</b></span> : <span key={i}>{ex.a} × {i + 1} = <b style={{ color: cor }}>{ex.a * (i + 1)}</b></span>)}
    </div>
  );
  if (ex.k === "chave") { const q = Math.floor(ex.a / ex.b), r = ex.a % ex.b; return <div className="flex justify-center"><Chave p={{ a: ex.a, b: ex.b, res: q, resto: r }} cor={cor} resolvida tam="11mm" /></div>; }
  if (ex.k === "fracao") return <div className="flex items-center justify-center gap-6"><FracDesenho n={ex.n} d={ex.d} forma="c" cor={cor} tam={34} /><Fr n={ex.n} d={ex.d} cor={cor} tam="13mm" /><div style={{ fontSize: "4.4mm", lineHeight: 1.5 }}><b style={{ color: cor }}>{ex.n}</b>{" "}{tl("partes pintadas")}<br /><b>{ex.d}</b>{" "}{tl("partes iguais no total")}</div></div>;
  if (ex.k === "somafr") { const sub = ex.op === "−"; return (
    <div className="flex flex-col items-center gap-2"><div className="flex items-center gap-2 flex-wrap justify-center"><FracDesenho n={ex.a} d={ex.d} forma="b" cor={cor} tam={20} /><span style={{ ...fs, color: cor }}>{sub ? "−" : "+"}</span><FracDesenho n={ex.b} d={ex.d} forma="b" cor="#f59e0b" tam={20} /></div><div className="flex items-center"><Fr n={ex.a} d={ex.d} tam="9mm" /><Sinal cor={cor} tam="9mm">{sub ? "−" : "+"}</Sinal><Fr n={ex.b} d={ex.d} tam="9mm" /><Sinal cor={cor} tam="9mm">=</Sinal><Fr n={sub ? ex.a - ex.b : ex.a + ex.b} d={ex.d} cor={cor} tam="9mm" /></div></div>); }
  if (ex.k === "equiv") return (
    <div className="flex flex-col items-center gap-2"><div className="flex items-center gap-4"><FracDesenho n={ex.reduz ? ex.n : ex.n} d={ex.d} forma="b" cor={cor} tam={20} /><span style={fs}>=</span><FracDesenho n={ex.n * ex.m} d={ex.d * ex.m} forma="b" cor="#f59e0b" tam={20} /></div><div className="flex items-center"><Fr n={ex.reduz ? ex.n * ex.m : ex.n} d={ex.reduz ? ex.d * ex.m : ex.d} tam="9mm" /><Sinal cor={cor} tam="9mm">=</Sinal><Fr n={ex.reduz ? ex.n : ex.n * ex.m} d={ex.reduz ? ex.d : ex.d * ex.m} cor={cor} tam="9mm" /><span style={{ fontSize: "4.6mm", marginLeft: "5mm", color: cor, fontWeight: 700 }}>{tl("{0} {1} em cima e embaixo", { 0: ex.reduz ? "÷" : "×", 1: ex.m })}</span></div></div>
  );
  if (ex.k === "reta") return <div className="flex justify-center"><Reta de={ex.de} ate={ex.ate} cor={cor} /></div>;
  if (ex.k === "pulo") return <div className="flex flex-col items-center gap-1"><Reta cor={cor} p={ex.p} /><div style={{ ...fs, color: cor }}>{tl("de {0} em {1}", { 0: ex.p, 1: ex.p })}</div></div>;
  if (ex.k === "comp") return (
    <div className="flex flex-col items-center gap-2"><div className="flex items-center gap-4" style={{ fontSize: "13mm", fontWeight: 800 }}><span>{ex.a}</span><span style={{ color: cor }}>{ex.a < ex.b ? "<" : ">"}</span><span>{ex.b}</span></div><div style={{ fontSize: "4.4mm" }}>{tl("A boca do sinal sempre abre para o número")}{" "}<b style={{ color: cor }}>{tl("maior")}</b>.</div></div>
  );
  if (ex.k === "valor") { const d = Math.floor(ex.n / 10), u = ex.n % 10; return (
    <div className="flex items-end justify-center gap-8"><div className="text-center"><div className="flex gap-1.5 justify-center">{Array.from({ length: d }).map((_, i) => <span key={i} style={{ width: "4mm", height: "22mm", background: cor, borderRadius: "1mm", display: "inline-block", backgroundImage: "repeating-linear-gradient(0deg, transparent 0 2mm, #ffffff77 2mm 2.3mm)" }} />)}</div><div style={{ ...fs, marginTop: "2mm" }}>{tl("{0} dezenas", { 0: d })}</div></div><div className="text-center"><div className="flex gap-1 flex-wrap justify-center" style={{ width: "26mm" }}>{Array.from({ length: u }).map((_, i) => <span key={i} style={{ width: "4mm", height: "4mm", background: "#f59e0b", borderRadius: "0.8mm", display: "inline-block" }} />)}</div><div style={{ ...fs, marginTop: "2mm" }}>{tl("{0} unidades", { 0: u })}</div></div></div>); }
  if (ex.k === "falta") return <div className="flex flex-col items-center gap-2" style={fs}><div className="flex items-center"><Digitos s={7} tam="11mm" /><Sinal cor={cor} tam="11mm">+</Sinal><Caixa w="14mm" h="14mm" cor={cor}><span style={{ color: cor, fontSize: "9mm" }}>?</span></Caixa><Sinal cor={cor} tam="11mm">=</Sinal><Digitos s={12} tam="11mm" /></div><div style={{ color: cor }}>12 − 7 = 5 &nbsp;✔</div></div>;
  if (ex.k === "prob") return <div className="rounded-2xl text-center" style={{ fontSize: "5mm", lineHeight: 1.6, border: `0.5mm dashed ${cor}`, padding: "4mm", background: "#fff" }}>{tl("“Ana tinha")}{" "}<b style={{ color: cor }}>8</b>{" "}{tl("balas e ganhou mais")}{" "}<b style={{ color: cor }}>5</b>. <u>{tl("Com quantas ficou?")}</u>”<br /><b>8 + 5 = 13</b>{" "}{tl("→ Resposta:")}{" "}<b style={{ color: cor }}>{tl("13 balas")}</b></div>;
  return null;
}

export function MatExplica({ cfg, item, ...rest }) {
  const O = OPERACOES[cfg.operacao], N = O.niveis[item.nivel - 1];
  const prat = gerarProblemas(cfg.operacao, item.nivel, (cfg.seed || 1) * 31 + 5, 3).map((p) => p);
  const colPrat = Math.min(3, COLS[N.fmt] || 3);
  return (
    <PageShell {...rest}>
      <Topo op={{ id: cfg.operacao }} nivel={item.nivel} sub={tl("Como fazer")} {...rest} />
      <div className="flex flex-col flex-1 min-h-0 gap-2.5" style={{ fontFamily: FONTE_INFANTIL }}>
        <div className="rounded-3xl flex items-center justify-center" style={{ background: O.bg, border: `0.5mm solid ${O.cor}44`, padding: "5mm", minHeight: "62mm", flex: "1 1 62mm" }}><Visual ex={N.ex} cor={O.cor} bg={O.bg} /></div>
        <div className="flex flex-col gap-1.5 shrink-0">
          {N.passos.map((t, i) => (
            <div key={i} className="flex items-center gap-2.5">
              <span className="shrink-0 rounded-full text-white font-bold flex items-center justify-center" style={{ background: O.cor, width: "8mm", height: "8mm", fontSize: "4.6mm" }}>{i + 1}</span>
              <span style={{ fontSize: "4.1mm", lineHeight: 1.3, fontWeight: 600, color: "#1f2937" }}>{t}</span>
            </div>
          ))}
        </div>
        <div className="shrink-0 flex items-center gap-2 rounded-2xl" style={{ background: "#fef9c3", border: "0.4mm dashed #f59e0b", padding: "2mm 4mm", fontSize: "3.9mm", color: "#78350f" }}><span style={{ fontSize: "6mm" }}>💡</span><span><b>{tl("Dica:")}</b> {N.dica}</span></div>
        <div className="shrink-0 rounded-3xl" style={{ border: `0.5mm solid ${O.cor}`, padding: "2.5mm 4mm 3.5mm" }}>
          <div className="font-bold" style={{ color: O.cor, fontSize: "4.4mm", marginBottom: "1.5mm" }}>{tl("Agora é a sua vez! ✏️")}</div>
          <div className="grid gap-3 items-center justify-items-center" style={{ gridTemplateColumns: `repeat(${["seq", "prob", "tb"].includes(N.fmt) ? 1 : colPrat}, 1fr)` }}>{prat.slice(0, ["seq", "prob", "tb"].includes(N.fmt) ? 1 : colPrat).map((p, i) => <Questao key={i} p={p} fmt={N.fmt} cor={O.cor} />)}</div>
        </div>
      </div>
    </PageShell>
  );
}

export function MatTreino({ cfg, item, ...rest }) {
  const O = OPERACOES[cfg.operacao], N = O.niveis[item.nivel - 1], cols = COLS[N.fmt] || 2;
  return (
    <PageShell {...rest}>
      <Topo op={{ id: cfg.operacao }} nivel={item.nivel} sub={tl("Folha {0}", { 0: item.k + 1 })} {...rest} />
      <CamposTreino cor={O.cor} />
      <div className="grid flex-1 min-h-0" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridAutoRows: "1fr", gap: "1.6mm", fontFamily: FONTE_INFANTIL }}>
        {item.probs.map((p, i) => (
          <div key={i} className="relative flex items-center justify-center rounded-xl" style={{ border: `0.3mm solid ${O.cor}33`, background: i % 2 ? "#fff" : `${O.bg}`, minHeight: N.fmt === "mult" || N.fmt === "div" ? "30mm" : N.fmt === "v" ? "24mm" : N.fmt === "tb" ? "30mm" : N.fmt === "txt" ? "17mm" : "12mm", padding: "1.5mm 2mm 1.5mm 5mm" }}>
            <span className="absolute font-bold" style={{ left: "1.6mm", top: "0.8mm", fontSize: "3mm", color: O.cor }}>{i + 1}</span>
            <Questao p={p} fmt={N.fmt} cor={O.cor} />
          </div>
        ))}
      </div>
      <div className="shrink-0 mt-2 flex items-center justify-between rounded-2xl" style={{ background: O.bg, border: `0.4mm solid ${O.cor}44`, padding: "1.6mm 4mm", fontSize: "3.6mm", fontFamily: FONTE_INFANTIL, color: O.cor, fontWeight: 700 }}>
        <span>{tl("Acertei ____ de {0}", { 0: item.probs.length })}</span><span>⭐ ⭐ ⭐</span>
      </div>
    </PageShell>
  );
}

export function MatGabarito({ cfg, item, ...rest }) {
  const O = OPERACOES[cfg.operacao];
  return (
    <PageShell {...rest}>
      <div className="shrink-0 mb-3 flex items-center gap-3" style={{ fontFamily: FONTE_INFANTIL }}>
        <span className="flex items-center justify-center text-white font-bold rounded-2xl" style={{ background: O.cor, width: "12mm", height: "12mm", fontSize: "6mm" }}>✓</span>
        <div className="font-bold" style={{ color: O.cor, fontSize: "7mm" }}>{tl("Gabarito · {0}{1}", { 0: O.nome, 1: item.parte > 1 ? ` (parte ${item.parte})` : "" })}</div>
      </div>
      <div className="grid grid-cols-2 gap-2.5 flex-1 min-h-0 content-start" style={{ fontFamily: FONTE_INFANTIL }}>
        {item.folhas.map((f, k) => (
          <div key={k} className="rounded-2xl" style={{ border: `0.4mm solid ${O.cor}55`, padding: "2mm 3mm", background: O.bg }}>
            <div className="font-bold mb-1" style={{ color: O.cor, fontSize: "3.8mm" }}>{tl("{0} {1} · Folha {2}", { 0: O.rotulo || "Nível", 1: f.nivel, 2: f.k + 1 })}</div>
            <div style={{ fontSize: "3.3mm", lineHeight: 1.65, columnCount: 2, columnGap: "4mm" }}>
              {f.probs.map((p, i) => <div key={i} style={{ breakInside: "avoid" }}><b style={{ color: O.cor }}>{i + 1}.</b> {respostaTexto(p)}</div>)}
            </div>
          </div>
        ))}
      </div>
    </PageShell>
  );
}

export default function MatPagina({ item, cfg, ...rest }) {
  if (item.tipo === "capa") return <MatCapa cfg={cfg} item={item} {...rest} />;
  if (item.tipo === "explica") return <MatExplica cfg={cfg} item={item} {...rest} />;
  if (item.tipo === "treino") return <MatTreino cfg={cfg} item={item} {...rest} />;
  return <MatGabarito cfg={cfg} item={item} {...rest} />;
}
