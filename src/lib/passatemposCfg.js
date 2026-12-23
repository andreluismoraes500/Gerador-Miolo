// Configuração e montagem dos jogos da página Passatempos. Tudo é sorteado a partir de uma "semente":
// trocar a semente gera jogos novos; a mesma semente reproduz exatamente os mesmos jogos.
import { criarStore } from "./storeSimples";
import { gerarCaca, gerarSudoku, hash, mulberry32, NIVEIS_CACA, novaSemente, ORDEM_NIVEIS, sortearPalavras, TAM_PADRAO_CACA, TEMAS_CACA, TODOS_TEMAS } from "./passatempos";

export const PAPEIS_PA = { a4: { nome: "A4 (210 × 297 mm)", W: 210, H: 297 }, a5: { nome: "A5 (148 × 210 mm)", W: 148, H: 210 }, carta: { nome: "Carta (216 × 279 mm)", W: 216, H: 279 } };
export const PALETAS_PA = [
  { id: "indigo", nome: "Índigo", c1: "#3B4A9C", c2: "#E8A33D", suave: "#EEF0FB" },
  { id: "rosa", nome: "Rosa", c1: "#C2417A", c2: "#4FB3A5", suave: "#FCEBF3" },
  { id: "verde", nome: "Verde", c1: "#2F7D5B", c2: "#E07A3F", suave: "#E8F5EE" },
  { id: "laranja", nome: "Laranja", c1: "#D9631E", c2: "#2E6F9E", suave: "#FDEEE2" },
  { id: "lilas", nome: "Lilás", c1: "#7B4FB8", c2: "#2FA58A", suave: "#F1EAFB" },
  { id: "petroleo", nome: "Petróleo", c1: "#1F5F6B", c2: "#D14B5A", suave: "#E4F2F4" },
  { id: "grafite", nome: "Preto e branco", c1: "#222222", c2: "#666666", suave: "#F2F2F2" },
];
export const passaCfg = criarStore("passatempos-cfg", {
  semente: novaSemente(), trocas: {},
  papel: "a4", titulo: "", cabecalho: true, gabarito: true, paleta: "indigo", fonte: "",
  usarSudoku: true, qtdSudoku: 4, tamSudoku: 9, modoNivel: "unico", nivelSudoku: "medio", ppSudoku: 2,
  usarCaca: true, qtdCaca: 2, temaCaca: "animais", nivelCaca: "medio", tamCaca: 0, nPalavras: 12, extras: "", ppCaca: 1,
});

const seedDe = (cfg, tipo, i) => hash(`${cfg.semente}|${tipo}|${i}|${cfg.trocas[tipo + i] || 0}`);
export const nivelDoJogo = (cfg, i) => {
  if (cfg.modoNivel === "progressivo") return ORDEM_NIVEIS[Math.min(4, Math.floor((i * 5) / Math.max(1, cfg.qtdSudoku)))];
  if (cfg.modoNivel === "misturado") return ORDEM_NIVEIS[Math.floor(mulberry32(seedDe(cfg, "n", i))() * 5)];
  return cfg.nivelSudoku;
};
export function montarJogos(cfg) {
  const sudokus = [], cacas = [];
  if (cfg.usarSudoku) for (let i = 0; i < cfg.qtdSudoku; i += 1) sudokus.push({ key: `s${i}`, ...gerarSudoku(cfg.tamSudoku, nivelDoJogo(cfg, i), seedDe(cfg, "s", i)) });
  if (cfg.usarCaca) {
    const extras = cfg.extras.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
    for (let i = 0; i < cfg.qtdCaca; i += 1) {
      const seed = seedDe(cfg, "c", i);
      const tema = cfg.temaCaca === "variado" ? TEMAS_CACA[(hash(`${cfg.semente}|tema`) + i * 7 + (cfg.trocas["c" + i] || 0)) % TEMAS_CACA.length] : TODOS_TEMAS.find((t) => t.id === cfg.temaCaca) || TEMAS_CACA[0];
      const n = cfg.tamCaca || Math.min(22, Math.max(TAM_PADRAO_CACA[cfg.nivelCaca], Math.ceil(cfg.nPalavras * 0.9) + 4, tema.minGrade || 0));
      const palavras = sortearPalavras(tema.id, cfg.nPalavras, extras, seed);
      const g = gerarCaca({ palavras, n, nivel: cfg.nivelCaca, seed });
      cacas.push({ key: `c${i}`, tema, ...g });
    }
  }
  return { sudokus, cacas };
}
export { NIVEIS_CACA, TEMAS_CACA, TODOS_TEMAS };
