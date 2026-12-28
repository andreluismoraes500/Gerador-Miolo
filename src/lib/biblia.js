import { tl } from "../i18n";
// Livros da Bíblia (protestante: 66; católica: 73), abreviações, capítulos e grupos.
// Usado pelas etiquetas (abas da Bíblia) e pelo miolo "Bíblia: estudo e leitura".

export const GRUPOS_BIBLIA = [
  { id: "pent", curto: tl("Pentateuco"), nome: tl("Pentateuco"), t: "AT", cor: "#c0553b" },
  { id: "hist", curto: tl("Históricos"), nome: tl("Livros históricos"), t: "AT", cor: "#d98a2b" },
  { id: "poet", curto: tl("Poéticos"), nome: tl("Poéticos e sapienciais"), t: "AT", cor: "#3f9a76" },
  { id: "prof1", curto: tl("Profetas Maiores"), nome: tl("Profetas maiores"), t: "AT", cor: "#2f7fc1" },
  { id: "prof2", curto: tl("Profetas Menores"), nome: tl("Profetas menores"), t: "AT", cor: "#7a5cc4" },
  { id: "evan", curto: tl("Evangelhos"), nome: tl("Evangelhos"), t: "NT", cor: "#c9384f" },
  { id: "atos", curto: tl("Atos"), nome: tl("Atos dos Apóstolos"), t: "NT", cor: "#e08a3c" },
  { id: "paulo", curto: tl("Cartas de Paulo"), nome: tl("Cartas de Paulo"), t: "NT", cor: "#2c8f8f" },
  { id: "gerais", curto: tl("Cartas Gerais"), nome: tl("Cartas gerais"), t: "NT", cor: "#4a6fc2" },
  { id: "apoc", curto: tl("Apocalipse"), nome: tl("Apocalipse"), t: "NT", cor: "#8e4aa6" },
];
export const grupoBiblia = (id) => GRUPOS_BIBLIA.find((g) => g.id === id);

