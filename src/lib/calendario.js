import { CFG, PAPEL_CARTA, tl } from "../i18n";
import { feriadosDoPais } from "../i18n/feriados";
// Calendários: modelos de mercado (parede, pôster, mesa, ímã/bolso, planner de mesa).
import { criarStore } from "./storeSimples";
import { PAPEIS } from "./cartaoVisita";

const ANO = new Date().getFullYear();

export const MODELOS_CAL = {
  parede: {
    nome: tl("Parede — 1 mês por folha"), desc: tl("12 folhas com arte no topo e grade do mês. O clássico de parede."),
    tamanhos: { a4: ["A4 (210 × 297)", 210, 297], letter: ["Letter (216 × 279)", 216, 279], a3: ["A3 (297 × 420)", 297, 420], a5: ["A5 (148 × 210)", 148, 210], q30: ["Quadrado 30 × 30", 300, 300], a2: ["A2 (420 × 594)", 420, 594] }, tam: PAPEL_CARTA === "carta" ? "letter" : "a4",
  },
  poster: {
    nome: tl("Pôster anual — 12 meses em 1 folha"), desc: tl("Ano inteiro numa só folha, para fixar na parede ou na mesa."),
    tamanhos: { a4: ["A4 (210 × 297)", 210, 297], a3: ["A3 (297 × 420)", 297, 420], a2: ["A2 (420 × 594)", 420, 594], p3042: ["30 × 42", 300, 420] }, tam: "a3",
  },
  mesa: {
    nome: tl("Mesa triangular (cavalete)"), desc: tl("Um painel por mês, dobrado em prisma; vários painéis por folha A4."),
    tamanhos: { h148: ["148 × 105 mm (deitado)", 148, 105], v105: [tl("105 × 148 mm (em pé)"), 105, 148], l210: [tl("210 × 105 mm (panorâmico)"), 210, 105] }, tam: "h148",
  },
  cabecalho: {
    nome: tl("Ímã só com cabeçalho (calendário colado depois)"), desc: tl("Cabeçalho com nome, logo e telefone + fundo na cor que o cliente escolher. O calendário pequeno você cola em cima."),
    tamanhos: { c55: [tl("55 × 100 mm (em pé)"), 55, 100], c50: [tl("50 × 90 mm (em pé)"), 50, 90], c60: [tl("60 × 110 mm (em pé)"), 60, 110], c70: [tl("70 × 100 mm (em pé)"), 70, 100], pers: [tl("Personalizado (você digita)"), 55, 100] }, tam: "c55",
  },
  minis: {
    nome: tl("Mini calendários de bolso (1 mês por cartão)"), desc: tl("Cartõezinhos coloridos, um por mês, com feriados e luas. Vários por folha A4 ou A3."),
    tamanhos: { m45: ["45 × 65 mm (bolso)", 45, 65], m55: ["55 × 80 mm", 55, 80], m65: ["65 × 95 mm", 65, 95], m80: ["80 × 115 mm", 80, 115], m100: ["100 × 140 mm (grande)", 100, 140], q70: ["70 × 70 mm (quadrado)", 70, 70], pers: [tl("Personalizado (você digita)"), 55, 80] }, tam: "m65",
  },
  planner: {
    nome: tl("Planner mensal de mesa (desk pad)"), desc: tl("Bloco de mesa: grade grande do mês com semanas numeradas, metas e notas."),
    tamanhos: { a4: ["A4 (297 × 210 deitado)", 297, 210], a3: ["A3 (420 × 297 deitado)", 420, 297], a5: ["A5 (210 × 148 deitado)", 210, 148] }, tam: "a4",
  },
};

