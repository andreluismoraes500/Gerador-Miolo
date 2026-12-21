// Etiquetas escolares: modelos prontos (layout + paleta + padrão + forma + tamanho), dados do aluno
// e cálculo da folha com várias etiquetas por página.
import { criarStore } from "./storeSimples";
import { PAPEIS } from "./cartaoVisita";
import { FONTES_TODAS } from "./fontes";

export const FONTES_ET = FONTES_TODAS.map(([v, n, peso]) => [v, n, peso]);
export const pesoFonteEt = (f) => (FONTES_ET.find((x) => x[0] === f) || [0, 0, 700])[2];

export const LAYOUTS_ET = {
  caixa: "Caixa com faixa (matéria no topo)",
  lateral: "Bloco lateral com ícone",
  centro: "Centralizada com moldura",
  topo: "Faixa grande com o nome",
  campos: "Campos: Nome / Matéria / Série",
  exlibris: "Este livro pertence a…",
  marcador: "Marcador vertical",
  mini: "Mini (lápis, canetas)",
  selo: "Selo redondo",
};

export const FORMAS_ET = { ret: "Retângulo", arred: "Cantos arredondados", pilula: "Pílula", redonda: "Redonda / oval" };

export const PADROES_ET = {
  liso: "Liso", bolinhas: "Bolinhas", listras: "Listras", xadrez: "Xadrez", quadriculado: "Quadriculado",
  diagonal: "Diagonais", raios: "Raios de sol", arcoiris: "Faixas coloridas",
};

// paleta: c1 (principal), c2 (apoio), fundo, texto
export const PALETAS_ET = [
  { id: "oceano", nome: "Oceano", c1: "#1f5fbf", c2: "#f6b73c", fundo: "#ffffff", texto: "#14284b" },
  { id: "ceu", nome: "Céu", c1: "#2aa7df", c2: "#ffd166", fundo: "#eaf7ff", texto: "#10405c" },
  { id: "menta", nome: "Menta", c1: "#1f9d82", c2: "#ff9fb2", fundo: "#effaf6", texto: "#0f4a3d" },
  { id: "rosa", nome: "Rosa algodão", c1: "#e35d8f", c2: "#ffd0e0", fundo: "#fff3f8", texto: "#6a1f3d" },
  { id: "uva", nome: "Uva", c1: "#7b4fc4", c2: "#f3c4ff", fundo: "#f7f2ff", texto: "#34195e" },
  { id: "coral", nome: "Coral", c1: "#f06a4d", c2: "#ffd36b", fundo: "#fff5ee", texto: "#6b2414" },
  { id: "limao", nome: "Limão", c1: "#e6a800", c2: "#3aa655", fundo: "#fffbe6", texto: "#4a3a00" },
  { id: "floresta", nome: "Floresta", c1: "#2f7d4f", c2: "#f2c14e", fundo: "#f1f8ee", texto: "#173d27" },
  { id: "terra", nome: "Terra", c1: "#a8642f", c2: "#f0cf9a", fundo: "#fcf5ea", texto: "#4a2810" },
  { id: "grafite", nome: "Grafite", c1: "#37424f", c2: "#c9a24b", fundo: "#ffffff", texto: "#1b222b" },
  { id: "arcoiris", nome: "Arco-íris", c1: "#7b4fc4", c2: "#f9a825", fundo: "#ffffff", texto: "#2b2350" },
  { id: "sorvete", nome: "Sorvete", c1: "#ff7aa8", c2: "#7fd8e8", fundo: "#fffaf0", texto: "#5a2a44" },
];
export const paleta = (id) => PALETAS_ET.find((p) => p.id === id) || PALETAS_ET[0];

export const EMOJIS_ET = ["", "✏️", "📚", "🎒", "⭐", "🚀", "🦄", "🌈", "🌸", "🦋", "⚽", "🎨", "🎵", "🔬", "🌎", "🔢", "📖", "🦖", "🐥", "🐱", "🐶", "🦊", "🐼", "🍎", "🌞", "🌙", "🚗", "👑", "💡", "🏆"];

export const TAMANHOS_ET = [
  ["Mini 40 × 10 mm (lápis)", 40, 10], ["Lápis 50 × 12 mm", 50, 12], ["Pequena 50 × 20 mm", 50, 20], ["Pequena 60 × 30 mm", 60, 30],
  ["Média 70 × 40 mm", 70, 40], ["Caderno 85 × 50 mm", 85, 50], ["Grande 90 × 55 mm", 90, 55], ["Capa 100 × 40 mm", 100, 40],
  ["Crachá 90 × 60 mm", 90, 60], ["Redonda 35 mm", 35, 35], ["Redonda 40 mm", 40, 40], ["Redonda 50 mm", 50, 50],
  ["Oval 50 × 35 mm", 50, 35], ["Marcador 40 × 100 mm", 40, 100], ["Marcador 35 × 90 mm", 35, 90],
];

