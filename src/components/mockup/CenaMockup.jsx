// Palco do mockup: fundo → sombra → capa → textura/luz → encadernação metálica (SVG).
import { forwardRef, useId } from "react";
import { TEXTURAS, corMetal, razao } from "../../lib/cenas";
import { claro, escuro } from "../../lib/cores";

const rad = (d) => (d * Math.PI) / 180;

// Capa padrão: linho creme, botânica delicada nos cantos (aquarela + linha fina) e tipografia editorial.
function CapaPadrao({ titulo, subtitulo, cor, destaque }) {
  const id = useId().replace(/:/g, "");
  const ramo = (x, y, rot, s = 1) => (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <g filter={`url(#w${id})`} opacity=".5">{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><ellipse cx={34 + i * 42} cy={-20 - (i % 2) * 6} rx="30" ry="14" transform={`rotate(-30 ${34 + i * 42} -20)`} fill="#9db79f" /><ellipse cx={52 + i * 42} cy="22" rx="30" ry="14" transform={`rotate(30 ${52 + i * 42} 22)`} fill="#b4cbb3" /></g>)}</g>
      <path d="M0 0 Q140 -14 290 4" fill="none" stroke="#6f8a73" strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} fill="none" stroke="#6f8a73" strokeWidth="1.4"><ellipse cx={34 + i * 42} cy={-20 - (i % 2) * 6} rx="30" ry="14" transform={`rotate(-30 ${34 + i * 42} -20)`} /><ellipse cx={52 + i * 42} cy="22" rx="30" ry="14" transform={`rotate(30 ${52 + i * 42} 22)`} /></g>)}
    </g>
  );
  const flor = (x, y, s, rot) => (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <g filter={`url(#w${id})`}>{[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="0" cy="-30" rx="21" ry="34" transform={`rotate(${a})`} fill={destaque} opacity=".38" />)}</g>
      {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx="0" cy="-30" rx="21" ry="34" transform={`rotate(${a})`} fill="none" stroke={destaque} strokeWidth="1.2" opacity=".75" />)}
      <circle r="9" fill="#d9b36a" opacity=".9" />
    </g>
  );
  return (
    <div style={{ position: "absolute", inset: 0, background: cor }}>
      <svg width="100%" height="100%" viewBox="0 0 700 1000" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
        <defs><filter id={`w${id}`} x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="6" result="t" /><feDisplacementMap in="SourceGraphic" in2="t" scale="12" /><feGaussianBlur stdDeviation="1.6" /></filter></defs>
        <rect x="26" y="26" width="648" height="948" fill="none" stroke="#c9a66b" strokeWidth="1.2" opacity=".7" />
        {ramo(60, 120, 55, 1.05)}{flor(150, 118, 1.05, 12)}{flor(98, 210, .65, 70)}
        {ramo(640, 900, -125, 1.05)}{flor(552, 888, 1.0, -20)}{flor(604, 800, .6, 30)}
      </svg>
      <div style={{ position: "absolute", left: "12%", right: "12%", top: "37%", textAlign: "center" }}>
        <div style={{ fontFamily: "'Cormorant Garamond','Playfair Display',Georgia,'Times New Roman',serif", fontSize: "calc(var(--cw) * .115)", lineHeight: 1.05, color: "#4a3a34", fontWeight: 500, overflowWrap: "anywhere" }}>{titulo}</div>
        <div style={{ width: "22%", height: 1, background: "#c9a66b", margin: "6% auto 5%" }} />
        {subtitulo && <div style={{ fontFamily: "Inter, 'Helvetica Neue', Arial, sans-serif", letterSpacing: ".42em", textTransform: "uppercase", fontSize: "calc(var(--cw) * .026)", color: "#8a7468", paddingLeft: ".42em" }}>{subtitulo}</div>}
      </div>
    </div>
  );
}

