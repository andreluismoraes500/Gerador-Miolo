// Cardápios: modelos prontos, seções e itens com preço, formatos de papel.
import { criarStore } from "./storeSimples";
import { PAPEL_CARTA, tl } from "../i18n";

const id = () => Math.random().toString(36).slice(2, 9);
export const FORMATOS_CD = {
  a4: [tl("A4 · 210 × 297"), 210, 297], a5: [tl("A5 · 148 × 210"), 148, 210], a6: [tl("A6 · 105 × 148"), 105, 148],
  carta: [tl("Carta · 216 × 279"), 215.9, 279.4], mesa: [tl("Cardápio de mesa · 99 × 210 (1/3 do A4)"), 99, 210],
  a3: [tl("A3 · 297 × 420"), 297, 420],
};
export const ESTILOS_ITEM = { pontilhado: tl("Nome …… preço"), lado: tl("Nome à esquerda, preço à direita"), centro: tl("Centralizado"), cartao: tl("Em cartões") };
export const PADROES_CD = { liso: tl("Liso"), pontos: tl("Pontinhos"), linhas: tl("Linhas finas"), papel: tl("Papel antigo") };
export const MOLDURAS_CD = { nenhuma: tl("Sem moldura"), simples: tl("Linha simples"), dupla: tl("Linha dupla"), redonda: tl("Cantos arredondados") };
export const SEPARADORES_CD = { linha: tl("Linha"), florio: tl("Floreio ✦"), caixa: tl("Faixa colorida"), nenhum: tl("Só o texto") };

export const MODELOS_CD = [
  { id: "classico", nome: tl("Clássico elegante"), fundo: "#fbf6ea", texto: "#3a2a1c", destaque: "#9c6b2f", fonteTitulo: "'Playfair Display', serif", fonteCorpo: "'Cormorant Garamond', serif", estiloItem: "pontilhado", separador: "florio", padrao: "papel", moldura: "dupla", colunas: 1 },
  { id: "pizzaria", nome: tl("Pizzaria rústica"), fundo: "#2b1810", texto: "#f7e9d0", destaque: "#e0482b", fonteTitulo: "'Abril Fatface', serif", fonteCorpo: "'Lora', serif", estiloItem: "pontilhado", separador: "caixa", padrao: "liso", moldura: "simples", colunas: 2 },
  { id: "cafe", nome: tl("Café aconchegante"), fundo: "#f3e7d6", texto: "#4a2f1d", destaque: "#a0522d", fonteTitulo: "'Pacifico', cursive", fonteCorpo: "'Quicksand', sans-serif", estiloItem: "lado", separador: "linha", padrao: "pontos", moldura: "redonda", colunas: 1 },
  { id: "hamburgueria", nome: tl("Hamburgueria"), fundo: "#141414", texto: "#ffffff", destaque: "#ffb400", fonteTitulo: "'Bebas Neue', sans-serif", fonteCorpo: "'Oswald', sans-serif", estiloItem: "lado", separador: "caixa", padrao: "liso", moldura: "simples", colunas: 2 },
  { id: "moderno", nome: tl("Moderno minimalista"), fundo: "#ffffff", texto: "#1c1c1c", destaque: "#1c1c1c", fonteTitulo: "'Montserrat', sans-serif", fonteCorpo: "'Josefin Sans', sans-serif", estiloItem: "lado", separador: "linha", padrao: "liso", moldura: "nenhuma", colunas: 1 },
  { id: "sushi", nome: tl("Japonês"), fundo: "#f6f1e7", texto: "#1d1d1d", destaque: "#c1121f", fonteTitulo: "'Cinzel', serif", fonteCorpo: "'Raleway', sans-serif", estiloItem: "centro", separador: "linha", padrao: "linhas", moldura: "simples", colunas: 1 },
  { id: "doces", nome: tl("Doces e festas"), fundo: "#fff0f5", texto: "#6a2c46", destaque: "#e75a97", fonteTitulo: "'Dancing Script', cursive", fonteCorpo: "'Fredoka', sans-serif", estiloItem: "cartao", separador: "florio", padrao: "pontos", moldura: "redonda", colunas: 2 },
  { id: "natureza", nome: tl("Natural e saudável"), fundo: "#f2f7ee", texto: "#27402a", destaque: "#4f8a3c", fonteTitulo: "'Yeseva One', serif", fonteCorpo: "'Poppins', sans-serif", estiloItem: "pontilhado", separador: "caixa", padrao: "liso", moldura: "redonda", colunas: 1 },
  { id: "bar", nome: tl("Bar e petiscos"), fundo: "#10243b", texto: "#f2efe6", destaque: "#f0b429", fonteTitulo: "'Anton', sans-serif", fonteCorpo: "'Merriweather', serif", estiloItem: "pontilhado", separador: "linha", padrao: "linhas", moldura: "dupla", colunas: 2 },
];

