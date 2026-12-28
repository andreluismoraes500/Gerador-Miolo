// Carimbos sequenciais sobre um PDF: letras, números, dias da semana, meses, datas, listas…
// Cada "carimbo" escreve um texto que muda de página em página, na posição/tamanho/cor escolhidos.

import { stickerParaPng, desenharCentro } from "./pdfLeve";
import { CFG, IDIOMA, nomesDias, nomesMeses, tl } from "../i18n";

export const SEMANA = nomesDias();
export const MESES = nomesMeses();

export const TIPOS_SEQ = [
  { id: "letras", nome: tl("Letras (A, B, C…)") },
  { id: "letrasMin", nome: tl("Letras minúsculas (a, b, c…)") },
  { id: "numeros", nome: tl("Números (1, 2, 3…)") },
  { id: "romanos", nome: tl("Números romanos (I, II, III…)") },
  { id: "semana", nome: tl("Dias da semana") },
  { id: "meses", nome: tl("Meses do ano") },
  { id: "datas", nome: tl("Datas (dia a dia, semana…)") },
  { id: "lista", nome: tl("Minha lista (um item por linha)") },
  { id: "fixo", nome: tl("Texto fixo (igual em todas)") },
];

// formatos de data por país (os "tokens" são sempre dd, mm, aaaa…; só o desenho muda). Os exemplos vêm de formatarData().
const LISTA_FORMATOS = IDIOMA === "en"
  ? (CFG.locale === "en-US" || CFG.locale === "en-CA"
    ? ["mm/dd/aaaa", "mm/dd", "mm.dd.aa", "ddd mm/dd", "dddd, mmmm dd", "mmmm dd", "mmm dd", "mmmm aaaa", "dd"]
    : ["dd/mm/aaaa", "dd/mm", "dd.mm.aa", "ddd dd/mm", "dddd dd mmmm", "dd mmmm", "dd mmm", "mmmm aaaa", "dd"])
  : IDIOMA === "es"
    ? ["dd/mm/aaaa", "dd/mm", "dd.mm.aa", "ddd dd/mm", tl("dddd, dd 'de' mmmm"), tl("dd 'de' mmmm"), "dd mmm", tl("mmmm 'de' aaaa"), "dd"]
    : ["dd/mm/aaaa", "dd/mm", "dd.mm.aa", "ddd dd/mm", tl("dddd, dd 'de' mmmm"), tl("dd 'de' mmmm"), "dd mmm", tl("mmmm 'de' aaaa"), "dd"];
export const FORMATO_PADRAO = LISTA_FORMATOS[0];
export const FORMATO_EXTENSO = LISTA_FORMATOS[4];
export const FORMATOS_DATA = LISTA_FORMATOS.map((f) => [f, null]); // exemplo preenchido abaixo (precisa de formatarData)

export const CARIMBO_BASE = {
  id: "", nome: "", ativo: true,
  tipo: "letras", inicio: 1, passo: 1, zeros: 0, continua: false,
  diaIni: 1, soUteis: false, forma: "completo",
  dataIni: "", anoInteiro: false, ano: new Date().getFullYear() + 1, dataSemFds: false, dataPasso: 1, dataUn: "dia", dataFmt: FORMATO_PADRAO,
  lista: "", texto: "", prefixo: "", sufixo: "",
  fx: 0.12, fy: 0.95, align: "center",
  fonte: "'Playfair Display', serif", peso: 700, italico: false, negrito: false, tam: 36, cor: "#e8636a", rot: 0, opac: 100,
  contorno: 0, corContorno: "#ffffff", sombra: false,
  fundo: "nenhum", corFundo: "#ffffff", pad: 6,
  larguraMax: 0,
  de: 1, ate: 0, quais: "todas", repetir: 1,
};

const hojeISO = () => { const d = new Date(); return `${d.getFullYear() + (d.getMonth() > 8 ? 1 : 0)}-01-01`; };
let contador = 0;
export const novoId = () => `c${Date.now().toString(36)}${(contador++).toString(36)}`;