export const ESTILOS_GRADE = { classico: tl("Clássico"), colorido: tl("Colorido"), minimal: tl("Minimalista") };
export const PALETAS_CAL = [
  { nome: tl("Rosé"), cor: "#d6567a" }, { nome: tl("Azul"), cor: "#2f6fd0" }, { nome: tl("Sálvia"), cor: "#5f8f6b" }, { nome: tl("Dourado"), cor: "#b8862d" },
  { nome: tl("Marinho"), cor: "#24344D" }, { nome: tl("Lavanda"), cor: "#7b5cc4" }, { nome: tl("Terracota"), cor: "#c0643a" }, { nome: tl("Grafite"), cor: "#3a3f48" },
];

export const calendarioCfg = criarStore("calendario-cfg", {
  modelo: "parede", tam: PAPEL_CARTA === "carta" ? "letter" : "a4", ano: ANO + (new Date().getMonth() >= 9 ? 1 : 0), semanaComeca: 0, cor: "#d6567a",
  fonteTitulo: "'DM Serif Display', serif", fonteTexto: "'Montserrat', sans-serif", estilo: "colorido", orientacao: "retrato",
  fotoPct: 50, escala: 1, margemInt: 1, anoPos: "auto", corTitulo: "", corTexto: "#2f3140", corFeriado: "#d6455d", posterFundo: false, corPagina: "", deslocX: 0, deslocY: 0, capa: true, listaFeriados: true, nomesNaGrade: true, notas: true, titulo: tl("Meu Calendário"), subtitulo: "",
  persW: 76, persH: 76,
  cabNome: "SEU NEGÓCIO", cabLinha: "DELIVERY", cabFone: "(00) 00000-0000", cabZap: true, cabAltPct: 58, corCab: "#1f5fbf", corCabTxt: "#ffffff", corDetalhe: "#d6213a", corAreaCal: "#ffffff", guiaCal: true,
  minisCor: "variada", minisRaio: 3, minisLegenda: true, papel: PAPEL_CARTA, margem: 8, espaco: 0, marcas: true, semanaNumero: false, fases: false,
});

// Posiciona painéis pequenos (mesa / ímã) em folhas.
export function encaixar(papel, cw, ch, margem, espaco, orient = "auto") {
  const p = PAPEIS[papel] || PAPEIS.a4;
  const tenta = (W, H) => {
    const cols = Math.max(0, Math.floor((W - 2 * margem + espaco) / (cw + espaco)));
    const rows = Math.max(0, Math.floor((H - 2 * margem + espaco) / (ch + espaco)));
    return { W, H, cols, rows, n: cols * rows };
  };
  const a = tenta(p.w, p.h), b = tenta(p.h, p.w);
  const g = orient === "retrato" ? a : orient === "paisagem" ? b : (b.n > a.n ? b : a);
  const gw = g.cols * cw + (g.cols - 1) * espaco, gh = g.rows * ch + (g.rows - 1) * espaco;
  const x0 = (g.W - gw) / 2, y0 = (g.H - gh) / 2;
  const pos = [];
  for (let r = 0; r < g.rows; r += 1) for (let c = 0; c < g.cols; c += 1) pos.push({ x: x0 + c * (cw + espaco), y: y0 + r * (ch + espaco) });
  return { ...g, pos, porFolha: g.n };
}

// salvo de versão antiga com o modelo removido (ímã/bolso): passa para o ímã com cabeçalho
if (!MODELOS_CAL[calendarioCfg.get().modelo]) calendarioCfg.set({ modelo: "cabecalho", tam: "c55" });

export function dimensoes(cfg) {
  const m = MODELOS_CAL[cfg.modelo];
  const t = m.tamanhos[cfg.tam] || m.tamanhos[m.tam];
  let [, w, h] = t;
  if (["cabecalho", "minis"].includes(cfg.modelo) && cfg.tam === "pers") return { w: Math.max(20, Number(cfg.persW) || 55), h: Math.max(20, Number(cfg.persH) || 100) };
  // orientação só vale para parede e pôster (os demais já definem a posição)
  if (["parede", "poster"].includes(cfg.modelo) && cfg.orientacao === "paisagem" && h > w) [w, h] = [h, w];
  if (["parede", "poster"].includes(cfg.modelo) && cfg.orientacao === "retrato" && w > h) [w, h] = [h, w];
  return { w, h };
}

