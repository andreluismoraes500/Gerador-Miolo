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

// luminância aproximada (0–1) de uma cor #hex
const lum = (h) => { const s = String(h).replace("#", ""); const v = [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) || 0); return (0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2]) / 255; };

// presilha de aço escovado, onde as pontas do anel se prendem
function Presilha({ x = 0, w = 32, h = 28 }) {
  return (
    <g transform={`translate(${x} ${-h / 2})`}>
      <rect x="1.5" y="2.5" width={w} height={h} rx="4" fill="#000" opacity=".25" />
      <rect width={w} height={h} rx="4" fill="url(#aco)" />
      <rect x=".5" y=".5" width={w - 1} height={h - 1} rx="3.6" fill="none" stroke="#fff" strokeOpacity=".35" />
      <rect x={w * 0.3} y={h * 0.34} width={w * 0.4} height={h * 0.32} rx="2" fill="#17171a" opacity=".7" />
      <rect x="3" y="2" width={w - 6} height="2" rx="1" fill="#fff" opacity=".45" />
    </g>
  );
}

// fio de tubo metálico: cor em degradê vertical (claro em cima, escuro embaixo) + brilho fino
const Tubo = ({ d, lw, brilho = true }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke="url(#tubo)" strokeWidth={lw} />
    {brilho && <path d={d} stroke="#fff" strokeOpacity=".5" strokeWidth={Math.max(0.6, lw * 0.2)} transform={`translate(0 ${-lw * 0.24})`} />}
  </g>
);

// fio do espiral: sombra de borda + cor + brilho
const Fio = ({ d, cor, lw, op = 1 }) => (
  <g opacity={op} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={escuro(cor, 0.38)} strokeWidth={lw + 1.2} />
    <path d={d} stroke={cor} strokeWidth={lw} />
    <path d={d} stroke={claro(cor, 0.72)} strokeWidth={Math.max(0.7, lw * 0.28)} opacity=".85" transform={`translate(0 ${-lw * 0.22})`} />
  </g>
);

// um anel de wire-o: laço duplo achatado que sai da presilha e dobra na ponta
function AnelWire({ fora = 72, dentro = 26, h = 16, sombra = false }) {
  const x0 = -fora, x1 = dentro, r = h / 2;
  const laco = (k, rr) => `M ${x1} ${-rr} H ${x0 + 11 + k} A ${11} ${rr} 0 0 0 ${x0 + 11 + k} ${rr} H ${x1}`;
  if (sombra) return <path d={laco(0, r)} fill="none" stroke="#000" strokeWidth="5" strokeLinecap="round" />;
  return (
    <g>
      <Tubo d={laco(0, r)} lw={3.4} />
      <Tubo d={laco(6, r - 5)} lw={2.6} />
      <Tubo d={`M ${x1} 0 H ${x0 + 24}`} lw={1.8} brilho={false} />
      <Presilha x={x1 - 20} w={30} h={26} />
    </g>
  );
}

function Wireo({ n, passo, a, b, lado }) {
  const pos = (i) => a + (i + 0.5) * passo;
  const tr = (p) => (lado === "topo" ? `translate(${p} ${b}) rotate(90)` : `translate(${b} ${p})`);
  return (
    <g>
      <g opacity=".22" filter="url(#sombraP)" transform="translate(3 4)">{Array.from({ length: n }, (_, i) => <g key={i} transform={tr(pos(i))}><AnelWire sombra /></g>)}</g>
      {Array.from({ length: n }, (_, i) => <g key={i} transform={tr(pos(i))}><AnelWire /></g>)}
    </g>
  );
}

