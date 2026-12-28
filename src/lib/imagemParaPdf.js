// Transforma imagens (JPG, JPEG, PNG) em um PDF — uma página por imagem — para usar em
// "Imprimir PDF" e "Numerar PDF" exatamente como se fosse um PDF. A orientação EXIF das fotos é respeitada.
import { PAPEL_PADRAO } from "../i18n";

const MM = 72 / 25.4;
export const ehPdf = (f) => f && (f.type === "application/pdf" || /\.pdf$/i.test(f.name || ""));
export const ehImagem = (f) => f && (/^image\/(png|jpe?g)$/i.test(f.type || "") || /\.(png|jpe?g)$/i.test(f.name || ""));
export const ACEITA_ARQUIVOS = "application/pdf,.pdf,image/png,image/jpeg,.png,.jpg,.jpeg";

async function decodificar(f) {
  if (typeof createImageBitmap === "function") {
    try { return await createImageBitmap(f, { imageOrientation: "from-image" }); } catch { /* cai no <img> */ }
  }
  const url = URL.createObjectURL(f);
  try {
    return await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = url; });
  } finally { setTimeout(() => URL.revokeObjectURL(url), 5000); }
}
const larg = (im) => im.width ?? im.naturalWidth;
const alt = (im) => im.height ?? im.naturalHeight;

// Devolve um File PDF. Aceita um PDF (volta igual) ou uma lista de imagens JPG/PNG.
export async function arquivosParaPdf(lista) {
  const arqs = Array.from(lista || []).filter(Boolean);
  if (!arqs.length) throw new Error("nenhum arquivo");
  if (arqs.length === 1 && ehPdf(arqs[0])) return arqs[0];
  if (!arqs.every(ehImagem)) throw new Error("tipo não aceito");
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  const [pw, ph] = PAPEL_PADRAO === "letter" ? [215.9, 279.4] : [210, 297]; // mm
  for (const f of arqs) {
    const im = await decodificar(f);
    const w = larg(im), h = alt(im);
    const lim = 3600; // px do lado maior (≈300 dpi em A4)
    const k = Math.min(1, lim / Math.max(w, h));
    const cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
    const g = cv.getContext("2d");
    const png = /png/i.test(f.type) || /\.png$/i.test(f.name);
    if (!png) { g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); }
    g.drawImage(im, 0, 0, cv.width, cv.height);
    im.close?.();
    const blob = await new Promise((ok) => cv.toBlob(ok, png ? "image/png" : "image/jpeg", 0.92));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const img = png ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
    // a página tem a proporção da imagem; o lado maior cabe no papel do país (A4 ou Carta)
    const paisagem = w > h;
    const maxW = (paisagem ? ph : pw) * MM, maxH = (paisagem ? pw : ph) * MM;
    const s = Math.min(maxW / w, maxH / h);
    const page = doc.addPage([w * s, h * s]);
    page.drawImage(img, { x: 0, y: 0, width: w * s, height: h * s });
  }
  const nome = arqs.length === 1 ? arqs[0].name.replace(/\.(png|jpe?g)$/i, "") : "imagens";
  return new File([await doc.save()], `${nome}.pdf`, { type: "application/pdf" });
}
