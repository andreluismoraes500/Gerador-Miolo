// PDF do documento do Estúdio (pdf-lib, unidades em mm → pontos). Páginas com sangria, grade e marcas de corte.
import { PDFDocument, rgb } from "pdf-lib";
import { medidas } from "./documento";

const PT = 72 / 25.4;
const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };

export async function gerarPdfDocumento(d) {
  const m = medidas(d);
  const marca = d.marcas ? 8 : 0; // espaço extra para as marcas de corte
  const W = m.wS + 2 * marca, H = m.hS + 2 * marca;
  const pdf = await PDFDocument.create();
  const cor = hex(d.cor);
  const X = (x) => (marca + d.sangria + x) * PT;           // x em mm a partir da página refilada
  const Y = (y) => (H - (marca + d.sangria + y)) * PT;     // y em mm de cima para baixo
  const linha = (x1, y1, x2, y2, esp = 0.12, c = cor) => pdf.getPages().at(-1).drawLine({ start: { x: X(x1), y: Y(y1) }, end: { x: X(x2), y: Y(y2) }, thickness: esp * PT, color: c });
  for (let i = 0; i < d.paginas; i += 1) {
    const pg = pdf.addPage([W * PT, H * PT]);
    const par = i % 2 === 1; // folhas pares: lombada à direita
    const ux = m.util.x + (par && d.encadernacao === "colada" ? -4 : 0);
    const uy = m.util.y, uw = m.util.w, uh = m.util.h;
    if (d.estilo === "pautado") for (let y = uy + d.espaco; y <= uy + uh + 0.01; y += d.espaco) linha(ux, y, ux + uw, y);
    if (d.estilo === "quadriculado") {
      for (let y = uy; y <= uy + uh + 0.01; y += d.espaco) linha(ux, y, ux + uw, y);
      for (let x = ux; x <= ux + uw + 0.01; x += d.espaco) linha(x, uy, x, uy + uh);
    }
    if (d.estilo === "pontilhado") for (let y = uy; y <= uy + uh + 0.01; y += d.espaco) for (let x = ux; x <= ux + uw + 0.01; x += d.espaco) pg.drawCircle({ x: X(x), y: Y(y), size: 0.22 * PT, color: cor });
    if (d.titulo && i === 0) pg.drawText(d.titulo, { x: X(ux), y: Y(uy - 4), size: 11, color: hex("#24344D") });
    if (d.numerar) pg.drawText(String(i + 1), { x: X(m.w / 2) - 3, y: Y(m.h - Math.max(4, d.margem / 2)), size: 8, color: cor });
    if (d.marcas) {
      const k = 5, o = 1.5, K = hex("#000000");
      for (const [cx, cy] of [[0, 0], [m.w, 0], [0, m.h], [m.w, m.h]]) {
        const sx = cx === 0 ? -1 : 1, sy = cy === 0 ? -1 : 1;
        linha(cx + sx * o, cy, cx + sx * (o + k), cy, 0.1, K);
        linha(cx, cy + sy * o, cx, cy + sy * (o + k), 0.1, K);
      }
    }
  }
  pdf.setTitle(d.titulo || "Documento"); pdf.setCreator("Gerador Miolo");
  return pdf.save();
}
export const baixarBytes = (bytes, nome) => {
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const a = document.createElement("a"); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
};
