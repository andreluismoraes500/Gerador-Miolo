// Diário Devocional: configuração, calendário, livros da Bíblia e a lista
// de páginas (ordem + quantidade) que o template monta.
import { criarStore } from "./storeSimples";
import { getFeriado } from "../utils/agendaUtils";
import { FONTES_TODAS } from "./fontes";
import { nomesMeses, tl } from "../i18n";

export const PALETAS = {
  rosa: { nome: tl("Rosa"), banda: "#fde1e1", linha: "#4b4b4b", destaque: "#e0703a", flor: ["#f4a9a8", "#e9858b", "#f7cdb8"], folha: "#b7c7a3", titulo: "#5a4a4a" },
  lavanda: { nome: tl("Lavanda"), banda: "#ece4f8", linha: "#4a4560", destaque: "#7b5cc4", flor: ["#c7b0ee", "#a98de0", "#e4d6f7"], folha: "#a9c2ae", titulo: "#4a4560" },
  azul: { nome: tl("Azul"), banda: "#dfeefa", linha: "#3f4e60", destaque: "#2f7fc1", flor: ["#9ccaee", "#6aa9dc", "#cfe6f7"], folha: "#a8c4b0", titulo: "#3f4e60" },
  salvia: { nome: tl("Sálvia"), banda: "#e3eedd", linha: "#45503f", destaque: "#5a8a4a", flor: ["#bcd3a5", "#93b57d", "#e2d4b0"], folha: "#8fae83", titulo: "#45503f" },
  dourado: { nome: tl("Bege & dourado"), banda: "#f6ecd7", linha: "#4f4638", destaque: "#b8862d", flor: ["#e6c27a", "#d4a24e", "#f2dfb4"], folha: "#b5bd96", titulo: "#4f4638" },
};

export const FONTES_TITULO = FONTES_TODAS.map(([v, n]) => ({ v, n }));

const ANO_ATUAL = new Date().getFullYear();

export const devocionalCfg = criarStore("devocional-cfg", {
  titulo: tl("Diário Devocional"),
  frase: "Seja o vento que espalha a mudança!",
  paleta: "rosa",
  fonteTitulo: "'DM Serif Display', serif",
  ano: ANO_ATUAL + (new Date().getMonth() >= 9 ? 1 : 0),
  anosCalendario: 2, // 0, 1 ou 2 anos
  dadosPessoais: true,
  anotacoesIni: 1,
  devocional: 30,
  versiculos: 6,
  gratidao: 6,
  jejum: 4,
  oracao: 8,
  leitura: true,
  tradicao: "catolica", // catolica (73) | protestante (66)
  completar4: true, // completa com anotações até múltiplo de 4 (caderno)
});

/* ---------- Calendário ---------- */
export const MESES = nomesMeses();

export function diasDoMes(ano, mes) {
  const prim = new Date(ano, mes, 1).getDay();
  const total = new Date(ano, mes + 1, 0).getDate();
  const cel = Array(prim).fill(null).concat(Array.from({ length: total }, (_, i) => i + 1));
  while (cel.length < 42) cel.push(null);
  return cel;
}

// Feriados/datas do ano como { mes, dia, nome } (nacionais + móveis).
export function feriadosDoAno(ano) {
  const out = [];
  for (let m = 0; m < 12; m += 1) {
    const n = new Date(ano, m + 1, 0).getDate();
    for (let d = 1; d <= n; d += 1) {
      const f = getFeriado(new Date(ano, m, d));
      if (f) out.push({ mes: m, dia: d, nome: typeof f === "string" ? f : f.nome });
    }
  }
  return out;
}

