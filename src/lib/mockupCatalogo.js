import { tl } from "../i18n";
// Mockups de catálogo (vista de cima, fundo quadriculado): cores reais de wire-o, espiral e elástico.
export const COR_LIGA = [
  [tl("Azul Metalizado"), "#1d5fa6"], [tl("Azul Bebê"), "#86d2e4"], [tl("Vermelho"), "#d92129"], [tl("Rosa Metálico"), "#b83d86"],
  [tl("Rosa Gold"), "#b9697a"], [tl("Rosa Claro"), "#f5b8ca"], [tl("Bronze"), "#a95a1e"], [tl("Dourado"), "#d0922a"],
  [tl("Preto"), "#1c1c1e"], [tl("Prata"), "#aeb4ba"], [tl("Branco"), "#f6f6f6"],
  [tl("Verde Escuro"), "#1f7a4d"], [tl("Verde Menta"), "#a5e8cc"], [tl("Verde Lima"), "#7bbd1e"], [tl("Roxo"), "#5b2a96"], [tl("Lilás"), "#cfb8f0"], [tl("Laranja"), "#e8731f"],
  [tl("Amarelo"), "#e3b516"], [tl("Pink"), "#e0307f"], [tl("Azul Marinho"), "#12295a"], [tl("Vinho"), "#6e1a30"], [tl("Turquesa"), "#1f9aa8"], [tl("Pêssego"), "#f4cdb8"], [tl("Champagne"), "#dcc89a"],
];
export const COR_ELASTICO = [
  [tl("Preto"), "#3a3a3a"], [tl("Marrom"), "#7a5043"], [tl("Cinza I"), "#8a9a9c"], [tl("Cinza II"), "#a2a2a2"], [tl("Marfim"), "#e4e1da"], [tl("Vermelho"), "#f8333c"],
  [tl("Laranja"), "#ff7345"], [tl("Salmon"), "#ec8a82"], [tl("Amarelo Ouro"), "#fdb92d"], [tl("Amarelo Bebê"), "#eee5b6"], [tl("Verde"), "#4f7b4a"], [tl("Verde Limão"), "#7fd83c"],
  [tl("Verde Bebê"), "#9fe3d4"], [tl("Verde Água"), "#b3ecd8"], [tl("Azul Marinho"), "#083a6c"], [tl("Azul Royal"), "#2761dc"], [tl("Azul Turquesa"), "#3fdce8"],
  [tl("Azul Bebê"), "#a3e5ef"], [tl("Pink"), "#ff5fa0"], [tl("Rosa"), "#f4b7d0"], [tl("Roxo"), "#b25dd9"], [tl("Lilás"), "#d1bde8"], [tl("Lavanda"), "#c2c3ea"],
];
// x,y,w,h em unidades de 1000×1000
export const MODELOS_CAT = [
  { id: "agenda", nome: tl("Agenda com espiral e elástico"), cover: [335, 190, 450, 625], lado: "esq", padrao: { liga: "espiralGrosso", cor: 6, elastico: true, corEl: 1 } },
  { id: "a5", nome: tl("A5 vertical"), cover: [345, 190, 450, 625], lado: "esq", padrao: { liga: "wireo", cor: 10, elastico: false, corEl: 1 } },
  { id: "horizontal", nome: tl("A5 horizontal"), cover: [215, 270, 640, 460], lado: "esq", padrao: { liga: "wireo", cor: 10, elastico: false, corEl: 1 } },
  { id: "bloco", nome: tl("A5 bloco (topo)"), cover: [278, 205, 445, 625], lado: "topo", padrao: { liga: "wireo", cor: 10, elastico: false, corEl: 1 } },
  { id: "aberto", nome: tl("A5 aberto"), cover: [130, 240, 360, 500], lado: "centro", padrao: { liga: "wireo", cor: 10, elastico: false, corEl: 1 } },
];
export const LIGACOES = [["wireo", tl("Wire-o")], ["espiralGrosso", tl("Espiral grosso")], ["espiralFino", tl("Espiral fino")]];