export const itemCd = (o = {}) => ({ id: id(), nome: "", desc: "", preco: "", ...o });
export const secaoCd = (o = {}) => ({ id: id(), nome: tl("Nova seção"), itens: [itemCd({ nome: tl("Novo item"), preco: "0,00" })], novaPagina: false, ...o });
export const exemploSecoes = () => [
  secaoCd({ nome: tl("Entradas"), itens: [itemCd({ nome: tl("Bruschetta"), desc: tl("Pão italiano, tomate e manjericão"), preco: "22,00" }), itemCd({ nome: tl("Bolinho de queijo"), desc: tl("Porção com 8 unidades"), preco: "26,00" }), itemCd({ nome: tl("Salada da casa"), desc: tl("Folhas, tomate e molho de ervas"), preco: "19,00" })] }),
  secaoCd({ nome: tl("Pratos principais"), itens: [itemCd({ nome: tl("Filé à parmegiana"), desc: tl("Arroz, batata frita e salada"), preco: "48,00" }), itemCd({ nome: tl("Massa ao molho sugo"), desc: tl("Tomate fresco e manjericão"), preco: "36,00" }), itemCd({ nome: tl("Risoto de cogumelos"), desc: "", preco: "52,00" })] }),
  secaoCd({ nome: tl("Bebidas"), itens: [itemCd({ nome: tl("Suco natural"), desc: "500 ml", preco: "10,00" }), itemCd({ nome: tl("Refrigerante"), desc: "350 ml", preco: "7,00" }), itemCd({ nome: tl("Água"), desc: "", preco: "5,00" })] }),
  secaoCd({ nome: tl("Sobremesas"), itens: [itemCd({ nome: tl("Pudim de leite"), desc: "", preco: "14,00" }), itemCd({ nome: tl("Petit gâteau"), desc: tl("Com sorvete de creme"), preco: "24,00" })] }),
];
const base = MODELOS_CD[0];
export const cardapioCfg = criarStore("cardapio-cfg", {
  ...base, modelo: base.id,
  titulo: tl("Cardápio"), subtitulo: tl("Sabor feito com carinho"), rodape: tl("Consulte nossos pratos do dia · Obrigado pela visita!"),
  moeda: "R$", mostrarMoeda: true, fonte: 3.8, margem: 12, ajusteAuto: true,
  secoes: exemploSecoes(),
  formato: "a4", orient: "retrato", papel: PAPEL_CARTA, margemFolha: 5, espaco: 0, guias: true, copias: 1,
  pos: {}, fundoImg: "", semConteudo: false, camPrimeira: false, camadas: [],
});

// Divide as seções em páginas (cada seção marcada "nova página" começa uma folha).
export const paginasDe = (secoes) => {
  const p = [];
  secoes.forEach((s, i) => { if (i === 0 || s.novaPagina) p.push([]); p[p.length - 1].push(s); });
  return p.length ? p : [[]];
};
// Reparte as seções em N colunas, equilibrando pela quantidade de itens.
export const repartirColunas = (secoes, n) => {
  const col = Array.from({ length: Math.max(1, n) }, () => ({ s: [], peso: 0 }));
  secoes.forEach((s) => { const c = col.reduce((a, b) => (b.peso < a.peso ? b : a)); c.s.push(s); c.peso += 2 + s.itens.length; });
  return col.map((c) => c.s);
};
export const CAMPOS_CD = () => [["titulo", tl("Título"), { negrito: true }], ["subtitulo", tl("Subtítulo")], ["rodape", tl("Rodapé")]];
