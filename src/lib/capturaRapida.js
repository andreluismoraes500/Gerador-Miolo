// Captura rápida de um elemento em JPEG.
// O html-to-image copia o estilo calculado de CADA nó (≈2 ms por nó): uma página com 3 000 nós leva segundos.
// Aqui o elemento vai para dentro de um SVG (foreignObject) levando o CSS da página UMA vez só, e o navegador
// desenha tudo de uma vez — muito mais rápido, com o mesmo resultado visual.
const URL_RE = /url\((['"]?)([^)'"]+)\1\)/g;
const NS = "http://www.w3.org/1999/xhtml";
const HERDADAS = ["font-family", "font-size", "font-weight", "font-style", "line-height", "letter-spacing", "color", "text-align", "text-transform", "word-spacing", "white-space", "direction", "font-variant", "-webkit-font-smoothing"];

const cacheDados = new Map();
async function paraDataUrl(url) {
  if (cacheDados.has(url)) return cacheDados.get(url);
  const p = fetch(url).then((r) => r.blob()).then((b) => new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = no; fr.readAsDataURL(b); }));
  cacheDados.set(url, p);
  try { return await p; } catch (e) { cacheDados.delete(url); throw e; }
}
const externo = (u) => u && !/^(data:|#|about:)/i.test(u.trim());

// CSS da página (sem @media print). As fontes locais vão junto, com as urls embutidas.
export function cssDaPagina() {
  let css = "";
  for (const sh of document.styleSheets) {
    let regras;
    try { regras = sh.cssRules; } catch { continue; }
    for (const r of regras) {
      if (r instanceof CSSFontFaceRule && /url\((?!['"]?data:)/.test(r.cssText)) continue; // fontes com url externa: só as EM USO entram (fontesEmUso)
      if (r instanceof CSSMediaRule && /print/.test(r.media.mediaText) && !/screen|all/.test(r.media.mediaText)) continue;
      css += `${r.cssText}\n`;
    }
  }
  return css;
}
async function embutirUrlsCss(css) {
  const urls = new Set();
  for (const m of css.matchAll(URL_RE)) if (externo(m[2])) urls.add(m[2]);
  if (!urls.size) return css;
  const mapa = new Map(await Promise.all([...urls].map(async (u) => [u, await paraDataUrl(u).catch(() => u)])));
  return css.replace(URL_RE, (t, q, u) => (mapa.has(u) ? `url("${mapa.get(u)}")` : t));
}


// ───────── Fontes remotas (Google Fonts) ─────────
// O html-to-image baixa TODAS as fontes dos @import (dezenas de arquivos) a cada clique. Aqui baixamos só as
// faces que o navegador realmente carregou (document.fonts) e guardamos tudo na memória para os próximos cliques.
const norm = (v) => String(v ?? "").replace(/["']/g, "").trim().toLowerCase();
const normFaixa = (v) => norm(v).replace(/\s+/g, "");
const normPeso = (v) => norm(v).replace(/\s+/g, " ") || "400";

export function lerFontFaces(css) {
  const out = [];
  for (const m of String(css).matchAll(/@font-face\s*\{([^}]*)\}/g)) {
    const b = m[1], pega = (p) => { const r = new RegExp(`${p}\\s*:\\s*([^;]+)`, "i").exec(b); return r ? r[1].trim() : ""; };
    const src = pega("src");
    const url = /url\((['"]?)([^)'"]+)\1\)/.exec(src);
    out.push({ family: norm(pega("font-family")), weight: normPeso(pega("font-weight")), style: norm(pega("font-style")) || "normal", faixa: normFaixa(pega("unicode-range")), url: url ? url[2] : "", bruto: b });
  }
  return out;
}
export function casarFaces(face, regras) {
  const f = { family: norm(face.family), weight: normPeso(face.weight), style: norm(face.style) || "normal", faixa: normFaixa(face.unicodeRange) };
  const dafamilia = regras.filter((r) => r.family === f.family);
  const mesmoEstilo = dafamilia.filter((r) => r.weight === f.weight && r.style === f.style);
  const exata = mesmoEstilo.filter((r) => r.faixa === f.faixa || (!r.faixa && (!f.faixa || f.faixa === "u+0-10ffff")));
  if (exata.length) return exata;
  if (mesmoEstilo.length) return mesmoEstilo; // mesma família/peso, outra faixa: o podarFontes tira o que não for usado
  return dafamilia;
}
export const casarFace = (face, regras) => casarFaces(face, regras)[0] || null;

let regrasRemotasP = null;
function urlsCssRemotos() {
  const urls = new Set();
  const visita = (sh, base) => {
    let regras; try { regras = sh.cssRules; } catch { return; }
    for (const r of regras) if (r instanceof CSSImportRule && r.href) { try { urls.add(new URL(r.href, base).href); } catch { /* ignora */ } try { if (r.styleSheet) visita(r.styleSheet, r.href); } catch { /* ignora */ } }
  };
  for (const sh of document.styleSheets) {
    if (sh.href && new URL(sh.href, location.href).origin !== location.origin) urls.add(sh.href);
    visita(sh, sh.href || location.href);
  }
  return [...urls];
}
function regrasRemotas() {
  if (!regrasRemotasP) {
    const baixa = async (u) => { for (let t = 0; t < 2; t += 1) { try { const r = await fetch(u); if (r.ok) return await r.text(); } catch { /* tenta de novo */ } await new Promise((ok) => setTimeout(ok, 150)); } return ""; };
    regrasRemotasP = (async () => { const t = await Promise.all(urlsCssRemotos().map(baixa)); const regras = lerFontFaces(t.join("\n")); if (!regras.length) regrasRemotasP = null; return regras; })();
  }
  return regrasRemotasP;
}
function familiasLocais() {
  const fam = new Set();
  for (const sh of document.styleSheets) {
    let regras; try { regras = sh.cssRules; } catch { continue; }
    for (const r of regras) if (r instanceof CSSFontFaceRule) fam.add(norm(r.style.getPropertyValue("font-family")));
  }
  return fam;
}
function cssLocais() {
  let css = "";
  for (const sh of document.styleSheets) {
    let regras; try { regras = sh.cssRules; } catch { continue; }
    for (const r of regras) if (r instanceof CSSFontFaceRule && !/url\((?!['"]?data:)/.test(r.cssText)) css += `${r.cssText}\n`;
  }
  return css;
}
// → { css, locais, completo }: css das faces remotas EM USO (as demais nunca são baixadas) + @font-face locais
export async function fontesEmUso() {
  try { await document.fonts.ready; } catch { /* ignora */ }
  const carregadas = [...document.fonts].filter((f) => f.status === "loaded");
  const remotas = await regrasRemotas();
  const locais = familiasLocais();
  const usadas = new Map();
  let completo = true;
  for (const f of carregadas) {
    const rs = casarFaces(f, remotas).filter((r) => r.url);
    if (rs.length) rs.forEach((r) => usadas.set(r.url, r));
    else if (!locais.has(norm(f.family))) completo = false;
  }
  const lista = [...usadas.values()], partes = [];
  for (let i = 0; i < lista.length; i += 6) { // poucas requisições por vez: nada de estourar os recursos do navegador
    partes.push(...await Promise.all(lista.slice(i, i + 6).map(async (r) => {
      try { const d = await paraDataUrl(r.url); return `@font-face{${r.bruto.replace(/src\s*:[^;]+;?/i, `src:url("${d}") format("woff2");`)}}`; } catch { completo = false; return ""; }
    })));
  }
  return { css: partes.join("\n"), locais: cssLocais(), completo };
}

// Tira das fontes embutidas os subconjuntos (unicode-range) que nenhum caractere do texto usa: SVG bem menor por página.
export function podarFontes(css, texto) {
  if (!css || !texto) return css;
  const cps = new Set([...texto].map((c) => c.codePointAt(0)));
  return css.replace(/@font-face\s*\{[^}]*\}/g, (blk) => {
    const m = /unicode-range:\s*([^;}]+)/i.exec(blk);
    if (!m) return blk;
    const faixas = m[1].split(",").map((r) => r.trim().replace(/^U\+/i, "")).filter(Boolean).map((r) => {
      if (r.includes("?")) return [parseInt(r.replace(/\?/g, "0"), 16), parseInt(r.replace(/\?/g, "F"), 16)];
      const [a, b] = r.split("-"); return [parseInt(a, 16), parseInt(b || a, 16)];
    });
    for (const c of cps) if (faixas.some(([a, b]) => c >= a && c <= b)) return blk;
    return "";
  });
}

// Prepara (uma vez por lote) o CSS final que vai dentro de cada foto.
export async function prepararCaptura(fontesCss = "", texto = "", { completo = true } = {}) {
  const css = await embutirUrlsCss(cssDaPagina());
  return { completo, css: `${podarFontes(fontesCss, texto)}\n${css}`.replace(/&/g, "&amp;").replace(/</g, "&lt;") };
}

// Cadeia de ancestrais, de fora para dentro: só as variáveis CSS inline (--x) e os data-*, para o tema continuar valendo.
function contextoExterno(el, parar) {
  const vars = {}, dados = {};
  const cadeia = [];
  for (let a = el.parentElement; a; a = a.parentElement) cadeia.unshift(a);
  for (const a of cadeia) {
    if (a === parar) break;
    for (let i = 0; i < a.style.length; i += 1) { const n = a.style[i]; if (n.startsWith("--")) vars[n] = a.style.getPropertyValue(n); }
    for (const at of a.attributes) if (at.name.startsWith("data-")) dados[at.name] = at.value;
    if (a.classList.contains("dark")) dados.class = "dark";
  }
  return { vars, dados };
}

async function clonarComImagens(el) {
  const clone = el.cloneNode(true);
  const vivos = [el, ...el.querySelectorAll("*")], copias = [clone, ...clone.querySelectorAll("*")];
  const tarefas = [];
  for (let i = 0; i < vivos.length; i += 1) {
    const v = vivos[i], c = copias[i];
    if (v instanceof HTMLInputElement || v instanceof HTMLTextAreaElement) { c.setAttribute("value", v.value); if (c.tagName === "TEXTAREA") c.textContent = v.value; }
    if (v instanceof HTMLCanvasElement) { const im = document.createElement("img"); im.setAttribute("style", c.getAttribute("style") || ""); im.width = v.width; im.height = v.height; try { im.src = v.toDataURL(); } catch { /* ignora */ } im.className = c.className; c.replaceWith(im); continue; }
    if (c instanceof HTMLImageElement) {
      const src = v.currentSrc || v.src;
      if (externo(src)) tarefas.push(paraDataUrl(src).then((d) => { c.src = d; c.removeAttribute("srcset"); }, () => {}));
    }
    for (const at of ["href", "xlink:href"]) {
      if (c instanceof SVGImageElement && externo(c.getAttribute(at))) { const u = c.getAttribute(at); tarefas.push(paraDataUrl(u).then((d) => c.setAttribute(at, d), () => {})); }
    }
    const st = c.getAttribute && c.getAttribute("style");
    if (st && URL_RE.test(st)) {
      URL_RE.lastIndex = 0;
      tarefas.push((async () => { let novo = st; for (const m of [...st.matchAll(URL_RE)]) if (externo(m[2])) novo = novo.replace(m[2], await paraDataUrl(m[2]).catch(() => m[2])); c.setAttribute("style", novo); })());
    }
    URL_RE.lastIndex = 0;
  }
  await Promise.all(tarefas);
  return clone;
}

// Mantém a posição do elemento entre os irmãos (:nth-child(odd/even), :first-child…), usada nas margens espelhadas do wire-o.
function irmaosFantasma(vivo, pai) {
  const idx = [...vivo.parentElement.children].indexOf(vivo);
  const k = idx === 0 ? 0 : idx % 2 === 0 ? 2 : 1;
  for (let i = 0; i < k; i += 1) { const f = document.createElement("div"); f.setAttribute("style", "display:none !important"); pai.appendChild(f); }
}

// Fotografa `el` (tem que estar visível e dentro de `raiz`, a área de impressão).
export async function fotografarRapido(el, { raiz, preparo, pixelRatio = 2.2, qualidade = 0.92 }) {
  const larg = el.offsetWidth, alt = el.offsetHeight;
  if (!larg || !alt) throw new Error("elemento sem tamanho");
  const clone = await clonarComImagens(el);
  clone.style.setProperty("width", `${larg}px`); clone.style.setProperty("height", `${alt}px`);
  clone.style.setProperty("box-sizing", "border-box"); clone.style.setProperty("margin", "0");
  clone.style.setProperty("transform", "none"); clone.style.setProperty("position", "relative");
  clone.style.setProperty("left", "0"); clone.style.setProperty("top", "0");
  // Cadeia de dentro da área de impressão (as regras "print" copiadas são escopadas por ela).
  let atual = clone;
  let vistoPor = el;
  const chain = [];
  for (let a = el.parentElement; a; a = a.parentElement) { chain.push(a); if (a === raiz) break; }
  for (const a of chain) {
    const w = document.createElement("div");
    for (const at of a.attributes) if (at.name !== "style") w.setAttribute(at.name, at.value);
    w.setAttribute("style", "display:block !important;position:static;margin:0;padding:0;border:0;transform:none;width:auto;height:auto;min-height:0;max-width:none;overflow:visible;background:none;box-shadow:none;left:auto;top:auto");
    irmaosFantasma(vistoPor, w);
    w.appendChild(atual); atual = w; vistoPor = a;
  }
  const { vars, dados } = contextoExterno(el, null);
  const cs = getComputedStyle(raiz.parentElement || document.body);
  const lhPx = parseFloat(cs.lineHeight), fsPx = parseFloat(cs.fontSize);
  const lh = Number.isFinite(lhPx) && fsPx ? `line-height:${(lhPx / fsPx).toFixed(4)};` : "";
  const base = lh + HERDADAS.filter((p) => p !== "line-height").map((p) => `${p}:${cs.getPropertyValue(p)}`).join(";") + ";" + Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(";");
  const topo = document.createElement("div");
  for (const [k, v] of Object.entries(dados)) topo.setAttribute(k, v);
  topo.setAttribute("style", `${base};margin:0;padding:0;background:#fff;width:${larg}px`);
  topo.appendChild(atual);
  const largSvg = Math.max(larg, window.innerWidth); // mantém os breakpoints iguais aos da tela
  const xhtml = new XMLSerializer().serializeToString(topo).replace("<div ", `<div xmlns="${NS}" `);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${largSvg}" height="${alt}"><foreignObject x="0" y="0" width="${largSvg}" height="${alt}"><div xmlns="${NS}"><style>${preparo.css}</style>${xhtml.replace(/^<div xmlns="[^"]*" /, "<div ")}</div></foreignObject></svg>`;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const cv = document.createElement("canvas");
    cv.width = Math.round(larg * pixelRatio); cv.height = Math.round(alt * pixelRatio);
    const g = cv.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(img, 0, 0, largSvg * pixelRatio, alt * pixelRatio);
    const blob = await new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error("toBlob"))), "image/jpeg", qualidade));
    return { url: URL.createObjectURL(blob), larg: cv.width, alt: cv.height };
  } finally { /* data URL: nada a liberar */ }
}