const M = (id, nome, grupo, layout, pal, padrao, forma, w, h, fonte, emoji, extra = {}) => ({ id, nome, grupo, layout, pal, padrao, forma, w, h, fonte, emoji, ...extra });
const F = (n) => FONTES_ET.find((f) => f[1] === n)?.[0] || FONTES_ET[0][0];

export const GRUPOS_MODELOS = ["Caderno e livro", "Lápis e pequenas", "Redondas", "Marcador e crachá", "Por matéria"];

export const MODELOS_ET = [
  M("classica", "Clássica azul", "Caderno e livro", "caixa", "oceano", "liso", "arred", 70, 40, F("Montserrat"), "✏️", { materia: "Matemática" }),
  M("bolinhas-rosa", "Bolinhas rosa", "Caderno e livro", "caixa", "rosa", "bolinhas", "arred", 70, 40, F("Fredoka"), "🌸", { materia: "Português" }),
  M("foguete", "Foguete", "Caderno e livro", "lateral", "ceu", "liso", "arred", 70, 40, F("Baloo 2"), "🚀"),
  M("unicornio", "Unicórnio", "Caderno e livro", "lateral", "uva", "bolinhas", "arred", 70, 40, F("Pacifico"), "🦄"),
  M("floral", "Floral", "Caderno e livro", "centro", "menta", "liso", "arred", 70, 40, F("Dancing Script"), "🌸"),
  M("topo-coral", "Faixa coral", "Caderno e livro", "topo", "coral", "listras", "arred", 70, 40, F("Lilita One"), "⭐"),
  M("futebol", "Futebol", "Caderno e livro", "topo", "floresta", "listras", "ret", 70, 40, F("Bangers"), "⚽"),
  M("campos", "Campos escola", "Caderno e livro", "campos", "oceano", "quadriculado", "arred", 85, 50, F("Patrick Hand"), "📚"),
  M("campos-infantil", "Campos infantil", "Caderno e livro", "campos", "limao", "bolinhas", "arred", 85, 50, F("Gochi Hand"), "🐥"),
  M("exlibris", "Ex-libris clássico", "Caderno e livro", "exlibris", "grafite", "liso", "ret", 90, 55, F("Dancing Script"), "📚"),
  M("exlibris-magico", "Ex-libris encantado", "Caderno e livro", "exlibris", "uva", "xadrez", "arred", 90, 55, F("Pacifico"), "🦋"),
  M("quadriculado", "Caderno quadriculado", "Caderno e livro", "centro", "ceu", "quadriculado", "ret", 70, 40, F("Kalam"), "✏️"),
  M("lancheira", "Lancheira", "Caderno e livro", "caixa", "menta", "bolinhas", "arred", 60, 30, F("Quicksand"), "🍎"),
  M("capa-grafite", "Pasta / gaveta", "Caderno e livro", "lateral", "grafite", "diagonal", "ret", 100, 40, F("Poppins"), "🎒"),

  M("lapis-coral", "Lápis coral", "Lápis e pequenas", "mini", "coral", "liso", "pilula", 50, 12, F("Fredoka"), "✏️"),
  M("lapis-arco", "Lápis arco-íris", "Lápis e pequenas", "mini", "arcoiris", "arcoiris", "pilula", 50, 12, F("Baloo 2"), "🌈"),
  M("mini-estrela", "Mini estrela", "Lápis e pequenas", "mini", "limao", "liso", "pilula", 40, 10, F("Nunito"), "⭐"),
  M("mini-oceano", "Mini oceano", "Lápis e pequenas", "mini", "oceano", "listras", "arred", 50, 12, F("Montserrat"), ""),
  M("uniforme", "Uniforme / roupa", "Lápis e pequenas", "centro", "grafite", "liso", "ret", 50, 20, F("Poppins"), ""),
  M("pequena-rosa", "Pequena sorvete", "Lápis e pequenas", "caixa", "sorvete", "bolinhas", "arred", 50, 20, F("Sniglet"), "🍦"),

  M("selo-azul", "Selo azul", "Redondas", "selo", "oceano", "liso", "redonda", 40, 40, F("Montserrat"), "⭐"),
  M("selo-arco", "Selo arco-íris", "Redondas", "selo", "arcoiris", "raios", "redonda", 40, 40, F("Fredoka"), "🌈"),
  M("selo-menta", "Selo menta (potes)", "Redondas", "selo", "menta", "bolinhas", "redonda", 50, 50, F("Quicksand"), "🍎"),
  M("selo-pequeno", "Selo pequeno", "Redondas", "selo", "coral", "liso", "redonda", 35, 35, F("Lilita One"), ""),
  M("oval-uva", "Oval uva", "Redondas", "selo", "uva", "liso", "redonda", 50, 35, F("Pacifico"), "🦋"),

  M("marcador", "Marcador coral", "Marcador e crachá", "marcador", "coral", "listras", "arred", 40, 100, F("Fredoka"), "🔖"),
  M("marcador-dino", "Marcador dinossauro", "Marcador e crachá", "marcador", "floresta", "diagonal", "arred", 40, 100, F("Bangers"), "🦖"),
  M("marcador-uva", "Marcador encantado", "Marcador e crachá", "marcador", "uva", "bolinhas", "arred", 35, 90, F("Dancing Script"), "👑"),
  M("cracha-sol", "Crachá ensolarado", "Marcador e crachá", "topo", "limao", "raios", "arred", 90, 60, F("Baloo 2"), "🌞"),
  M("cracha-ceu", "Crachá céu", "Marcador e crachá", "lateral", "ceu", "bolinhas", "arred", 90, 60, F("Fredoka"), "🐼"),

  M("mat", "Matemática", "Por matéria", "topo", "oceano", "quadriculado", "arred", 70, 40, F("Montserrat"), "🔢", { materia: "Matemática" }),
  M("port", "Português", "Por matéria", "caixa", "coral", "liso", "arred", 70, 40, F("Poppins"), "📖", { materia: "Português" }),
  M("cien", "Ciências", "Por matéria", "lateral", "floresta", "liso", "arred", 70, 40, F("Nunito"), "🔬", { materia: "Ciências" }),
  M("hist", "História", "Por matéria", "caixa", "terra", "liso", "arred", 70, 40, F("Playfair Display"), "🏛️", { materia: "História" }),
  M("geo", "Geografia", "Por matéria", "lateral", "ceu", "diagonal", "arred", 70, 40, F("Quicksand"), "🌎", { materia: "Geografia" }),
  M("ing", "Inglês", "Por matéria", "topo", "sorvete", "listras", "arred", 70, 40, F("Fredoka"), "💬", { materia: "Inglês" }),
  M("arte", "Artes", "Por matéria", "caixa", "arcoiris", "arcoiris", "arred", 70, 40, F("Lilita One"), "🎨", { materia: "Artes" }),
  M("edf", "Ed. Física", "Por matéria", "topo", "limao", "listras", "arred", 70, 40, F("Bangers"), "⚽", { materia: "Ed. Física" }),
  M("mus", "Música", "Por matéria", "lateral", "uva", "liso", "arred", 70, 40, F("Pacifico"), "🎵", { materia: "Música" }),
];