// Encadernação: mesma geometria 3D do mockup de agenda (anéis em volta da lombada, em mm).
// Camada "trás" fica sob a capa; camada "frente" (furos + anéis) por cima. Vista de cima com leve inclinação (K).
const K = 0.36;
function geometria({ tipo, n: n0, aspecto, t }) {
  const n = tipo === "spiral" ? n0 : Math.max(6, Math.round(n0 / 1.7)); // wire-o: um par de hastes a cada ~2 furos
  const H = 210, W = H * aspecto, espiral = tipo === "spiral";
  const hole = 4.5, r = t / 2 + 1.7, q = Math.sqrt(r * r - (t * t) / 4), x0 = hole - q, zc = -t / 2;
  const m = H * 0.065, passo = (H - 2 * m) / Math.max(1, n - 1);
  const dup = espiral ? [0] : [-passo * 0.2, passo * 0.2];
  const tras = []; const frente = [];
  const X = (x) => x.toFixed(2);
  for (let i = 0; i < n; i += 1) for (const off of dup) {
    const yi = m + i * passo + off; const pts = [];
    for (let k = 0; k <= 40; k += 1) { const a = (k / 40) * Math.PI * 2; pts.push([x0 + r * Math.cos(a), yi + (espiral ? passo * (k / 40) - passo / 2 : 0), zc + r * Math.sin(a)]); }
    let cur = null;
    for (let k = 0; k < 40; k += 1) {
      const A = pts[k], B = pts[k + 1]; const mx = (A[0] + B[0]) / 2, mz = (A[2] + B[2]) / 2;
      if (mx > 0 && mx < W && mz < 0 && mz > -t) { cur = null; continue; } // dentro do bloco de folhas
      const cam = mz >= zc ? "f" : "t";
      if (!cur || cur.cam !== cam) { cur = { cam, pts: [A] }; (cam === "f" ? frente : tras).push(cur); }
      cur.pts.push(B);
    }
  }
  const d = (seg) => seg.pts.map(([x, y, z], i) => `${i ? "L" : "M"}${X(x)} ${X(y + z * K)}`).join(" ");
  const furos = [];
  for (let i = 0; i < n; i += 1) for (const off of dup) furos.push([hole, m + i * passo + off + (espiral ? 0 : 0)]);
  return { H, W, espiral, hole, r, x0, passo, tras: tras.map(d), frente: frente.map(d), furos, lw: espiral ? 2.1 : 1.9, xmin: x0 - r - 5, xmax: hole + 6 };
}

