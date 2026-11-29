// Desenha o QR Code em SVG com estilos (módulos, olhos, gradiente, logo, moldura).
import QRCode from "qrcode";

const f = (n) => Number(n.toFixed(3));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const rr = (x, y, w, h, r) => `M${f(x + r)} ${f(y)}h${f(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${f(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${f(-(w - 2 * r))}a${r} ${r} 0 0 1 ${-r} ${-r}v${f(-(h - 2 * r))}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

function olho(estilo, x, y, fill) {
  let anel; let miolo;
  if (estilo === "circulo") { anel = rr(0, 0, 7, 7, 3.1) + rr(1, 1, 5, 5, 2.1); miolo = rr(2, 2, 3, 3, 1.5); }
  else if (estilo === "arredondado") { anel = rr(0, 0, 7, 7, 2.2) + rr(1, 1, 5, 5, 1.3); miolo = rr(2, 2, 3, 3, 1); }
  else { anel = "M0 0h7v7h-7zM1 1v5h5v-5z"; miolo = "M2 2h3v3h-3z"; }
  return `<g transform="translate(${x} ${y})" fill="${fill}"><path fill-rule="evenodd" d="${anel}"/><path d="${miolo}"/></g>`;
}

export function gerarQr(cfg, texto, logoUrl) {
  const qr = QRCode.create(texto, { errorCorrectionLevel: logoUrl ? "H" : cfg.correcao });
  const n = qr.modules.size; const dados = qr.modules.data;
  const m = cfg.margem; const S = n + 2 * m;
  const grad = cfg.gradiente;
  const fill = grad ? "url(#g)" : cfg.cor1;
  const fillOlho = cfg.olhoProprio ? cfg.corOlho : fill;
  const L = logoUrl ? n * cfg.logoTam / 100 : 0; const c0 = n / 2;
  const noLogo = (r, c) => L && Math.abs(c + 0.5 - c0) < L / 2 + 0.7 && Math.abs(r + 0.5 - c0) < L / 2 + 0.7;
  const emOlho = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  let mods = "";
  for (let r = 0; r < n; r += 1) for (let c = 0; c < n; c += 1) {
    if (!dados[r * n + c] || emOlho(r, c) || noLogo(r, c)) continue;
    if (cfg.modulo === "pontos") mods += circ(c + 0.5, r + 0.5, 0.46);
    else if (cfg.modulo === "arredondado") mods += rr(c + 0.04, r + 0.04, 0.92, 0.92, 0.3);
    else if (cfg.modulo === "losango") mods += `M${c + 0.5} ${r - 0.02}l0.52 0.52l-0.52 0.52l-0.52 -0.52z`;
    else mods += `M${c} ${r}h1v1h-1z`;
  }
  const bgQr = cfg.transparente ? "" : `<rect width="${S}" height="${S}" fill="${cfg.cor2}" rx="${cfg.moldura ? 0 : 0}"/>`;
  const logo = logoUrl ? (() => {
    const lado = L + 1.4;
    return `<rect x="${f(c0 - lado / 2)}" y="${f(c0 - lado / 2)}" width="${f(lado)}" height="${f(lado)}" rx="${f(lado * 0.22)}" fill="${cfg.transparente ? "#fff" : cfg.cor2}"/><image href="${logoUrl}" x="${f(c0 - L / 2)}" y="${f(c0 - L / 2)}" width="${f(L)}" height="${f(L)}" preserveAspectRatio="xMidYMid meet"/>`;
  })() : "";
  const defs = grad ? `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${n}" y2="${n}" gradientTransform="rotate(${cfg.angulo - 45} ${n / 2} ${n / 2})"><stop offset="0" stop-color="${cfg.cor1}"/><stop offset="1" stop-color="${cfg.cor3}"/></linearGradient></defs>` : "";
  const corpo = `${defs}${bgQr}<g transform="translate(${m} ${m})"><path d="${mods}" fill="${fill}"/>${olho(cfg.olho, 0, 0, fillOlho)}${olho(cfg.olho, n - 7, 0, fillOlho)}${olho(cfg.olho, 0, n - 7, fillOlho)}${logo}</g>`;

  if (!cfg.moldura && !cfg.rotulo) return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" shape-rendering="geometricPrecision">${corpo}</svg>`, w: S, h: S };

  const p = cfg.moldura ? S * 0.07 : 0;
  const lh = cfg.rotulo ? S * (cfg.moldura ? 0.17 : 0.14) : 0;
  const W = S + 2 * p; const H = S + 2 * p + lh;
  const fonte = lh * (cfg.moldura ? 0.46 : 0.5);
  const texto2 = cfg.rotulo ? `<text x="${f(W / 2)}" y="${f(S + 2 * p + lh / 2 + fonte * 0.35 - (cfg.moldura ? p * 0.1 : 0))}" text-anchor="middle" font-family="Inter, 'Helvetica Neue', Arial, sans-serif" font-weight="700" font-size="${f(fonte)}" letter-spacing="${f(fonte * 0.08)}" fill="${cfg.moldura ? cfg.corTextoMold : cfg.cor1}">${esc(cfg.rotulo)}</text>` : "";
  const fundoMold = cfg.moldura ? `<rect width="${f(W)}" height="${f(H)}" rx="${f(S * 0.06)}" fill="${cfg.corMoldura}"/><svg x="${f(p)}" y="${f(p)}" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"><clipPath id="cl"><rect width="${S}" height="${S}" rx="${f(S * 0.035)}"/></clipPath><g clip-path="url(#cl)">${corpo}</g></svg>` : (cfg.transparente ? "" : `<rect width="${f(W)}" height="${f(H)}" fill="${cfg.cor2}"/>`) + `<svg x="0" y="0" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">${corpo}</svg>`;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${f(H)}" width="${f(W)}" height="${f(H)}" shape-rendering="geometricPrecision">${fundoMold}${texto2}</svg>`, w: W, h: H };
}

export const svgParaUri = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export function svgParaPng(svg, w, h, ladoMaior) {
  return new Promise((ok, erro) => {
    const k = ladoMaior / Math.max(w, h);
    const cv = document.createElement("canvas"); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    const img = new Image();
    img.onload = () => { const ctx = cv.getContext("2d"); ctx.drawImage(img, 0, 0, cv.width, cv.height); cv.toBlob((b) => (b ? ok(b) : erro(new Error("png"))), "image/png"); };
    img.onerror = () => erro(new Error("img"));
    img.src = svgParaUri(svg.replace(/width="[\d.]+" height="[\d.]+"/, `width="${cv.width}" height="${cv.height}"`));
  });
}

const lum = (hex) => { const h = hex.replace("#", ""); const [r, g, b] = [0, 2, 4].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
export const maisClaro = (a, b) => lum(a) > lum(b);