export const etiquetasCfg = criarStore("etiquetas-cfg", {
  modelo: "classica", layout: "caixa", forma: "arred", w: 70, h: 40, padrao: "liso",
  cor1: "#1f5fbf", cor2: "#f6b73c", fundo: "#ffffff", texto: "#14284b",
  fonte: F("Montserrat"), maiusculas: false, borda: 0.6, emoji: "✏️",
  nomes: "", qtd: 12, nomeVazio: false, escola: "", serie: "", materia: "", rotuloMateria: true,
  pecas: {}, extras: [],
  papel: "a4", margem: 8, espaco: 2, guias: true, orientacao: "auto",
});

export function aplicarModelo(m) {
  const p = paleta(m.pal);
  etiquetasCfg.set({
    modelo: m.id, layout: m.layout, forma: m.forma, w: m.w, h: m.h, padrao: m.padrao,
    cor1: p.c1, cor2: p.c2, fundo: p.fundo, texto: p.texto, fonte: m.fonte, emoji: m.emoji,
    pecas: {},
    ...(m.materia !== undefined ? { materia: m.materia } : {}),
  });
}

export const cfgDoModelo = (m, base = {}) => {
  const p = paleta(m.pal);
  return { ...base, pecas: {}, extras: [], layout: m.layout, forma: m.forma, w: m.w, h: m.h, padrao: m.padrao, cor1: p.c1, cor2: p.c2, fundo: p.fundo, texto: p.texto, fonte: m.fonte, emoji: m.emoji, materia: m.materia ?? "", escola: "Escola Sol Nascente", serie: "5º ano B", maiusculas: false, borda: 0.6, nomeVazio: false };
};

// "Nome | Matéria | Série" por linha; matéria e série são opcionais.
export function listaItens(cfg) {
  const linhas = String(cfg.nomes || "").split("\n").map((s) => s.trim()).filter(Boolean);
  if (!linhas.length) return [{ nome: "Nome do aluno", materia: cfg.materia, serie: cfg.serie, qtd: Math.max(1, cfg.qtd | 0) }];
  return linhas.map((l) => {
    const [nome, mat, ser] = l.split("|").map((s) => s.trim());
    return { nome, materia: mat || cfg.materia, serie: ser || cfg.serie, qtd: Math.max(1, cfg.qtd | 0) };
  });
}