// [nome, abreviação, capítulos, grupo, deuterocanônico?]
const L = [
  [tl("Gênesis"), "Gn", 50, "pent"], [tl("Êxodo"), "Êx", 40, "pent"], [tl("Levítico"), "Lv", 27, "pent"], [tl("Números"), "Nm", 36, "pent"], [tl("Deuteronômio"), "Dt", 34, "pent"],
  [tl("Josué"), "Js", 24, "hist"], [tl("Juízes"), "Jz", 21, "hist"], [tl("Rute"), "Rt", 4, "hist"], ["1 Samuel", "1Sm", 31, "hist"], ["2 Samuel", "2Sm", 24, "hist"],
  ["1 Reis", "1Rs", 22, "hist"], ["2 Reis", "2Rs", 25, "hist"], [tl("1 Crônicas"), "1Cr", 29, "hist"], [tl("2 Crônicas"), "2Cr", 36, "hist"], [tl("Esdras"), "Ed", 10, "hist"], [tl("Neemias"), "Ne", 13, "hist"],
  [tl("Tobias"), "Tb", 14, "hist", 1], [tl("Judite"), tl("Jdt"), 16, "hist", 1], [tl("Ester"), "Et", 10, "hist"], ["1 Macabeus", "1Mc", 16, "hist", 1], ["2 Macabeus", "2Mc", 15, "hist", 1],
  ["Jó", "Jó", 42, "poet"], [tl("Salmos"), "Sl", 150, "poet"], [tl("Provérbios"), "Pv", 31, "poet"], [tl("Eclesiastes"), "Ec", 12, "poet"], [tl("Cantares"), "Ct", 8, "poet"],
  [tl("Sabedoria"), "Sb", 19, "poet", 1], [tl("Eclesiástico"), tl("Eclo"), 51, "poet", 1],
  [tl("Isaías"), "Is", 66, "prof1"], [tl("Jeremias"), "Jr", 52, "prof1"], [tl("Lamentações"), "Lm", 5, "prof1"], [tl("Baruc"), "Br", 6, "prof1", 1], [tl("Ezequiel"), "Ez", 48, "prof1"], ["Daniel", "Dn", 12, "prof1"],
  [tl("Oseias"), "Os", 14, "prof2"], ["Joel", "Jl", 3, "prof2"], [tl("Amós"), "Am", 9, "prof2"], [tl("Obadias"), "Ob", 1, "prof2"], [tl("Jonas"), "Jn", 4, "prof2"], [tl("Miqueias"), "Mq", 7, "prof2"],
  [tl("Naum"), "Na", 3, "prof2"], [tl("Habacuque"), "Hc", 3, "prof2"], [tl("Sofonias"), "Sf", 3, "prof2"], [tl("Ageu"), "Ag", 2, "prof2"], [tl("Zacarias"), "Zc", 14, "prof2"], ["Malaquias", "Ml", 4, "prof2"],
  [tl("Mateus"), "Mt", 28, "evan"], [tl("Marcos"), "Mc", 16, "evan"], [tl("Lucas"), "Lc", 24, "evan"], [tl("João"), "Jo", 21, "evan"], [tl("Atos"), "At", 28, "atos"],
  [tl("Romanos"), "Rm", 16, "paulo"], [tl("1 Coríntios"), "1Co", 16, "paulo"], [tl("2 Coríntios"), "2Co", 13, "paulo"], [tl("Gálatas"), "Gl", 6, "paulo"], [tl("Efésios"), "Ef", 6, "paulo"],
  [tl("Filipenses"), "Fp", 4, "paulo"], [tl("Colossenses"), "Cl", 4, "paulo"], ["1 Tessalonicenses", "1Ts", 5, "paulo"], ["2 Tessalonicenses", "2Ts", 3, "paulo"],
  [tl("1 Timóteo"), "1Tm", 6, "paulo"], [tl("2 Timóteo"), "2Tm", 4, "paulo"], [tl("Tito"), "Tt", 3, "paulo"], [tl("Filemom"), "Fm", 1, "paulo"],
  [tl("Hebreus"), "Hb", 13, "gerais"], [tl("Tiago"), "Tg", 5, "gerais"], ["1 Pedro", "1Pe", 5, "gerais"], ["2 Pedro", "2Pe", 3, "gerais"], [tl("1 João"), "1Jo", 5, "gerais"],
  [tl("2 João"), "2Jo", 1, "gerais"], [tl("3 João"), "3Jo", 1, "gerais"], [tl("Judas"), "Jd", 1, "gerais"], [tl("Apocalipse"), "Ap", 22, "apoc"],
];

// tradicao: "protestante" (66) | "catolica" (73)
export function livrosBiblia(tradicao = "protestante") {
  const cat = tradicao === "catolica";
  return L.filter((l) => cat || !l[4]).map(([nome, abrev, cap, grupo, deutero]) => {
    let c = cap;
    if (cat && nome === "Daniel") c = 14;
    if (cat && nome === "Joel") c = 4;
    if (cat && nome === "Malaquias") c = 3;
    const g = grupoBiblia(grupo);
    return { nome, abrev, cap: c, grupo, t: g.t, deutero: !!deutero, cor: g.cor };
  });
}
export const totalCapitulos = (tradicao) => livrosBiblia(tradicao).reduce((n, l) => n + l.cap, 0);

// Divide todos os capítulos em `n` blocos de leitura (ex.: 365 dias) e devolve rótulos como "Gn 1–3" ou "Gn 50 – Êx 2".
export function planoLeitura(tradicao, n) {
  const lv = livrosBiblia(tradicao);
  const flat = lv.flatMap((l) => Array.from({ length: l.cap }, (_, i) => ({ l, c: i + 1 })));
  const T = flat.length, out = [];
  for (let i = 0; i < n; i += 1) {
    const a = Math.floor((i * T) / n), b = Math.floor(((i + 1) * T) / n) - 1;
    if (b < a) { out.push("—"); continue; }
    const x = flat[a], y = flat[b];
    if (x.l === y.l) out.push(x.c === y.c ? `${x.l.abrev} ${x.c}` : `${x.l.abrev} ${x.c}–${y.c}`);
    else out.push(`${x.l.abrev} ${x.c} – ${y.l.abrev} ${y.c}`);
  }
  return out;
}
