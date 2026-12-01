// Extrai as cores dominantes de uma página e recolore trocando cada cor por outra (mantém degradês e sombras).
const hex = (r, g, b) => `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
export const rgbDe = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

// k-means simples nos pixels (amostrados) da imagem; devolve [{ de, para, pct }] da cor mais usada para a menos usada
export function extrairPaleta(imageData, k = 8) {
  const { data, width, height } = imageData, total = width * height;
  const passo = Math.max(1, Math.floor(total / 24000)), pts = [];
  for (let i = 0; i < total; i += passo) if (data[i * 4 + 3] > 8) pts.push([data[i * 4], data[i * 4 + 1], data[i * 4 + 2]]);
  if (!pts.length) return [];
  // centros iniciais: ponto mais distante dos já escolhidos (determinístico)
  const cent = [pts[0].slice()];
  while (cent.length < Math.min(k, pts.length)) {
    let best = null, bd = -1;
    for (let i = 0; i < pts.length; i += 3) { const d = Math.min(...cent.map((c) => d2(c, pts[i]))); if (d > bd) { bd = d; best = pts[i]; } }
    if (bd < 25) break;
    cent.push(best.slice());
  }
  let cont = cent.map(() => 0);
  for (let it = 0; it < 14; it++) {
    const soma = cent.map(() => [0, 0, 0, 0]);
    pts.forEach((p) => { let b = 0, bd = Infinity; cent.forEach((c, i) => { const d = d2(c, p); if (d < bd) { bd = d; b = i; } }); const s = soma[b]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; });
    cont = soma.map((s) => s[3]);
    soma.forEach((s, i) => { if (s[3]) cent[i] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
  }
  const tot = cont.reduce((a, b) => a + b, 0) || 1;
  return cent.map((c, i) => ({ de: hex(...c), para: hex(...c), pct: (cont[i] / tot) * 100 })).filter((x) => x.pct > 0.05).sort((a, b) => b.pct - a.pct);
}

export const houveTroca = (lista) => lista.some((x) => x.de.toLowerCase() !== x.para.toLowerCase());

// tabela (5 bits por canal) com o quanto somar a cada cor, ponderando pela proximidade com cada cor da paleta
function tabela(lista, sigma) {
  const A = lista.map((x) => rgbDe(x.de)), B = lista.map((x) => rgbDe(x.para));
  const t = new Int16Array(32768 * 3), s2 = 2 * sigma * sigma;
  for (let i = 0; i < 32768; i++) {
    const p = [((i >> 10) << 3) + 4, (((i >> 5) & 31) << 3) + 4, ((i & 31) << 3) + 4];
    const ds = A.map((a) => d2(a, p)), mn = Math.min(...ds);
    let sw = 0, dr = 0, dg = 0, db = 0;
    ds.forEach((d, j) => { const w = Math.exp(-(d - mn) / s2); sw += w; dr += w * (B[j][0] - A[j][0]); dg += w * (B[j][1] - A[j][1]); db += w * (B[j][2] - A[j][2]); });
    t[i * 3] = dr / sw; t[i * 3 + 1] = dg / sw; t[i * 3 + 2] = db / sw;
  }
  return t;
}

export function recolorirCanvas(canvas, lista, sigma = 32) {
  if (!houveTroca(lista)) return canvas;
  const ctx = canvas.getContext("2d"), im = ctx.getImageData(0, 0, canvas.width, canvas.height), d = im.data, t = tabela(lista, sigma);
  for (let i = 0; i < d.length; i += 4) {
    const k = (((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3)) * 3;
    const r = d[i] + t[k], g = d[i + 1] + t[k + 1], b = d[i + 2] + t[k + 2];
    d[i] = r < 0 ? 0 : r > 255 ? 255 : r; d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
  }
  ctx.putImageData(im, 0, 0);
  return canvas;
}

// desenha a página (pdf.js) num canvas com a largura/altura-limite pedida
export async function paginaParaCanvas(doc, n, ladoMax) {
  const pg = await doc.getPage(n), v0 = pg.getViewport({ scale: 1 });
  const v = pg.getViewport({ scale: ladoMax / Math.max(v0.width, v0.height) });
  const cv = document.createElement("canvas"); cv.width = Math.round(v.width); cv.height = Math.round(v.height);
  await pg.render({ canvasContext: cv.getContext("2d"), viewport: v }).promise;
  return { canvas: cv, w: v0.width, h: v0.height };
}
