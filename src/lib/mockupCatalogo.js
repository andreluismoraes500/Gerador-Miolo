// Mockups de catálogo (vista de cima, fundo quadriculado): cores reais de wire-o, espiral e elástico.
export const COR_LIGA = [
  ["Azul Metalizado", "#1d5fa6"], ["Azul Bebê", "#86d2e4"], ["Vermelho", "#d92129"], ["Rosa Metálico", "#b83d86"],
  ["Rosa Gold", "#b9697a"], ["Rosa Claro", "#f5b8ca"], ["Bronze", "#a95a1e"], ["Dourado", "#d0922a"],
  ["Preto", "#1c1c1e"], ["Prata", "#aeb4ba"], ["Branco", "#f6f6f6"],
  ["Verde Escuro", "#1f7a4d"], ["Verde Menta", "#a5e8cc"], ["Verde Lima", "#7bbd1e"], ["Roxo", "#5b2a96"], ["Lilás", "#cfb8f0"], ["Laranja", "#e8731f"],
  ["Amarelo", "#e3b516"], ["Pink", "#e0307f"], ["Azul Marinho", "#12295a"], ["Vinho", "#6e1a30"], ["Turquesa", "#1f9aa8"], ["Pêssego", "#f4cdb8"], ["Champagne", "#dcc89a"],
];
export const COR_ELASTICO = [
  ["Preto", "#3a3a3a"], ["Marrom", "#7a5043"], ["Cinza I", "#8a9a9c"], ["Cinza II", "#a2a2a2"], ["Marfim", "#e4e1da"], ["Vermelho", "#f8333c"],
  ["Laranja", "#ff7345"], ["Salmon", "#ec8a82"], ["Amarelo Ouro", "#fdb92d"], ["Amarelo Bebê", "#eee5b6"], ["Verde", "#4f7b4a"], ["Verde Limão", "#7fd83c"],
  ["Verde Bebê", "#9fe3d4"], ["Verde Água", "#b3ecd8"], ["Azul Marinho", "#083a6c"], ["Azul Royal", "#2761dc"], ["Azul Turquesa", "#3fdce8"],
  ["Azul Bebê", "#a3e5ef"], ["Pink", "#ff5fa0"], ["Rosa", "#f4b7d0"], ["Roxo", "#b25dd9"], ["Lilás", "#d1bde8"], ["Lavanda", "#c2c3ea"],
];
// x,y,w,h em unidades de 1000×1000
export const MODELOS_CAT = [
  { id: "agenda", nome: "Agenda com espiral e elástico", cover: [335, 190, 450, 625], lado: "esq", padrao: { liga: "espiralGrosso", cor: 6, elastico: true, corEl: 1 } },
  { id: "a5", nome: "A5 vertical", cover: [345, 190, 450, 625], lado: "esq", padrao: { liga: "wireo", cor: 10, elastico: false, corEl: 1 } },
  { id: "horizontal", nome: "A5 horizontal", cover: [215, 270, 640, 460], lado: "esq", padrao: { liga: "wireo", cor: 10, elastico: false, corEl: 1 } },
  { id: "bloco", nome: "A5 bloco (topo)", cover: [278, 205, 445, 625], lado: "topo", padrao: { liga: "wireo", cor: 10, elastico: false, corEl: 1 } },
  { id: "aberto", nome: "A5 aberto", cover: [130, 240, 360, 500], lado: "centro", padrao: { liga: "wireo", cor: 10, elastico: false, corEl: 1 } },
];
export const LIGACOES = [["wireo", "Wire-o"], ["espiralGrosso", "Espiral grosso"], ["espiralFino", "Espiral fino"]];
