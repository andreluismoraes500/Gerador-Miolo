// Livros da Bíblia (protestante: 66; católica: 73), abreviações, capítulos e grupos.
// Usado pelas etiquetas (abas da Bíblia) e pelo miolo "Bíblia: estudo e leitura".

export const GRUPOS_BIBLIA = [
  { id: "pent", curto: "Pentateuco", nome: "Pentateuco", t: "AT", cor: "#c0553b" },
  { id: "hist", curto: "Históricos", nome: "Livros históricos", t: "AT", cor: "#d98a2b" },
  { id: "poet", curto: "Poéticos", nome: "Poéticos e sapienciais", t: "AT", cor: "#3f9a76" },
  { id: "prof1", curto: "Profetas Maiores", nome: "Profetas maiores", t: "AT", cor: "#2f7fc1" },
  { id: "prof2", curto: "Profetas Menores", nome: "Profetas menores", t: "AT", cor: "#7a5cc4" },
  { id: "evan", curto: "Evangelhos", nome: "Evangelhos", t: "NT", cor: "#c9384f" },
  { id: "atos", curto: "Atos", nome: "Atos dos Apóstolos", t: "NT", cor: "#e08a3c" },
  { id: "paulo", curto: "Cartas de Paulo", nome: "Cartas de Paulo", t: "NT", cor: "#2c8f8f" },
  { id: "gerais", curto: "Cartas Gerais", nome: "Cartas gerais", t: "NT", cor: "#4a6fc2" },
  { id: "apoc", curto: "Apocalipse", nome: "Apocalipse", t: "NT", cor: "#8e4aa6" },
];
export const grupoBiblia = (id) => GRUPOS_BIBLIA.find((g) => g.id === id);

// [nome, abreviação, capítulos, grupo, deuterocanônico?]
const L = [
  ["Gênesis", "Gn", 50, "pent"], ["Êxodo", "Êx", 40, "pent"], ["Levítico", "Lv", 27, "pent"], ["Números", "Nm", 36, "pent"], ["Deuteronômio", "Dt", 34, "pent"],
  ["Josué", "Js", 24, "hist"], ["Juízes", "Jz", 21, "hist"], ["Rute", "Rt", 4, "hist"], ["1 Samuel", "1Sm", 31, "hist"], ["2 Samuel", "2Sm", 24, "hist"],
  ["1 Reis", "1Rs", 22, "hist"], ["2 Reis", "2Rs", 25, "hist"], ["1 Crônicas", "1Cr", 29, "hist"], ["2 Crônicas", "2Cr", 36, "hist"], ["Esdras", "Ed", 10, "hist"], ["Neemias", "Ne", 13, "hist"],
  ["Tobias", "Tb", 14, "hist", 1], ["Judite", "Jdt", 16, "hist", 1], ["Ester", "Et", 10, "hist"], ["1 Macabeus", "1Mc", 16, "hist", 1], ["2 Macabeus", "2Mc", 15, "hist", 1],
  ["Jó", "Jó", 42, "poet"], ["Salmos", "Sl", 150, "poet"], ["Provérbios", "Pv", 31, "poet"], ["Eclesiastes", "Ec", 12, "poet"], ["Cantares", "Ct", 8, "poet"],
  ["Sabedoria", "Sb", 19, "poet", 1], ["Eclesiástico", "Eclo", 51, "poet", 1],
  ["Isaías", "Is", 66, "prof1"], ["Jeremias", "Jr", 52, "prof1"], ["Lamentações", "Lm", 5, "prof1"], ["Baruc", "Br", 6, "prof1", 1], ["Ezequiel", "Ez", 48, "prof1"], ["Daniel", "Dn", 12, "prof1"],
  ["Oseias", "Os", 14, "prof2"], ["Joel", "Jl", 3, "prof2"], ["Amós", "Am", 9, "prof2"], ["Obadias", "Ob", 1, "prof2"], ["Jonas", "Jn", 4, "prof2"], ["Miqueias", "Mq", 7, "prof2"],
  ["Naum", "Na", 3, "prof2"], ["Habacuque", "Hc", 3, "prof2"], ["Sofonias", "Sf", 3, "prof2"], ["Ageu", "Ag", 2, "prof2"], ["Zacarias", "Zc", 14, "prof2"], ["Malaquias", "Ml", 4, "prof2"],
  ["Mateus", "Mt", 28, "evan"], ["Marcos", "Mc", 16, "evan"], ["Lucas", "Lc", 24, "evan"], ["João", "Jo", 21, "evan"], ["Atos", "At", 28, "atos"],
  ["Romanos", "Rm", 16, "paulo"], ["1 Coríntios", "1Co", 16, "paulo"], ["2 Coríntios", "2Co", 13, "paulo"], ["Gálatas", "Gl", 6, "paulo"], ["Efésios", "Ef", 6, "paulo"],
  ["Filipenses", "Fp", 4, "paulo"], ["Colossenses", "Cl", 4, "paulo"], ["1 Tessalonicenses", "1Ts", 5, "paulo"], ["2 Tessalonicenses", "2Ts", 3, "paulo"],
  ["1 Timóteo", "1Tm", 6, "paulo"], ["2 Timóteo", "2Tm", 4, "paulo"], ["Tito", "Tt", 3, "paulo"], ["Filemom", "Fm", 1, "paulo"],
  ["Hebreus", "Hb", 13, "gerais"], ["Tiago", "Tg", 5, "gerais"], ["1 Pedro", "1Pe", 5, "gerais"], ["2 Pedro", "2Pe", 3, "gerais"], ["1 João", "1Jo", 5, "gerais"],
  ["2 João", "2Jo", 1, "gerais"], ["3 João", "3Jo", 1, "gerais"], ["Judas", "Jd", 1, "gerais"], ["Apocalipse", "Ap", 22, "apoc"],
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