export function montarPaginasCal(cfg) {
  const p = [];
  if (cfg.modelo === "poster" || cfg.modelo === "cabecalho") return [{ tipo: cfg.modelo }];
  if (cfg.modelo === "minis") return Array.from({ length: 12 }, (_, m) => ({ tipo: "mini", mes: m }));
  if (cfg.capa) p.push({ tipo: "capa" });
  for (let m = 0; m < 12; m += 1) p.push({ tipo: cfg.modelo === "planner" ? "planner" : "mes", mes: m });
  return p;
}

// Feriados nacionais (incl. móveis) + datas comemorativas, para o ano escolhido.
// Retorna { "mes-dia": { nome, tipo } } com mes 0-based; tipo "f" = feriado, "d" = data comemorativa.
function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia);
}
export function feriadosCal(ano) {
  const mapa = {};
  if (CFG.feriados !== "BR") {
    feriadosDoPais(CFG.feriados, ano).forEach((x) => {
      const k = `${x.mes}-${x.dia}`;
      mapa[k] = mapa[k] ? { nome: `${mapa[k].nome} / ${x.nome}`, tipo: mapa[k].tipo === "f" || x.tipo === "f" ? "f" : "d" } : { nome: x.nome, tipo: x.tipo };
    });
    return mapa;
  }
  const add = (mes, dia, nome, tipo) => {
    const k = `${mes}-${dia}`;
    if (mapa[k]) { mapa[k] = { nome: `${mapa[k].nome} / ${nome}`, tipo: mapa[k].tipo === "f" || tipo === "f" ? "f" : "d" }; } else mapa[k] = { nome, tipo };
  };
  const rel = (n, nome, tipo) => { const d = new Date(pascoa(ano)); d.setDate(d.getDate() + n); add(d.getMonth(), d.getDate(), nome, tipo); };
  const enesimo = (mes, dow, n) => { const d0 = new Date(ano, mes, 1); return 1 + ((7 + dow - d0.getDay()) % 7) + 7 * (n - 1); };
  add(0, 1, tl("Confraternização Universal"), "f");
  rel(-48, tl("Carnaval"), "f"); rel(-47, tl("Carnaval"), "f"); rel(-46, tl("Quarta-feira de Cinzas"), "d");
  add(2, 8, tl("Dia Internacional da Mulher"), "d");
  rel(-2, tl("Sexta-feira Santa"), "f"); rel(0, tl("Páscoa"), "f");
  add(3, 19, tl("Dia dos Povos Indígenas"), "d"); add(3, 21, tl("Tiradentes"), "f");
  add(4, 1, tl("Dia do Trabalho"), "f"); add(4, enesimo(4, 0, 2), tl("Dia das Mães"), "d");
  rel(60, tl("Corpus Christi"), "f");
  add(5, 12, tl("Dia dos Namorados"), "d");
  add(7, enesimo(7, 0, 2), tl("Dia dos Pais"), "d");
  add(8, 7, tl("Independência do Brasil"), "f");
  add(9, 12, "N. Sra. Aparecida", "f"); add(9, 12, tl("Dia das Crianças"), "d"); add(9, 15, tl("Dia do Professor"), "d");
  add(10, 2, tl("Finados"), "f"); add(10, 15, tl("Proclamação da República"), "f"); add(10, 20, tl("Consciência Negra"), "f");
  add(11, 24, tl("Véspera de Natal"), "d"); add(11, 25, tl("Natal"), "f"); add(11, 31, tl("Réveillon"), "d");
  return mapa;
}
export function feriadosDoMesCal(ano, mes) {
  return Object.entries(feriadosCal(ano)).map(([k, v]) => { const [m, d] = k.split("-").map(Number); return { m, d, n: v.nome, tipo: v.tipo }; }).filter((x) => x.m === mes).sort((a, b) => a.d - b.d);
}
