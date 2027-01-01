// Mockup de catálogo em SVG (1000×1000): capa + wire-o / espiral + elástico sobre fundo quadriculado.
import { useState, useEffect } from "react";
import { claro, escuro } from "../../lib/cores";
import { MODELOS_CAT, COR_LIGA } from "../../lib/mockupCatalogo";
import { assetImg } from "../../lib/mockupAssets";
import { tl } from "../../i18n";

// Espiral real recortado dos mockups de referência. No quadro local a borda do papel é a linha x=0 (y de 0 a len);
// as voltas ficam à esquerda e as pontas com os furinhos pretos entram `entra` unidades sobre o papel.
function EspiralImg({ liga, nomeCor, len, entra = 34 }) {
  const img = assetImg(liga === "espiralFino" ? "esp-fino" : "esp-grosso", nomeCor);
  if (!img) return null;
  const W = img.w * (len / img.h), X = entra - W;
  return (
    <g>
      <image href={img.href} x={X + 3} y={4} width={W} height={len} opacity=".32" filter="url(#sombraImg)" />
      <image href={img.href} x={X} y={0} width={W} height={len} />
    </g>
  );
}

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


// folha de miolo de exemplo (pautada), usada no caderno aberto quando não há páginas enviadas
function PaginaPadrao({ w, h, lado }) {
  const linhas = Array.from({ length: 17 }, (_, i) => 92 + i * ((h - 120) / 16));
  return (
    <g>
      <rect width={w} height={h} fill="#fffefb" />
      <rect x={lado === "e" ? w - 16 : 0} width="16" height={h} fill="#000" opacity=".05" />
      <text x={w / 2} y="52" textAnchor="middle" fontSize="22" fontFamily="Georgia,serif" fill="#8a7f6a" opacity=".8">{lado === "e" ? "Segunda-feira" : tl("Terça-feira")}</text>
      {linhas.map((y, i) => <line key={i} x1="34" x2={w - 34} y1={y} y2={y} stroke="#c9c2b0" strokeWidth="1.1" />)}
    </g>
  );
}
const RINGS = 16, PASSO_NAT = 1244 / 16; // 16 anéis por coluna de wire-o (altura nativa 1244)

// coluna real de wire-o: `n` anéis a partir do topo, passo `passo`, borda direita em `xDir`
function WireImg({ img, n, passo, y, xDir, k }) {
  if (!img) return null;
  const esc = passo / PASSO_NAT, w = img.w * esc, hTotal = img.h * esc, hVis = n * passo;
  const id = `wcl-${k}`;
  return (
    <g>
      <clipPath id={id}><rect x={xDir - w - 10} y={y} width={w + 20} height={hVis} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <image href={img.href} x={xDir - w + 3} y={y + 4} width={w} height={hTotal} opacity=".32" filter="url(#sombraImg)" />
        <image href={img.href} x={xDir - w} y={y} width={w} height={hTotal} />
      </g>
    </g>
  );
}