export const MODELOS_RAPIDOS = [
  { nome: tl("Alfabeto A–Z"), c: { tipo: "letras", nome: tl("Alfabeto"), fx: 0.14, fy: 0.945 } },
  { nome: tl("Números 1, 2, 3…"), c: { tipo: "numeros", nome: tl("Números"), fx: 0.5, fy: 0.96, fonte: "'Montserrat', sans-serif", peso: 600, tam: 18, cor: "#6b5b4b" } },
  { nome: tl("Dias da semana"), c: { tipo: "semana", nome: tl("Dia da semana"), fx: 0.5, fy: 0.07, tam: 28, soUteis: false } },
  { nome: tl("Meses do ano"), c: { tipo: "meses", nome: tl("Mês"), fx: 0.5, fy: 0.07, tam: 30 } },
  { nome: tl("Ano inteiro (todas as datas)"), c: { tipo: "datas", nome: tl("Ano inteiro"), anoInteiro: true, fx: 0.5, fy: 0.07, tam: 22, fonte: "'Montserrat', sans-serif", peso: 600, dataFmt: FORMATO_EXTENSO } },
  { nome: tl("Datas"), c: { tipo: "datas", nome: tl("Data"), fx: 0.5, fy: 0.07, tam: 22, fonte: "'Montserrat', sans-serif", peso: 600, dataFmt: FORMATO_EXTENSO } },
  { nome: tl("Minha lista"), c: { tipo: "lista", nome: tl("Lista"), lista: "Pessoal\nTrabalho\nEstudos\nCasa", fx: 0.5, fy: 0.07, tam: 26 } },
  { nome: tl("Texto fixo"), c: { tipo: "fixo", nome: tl("Texto"), texto: tl("Meu texto"), fx: 0.5, fy: 0.5, tam: 40, opac: 40 } },
];

export function criarCarimbo(parc = {}) {
  return { ...CARIMBO_BASE, dataIni: hojeISO(), ...parc, id: novoId() };
}

const mod = (n, m) => ((n % m) + m) % m;

function letras(n, continua) {
  if (!continua) return String.fromCharCode(65 + mod(n, 26));
  if (n < 0) return String.fromCharCode(65 + mod(n, 26));
  let s = "", x = n;
  do { s = String.fromCharCode(65 + (x % 26)) + s; x = Math.floor(x / 26) - 1; } while (x >= 0);
  return s;
}
function romano(n) {
  if (n < 1 || n > 3999) return String(n);
  const t = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let r = "", x = n;
  t.forEach(([v, s]) => { while (x >= v) { r += s; x -= v; } });
  return r;
}
function forma(nome, f) {
  if (f === "curto") return nome.slice(0, 3);
  if (f === "inicial") return nome.slice(0, 1);
  if (f === "simples") return nome.replace(/-feira$/, "");
  return nome;
}
function lerData(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : new Date(new Date().getFullYear() + 1, 0, 1, 12);
}
function somaData(d0, k, passo, un) {
  const n = k * passo, d = new Date(d0);
  if (un === "mes") {
    const dia = d.getDate();
    d.setDate(1); d.setMonth(d.getMonth() + n);
    const ult = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(dia, ult));
  } else d.setDate(d.getDate() + n * (un === "semana" ? 7 : 1));
  return d;
}
// data do k-ésimo item; no modo "ano inteiro" para no último dia do ano (devolve null)
function dataDaSequencia(c, k) {
  const ano = Math.round(Number(c.ano)) || new Date().getFullYear();
  let d0 = c.anoInteiro ? new Date(ano, 0, 1, 12) : lerData(c.dataIni);
  const passo = Number(c.anoInteiro ? 1 : c.dataPasso) || 1, un = c.anoInteiro ? "dia" : c.dataUn;
  const fds = (d) => d.getDay() === 0 || d.getDay() === 6;
  let d;
  if (c.dataSemFds && un === "dia") {
    d = new Date(d0);
    while (fds(d)) d.setDate(d.getDate() + 1);
    for (let i = 0; i < k * passo; i++) { do d.setDate(d.getDate() + 1); while (fds(d)); }
  } else d = somaData(d0, k, passo, un);
  if (c.anoInteiro && d.getFullYear() !== ano) return null;
  return d;
}
const p2 = (n) => String(n).padStart(2, "0");
export function formatarData(d, fmt) {
  let out = "";
  for (let i = 0; i < fmt.length;) {
    if (fmt[i] === "'") { const j = fmt.indexOf("'", i + 1); const fim = j < 0 ? fmt.length : j; out += fmt.slice(i + 1, fim); i = fim + 1; continue; }
    const r = fmt.slice(i);
    const t = ["aaaa", "dddd", "mmmm", "ddd", "mmm", "dd", "mm", "aa"].find((x) => r.startsWith(x));
    if (!t) { out += fmt[i]; i++; continue; }
    out += t === "aaaa" ? d.getFullYear() : t === "aa" ? String(d.getFullYear()).slice(-2) : t === "dd" ? p2(d.getDate()) : t === "mm" ? p2(d.getMonth() + 1)
      : t === "dddd" ? SEMANA[d.getDay()] : t === "ddd" ? SEMANA[d.getDay()].slice(0, 3) : t === "mmmm" ? MESES[d.getMonth()] : MESES[d.getMonth()].slice(0, 3);
    i += t.length;
  }
  return out;
}

