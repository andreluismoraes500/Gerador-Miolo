// "Baixar PDF leve" para qualquer modelo: fotografa cada folha/página da tela (JPEG) e monta o PDF com pdf-lib.
// Uma imagem por folha, sem o peso do "Imprimir → Salvar como PDF" do navegador.
import { toast } from "react-hot-toast";
import { criarStore } from "./storeSimples";
import { getFontEmbedCSS, toJpeg } from "html-to-image";
import { PDFDocument } from "pdf-lib";
import { gerarPdfLeve } from "./pdfLeve";
import { aguardarImagens } from "./configImpressao";
import { fotografarRapido, prepararCaptura, fontesEmUso } from "./capturaRapida";
import { tl } from "../i18n";

const PX_MM = 96 / 25.4;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// Roda `fn` sobre os itens com até `n` tarefas ao mesmo tempo, mantendo a ordem do resultado.
async function emParalelo(itens, n, fn, aoFeito) {
  const out = new Array(itens.length);
  let prox = 0, feitos = 0;
  const trabalhador = async () => {
    while (prox < itens.length) {
      const i = prox; prox += 1;
      out[i] = await fn(itens[i], i);
      feitos += 1; aoFeito && aoFeito(feitos, itens.length);
    }
  };
  await Promise.all(Array.from({ length: Math.min(n, itens.length) }, trabalhador));
  return out;
}
// Qualidade do "Baixar PDF": rascunho (rápido/leve), normal e alta (sem reduzir resolução em documentos grandes).
export const QUALIDADES_PDF = [["rascunho", tl("Rascunho"), 0.65], ["normal", tl("Normal"), 1], ["alta", tl("Alta"), 1.4]];
export const qualidadePdf = criarStore("qualidadePdf", { nivel: "normal" });
const multQualidade = () => (QUALIDADES_PDF.find((q) => q[0] === qualidadePdf.get().nivel) || QUALIDADES_PDF[1])[2];
// Quantas folhas fotografar ao mesmo tempo: acompanha os núcleos do aparelho (3 a 8).
const PARALELO = Math.max(3, Math.min(8, Math.floor((typeof navigator !== "undefined" && navigator.hardwareConcurrency) || 4)));

// Espera as páginas aparecerem (e a quantidade parar de mudar) em vez de uma pausa fixa e longa.
export async function esperarPaginas(raiz = ".print-container", filho = ":scope > .page-break", maxMs = 6000) {
  const ini = performance.now();
  let ultimo = -1, estavel = 0;
  while (performance.now() - ini < maxMs) {
    const r = document.querySelector(raiz);
    const n = r ? r.querySelectorAll(filho).length : 0;
    if (n > 0 && n === ultimo) estavel += 1; else estavel = 0;
    ultimo = n;
    if (estavel >= 2) return n;
    await espera(60);
  }
  return ultimo;
}

// Deixa a área de impressão (normalmente escondida na tela) visível fora da tela, só durante a captura.
async function comVisivel(raiz, fn) {
  const guarda = raiz.getAttribute("style");
  raiz.style.setProperty("display", "block", "important");
  raiz.style.setProperty("position", "fixed", "important");
  raiz.style.setProperty("left", "-100000px", "important");
  raiz.style.setProperty("top", "0", "important");
  raiz.style.setProperty("visibility", "visible", "important");
  raiz.style.setProperty("pointer-events", "none", "important");
  try { return await fn(); } finally { if (guarda === null) raiz.removeAttribute("style"); else raiz.setAttribute("style", guarda); }
}

// Copia, só para dentro da área de impressão, as regras "@media print" que dimensionam as páginas (210×297 mm, margens...),
// para a foto na tela sair igual à impressão.
function regrasDePagina(escopo = ".print-container", padrao = /\.page-break|\.printable-page|\.print\\:/) {
  let css = "";
  for (const sh of document.styleSheets) {
    let regras;
    try { regras = sh.cssRules; } catch { continue; }
    for (const r of regras) {
      if (!(r instanceof CSSMediaRule) || !/print/.test(r.media.mediaText)) continue;
      for (const q of r.cssRules) {
        if (!(q instanceof CSSStyleRule)) continue;
        const sel = q.selectorText;
        if (!padrao.test(sel)) continue;
        if (/data-lados|\.folha|\.celula|sticker-editando|body|html|print\\:hidden/.test(sel)) continue;
        css += `${q.cssText}\n`;
      }
    }
  }
  return css ? `${escopo} { ${css} }` : "";
}
async function comRegrasDePagina(fn, escopo, padrao) {
  const st = document.createElement("style");
  st.dataset.captura = "1";
  st.textContent = regrasDePagina(escopo, padrao);
  document.head.appendChild(st);
  try { return await fn(); } finally { st.remove(); }
}

