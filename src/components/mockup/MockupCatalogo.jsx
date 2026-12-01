// Mockup de catálogo em SVG (1000×1000): capa + wire-o / espiral + elástico sobre fundo quadriculado.
import { claro, escuro } from "../../lib/cores";
import { MODELOS_CAT } from "../../lib/mockupCatalogo";

const Metal = ({ id, cor }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor={claro(cor, 0.45)} /><stop offset="0.45" stopColor={cor} /><stop offset="1" stopColor={escuro(cor, 0.35)} />
  </linearGradient>
);

function CapaPadrao({ w, h }) {
  return (
    <g>
      <defs>
        <linearGradient id="cp-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe6fb" /><stop offset="0.7" stopColor="#e8f7ff" /><stop offset="1" stopColor="#f2fbff" /></linearGradient>
      </defs>
      <rect width={w} height={h} fill="url(#cp-ceu)" />
      <g fill="#fff">
        <rect x={w * 0.22} y={h * 0.2} width={w * 0.5} height={h * 0.1} rx={h * 0.05} />
        <circle cx={w * 0.45} cy={h * 0.2} r={h * 0.085} /><circle cx={w * 0.64} cy={h * 0.245} r={h * 0.05} /><circle cx={w * 0.31} cy={h * 0.25} r={h * 0.05} />
      </g>
      <path d={`M0 ${h * 0.77} C ${w * 0.18} ${h * 0.7} ${w * 0.38} ${h * 0.78} ${w * 0.6} ${h * 0.8} S ${w * 0.9} ${h * 0.82} ${w} ${h * 0.84} V${h} H0Z`} fill="#c5e07f" />
      <path d={`M0 ${h * 0.86} C ${w * 0.25} ${h * 0.8} ${w * 0.45} ${h * 0.77} ${w * 0.65} ${h * 0.82} S ${w * 0.9} ${h * 0.9} ${w} ${h * 0.84} V${h} H0Z`} fill="#8aa500" />
    </g>
  );
}

// um anel de wire-o: laço fino saindo da lateral (esquerda = fora) até a presilha cinza dentro da capa
function AnelWire({ cor, i, fora = 70, dentro = 26, h = 15 }) {
  const x0 = -fora, x1 = dentro;
  const lac = (k, ry, op, lw) => <rect key={k} x={x0 + k * 2} y={-ry} width={x1 - x0 - k * 4} height={ry * 2} rx={ry} fill="none" stroke={k ? claro(cor, 0.55) : cor} strokeWidth={lw} opacity={op} />;
  return (
    <g>
      {lac(0, h / 2, 1, 3.4)}{lac(1, h / 2 - 3, 0.9, 2.4)}{lac(2, h / 2 - 6, 0.65, 1.6)}
      <g transform={`translate(${x1 - 22} 0)`}>
        <rect x="0" y="-12" width="40" height="24" rx="2.5" fill={`url(#presilha-${i % 2})`} stroke="#2c2c2e" strokeOpacity=".5" strokeWidth=".8" />
        <rect x="10" y="-6" width="20" height="12" rx="1.5" fill="#222" opacity=".55" />
        <rect x="2" y="-10.5" width="36" height="2" fill="#fff" opacity=".35" />
      </g>
    </g>
  );
}

function Wireo({ cor, n, passo, a, b, lado }) {
  // lado esq: anéis ao longo de y (a..b) na borda esquerda x=a; topo: ao longo de x
  const itens = Array.from({ length: n }, (_, i) => a + (i + 0.5) * passo);
  return itens.map((p, i) => (lado === "topo"
    ? <g key={i} transform={`translate(${p} ${b}) rotate(90)`}><AnelWire cor={cor} i={i} /></g>
    : <g key={i} transform={`translate(${b} ${p})`}><AnelWire cor={cor} i={i} /></g>));
}

function Espiral({ cor, grosso, x, y, h }) {
  const n = grosso ? 26 : 36, passo = h / n, lw = grosso ? 8.5 : 5, rx = grosso ? 88 : 84, ry = passo * (grosso ? 0.4 : 0.38);
  const furo = x + 30;
  return Array.from({ length: n }, (_, i) => {
    const cy = y + (i + 0.35) * passo;
    const d = `M ${furo} ${cy} C ${furo - rx * 0.55} ${cy - ry * 0.9} ${furo - rx} ${cy - ry * 0.2} ${furo - rx} ${cy + ry * 0.9} C ${furo - rx} ${cy + ry * 2.1} ${furo - rx * 0.5} ${cy + ry * 2.1} ${furo + 4} ${cy + ry * 1.55}`;
    return (
      <g key={i}>
        <circle cx={furo + 1} cy={cy + ry * 0.2} r={grosso ? 5.6 : 4.6} fill="#0d0d0d" /><circle cx={furo} cy={cy + ry * 0.2 - 1.4} r={1.5} fill="#fff" opacity=".4" />
        <path d={d} fill="none" stroke="#000" strokeOpacity=".22" strokeWidth={lw + 1} strokeLinecap="round" transform="translate(1.5 2.2)" />
        <path d={d} fill="none" stroke={escuro(cor, 0.22)} strokeWidth={lw} strokeLinecap="round" />
        <path d={d} fill="none" stroke={cor} strokeWidth={lw * 0.78} strokeLinecap="round" />
        <path d={d} fill="none" stroke={claro(cor, 0.65)} strokeWidth={lw * 0.22} strokeLinecap="round" opacity=".8" transform={`translate(0 ${-lw * 0.2})`} />
      </g>
    );
  });
}