function Espiral({ cor, grosso, x, y, h }) {
  const passo = grosso ? 19.5 : 15, n = Math.round(h / passo), lw = grosso ? 10.5 : 6.4, rx = grosso ? 84 : 80, ry = passo * 0.62;
  const furo = x + 28;
  const laco = (cy) => `M ${furo} ${cy} C ${furo - rx * 0.5} ${cy - ry * 0.55} ${furo - rx} ${cy - ry * 0.1} ${furo - rx} ${cy + ry * 0.75} C ${furo - rx} ${cy + ry * 1.45} ${furo - rx * 0.45} ${cy + ry * 1.7} ${furo + 3} ${cy + ry * 1.35}`;
  const ini = y + passo * 0.4;
  const lacos = Array.from({ length: n }, (_, i) => ini + i * passo);
  const ultimo = lacos[n - 1] + ry * 1.35;
  return (
    <g>
      <g opacity=".28" filter="url(#sombraP)" transform="translate(3 4)">{lacos.map((cy, i) => <path key={i} d={laco(cy)} fill="none" stroke="#000" strokeWidth={lw + 1} strokeLinecap="round" />)}</g>
      {lacos.map((cy, i) => (
        <g key={i}>
          <circle cx={furo + 1} cy={cy} r={grosso ? 6.2 : 5} fill="#2a2a2c" /><circle cx={furo + 1} cy={cy} r={grosso ? 5 : 4} fill="#0b0b0c" />
          <circle cx={furo - 0.6} cy={cy - 1.6} r={grosso ? 1.7 : 1.3} fill="#fff" opacity=".55" />
        </g>
      ))}
      {lacos.map((cy, i) => <Fio key={i} d={laco(cy)} cor={cor} lw={lw} />)}
      {/* ponta final do arame, dobrada para baixo */}
      <Fio d={`M ${furo + 3} ${ultimo} L ${furo - 4} ${ultimo + 3} L ${furo - 4} ${ultimo + 17}`} cor={cor} lw={lw} />
    </g>
  );
}

export default function MockupCatalogo({ modelo = "agenda", liga = "wireo", corLiga = "#f6f6f6", elastico = false, corElastico = "#7a5043", capaUrl = "", corFundo = "#fffdf8", grade = true, fundoUrl = "", svgRef }) {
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
  const linhaGrade = lum(corFundo) > 0.5 ? escuro(corFundo, 0.06) : claro(corFundo, 0.1);
  return (
    <svg ref={svgRef} viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" style={{ width: "100%", height: "auto", display: "block", background: corFundo }}>
      <defs>
        <pattern id="grade" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke={linhaGrade} strokeWidth="1.1" /></pattern>
        <linearGradient id="brilho" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity=".12" /><stop offset=".05" stopColor="#000" stopOpacity="0" /><stop offset=".92" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".08" /></linearGradient>
        <filter id="sombra" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="16" /></filter>
        <filter id="sombraP" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="2.2" /></filter>
        <linearGradient id="aco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d4d5d8" /><stop offset=".4" stopColor="#8d8e93" /><stop offset=".75" stopColor="#505156" /><stop offset="1" stopColor="#8a8b90" /></linearGradient>
        <linearGradient id="tubo" gradientUnits="userSpaceOnUse" x1="0" y1="-13" x2="0" y2="13"><stop offset="0" stopColor={claro(corLiga, 0.55)} /><stop offset=".3" stopColor={claro(corLiga, 0.12)} /><stop offset=".6" stopColor={corLiga} /><stop offset="1" stopColor={escuro(corLiga, 0.42)} /></linearGradient>
        <Metal id="presilha-0" cor="#8e9094" /><Metal id="presilha-1" cor="#8b8d92" />
        <linearGradient id="elast" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={escuro(corElastico, 0.18)} /><stop offset=".25" stopColor={corElastico} /><stop offset=".7" stopColor={corElastico} /><stop offset="1" stopColor={escuro(corElastico, 0.2)} /></linearGradient>
        <pattern id="fio" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="1.1" height="3" fill="#000" opacity=".07" /></pattern>
      </defs>
      <rect width="1000" height="1000" fill={corFundo} />
      {fundoUrl && <image href={fundoUrl} x="0" y="0" width="1000" height="1000" preserveAspectRatio="xMidYMid slice" />}
      {grade && <rect width="1000" height="1000" fill="url(#grade)" />}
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
            <Tubo d="M -52 -10 H 52 A 10 10 0 0 1 52 10 H -52 A 10 10 0 0 1 -52 -10" lw={4.2} />
            <Tubo d="M -52 -5 H 52 A 5 5 0 0 1 52 5 H -52 A 5 5 0 0 1 -52 -5" lw={3.4} />
            <Presilha x={-78} w={30} h={26} /><Presilha x={48} w={30} h={26} />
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
        {wire && m.lado === "esq" && <Wireo n={m.id === "horizontal" ? 10 : 16} passo={(m.id === "horizontal" ? h - 40 : h - 48) / (m.id === "horizontal" ? 10 : 16)} a={y + (m.id === "horizontal" ? 20 : 24)} b={x} lado="esq" />}
        {wire && m.lado === "topo" && <Wireo n={11} passo={(w - 40) / 11} a={x + 20} b={y} lado="topo" />}
        {!wire && <Espiral cor={corLiga} grosso={liga === "espiralGrosso"} x={x} y={y} h={h} />}
      </>)}
    </svg>
  );
}
