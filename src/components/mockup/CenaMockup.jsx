// Palco do mockup: fundo → sombra → capa → textura/luz → encadernação metálica (SVG).
import { forwardRef, useId } from "react";
import { TEXTURAS, razao, tonsMetal } from "../../lib/cenas";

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

// Encadernação: desenhada em SVG com a borda esquerda da capa no centro do desenho.
function Encadernacao({ tipo, metal, n, aspecto, sombra }) {
  const id = useId().replace(/:/g, "");
  const [luz, meio, esc] = tonsMetal(metal);
  const H = 1000;
  const W = H * 0.24 * aspecto; // 24% da largura da capa
  const e = W / 2; // borda esquerda do papel
  const p = H / n; // passo
  const lw = Math.max(4, p * (tipo === "wire-o" ? 0.17 : 0.26));
  const inset = p * 0.85;
  const xH = e + inset; // furo
  const xO = e - p * 0.95; // fora, à esquerda
  const y0 = p / 2;
  const fio = (d, k) => (
    <g key={k} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={esc} strokeWidth={lw * 1.18} />
      <path d={d} stroke={meio} strokeWidth={lw * 0.86} />
      <path d={d} stroke={luz} strokeWidth={lw * 0.3} transform={`translate(${-lw * 0.16} ${-lw * 0.18})`} opacity=".9" />
    </g>
  );
  const furos = [];
  const fios = [];
  const fiosAtras = [];
  if (tipo === "wire-o") {
    for (let i = 0; i < n; i++) {
      const y = y0 + i * p;
      furos.push(<g key={`h${i}`}><rect x={xH - p * 0.34} y={y - p * 0.2} width={p * 0.68} height={p * 0.4} rx={p * 0.06} fill="#241d19" opacity=".82" /><rect x={xH - p * 0.34} y={y - p * 0.2} width={p * 0.68} height={p * 0.1} rx={p * 0.05} fill="#000" opacity=".4" /></g>);
    }
    for (let i = 0; i + 1 < n; i += 2) {
      const y1 = y0 + i * p; const y2 = y1 + p; const r = p * 0.42;
      fios.push(fio(`M${xH} ${y1} L${xO + r} ${y1} Q${xO} ${y1} ${xO} ${y1 + r} L${xO} ${y2 - r} Q${xO} ${y2} ${xO + r} ${y2} L${xH} ${y2}`, `r${i}`));
    }
  } else {
    for (let i = 0; i < n; i++) {
      const y = y0 + i * p;
      furos.push(<g key={`h${i}`}><ellipse cx={xH} cy={y} rx={p * 0.27} ry={p * 0.27} fill="#241d19" opacity=".82" /><ellipse cx={xH - p * 0.03} cy={y - p * 0.1} rx={p * 0.2} ry={p * 0.1} fill="#000" opacity=".4" /></g>);
      // fio frontal inclinado: do furo até a volta à esquerda; a volta de trás fica por baixo do papel
      fios.push(fio(`M${xH} ${y} C${xH - p * 0.9} ${y + p * 0.05} ${xO - p * 0.1} ${y + p * 0.1} ${xO} ${y + p * 0.5}`, `s${i}`));
      fiosAtras.push(<path key={`b${i}`} d={`M${xO} ${y + p * 0.5} C${xO - p * 0.05} ${y + p * 0.85} ${e - p * 0.3} ${y + p * 0.95} ${e - p * 0.05} ${y + p}`} fill="none" stroke={esc} strokeWidth={lw * 1.1} strokeLinecap="round" opacity=".9" />);
    }
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ position: "absolute", left: "-12%", top: 0, width: "24%", height: "100%", overflow: "visible", pointerEvents: "none" }}>
      <defs><filter id={`s${id}`} x="-50%" y="-5%" width="200%" height="110%"><feDropShadow dx={lw * 0.35} dy={lw * 0.5} stdDeviation={lw * 0.4} floodColor="#000" floodOpacity={Math.min(0.7, sombra + 0.15)} /></filter></defs>
      <g>{furos}</g>
      <g>{fiosAtras}</g>
      <g filter={`url(#s${id})`}>{fios}</g>
    </svg>
  );
}

const CenaMockup = forwardRef(function CenaMockup({ cena, capaUrl, titulo, subtitulo, corCapa = "#f6efe4", corDestaque = "#c4788a", tipo = "spiral", metal = "gold", aneis = 28, guia }, ref) {
  const { coverTransform: t, lighting: l } = cena;
  const ar = razao(cena.aspectRatio);
  const aspecto = (t.width * ar) / t.height; // largura/altura reais da capa em pixels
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
        <Encadernacao tipo={tipo} metal={metal} n={aneis} aspecto={aspecto} sombra={l.shadowOpacity} />
        {guia && <div style={{ position: "absolute", inset: 0, outline: "2px dashed #e0245e", pointerEvents: "none" }} />}
      </div>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 65%, rgba(30,18,10,.2) 100%)" }} />
    </div>
  );
});

export default CenaMockup;