export default function MockupCatalogo({ modelo = "agenda", liga = "wireo", corLiga = "#f6f6f6", elastico = false, corElastico = "#7a5043", capaUrl = "", fundo = "grade", svgRef }) {
  const m = MODELOS_CAT.find((x) => x.id === modelo) || MODELOS_CAT[0];
  const [x, y, w, h] = m.cover;
  const aberto = m.id === "aberto";
  const capa = (cx, cy, cw, ch, k) => (
    <g key={k} clipPath={`url(#clip-${k})`}>
      <clipPath id={`clip-${k}`}><rect x={cx} y={cy} width={cw} height={ch} /></clipPath>
      {capaUrl ? <image href={capaUrl} x={cx} y={cy} width={cw} height={ch} preserveAspectRatio="xMidYMid slice" /> : <g transform={`translate(${cx} ${cy})`}><CapaPadrao w={cw} h={ch} /></g>}
      <rect x={cx} y={cy} width={cw} height={ch} fill="url(#brilho)" />
    </g>
  );
  const wire = liga === "wireo";
  return (
    <svg ref={svgRef} viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" style={{ width: "100%", height: "auto", display: "block", background: "#fffdf8" }}>
      <defs>
        <pattern id="grade" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#f3e6c8" strokeWidth="1.1" /></pattern>
        <linearGradient id="brilho" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity=".12" /><stop offset=".05" stopColor="#000" stopOpacity="0" /><stop offset=".92" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".08" /></linearGradient>
        <filter id="sombra" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="16" /></filter>
        <filter id="sombraP" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="2.2" /></filter>
        <Metal id="presilha-0" cor="#8e9094" /><Metal id="presilha-1" cor="#8b8d92" />
        <linearGradient id="elast" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={escuro(corElastico, 0.18)} /><stop offset=".25" stopColor={corElastico} /><stop offset=".7" stopColor={corElastico} /><stop offset="1" stopColor={escuro(corElastico, 0.2)} /></linearGradient>
        <pattern id="fio" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="1.1" height="3" fill="#000" opacity=".07" /></pattern>
      </defs>
      <rect width="1000" height="1000" fill="#fffdf8" />
      {fundo === "grade" && <rect width="1000" height="1000" fill="url(#grade)" />}
      {/* sombra do caderno */}
      {aberto ? <rect x={x + 14} y={y + 26} width={w * 2 + 20} height={h} fill="#000" opacity=".2" filter="url(#sombra)" />
        : <rect x={x + 22} y={y + 30} width={w} height={h} fill="#000" opacity=".26" filter="url(#sombra)" />}
      {aberto ? (<>
        <rect x={x - 6} y={y - 4} width={w * 2 + 52} height={h + 8} fill="#f1f1f1" />
        {capa(x, y, w, h, "e")}{capa(x + w + 50, y, w, h, "d")}
        <rect x={x + w} y={y - 4} width="50" height={h + 8} fill="url(#espinha)" />
        <linearGradient id="espinha" x1="0" x2="1"><stop offset="0" stopColor="#d4d4d6" /><stop offset=".5" stopColor="#f4f4f5" /><stop offset="1" stopColor="#cfcfd2" /></linearGradient>
        {Array.from({ length: 16 }, (_, i) => y + 30 + i * ((h - 60) / 15)).map((cy, i) => (
          <g key={i} transform={`translate(${x + w + 25} ${cy})`}>
            <rect x="-62" y="-6" width="124" height="12" rx="6" fill="none" stroke={corLiga} strokeWidth="3.4" /><rect x="-60" y="-3.5" width="120" height="7" rx="3.5" fill="none" stroke={claro(corLiga, 0.55)} strokeWidth="1.8" opacity=".85" />
            <rect x="-72" y="-11" width="22" height="22" rx="2" fill="url(#presilha-0)" /><rect x="50" y="-11" width="22" height="22" rx="2" fill="url(#presilha-1)" />
          </g>))}
      </>) : (<>
        <rect x={x + 5} y={y + 5} width={w} height={h} fill="#dcd9d4" />
        <rect x={x + 2.5} y={y + 2.5} width={w} height={h} fill="#eeece8" />
        {capa(x, y, w, h, "c")}
        {elastico && (() => { const ex = x + w * 0.855, ew = 21; return (
          <g>
            <rect x={ex + 2} y={y} width={ew} height={h} fill="#000" opacity=".28" filter="url(#sombraP)" />
            <rect x={ex} y={y - 1} width={ew} height={h + 2} fill="url(#elast)" />
            <rect x={ex} y={y - 1} width={ew} height={h + 2} fill="url(#fio)" />
            <rect x={ex + 1.5} y={y - 1} width="2" height={h + 2} fill="#fff" opacity=".22" />
          </g>); })()}
        {wire && m.lado === "esq" && <Wireo cor={corLiga} n={m.id === "horizontal" ? 10 : 16} passo={(m.id === "horizontal" ? h - 40 : h - 48) / (m.id === "horizontal" ? 10 : 16)} a={y + (m.id === "horizontal" ? 20 : 24)} b={x} lado="esq" />}
        {wire && m.lado === "topo" && <Wireo cor={corLiga} n={11} passo={(w - 40) / 11} a={x + 20} b={y} lado="topo" />}
        {!wire && <Espiral cor={corLiga} grosso={liga === "espiralGrosso"} x={x} y={y} h={h} />}
      </>)}
    </svg>
  );
}