FORMATOS_DATA.forEach((x) => { x[1] = formatarData(new Date(2027, 0, 5, 12), x[0]); });

// valor do carimbo para o k-ésimo item da sequência (0, 1, 2…)
export function valorCarimbo(c, k) {
  const passo = Number(c.passo) || 1;
  let v;
  switch (c.tipo) {
    case "letras": v = letras(Number(c.inicio) - 1 + k * passo, c.continua); break;
    case "letrasMin": v = letras(Number(c.inicio) - 1 + k * passo, c.continua).toLowerCase(); break;
    case "numeros": v = String(Number(c.inicio) + k * passo).padStart(Math.max(0, Number(c.zeros) || 0), "0"); break;
    case "romanos": v = romano(Number(c.inicio) + k * passo); break;
    case "semana": {
      if (c.soUteis) {
        const ini = Math.min(4, Math.max(0, Number(c.diaIni) - 1));
        v = forma(SEMANA[1 + mod(ini + k * passo, 5)], c.forma);
      } else v = forma(SEMANA[mod(Number(c.diaIni) + k * passo, 7)], c.forma);
      break;
    }
    case "meses": v = forma(MESES[mod(Number(c.diaIni) + k * passo, 12)], c.forma); break;
    case "datas": {
      const d = dataDaSequencia(c, k);
      v = d ? formatarData(d, c.dataFmt || "dd/mm/aaaa") : "";
      break;
    }
    case "lista": { const l = String(c.lista || "").split("\n").map((s) => s.trim()).filter(Boolean); v = l.length ? l[mod(k, l.length)] : ""; break; }
    default: v = c.texto || "";
  }
  v ??= "";
  return v === "" ? "" : `${c.prefixo || ""}${v}${c.sufixo || ""}`;
}

// posição da página (1-based) dentro da sequência do carimbo; -1 = não aparece nesta página
export function indiceNaSequencia(c, pagina, total) {
  const ate = Number(c.ate) > 0 ? Math.min(Number(c.ate), total) : total;
  const de = Math.max(1, Number(c.de) || 1);
  if (pagina < de || pagina > ate) return -1;
  const par = (p) => p % 2 === 0;
  if (c.quais === "impares" && par(pagina)) return -1;
  if (c.quais === "pares" && !par(pagina)) return -1;
  let ord = pagina - de;
  if (c.quais !== "todas") {
    ord = 0;
    for (let p = de; p < pagina; p++) if ((c.quais === "pares") === par(p)) ord++;
  }
  return Math.floor(ord / Math.max(1, Number(c.repetir) || 1));
}