export function layoutFolhaEt(cfg, total) {
  const p = PAPEIS[cfg.papel] || PAPEIS.a4;
  const tenta = (W, H) => {
    const cols = Math.max(0, Math.floor((W - 2 * cfg.margem + cfg.espaco) / (cfg.w + cfg.espaco)));
    const rows = Math.max(0, Math.floor((H - 2 * cfg.margem + cfg.espaco) / (cfg.h + cfg.espaco)));
    return { W, H, cols, rows, n: cols * rows };
  };
  const a = tenta(p.w, p.h), b = tenta(p.h, p.w);
  const g = cfg.orientacao === "retrato" ? a : cfg.orientacao === "paisagem" ? b : (b.n > a.n ? b : a);
  const gw = g.cols * cfg.w + (g.cols - 1) * cfg.espaco, gh = g.rows * cfg.h + (g.rows - 1) * cfg.espaco;
  const x0 = (g.W - gw) / 2, y0 = (g.H - gh) / 2;
  const pos = [];
  for (let r = 0; r < g.rows; r += 1) for (let c = 0; c < g.cols; c += 1) pos.push({ x: x0 + c * (cfg.w + cfg.espaco), y: y0 + r * (cfg.h + cfg.espaco) });
  return { ...g, pos, porFolha: g.n, folhas: g.n ? Math.ceil(total / g.n) : 0 };
}

export function fundoPadrao(padrao, c1, c2, base) {
  const a = `${c1}26`, b = `${c1}18`;
  switch (padrao) {
    case "bolinhas": return { backgroundColor: base, backgroundImage: `radial-gradient(${c1}30 22%, transparent 24%), radial-gradient(${c2}55 18%, transparent 20%)`, backgroundSize: "4.2mm 4.2mm, 4.2mm 4.2mm", backgroundPosition: "0 0, 2.1mm 2.1mm" };
    case "listras": return { backgroundColor: base, backgroundImage: `repeating-linear-gradient(90deg, ${a} 0 2.2mm, transparent 2.2mm 4.4mm)` };
    case "xadrez": return { backgroundColor: base, backgroundImage: `conic-gradient(${a} 25%, transparent 0 50%, ${a} 0 75%, transparent 0)`, backgroundSize: "6mm 6mm" };
    case "quadriculado": return { backgroundColor: base, backgroundImage: `linear-gradient(${c1}30 0.2mm, transparent 0.2mm), linear-gradient(90deg, ${c1}30 0.2mm, transparent 0.2mm)`, backgroundSize: "3.5mm 3.5mm" };
    case "diagonal": return { backgroundColor: base, backgroundImage: `repeating-linear-gradient(135deg, ${a} 0 1.6mm, transparent 1.6mm 4mm)` };
    case "raios": return { backgroundColor: base, backgroundImage: `repeating-conic-gradient(from 0deg at 50% 50%, ${c2}40 0 7.5deg, transparent 7.5deg 15deg)` };
    case "arcoiris": return { backgroundColor: base, backgroundImage: `linear-gradient(180deg, #ff6b6b33 0 16.6%, #ffb84d33 0 33.3%, #ffe45c33 0 50%, #5fd68a33 0 66.6%, #5ab8ff33 0 83.3%, #b58cff33 0)` };
    default: return { backgroundColor: base };
  }
}

// Encaixa o texto na caixa W × H (mm). Tenta 1 linha e, se ficar pequeno, 2 linhas.
export function ajustar(txt, W, H, fator = 0.54, linhasMax = 2) {
  const t = String(txt || "").trim();
  if (!t) return { size: H * 0.6, linhas: [""] };
  const um = Math.min(H / 1.15, W / (t.length * fator));
  if (linhasMax < 2 || !t.includes(" ") || um >= H * 0.5) return { size: Math.max(um, 1.2), linhas: [t] };
  const palavras = t.split(" ");
  let melhor = null;
  for (let i = 1; i < palavras.length; i += 1) {
    const l1 = palavras.slice(0, i).join(" "), l2 = palavras.slice(i).join(" ");
    const mx = Math.max(l1.length, l2.length);
    if (!melhor || mx < melhor.mx) melhor = { l1, l2, mx };
  }
  const dois = Math.min(H / 2.3, W / (melhor.mx * fator));
  return dois > um ? { size: Math.max(dois, 1.2), linhas: [melhor.l1, melhor.l2] } : { size: Math.max(um, 1.2), linhas: [t] };
}

export const PECAS_ET = { nome: "Nome", mat: "Matéria / 1ª linha", sub: "Série e escola", esc: "Escola", rotulo: "Texto “Este livro pertence a”", emoji: "Ícone" };
export const novoIdEt = () => Math.random().toString(36).slice(2, 9);