export default function MockupCatalogo({ modelo = "agenda", liga = "wireo", corLiga = "#f6f6f6", elastico = false, corElastico = "#7a5043", capaUrl = "", corFundo = "#fffdf8", grade = true, fundoUrl = "", paginaE = "", paginaD = "", svgRef, aj = {}, alvo = "", onAj }) {
  const m = MODELOS_CAT.find((x) => x.id === modelo) || MODELOS_CAT[0];
  const [x, y, w, h] = m.cover;
  const aberto = m.id === "aberto";
  const A = (k) => ({ z: 1, x: 0, y: 0, ...(aj[k] || {}) });
  // dimensões e cor das bordas de cada imagem (para mostrar inteira, sem cortar)
  const [info, setInfo] = useState({});
  useEffect(() => {
    [capaUrl, paginaE, paginaD, fundoUrl].filter((u) => u && !info[u]).forEach((u) => {
      const im = new window.Image();
      im.onload = () => {
        let cor = "#ffffff";
        try {
          const c = document.createElement("canvas"); const W = 24, H = Math.max(2, Math.round(24 * im.naturalHeight / im.naturalWidth));
          c.width = W; c.height = H; const g = c.getContext("2d"); g.drawImage(im, 0, 0, W, H);
          const d = g.getImageData(0, 0, W, H).data; let r = 0, gg = 0, b = 0, n = 0;
          for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { if (yy > 0 && yy < H - 1 && xx > 0 && xx < W - 1) continue; const o = (yy * W + xx) * 4; r += d[o]; gg += d[o + 1]; b += d[o + 2]; n++; }
          cor = `rgb(${Math.round(r / n)},${Math.round(gg / n)},${Math.round(b / n)})`;
        } catch { /* mantém branco */ }
        setInfo((o) => ({ ...o, [u]: { w: im.naturalWidth, h: im.naturalHeight, cor } }));
      };
      im.src = u;
    });
  }, [capaUrl, paginaE, paginaD, fundoUrl]); // eslint-disable-line react-hooks/exhaustive-deps
  // geometria: a imagem nunca sai da caixa deixando vão (ampliada) nem é cortada (inteira)
  const geo = (href, k, iw, ih) => {
    const a = A(k), inf = info[href]; const inteira = a.f !== "preencher";
    const nw = inf?.w || iw, nh = inf?.h || ih;
    const s = (inteira ? Math.min : Math.max)(iw / nw, ih / nh) * a.z;
    const bw = nw * s, bh = nh * s;
    const mx = Math.abs(bw - iw) / 2 / iw * 100, my = Math.abs(bh - ih) / 2 / ih * 100;
    const ox = Math.max(-mx, Math.min(mx, a.x)), oy = Math.max(-my, Math.min(my, a.y));
    return { bw, bh, mx, my, ox, oy, cor: inf?.cor || "#ffffff", inteira };
  };
  const Img = ({ href, x: ix, y: iy, w: iw, h: ih, k }) => {
    const g = geo(href, k, iw, ih);
    return (<svg key={k} x={ix} y={iy} width={iw} height={ih} overflow="hidden">
      <rect width={iw} height={ih} fill={g.cor} />
      <image href={href} x={(iw - g.bw) / 2 + (g.ox / 100) * iw} y={(ih - g.bh) / 2 + (g.oy / 100) * ih} width={g.bw} height={g.bh} preserveAspectRatio="none" />
    </svg>);
  };
  const caixa = { capa: [w, h], pagE: [w, h], pagD: [w, h], fundo: [1000, 1000] };
  const urlDe = { capa: capaUrl, pagE: paginaE, pagD: paginaD, fundo: fundoUrl };
  const arrastar = (e) => {
    if (!alvo || !onAj || !caixa[alvo] || (alvo === "capa" && aberto) || ((alvo === "pagE" || alvo === "pagD") && !aberto)) return;
    const svg = e.currentTarget; const ctm = svg.getScreenCTM(); if (!ctm) return;
    e.preventDefault(); svg.setPointerCapture?.(e.pointerId);
    const [bw, bh] = caixa[alvo], g0 = geo(urlDe[alvo], alvo, bw, bh), x0 = e.clientX, y0 = e.clientY, f = 1 / ctm.a;
    const mv = (ev) => { const g = geo(urlDe[alvo], alvo, bw, bh); onAj(alvo, { x: Math.max(-g.mx, Math.min(g.mx, g0.ox + ((ev.clientX - x0) * f / bw) * 100)), y: Math.max(-g.my, Math.min(g.my, g0.oy + ((ev.clientY - y0) * f / bh) * 100)) }); };
    const up = () => { svg.removeEventListener("pointermove", mv); svg.removeEventListener("pointerup", up); svg.removeEventListener("pointercancel", up); };
    svg.addEventListener("pointermove", mv); svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  };
  const capa = (cx, cy, cw, ch, k) => (
    <g key={k} clipPath={`url(#clip-${k})`}>
      <clipPath id={`clip-${k}`}><rect x={cx} y={cy} width={cw} height={ch} /></clipPath>
      {capaUrl ? Img({ href: capaUrl, x: cx, y: cy, w: cw, h: ch, k: "capa" }) : <g transform={`translate(${cx} ${cy})`}><CapaPadrao w={cw} h={ch} /></g>}
      <rect x={cx} y={cy} width={cw} height={ch} fill="url(#brilho)" />
    </g>
  );
  const pagina = (cx, cy, cw, ch, k, url) => (
    <g key={k} clipPath={`url(#clip-${k})`}>
      <clipPath id={`clip-${k}`}><rect x={cx} y={cy} width={cw} height={ch} /></clipPath>
      {url ? Img({ href: url, x: cx, y: cy, w: cw, h: ch, k: k === "e" ? "pagE" : "pagD" }) : <g transform={`translate(${cx} ${cy})`}><PaginaPadrao w={cw} h={ch} lado={k} /></g>}
      <rect x={cx} y={cy} width={cw} height={ch} fill="url(#brilho)" transform={k === "d" ? `translate(${2 * cx + cw} 0) scale(-1 1)` : undefined} />
    </g>
  );
  const wire = liga === "wireo";
  const nomeCor = (COR_LIGA.find((c) => c[1] === corLiga) || COR_LIGA[9])[0];
  const linhaGrade = lum(corFundo) > 0.5 ? escuro(corFundo, 0.06) : claro(corFundo, 0.1);
  return (
    <svg ref={svgRef} viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" style={{ width: "100%", height: "auto", display: "block", background: corFundo, cursor: alvo ? "grab" : undefined, touchAction: alvo ? "none" : undefined }} onPointerDown={arrastar}>
      <defs>
        <pattern id="grade" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke={linhaGrade} strokeWidth="1.1" /></pattern>
        <linearGradient id="brilho" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity=".12" /><stop offset=".05" stopColor="#000" stopOpacity="0" /><stop offset=".92" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".08" /></linearGradient>
        <filter id="sombra" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="16" /></filter>
        <filter id="sombraImg" x="-10%" y="-2%" width="125%" height="104%"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /><feGaussianBlur stdDeviation="2.4" /></filter>
        <filter id="sombraP" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="2.2" /></filter>
        <linearGradient id="aco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d4d5d8" /><stop offset=".4" stopColor="#8d8e93" /><stop offset=".75" stopColor="#505156" /><stop offset="1" stopColor="#8a8b90" /></linearGradient>
        <linearGradient id="tubo" gradientUnits="userSpaceOnUse" x1="0" y1="-13" x2="0" y2="13"><stop offset="0" stopColor={claro(corLiga, 0.55)} /><stop offset=".3" stopColor={claro(corLiga, 0.12)} /><stop offset=".6" stopColor={corLiga} /><stop offset="1" stopColor={escuro(corLiga, 0.42)} /></linearGradient>
        <Metal id="presilha-0" cor="#8e9094" /><Metal id="presilha-1" cor="#8b8d92" />
        <linearGradient id="elast" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={escuro(corElastico, 0.18)} /><stop offset=".25" stopColor={corElastico} /><stop offset=".7" stopColor={corElastico} /><stop offset="1" stopColor={escuro(corElastico, 0.2)} /></linearGradient>
        <pattern id="fio" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="1.1" height="3" fill="#000" opacity=".07" /></pattern>
      </defs>
      <rect width="1000" height="1000" fill={corFundo} />
      {fundoUrl && Img({ href: fundoUrl, x: 0, y: 0, w: 1000, h: 1000, k: "fundo" })}
      {grade && <rect width="1000" height="1000" fill="url(#grade)" />}
      {/* sombra do caderno */}
      {aberto ? <rect x={x + 14} y={y + 26} width={w * 2 + 20} height={h} fill="#000" opacity=".2" filter="url(#sombra)" />
        : <rect x={x + 22} y={y + 30} width={w} height={h} fill="#000" opacity=".26" filter="url(#sombra)" />}
      {aberto ? (<>
        <rect x={x - 6} y={y - 4} width={w * 2 + 52} height={h + 8} fill="#f1f1f1" />
        {pagina(x, y, w, h, "e", paginaE)}{pagina(x + w + 50, y, w, h, "d", paginaD)}
        <rect x={x + w} y={y - 4} width="50" height={h + 8} fill="url(#espinha)" />
        <linearGradient id="espinha" x1="0" x2="1"><stop offset="0" stopColor="#d4d4d6" /><stop offset=".5" stopColor="#f4f4f5" /><stop offset="1" stopColor="#cfcfd2" /></linearGradient>
        {!wire ? (() => {
          const img = assetImg("esp-aberto", nomeCor); if (!img) return null;
          const len = h + 26, fino = liga === "espiralFino", W = img.w * (len / img.h) * (fino ? 0.78 : 1), cx = x + w + 25, X = cx - W / 2, Y = y - 13;
          return (
            <g>
              <image href={img.href} x={X + 3} y={Y + 4} width={W} height={len} preserveAspectRatio="none" opacity=".32" filter="url(#sombraImg)" />
              <image href={img.href} x={X} y={Y} width={W} height={len} preserveAspectRatio="none" />
          </g>); })() : (() => { const img = assetImg("miolo", nomeCor), passo = h / RINGS, w2 = img ? img.w * (passo / PASSO_NAT) : 0; return <WireImg k="a" img={img} n={RINGS} passo={passo} y={y} xDir={x + w + 25 + w2 / 2} />; })()}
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
        {wire && m.lado === "esq" && (() => { const n = m.id === "horizontal" ? 12 : RINGS; return <WireImg k="l" img={assetImg("wire", nomeCor)} n={n} passo={h / n} y={y} xDir={x + 33} />; })()}
        {wire && m.lado === "topo" && (() => { const img = assetImg("bloco", nomeCor); if (!img) return null; const bw = w * 0.975, bh = img.h * 0.43; return (
          <g>
            <image href={img.href} x={x + (w - bw) / 2 + 3} y={y + 30 - bh + 4} width={bw} height={bh} preserveAspectRatio="none" opacity=".3" filter="url(#sombraImg)" />
            <image href={img.href} x={x + (w - bw) / 2} y={y + 30 - bh} width={bw} height={bh} preserveAspectRatio="none" />
          </g>); })()}
        {!wire && m.lado === "esq" && <g transform={`translate(${x + 1} ${y - 14})`}><EspiralImg liga={liga} nomeCor={nomeCor} len={h + 28} /></g>}
        {!wire && m.lado === "topo" && <g transform={`translate(${x + w + 14} ${y + 1}) rotate(90)`}><EspiralImg liga={liga} nomeCor={nomeCor} len={w + 28} /></g>}
      </>)}
    </svg>
  );
}