export function textoDaPagina(c, pagina, total) {
  const k = indiceNaSequencia(c, pagina, total);
  return k < 0 ? null : valorCarimbo(c, k);
}

// ---------- desenho do carimbo em canvas (usado na tela e no PDF: o que você vê é o que sai) ----------
export async function carregarFonte(c) {
  try { await document.fonts.load(`${c.italico ? "italic " : ""}${c.peso} 40px ${c.fonte}`, "AaBb0123"); } catch { /* usa a fonte reserva */ }
}

export function renderCarimbo(c, texto, ppp) {
  const px = c.tam * ppp;
  const cv = document.createElement("canvas");
  const m0 = cv.getContext("2d");
  const fonte = `${c.italico ? "italic " : ""}${c.peso} ${px}px ${c.fonte}`;
  m0.font = fonte;
  const w = Math.max(m0.measureText(texto).width, px * 0.2), h = px * 1.2;
  if (c.larguraMax > 0 && w > c.larguraMax * ppp) return renderCarimbo({ ...c, tam: c.tam * ((c.larguraMax * ppp) / w), larguraMax: 0 }, texto, ppp);
  const pad = c.fundo !== "nenhum" ? c.pad * ppp : 0;
  const x0 = c.align === "left" ? 0 : c.align === "right" ? -w : -w / 2;
  let bx = x0 - pad, by = -h / 2 - pad, bw = w + pad * 2, bh = h + pad * 2;
  if (c.fundo === "circulo") { const s = Math.max(bw, bh); bx -= (s - bw) / 2; by -= (s - bh) / 2; bw = s; bh = s; }
  const marg = (c.contorno || 0) * ppp + (c.sombra ? 9 * ppp : 2 * ppp) + (c.negrito ? px * 0.03 : 0);
  // Letras cursivas/decorativas passam da "caixa" de avanço (laços, hastes, descendentes): usa a tinta real medida.
  m0.textAlign = c.align; m0.textBaseline = "middle";
  const mt = m0.measureText(texto), folga = px * 0.08;
  const iL = Number.isFinite(mt.actualBoundingBoxLeft) ? -mt.actualBoundingBoxLeft - folga : bx;
  const iR = Number.isFinite(mt.actualBoundingBoxRight) ? mt.actualBoundingBoxRight + folga : bx + bw;
  const iT = Number.isFinite(mt.actualBoundingBoxAscent) ? -mt.actualBoundingBoxAscent - folga : by;
  const iB = Number.isFinite(mt.actualBoundingBoxDescent) ? mt.actualBoundingBoxDescent + folga : by + bh;
  // Centraliza a TINTA (não a caixa de avanço da fonte): letras cursivas têm laços que deslocam o desenho; o quadrado tracejado passa a abraçar a letra.
  let dx = 0, dy = 0;
  const curto = String(texto).trim().length <= 3; // letra/número solto: centraliza também na vertical; textos longos mantêm a linha de base estável entre as páginas
  if (c.align === "center") dx = -(iL + iR) / 2;
  if (curto) dy = -(iT + iB) / 2;
  bx += dx; by += dy;
  const tem = c.fundo !== "nenhum";
  let ux0 = Math.min(tem ? bx : Infinity, iL + dx), ux1 = Math.max(tem ? bx + bw : -Infinity, iR + dx);
  let uy0 = Math.min(tem ? by : Infinity, iT + dy), uy1 = Math.max(tem ? by + bh : -Infinity, iB + dy);
  if (c.align === "center") { const hx = Math.max(Math.abs(ux0), Math.abs(ux1)); ux0 = -hx; ux1 = hx; }
  if (curto) { const hy = Math.max(Math.abs(uy0), Math.abs(uy1)); uy0 = -hy; uy1 = hy; }
  const ex = [[ux0 - marg, uy0 - marg], [ux1 + marg, uy0 - marg], [ux1 + marg, uy1 + marg], [ux0 - marg, uy1 + marg]];
  const a = (c.rot * Math.PI) / 180, cs = Math.cos(a), sn = Math.sin(a);
  const rp = ex.map(([x, y]) => [x * cs - y * sn, x * sn + y * cs]);
  const minx = Math.min(...rp.map((p) => p[0])), maxx = Math.max(...rp.map((p) => p[0]));
  const miny = Math.min(...rp.map((p) => p[1])), maxy = Math.max(...rp.map((p) => p[1]));
  cv.width = Math.max(2, Math.ceil(maxx - minx)); cv.height = Math.max(2, Math.ceil(maxy - miny));
  const ctx = cv.getContext("2d");
  ctx.translate(-minx, -miny); ctx.rotate(a);
  if (c.fundo !== "nenhum") {
    ctx.save();
    if (c.sombra) { ctx.shadowColor = "rgba(0,0,0,.28)"; ctx.shadowBlur = 5 * ppp; ctx.shadowOffsetY = 2 * ppp; }
    ctx.fillStyle = c.corFundo; ctx.beginPath();
    if (c.fundo === "circulo") ctx.arc(bx + bw / 2, by + bh / 2, bw / 2, 0, Math.PI * 2);
    else ctx.roundRect(bx, by, bw, bh, c.fundo === "pilula" ? bh / 2 : c.fundo === "arredondado" ? bh * 0.22 : 0);
    ctx.fill(); ctx.restore();
  }
  ctx.font = fonte; ctx.textAlign = c.align; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  if (c.contorno > 0) { ctx.lineWidth = c.contorno * ppp * 2; ctx.strokeStyle = c.corContorno; ctx.strokeText(texto, dx, dy); }
  if (c.sombra && c.fundo === "nenhum") { ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 4 * ppp; ctx.shadowOffsetY = 1.6 * ppp; }
  ctx.fillStyle = c.cor; ctx.fillText(texto, dx, dy);
  // Negrito reforçado: funciona também em fontes que só têm o traço normal (cursivas, decorativas), engrossando o desenho.
  if (c.negrito) { ctx.shadowColor = "transparent"; ctx.lineWidth = px * 0.035; ctx.strokeStyle = c.cor; ctx.strokeText(texto, dx, dy); }
  return { canvas: cv, w: cv.width, h: cv.height, ox: minx, oy: miny };
}

