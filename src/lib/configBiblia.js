// Bíblia: estudo e leitura. Duas versões prontas (simplificada e completa) com tudo ajustável.
import { criarStore } from "./storeSimples";
import { FONTES_TODAS } from "./fontes";
import { livrosBiblia } from "./biblia";
import { tl } from "../i18n";

const ANO_ATUAL = new Date().getFullYear() + (new Date().getMonth() >= 9 ? 1 : 0);

// Distribui os livros em páginas de "capítulos lidos" (alturas estimadas em mm).
const CAP_LINHA = 20, ALT_BANDA = 9, ALT_LINHA = 8, ALT_GAP = 2, ALT_TEST = 10.5, CAPACIDADE = 200;
export function paginarCapitulos(tradicao) {
  const lv = livrosBiblia(tradicao);
  const paginas = [];
  let atual = null;
  ["AT", "NT"].forEach((t) => {
    let primeiro = true;
    lv.filter((l) => l.t === t).forEach((l) => {
      const h = ALT_BANDA + Math.ceil(l.cap / CAP_LINHA) * ALT_LINHA + ALT_GAP;
      if (!atual || atual.altura + h + (primeiro ? ALT_TEST : 0) > CAPACIDADE) { atual = { itens: [], altura: 0 }; paginas.push(atual); primeiro = true; }
      if (primeiro) { atual.itens.push({ secao: t === "AT" ? tl("Antigo Testamento") : tl("Novo Testamento") }); atual.altura += ALT_TEST; primeiro = false; }
      atual.itens.push({ livro: { nome: l.nome, cap: l.cap } });
      atual.altura += h;
    });
  });
  return paginas;
}

export const PALETAS_BIB = {
  indigo: { nome: tl("Índigo"), banda: "#e4e6f7", suave: "#f4f5fc", linha: "#3d4165", destaque: "#4a52b5", titulo: "#2b2f5e" },
  bordo: { nome: tl("Bordô"), banda: "#f3e1e4", suave: "#fbf3f4", linha: "#4d3a3e", destaque: "#9b2c3f", titulo: "#5a1f2b" },
  floresta: { nome: tl("Floresta"), banda: "#e1efe5", suave: "#f3f9f5", linha: "#35493c", destaque: "#2f7a4d", titulo: "#1f4a31" },
  ouro: { nome: tl("Bege e dourado"), banda: "#f6ecd7", suave: "#fcf8ee", linha: "#4f4638", destaque: "#b8862d", titulo: "#4f4638" },
  azul: { nome: tl("Azul céu"), banda: "#dfeefa", suave: "#f2f8fd", linha: "#3f4e60", destaque: "#2f7fc1", titulo: "#24405c" },
  lavanda: { nome: tl("Lavanda"), banda: "#ece4f8", suave: "#f7f3fc", linha: "#4a4560", destaque: "#7b5cc4", titulo: "#3d3560" },
  grafite: { nome: tl("Grafite"), banda: "#ececec", suave: "#f7f7f7", linha: "#333333", destaque: "#555555", titulo: "#222222" },
};

export const FONTES_BIB = FONTES_TODAS.map(([v, n]) => ({ v, n }));

export const CONTAGENS = {
  simplificada: { anosCalendario: 1, estudos: 24, versiculos: 2, oracao: 2, anotacoes: 4, promessas: 0, fichasLivro: 0, personagens: 0, sermoes: 0, oracaoACTS: 0 },
  completa: { anosCalendario: 2, estudos: 52, versiculos: 4, oracao: 4, anotacoes: 6, promessas: 2, fichasLivro: 12, personagens: 6, sermoes: 12, oracaoACTS: 4 },
};

export const bibliaCfg = criarStore("biblia-cfg", {
  versao: "simplificada", // simplificada | completa
  ano: ANO_ATUAL,
  titulo: tl("Minha Bíblia"),
  subtitulo: tl("Estudo e leitura"),
  frase: "Lâmpada para os meus pés é a tua palavra. (Sl 119:105)",
  paleta: "indigo",
  fonteTitulo: "'DM Serif Display', serif",
  tradicao: "protestante", // protestante (66) | catolica (73)
  dados: true,
  metodo: true,
  plano: true, // 52 semanas (simplificada) ou 365 dias (completa)
  livros: true, // checklist dos livros (e dos capítulos na completa)
  completar4: true,
  ...CONTAGENS.simplificada,
});

export function aplicarVersao(v) {
  bibliaCfg.set({ versao: v, ...CONTAGENS[v] });
}

export function montarPaginasBiblia(cfg) {
  const comp = cfg.versao === "completa";
  const p = [{ tipo: "capa" }];
  if (cfg.dados) p.push({ tipo: "dados" });
  for (let i = 0; i < cfg.anosCalendario; i += 1) p.push({ tipo: "calendario", ano: cfg.ano + i });
  if (cfg.metodo) p.push({ tipo: "metodo" });
  if (cfg.livros) {
    p.push({ tipo: "livros" });
    if (comp) paginarCapitulos(cfg.tradicao === "catolica" ? "catolica" : "protestante").forEach((pg, i, a) => p.push({ tipo: "capitulos", pagina: pg, parte: i + 1, partes: a.length }));
  }
  if (cfg.plano) {
    if (comp) for (let i = 0; i < 4; i += 1) p.push({ tipo: "plano365", parte: i, partes: 4 });
    else p.push({ tipo: "plano52" });
  }
  const rep = (tipo, n, extra = {}) => { for (let i = 0; i < n; i += 1) p.push({ tipo, n: i + 1, ...extra }); };
  rep(comp ? "estudoCompleto" : "estudo", cfg.estudos);
  rep("versiculos", cfg.versiculos);
  rep("oracaoACTS", cfg.oracaoACTS);
  rep("oracao", cfg.oracao);
  rep("promessas", cfg.promessas);
  rep("fichaLivro", cfg.fichasLivro);
  rep("personagem", cfg.personagens);
  rep("sermao", cfg.sermoes);
  rep("anotacoes", cfg.anotacoes, {});
  let x = 0;
  if (cfg.completar4) while (p.length % 4 !== 0) { p.push({ tipo: "anotacoes", estilo: x % 2 ? "linhas" : "pontilhado" }); x += 1; }
  return p;
}