let fontesCache = null; // CSS das fontes embutido uma vez só (evita baixar as fontes a cada página)
let preparoCache = null; // CSS + fontes prontos para o modo rápido (uma vez por lote)
async function fotografar(el, { pixelRatio = 2.5, mm, raiz }) {
  pixelRatio *= multQualidade();
  const guarda = el.getAttribute("style");
  if (mm) { el.style.width = `${mm.w}mm`; el.style.height = `${mm.h}mm`; }
  try {
    const larg = el.offsetWidth, alt = el.offsetHeight;
    if (raiz && !window.__capturaLenta) {
      try {
        if (!preparoCache) {
          const f = await fontesEmUso();
          if (!f.completo) console.warn("Algumas fontes não puderam ser incorporadas ao PDF.");
          fontesCache = `${f.css}\n${f.locais}`;
          preparoCache = await prepararCaptura(f.css, raiz.textContent, { completo: f.completo });
        }
        const r = await fotografarRapido(el, { raiz, preparo: preparoCache, pixelRatio });
        return { ...r, larg: r.larg, alt: r.alt, wmm: larg / PX_MM, hmm: alt / PX_MM };
      } catch (e) { console.warn("captura rápida falhou, usando a lenta", e); }
    }
    if (fontesCache === null) { const f = await fontesEmUso().catch(() => null); fontesCache = f ? `${f.css}\n${f.locais}` : await getFontEmbedCSS(el).catch(() => ""); }
    const url = await toJpeg(el, { pixelRatio, fontEmbedCSS: fontesCache, quality: 0.92, backgroundColor: "#ffffff", width: larg, height: alt, style: { margin: "0", transform: "none" } });
    return { url, larg: larg * pixelRatio, alt: alt * pixelRatio, wmm: larg / PX_MM, hmm: alt / PX_MM };
  } finally { if (guarda === null) el.removeAttribute("style"); else el.setAttribute("style", guarda); }
}

function baixar(bytes, nome) {
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const a = document.createElement("a");
  a.href = url; a.download = `${nome}.pdf`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// Modelos cuja "folha" já é a folha final (adesivos, cartazes, capas, embalagens…): 1 imagem = 1 página do PDF.
export function limparCacheFontes() { fontesCache = null; preparoCache = null; }

export async function baixarPdfLeveFolhas({ raiz, folhas, nome = "impressao", mm, pixelRatio, aoProgresso, regras }) {
  fontesCache = null; preparoCache = null;
  const r = document.querySelector(raiz);
  if (!r) throw new Error("Área de impressão não encontrada");
  await aguardarImagens(r).catch(() => {});
  const fotos = await comRegrasDePagina(() => comVisivel(r, async () => {
    await espera(80);
    const els = [...r.querySelectorAll(folhas)];
    await fotografar(els[0], { pixelRatio, mm, raiz: r }).catch(() => {}); // aquece cache de fontes/CSS antes do paralelo
    return emParalelo(els, PARALELO, (el) => fotografar(el, { pixelRatio, mm, raiz: r }), aoProgresso);
  }), regras ? raiz : ".nada", regras || /^$/);
  if (!fotos.length) throw new Error("Nenhuma folha para gerar");
  const doc = await PDFDocument.create();
  doc.setTitle(nome);
  for (const f of fotos) {
    const img = await doc.embedJpg(await (await fetch(f.url)).arrayBuffer());
    const w = (f.wmm / 25.4) * 72, h = (f.hmm / 25.4) * 72;
    doc.addPage([w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h });
  }
  const bytes = await doc.save();
  baixar(bytes, nome);
  toast.success(tl("PDF baixado: {0} folha(s), {1} MB.", { 0: fotos.length, 1: (bytes.length / 1048576).toFixed(1) }));
  return fotos.length;
}

// Modelos em páginas soltas (miolos de agenda): fotografa cada página e usa o mesmo montador do PDF leve
// (frente/verso, 2 por folha, brochura, wire-o…).
export async function baixarPdfLeveMiolo({ raiz = ".print-container", paginas = ".page-break", nome = "miolo", pixelRatio = 2.2, aoProgresso }) {
  fontesCache = null; preparoCache = null;
  const r = document.querySelector(raiz);
  if (!r) throw new Error("Páginas não encontradas");
  await aguardarImagens(r).catch(() => {});
  const fotos = await comRegrasDePagina(() => comVisivel(r, async () => {
    await espera(80);
    const els = [...r.querySelectorAll(`:scope > ${paginas}`)];
    // documentos enormes (agenda anual: 365+ páginas) usam resolução um pouco menor: muito mais rápido e arquivo bem menor
    if (qualidadePdf.get().nivel === "alta") { /* qualidade alta: mantém a resolução */ }
    else if (els.length > 250) pixelRatio = Math.min(pixelRatio, 1.5);
    else if (els.length > 100) pixelRatio = Math.min(pixelRatio, 1.8);
    await fotografar(els[0], { pixelRatio, raiz: r }).catch(() => {}); // aquece cache de fontes/CSS antes do paralelo
    return emParalelo(els, PARALELO, (el) => fotografar(el, { pixelRatio, raiz: r }), aoProgresso);
  }), ".print-container");
  if (!fotos.length) throw new Error("Nenhuma página para gerar");
  const { impressao } = await import("./configImpressao");
  const imp = impressao.get();
  const bytes = await gerarPdfLeve({ paginas: fotos, indices: fotos.map((_, i) => i), formato: imp.formato, lados: imp.lados, ajuste: "caber", girar: false, imp });
  baixar(bytes, nome);
  toast.success(tl("PDF baixado: {0} página(s), {1} MB.", { 0: fotos.length, 1: (bytes.length / 1048576).toFixed(1) }));
  return fotos.length;
}

export const comAviso = (fn) => async (...a) => { try { await fn(...a); } catch (e) { console.error(e); toast.error(tl("Não consegui gerar o PDF. Tente de novo ou use Imprimir.")); } };