// confere se o texto mais longo da sequência passa da borda da página (ou da largura máxima)
export async function analisarTransbordo(c, total, W, H, margem = 8) {
  if (!c.ativo || !total || c.rot % 360 !== 0) return null;
  await carregarFonte(c);
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = `${c.italico ? "italic " : ""}${c.peso} ${c.tam}px ${c.fonte}`;
  const pad = c.fundo !== "nenhum" ? c.pad : 0, ax = c.fx * W;
  let pior = 0, pagPior = 0, ruins = 0, ratio = Infinity;
  for (let p = 1; p <= total; p++) {
    const t = textoDaPagina(c, p, total); if (!t) continue;
    let w = ctx.measureText(t).width; if (c.larguraMax > 0) w = Math.min(w, c.larguraMax);
    if (w > pior) { pior = w; pagPior = p; }
    const esq = (c.align === "left" ? ax : c.align === "right" ? ax - w : ax - w / 2) - pad, dir = esq + w + 2 * pad;
    if (esq < margem - 0.5 || dir > W - margem + 0.5) ruins++;
    const disp = c.align === "left" ? W - margem - ax : c.align === "right" ? ax - margem : 2 * Math.min(ax, W - ax) - 2 * margem;
    ratio = Math.min(ratio, Math.max(1, disp - 2 * pad) / Math.max(w, 1));
  }
  void H;
  return { ruins, pagPior, pior, tamQueCabe: Math.max(4, Math.floor(c.tam * Math.min(1, ratio) * 10) / 10) };
}

