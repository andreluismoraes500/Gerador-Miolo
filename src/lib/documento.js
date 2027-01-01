// Estado central do documento do Estúdio: tudo em milímetros, sem depender de componentes visuais.
// Persistência, desfazer/refazer (useHistorico) e serialização ficam aqui ou nos hooks que o usam.
import { criarStore } from "./storeSimples";
import { tl } from "../i18n";

export const FORMATOS_DOC = {
  A6: [105, 148], A5: [148, 210], A4: [210, 297], B5: [176, 250], "14x21": [140, 210], Carta: [215.9, 279.4],
};
export const ENCADERNACOES = { wireo: tl("Wire-o (furos)"), espiral: tl("Espiral"), colada: tl("Lombada colada"), nenhuma: tl("Sem encadernação") };
export const ESTILOS_DOC = { pautado: tl("Pautado"), pontilhado: tl("Pontilhado"), quadriculado: tl("Quadriculado"), liso: tl("Liso") };
export const GRAMATURAS = [75, 90, 120, 150];
export const NUM_FORMATO = new Set(["sangria", "margem", "gramatura", "paginas", "espaco"]);

export const DOC_PADRAO = {
  modelo: "pautado", titulo: "", formato: "A5", sangria: 3, margem: 15, encadernacao: "wireo", gramatura: 90,
  estilo: "pautado", espaco: 7, paginas: 8, numerar: false, marcas: true, cor: "#9aa7bd",
};
export const documentoStore = criarStore("estudio-doc", DOC_PADRAO);

const num = (v, min, max, pad) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : pad; };
// Normaliza (valida) qualquer objeto vindo de storage, arquivo ou formulário.
export const normalizar = (d = {}) => {
  const b = { ...DOC_PADRAO, ...d };
  return { ...b,
    formato: FORMATOS_DOC[b.formato] ? b.formato : DOC_PADRAO.formato,
    encadernacao: ENCADERNACOES[b.encadernacao] ? b.encadernacao : DOC_PADRAO.encadernacao,
    estilo: ESTILOS_DOC[b.estilo] ? b.estilo : DOC_PADRAO.estilo,
    sangria: num(b.sangria, 0, 10, 3), margem: num(b.margem, 0, 40, 15), gramatura: num(b.gramatura, 40, 400, 90),
    espaco: num(b.espaco, 3, 20, 7), paginas: Math.round(num(b.paginas, 1, 400, 8)) };
};
// Medidas derivadas: página refilada, página com sangria e área útil (todas em mm).
export const medidas = (d) => {
  const [w, h] = FORMATOS_DOC[d.formato] || FORMATOS_DOC.A5;
  const lombada = d.encadernacao === "colada" ? 4 : 0;
  return { w, h, wS: w + 2 * d.sangria, hS: h + 2 * d.sangria, util: { x: d.margem + lombada, y: d.margem, w: w - 2 * d.margem - lombada, h: h - 2 * d.margem } };
};
// Alerta de sangria/margem: avisa quando a margem é menor que a zona de risco do corte ou do furo.
export const avisos = (d) => {
  const a = [];
  if (d.sangria < 3) a.push(tl("Sangria abaixo de 3 mm: risco de filete branco no corte."));
  if (d.margem < 8) a.push(tl("Margem abaixo de 8 mm: o conteúdo pode ser cortado."));
  if ((d.encadernacao === "wireo" || d.encadernacao === "espiral") && d.margem < 12) a.push(tl("Com furos, use margem de pelo menos 12 mm."));
  return a;
};
export const serializar = (d) => JSON.stringify({ versao: 1, unidade: "mm", doc: normalizar(d) }, null, 1);
export const carregar = (txt) => { const o = JSON.parse(txt); return normalizar(o.doc || o); };