/* ---------- Bíblia (capítulos por livro) ---------- */
// [nome, capítulos, deuterocanônico]
const AT = [
  [tl("Gênesis"), 50], [tl("Êxodo"), 40], [tl("Levítico"), 27], [tl("Números"), 36], [tl("Deuteronômio"), 34], [tl("Josué"), 24], [tl("Juízes"), 21], [tl("Rute"), 4],
  ["1 Samuel", 31], ["2 Samuel", 24], ["1 Reis", 22], ["2 Reis", 25], [tl("1 Crônicas"), 29], [tl("2 Crônicas"), 36], [tl("Esdras"), 10], [tl("Neemias"), 13],
  [tl("Tobias"), 14, 1], [tl("Judite"), 16, 1], [tl("Ester"), 10], ["1 Macabeus", 16, 1], ["2 Macabeus", 15, 1], ["Jó", 42], [tl("Salmos"), 150], [tl("Provérbios"), 31],
  [tl("Eclesiastes"), 12], [tl("Cântico dos Cânticos"), 8], [tl("Sabedoria"), 19, 1], [tl("Eclesiástico (Sirácida)"), 51, 1], [tl("Isaías"), 66], [tl("Jeremias"), 52],
  [tl("Lamentações"), 5], [tl("Baruc"), 6, 1], [tl("Ezequiel"), 48], ["Daniel", 12], [tl("Oseias"), 14], ["Joel", 4], [tl("Amós"), 9], [tl("Obadias"), 1], [tl("Jonas"), 4],
  [tl("Miqueias"), 7], [tl("Naum"), 3], [tl("Habacuque"), 3], [tl("Sofonias"), 3], [tl("Ageu"), 2], [tl("Zacarias"), 14], ["Malaquias", 3],
];
const NT = [
  [tl("Mateus"), 28], [tl("Marcos"), 16], [tl("Lucas"), 24], [tl("João"), 21], [tl("Atos dos Apóstolos"), 28], [tl("Romanos"), 16], [tl("1 Coríntios"), 16], [tl("2 Coríntios"), 13],
  [tl("Gálatas"), 6], [tl("Efésios"), 6], [tl("Filipenses"), 4], [tl("Colossenses"), 4], ["1 Tessalonicenses", 5], ["2 Tessalonicenses", 3], [tl("1 Timóteo"), 6],
  [tl("2 Timóteo"), 4], [tl("Tito"), 3], [tl("Filemom"), 1], [tl("Hebreus"), 13], [tl("Tiago"), 5], ["1 Pedro", 5], ["2 Pedro", 3], [tl("1 João"), 5], [tl("2 João"), 1],
  [tl("3 João"), 1], [tl("Judas"), 1], [tl("Apocalipse"), 22],
];

export function livros(tradicao) {
  const cat = tradicao === "catolica";
  const fix = (l) => {
    let [n, c] = l;
    if (cat && n === "Daniel") c = 14;
    if (!cat && n === "Joel") c = 3;
    if (!cat && n === "Malaquias") c = 4;
    return { nome: n, cap: c };
  };
  return {
    at: AT.filter((l) => cat || !l[2]).map(fix),
    nt: NT.map(fix),
  };
}

export const CAP_POR_LINHA = 25;
const ALT_BANDA = 5.5, ALT_LINHA = 5, ALT_GAP = 1.5, ALT_TESTAMENTO = 7, CAPACIDADE = 212;

// Distribui os livros em páginas (altura estimada em mm).
export function paginarLeitura(tradicao) {
  const { at, nt } = livros(tradicao);
  const paginas = [];
  let atual = null;
  const nova = () => { atual = { itens: [], altura: 0 }; paginas.push(atual); };
  const adiciona = (secao, lista) => {
    let primeiro = true;
    lista.forEach((l) => {
      const linhas = Math.ceil(l.cap / CAP_POR_LINHA);
      const h = ALT_BANDA + linhas * ALT_LINHA + ALT_GAP;
      const preciso = h + (primeiro || !atual ? ALT_TESTAMENTO : 0);
      if (!atual || atual.altura + preciso > CAPACIDADE) { nova(); primeiro = true; }
      if (primeiro || atual.itens.length === 0) {
        atual.itens.push({ secao });
        atual.altura += ALT_TESTAMENTO;
        primeiro = false;
      }
      atual.itens.push({ livro: l });
      atual.altura += h;
    });
  };
  adiciona(tl("Velho Testamento"), at);
  adiciona(tl("Novo Testamento"), nt);
  return paginas;
}

/* ---------- Lista de páginas ---------- */
export function montarPaginas(cfg) {
  const p = [{ tipo: "capa" }];
  if (cfg.dadosPessoais) p.push({ tipo: "dados" });
  for (let i = 0; i < cfg.anotacoesIni; i += 1) p.push({ tipo: "anotacoes", estilo: "linhas" });
  for (let i = 0; i < cfg.anosCalendario; i += 1) p.push({ tipo: "calendario", ano: cfg.ano + i });
  for (let i = 0; i < cfg.devocional; i += 1) p.push({ tipo: "devocional" });
  for (let i = 0; i < cfg.versiculos; i += 1) p.push({ tipo: "versiculos" });
  for (let i = 0; i < cfg.gratidao; i += 1) p.push({ tipo: "gratidao" });
  for (let i = 0; i < cfg.jejum; i += 1) p.push({ tipo: "jejum" });
  for (let i = 0; i < cfg.oracao; i += 1) p.push({ tipo: "oracao" });
  if (cfg.leitura) paginarLeitura(cfg.tradicao).forEach((pg, i, a) => p.push({ tipo: "leitura", pagina: pg, parte: i + 1, partes: a.length }));
  let extra = 0;
  if (cfg.completar4) while (p.length % 4 !== 0) { p.push({ tipo: "anotacoes", estilo: extra % 2 === 0 ? "pontilhado" : "linhas" }); extra += 1; }
  return p;
}