function Encadernacao({ camada, tipo, cor, n, aspecto, t, sombra, dx, dy }) {
  const id = useId().replace(/:/g, "");
  const g = geometria({ tipo, n, aspecto, t });
  const pad = 16;
  const caminhos = camada === "tras" ? g.tras : g.frente;
  const fio = (dstr, k, lw) => (
    <g key={k} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={dstr} stroke={escuro(cor, 0.55)} strokeWidth={lw + 0.55} />
      <path d={dstr} stroke={cor} strokeWidth={lw} />
      <path d={dstr} stroke={claro(cor, 0.35)} strokeWidth={lw * 0.55} transform={`translate(${-lw * 0.1} ${-lw * 0.16})`} opacity=".8" />
      <path d={dstr} stroke={claro(cor, 0.85)} strokeWidth={lw * 0.2} transform={`translate(${-lw * 0.2} ${-lw * 0.28})`} opacity=".95" />
    </g>
  );
  return (
    <svg viewBox={`${g.xmin} ${-pad} ${g.xmax - g.xmin} ${g.H + 2 * pad}`} preserveAspectRatio="none"
      style={{ position: "absolute", left: `${(g.xmin / g.W) * 100}%`, width: `${((g.xmax - g.xmin) / g.W) * 100}%`, top: `${(-pad / g.H) * 100}%`, height: `${((g.H + 2 * pad) / g.H) * 100}%`, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        <filter id={`s${id}`} x="-30%" y="-10%" width="170%" height="120%"><feDropShadow dx={dx * 1.0} dy={dy * 1.1} stdDeviation="0.9" floodColor="#1a0f08" floodOpacity={Math.min(0.75, sombra + 0.25)} /></filter>
        <filter id={`t${id}`} x="-60%" y="-10%" width="220%" height="120%"><feGaussianBlur stdDeviation="1.6" /></filter>
        <radialGradient id={`h${id}`} cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#0d0907" /><stop offset="1" stopColor="#3a2e26" /></radialGradient>
      </defs>
      {camada === "tras" && (
        <g>
          <g opacity={sombra * 0.9} filter={`url(#t${id})`} transform={`translate(${dx * 2.2} ${dy * 2.4})`} fill="none" stroke="#000" strokeWidth={g.lw * 1.2} strokeLinecap="round">{caminhos.map((c, i) => <path key={i} d={c} />)}</g>
          {caminhos.map((c, i) => fio(c, i, g.lw * 0.95))}
        </g>
      )}
      {camada === "frente" && (
        <g>
          {g.furos.map(([x, y], i) => g.espiral
            ? <g key={i}><ellipse cx={x} cy={y} rx="2.1" ry="2.1" fill={`url(#h${id})`} /><ellipse cx={x - 0.2} cy={y - 0.9} rx="1.5" ry="0.7" fill="#000" opacity=".5" /></g>
            : <g key={i}><rect x={x - 1.9} y={y - 1.25} width="3.8" height="2.5" rx="0.6" fill={`url(#h${id})`} /><rect x={x - 1.9} y={y - 1.25} width="3.8" height="0.8" rx="0.4" fill="#000" opacity=".5" /></g>)}
          <g filter={`url(#s${id})`}>{caminhos.map((c, i) => fio(c, i, g.lw))}</g>
        </g>
      )}
    </svg>
  );
}

const CenaMockup = forwardRef(function CenaMockup({ cena, capaUrl, titulo, subtitulo, corCapa = "#f6efe4", corDestaque = "#c4788a", tipo = "spiral", metal = "gold", aneis = 22, espessura = 14, guia }, ref) {
  const { coverTransform: t, lighting: l } = cena;
  const ar = razao(cena.aspectRatio);
  const aspecto = (t.width * ar) / t.height; // largura/altura reais da capa em pixels
  const cor = corMetal(metal);
  const sx = -Math.sin(rad(l.lightAngle));
  const sy = Math.cos(rad(l.lightAngle));
  // direção da sombra: oposta à luz, girada para o referencial da capa
  const vx = -sx; const vy = -sy;
  const c = Math.cos(rad(-t.rotate)); const s = Math.sin(rad(-t.rotate));
  const dx = (vx * c - vy * s); const dy = (vx * s + vy * c);
  const luz = `linear-gradient(${l.lightAngle}deg, rgba(255,255,255,0) 22%, rgba(255,255,255,${l.highlightOpacity}) 42%, rgba(255,255,255,${l.highlightOpacity * 0.2}) 55%, rgba(255,255,255,0) 70%)`;
  const luzAmpla = `linear-gradient(${l.lightAngle}deg, rgba(255,255,255,${l.highlightOpacity * 0.5}), rgba(0,0,0,${l.shadowOpacity * 0.35}))`;
  return (
    <div ref={ref} style={{ position: "relative", width: "100%", aspectRatio: cena.aspectRatio, overflow: "hidden", isolation: "isolate", background: `#ddd url("${cena.backgroundUrl}") center/cover no-repeat`, containerType: "inline-size" }}>
      <div style={{ position: "absolute", top: `${t.top}%`, left: `${t.left}%`, width: `${t.width}%`, height: `${t.height}%`, transform: `rotate(${t.rotate}deg)`, "--cw": `${t.width}cqw` }}>
        {/* 2. sombra de contato (maior e suave + curta e escura) */}
        <div style={{ position: "absolute", inset: 0, borderRadius: `${t.borderRadius}%`, background: "#000", opacity: l.shadowOpacity * 0.75, filter: "blur(2.2cqw)", transform: `translate(${dx * 2.2}cqw, ${dy * 2.4}cqw)` }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: `${t.borderRadius}%`, background: "#000", opacity: l.shadowOpacity, filter: "blur(.45cqw)", transform: `translate(${dx * 0.5}cqw, ${dy * 0.55}cqw)` }} />
        {/* espessura das folhas */}
        <div style={{ position: "absolute", inset: 0, borderRadius: `${t.borderRadius}%`, background: "repeating-linear-gradient(90deg,#f4efe8 0 .25cqw,#d9d2c7 .25cqw .32cqw)", transform: "translate(.55cqw,.5cqw)", boxShadow: "inset 0 0 .6cqw rgba(0,0,0,.25)" }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: `${t.borderRadius}%`, background: "#efe9e0", transform: "translate(.3cqw,.28cqw)" }} />
        <Encadernacao camada="tras" tipo={tipo} cor={cor} n={aneis} aspecto={aspecto} t={espessura} sombra={l.shadowOpacity} dx={dx} dy={dy} />
        {/* 3. capa + 4. textura / luz */}
        <div style={{ position: "absolute", inset: 0, borderRadius: `${t.borderRadius}%`, overflow: "hidden", isolation: "isolate", background: "#fbf5f0" }}>
          {capaUrl ? <img src={capaUrl} alt="" crossOrigin="anonymous" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /> : <CapaPadrao titulo={titulo} subtitulo={subtitulo} cor={corCapa} destaque={corDestaque} />}
          <div style={{ position: "absolute", inset: 0, backgroundImage: `url("${TEXTURAS[l.paperTexture]}")`, backgroundSize: "26% auto", mixBlendMode: "multiply", opacity: l.paperTexture === "linen" ? 0.3 : l.paperTexture === "matte" ? 0.22 : 0.15 }} />
          <div style={{ position: "absolute", inset: 0, background: l.ambientTint, mixBlendMode: "multiply", opacity: 0.28 }} />
          <div style={{ position: "absolute", inset: 0, background: luzAmpla, mixBlendMode: "soft-light" }} />
          <div style={{ position: "absolute", inset: 0, background: luz, mixBlendMode: "screen" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(0,0,0,.28), rgba(0,0,0,.06) 5%, rgba(0,0,0,0) 12%, rgba(255,255,255,.08) 96%, rgba(0,0,0,.12))", mixBlendMode: "multiply" }} />
        </div>
        {/* 5. encadernação */}
        <Encadernacao camada="frente" tipo={tipo} cor={cor} n={aneis} aspecto={aspecto} t={espessura} sombra={l.shadowOpacity} dx={dx} dy={dy} />
        {guia && <div style={{ position: "absolute", inset: 0, outline: "2px dashed #e0245e", pointerEvents: "none" }} />}
      </div>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 65%, rgba(30,18,10,.2) 100%)" }} />
    </div>
  );
});

export default CenaMockup;
