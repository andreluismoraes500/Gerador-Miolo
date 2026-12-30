// Polaroides e fotos reveladas: formatos, moldura e utilitários.
import { criarStore } from "./storeSimples";
import { PAPEL_CARTA, tl } from "../i18n";

// w/h = moldura (mm); foto = janela da foto {x,y,w,h}; n = fotos por unidade (tira de cabine = 3)
export const MODELOS_PL = {
  polaroid: { nome: tl("Polaroid clássica · 88 × 107"), w: 88, h: 107, n: 1, foto: { x: 4.5, y: 4.5, w: 79, h: 79 } },
  mini: { nome: tl("Instax mini · 54 × 86"), w: 54, h: 86, n: 1, foto: { x: 4, y: 4, w: 46, h: 62 } },
  wide: { nome: tl("Instax wide · 108 × 86"), w: 108, h: 86, n: 1, foto: { x: 4.5, y: 4.5, w: 99, h: 62 } },
  quadrada: { nome: tl("Instax square · 72 × 86"), w: 72, h: 86, n: 1, foto: { x: 5, y: 5, w: 62, h: 62 } },
  go: { nome: tl("Polaroid pequena · 67 × 84"), w: 67, h: 84, n: 1, foto: { x: 5, y: 5, w: 57, h: 57 } },
  tira: { nome: tl("Tira de cabine · 3 fotos · 50 × 150"), w: 50, h: 150, n: 3, foto: { x: 4, y: 4, w: 42, h: 42, passo: 46 } },
  f10x15: { nome: tl("Foto 10 × 15 com borda"), w: 100, h: 150, n: 1, foto: { x: 5, y: 5, w: 90, h: 125 } },
  q10: { nome: tl("Foto quadrada 10 × 10 com borda"), w: 100, h: 100, n: 1, foto: { x: 5, y: 5, w: 90, h: 80 } },
  f13x18: { nome: tl("Foto 13 × 18 com borda"), w: 130, h: 180, n: 1, foto: { x: 6, y: 6, w: 118, h: 150 } },
};
export const FITAS_PL = { nenhuma: tl("Sem fita"), washi: tl("Fita washi no topo"), cantos: tl("Fitas nos cantos"), clipe: tl("Marca de pendurar") };
export const CORES_PL = ["#ffffff", "#fff8e7", "#111111", "#f8d7e3", "#cfe8ff", "#d9f2d0", "#ffe9a8"];
export const fotoPl = (o = {}) => ({ id: Math.random().toString(36).slice(2, 9), src: "", nome: "", legenda: "", zoom: 1, x: 0, y: 0, copias: 1, ...o });
export const polaroideCfg = criarStore("polaroide-cfg", {
  modelo: "polaroid", cor: "#ffffff", legendaCor: "#2b2b2b", fonte: "'Caveat', cursive", tam: 1, mostrarLegenda: true,
  fita: "nenhuma", fitaCor: "#f4b6c9", sombra: false,
  papel: PAPEL_CARTA, margem: 6, espaco: 3, guias: true,
});
// Agrupa as fotos (já repetidas por cópias) em unidades de n fotos.
export const unidadesDe = (fotos, n) => {
  const lista = fotos.flatMap((f) => Array.from({ length: Math.max(1, Number(f.copias) || 1) }, () => f));
  const u = [];
  for (let i = 0; i < lista.length; i += n) u.push(lista.slice(i, i + n));
  return u;
};