// ---------- gravação no PDF ----------
export const SAIDA_PADRAO = { modo: "original", total: 365, base: 1 };
export const totalFinal = (saida, nSrc) => (saida.modo === "original" ? nSrc : Math.max(1, Math.min(5000, Math.round(Number(saida.total)) || nSrc)));
export const paginaOrigem = (saida, pag, nSrc) => (saida.modo === "original" ? pag : saida.modo === "repetir" ? Math.min(nSrc, Math.max(1, Math.round(Number(saida.base)) || 1)) : ((pag - 1) % nSrc) + 1);
export function diasDoAno(ano, semFds = false) {
  let n = 0;
  for (let d = new Date(ano, 0, 1, 12); d.getFullYear() === ano; d.setDate(d.getDate() + 1)) if (!semFds || (d.getDay() !== 0 && d.getDay() !== 6)) n++;
  return n;
}

export async function gerarPdfNumerado({ bytes, carimbos, saida: saida0 = SAIDA_PADRAO, recolor = null, opacidadePdf = 100, stickers = [], onProgresso }) {
  const { PDFDocument, degrees } = await import("pdf-lib");
  let pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const saida = saida0.modo === "original" && recolor ? { modo: "ciclar", total: pdf.getPageCount(), base: 1 } : saida0;
  if (saida.modo !== "original") {
    // monta um PDF novo com N páginas; o conteúdo de origem é embutido uma vez só e reaproveitado (arquivo continua leve)
    const nSrc = pdf.getPageCount(), n = totalFinal(saida, nSrc);
    const usados = [...new Set(Array.from({ length: n }, (_, i) => paginaOrigem(saida, i + 1, nSrc) - 1))];
    const emb = { o: await PDFDocument.create(), e: [] };
    let rots;
    if (recolor) {
      // páginas recoloridas: desenhadas em imagem (JPEG) de alta qualidade, uma vez por página de origem
      const { paginaParaCanvas, recolorirCanvas } = await import("./recolorPdf");
      for (let u = 0; u < usados.length; u++) {
        const r = await paginaParaCanvas(recolor.doc, usados[u] + 1, usados.length > 60 ? 1500 : usados.length > 20 ? 2000 : 2600);
        recolorirCanvas(r.canvas, recolor.lista, recolor.sigma);
        const blob = await new Promise((res) => r.canvas.toBlob(res, "image/jpeg", usados.length > 20 ? 0.86 : 0.92));
        emb.e.push({ img: await emb.o.embedJpg(new Uint8Array(await blob.arrayBuffer())), width: r.w, height: r.h });
        onProgresso?.(0.2 * ((u + 1) / usados.length)); await new Promise((r2) => setTimeout(r2));
      }
      rots = usados.map(() => 0);
    } else {
      emb.e = await emb.o.embedPdf(pdf, usados);
      rots = usados.map((i) => pdf.getPage(i).getRotation().angle);
    }
    for (let i = 0; i < n; i++) {
      const j = usados.indexOf(paginaOrigem(saida, i + 1, nSrc) - 1), e = emb.e[j];
      const pg = emb.o.addPage([e.width, e.height]);
      if (e.img) pg.drawImage(e.img, { x: 0, y: 0, width: e.width, height: e.height });
      else pg.drawPage(e, { x: 0, y: 0, width: e.width, height: e.height });
      if (rots[j]) pg.setRotation(degrees(rots[j]));
      if (i % 25 === 0) { onProgresso?.(0.2 * (i / n)); await new Promise((r) => setTimeout(r)); }
    }
    pdf = emb.o;
  }
  const pgs = pdf.getPages(), total = pgs.length;
  // Opacidade do PDF de fundo: um véu branco sobre o conteúdo original (antes dos carimbos), sem rasterizar nada.
  const opPdf = Math.max(0, Math.min(100, Number(opacidadePdf) ?? 100));
  if (opPdf < 100) {
    const { rgb } = await import("pdf-lib");
    pgs.forEach((pg) => { const mb = pg.getMediaBox(); pg.drawRectangle({ x: mb.x, y: mb.y, width: mb.width, height: mb.height, color: rgb(1, 1, 1), opacity: 1 - opPdf / 100, borderWidth: 0 }); });
  }
  const ativos = carimbos.filter((c) => c.ativo);
  await Promise.all(ativos.map(carregarFonte));
  const cache = new Map();
  const PPP = 4; // 4 px por ponto = ~288 dpi
  const embutir = async (c, texto) => {
    const k = `${c.id}\u0000${texto}`;
    if (cache.has(k)) return cache.get(k);
    const ppp = PPP;
    const r = renderCarimbo(c, texto, ppp);
    const blob = await new Promise((res) => r.canvas.toBlob(res, "image/png"));
    const img = await pdf.embedPng(new Uint8Array(await blob.arrayBuffer()));
    const o = { img, ox: r.ox / ppp, oy: r.oy / ppp, w: r.w / ppp, h: r.h / ppp };
    cache.set(k, o);
    return o;
  };
  const MM_PT = 72 / 25.4;
  const stCache = new Map();
  const stickerEmb = async (st) => {
    const k = `${st.tipo}|${st.v}|${st.tam}`;
    if (!stCache.has(k)) { const r = await stickerParaPng(st); stCache.set(k, { ...r, img: await pdf.embedPng(r.bytes) }); }
    return stCache.get(k);
  };
  let feitas = 0;
  for (let i = 0; i < total; i++) {
    const page = pgs[i];
    const R = ((page.getRotation().angle % 360) + 360) % 360;
    const { width: W, height: H } = page.getSize();
    const Wv = R % 180 ? H : W, Hv = R % 180 ? W : H;
    for (const c of ativos) {
      const texto = textoDaPagina(c, i + 1, total);
      if (!texto) continue;
      const o = await embutir(c, texto);
      const vx = c.fx * Wv + o.ox + o.w / 2, vy = c.fy * Hv + o.oy + o.h / 2; // centro da imagem na página como se vê
      const ux = R === 0 ? vx : R === 90 ? vy : R === 180 ? W - vx : Hv - vy;
      const uy = R === 0 ? H - vy : R === 90 ? vx : R === 180 ? vy : Wv - vx;
      const t = (R * Math.PI) / 180;
      const x = ux - ((o.w / 2) * Math.cos(t) - (o.h / 2) * Math.sin(t));
      const y = uy - ((o.w / 2) * Math.sin(t) + (o.h / 2) * Math.cos(t));
      page.drawImage(o.img, { x, y, width: o.w, height: o.h, rotate: degrees(R), opacity: Math.max(0, Math.min(1, (c.opac ?? 100) / 100)) });
    }
    // stickers desta página (posição em % da página como se vê; tamanho em mm reais)
    for (const st of stickers.filter((t) => t.pagina === `num-${i}`)) {
      const e = await stickerEmb(st);
      const vx = (st.x / 100) * Wv, vy = (st.y / 100) * Hv;
      const ux = R === 0 ? vx : R === 90 ? vy : R === 180 ? W - vx : Hv - vy;
      const uy = R === 0 ? H - vy : R === 90 ? vx : R === 180 ? vy : Wv - vx;
      desenharCentro(page, e.img, ux, uy, e.wmm * MM_PT, e.hmm * MM_PT, (st.rot || 0) - R, 1);
    }
    if (++feitas % 4 === 0) { onProgresso?.(feitas / total); await new Promise((r) => setTimeout(r)); }
  }
  onProgresso?.(1);
  return pdf.save();
}
