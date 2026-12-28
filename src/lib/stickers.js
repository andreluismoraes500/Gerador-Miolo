import { criarStore } from "./storeSimples";

export const stickersDados = criarStore("stickers-dados", { itens: [] });
// Estado de tela (não persiste): editando, sticker "armado" da paleta, selecionado.
export const stickersUi = criarStore("stickers-ui", { editando: false, armado: null, sel: null }, false);

let n = 0;
const novoId = () => `st-${Date.now().toString(36)}-${(n += 1)}`;

export const EMOJIS = [
  "⭐", "🌟", "✨", "❤️", "💛", "💙", "💜", "🧡", "🌸", "🌼", "🌷", "🌻", "🍀", "🌿", "🍃", "🌈",
  "☀️", "🌙", "☁️", "⚡", "🔥", "💧", "🎵", "🎶", "🎨", "✏️", "📌", "📎", "📚", "📝", "✅", "❗",
  "🎀", "🎁", "🎈", "🎉", "🦋", "🐱", "🐶", "🐝", "🐞", "🍓", "🍒", "🍋", "🍰", "☕", "🍵", "🧁",
  "💡", "🔔", "🏆", "💪", "🙏", "😊", "😍", "🥰", "🤩", "😴", "💤", "📅", "⏰", "💰", "✈️", "🏠",
];

export const WASHI = ["#f9a8d4", "#fcd34d", "#86efac", "#93c5fd", "#c4b5fd", "#fdba74", "#fca5a5", "#5eead4"];

// Mantém o centro do sticker dentro da página (0–100 %): fora disso ele some sob o corte e não dá mais para pegar.
export const limitar = (n) => Math.min(100, Math.max(0, Number.isFinite(n) ? n : 50));

export function adicionar(parcial) {
  const item = { id: novoId(), pagina: 0, x: 50, y: 50, tam: 14, rot: 0, tipo: "emoji", v: "⭐", ...parcial };
  item.x = limitar(item.x);
  item.y = limitar(item.y);
  stickersDados.set({ itens: [...stickersDados.get().itens, item] });
  return item.id;
}

export function atualizar(id, parcial) {
  const p = { ...parcial };
  if ("x" in p) p.x = limitar(p.x);
  if ("y" in p) p.y = limitar(p.y);
  stickersDados.set({ itens: stickersDados.get().itens.map((i) => (i.id === id ? { ...i, ...p } : i)) });
}

// Ordem de empilhamento: o último da lista fica por cima.
export function trazerParaFrente(id) {
  const l = stickersDados.get().itens, it = l.find((i) => i.id === id);
  if (it) stickersDados.set({ itens: [...l.filter((i) => i.id !== id), it] });
}
export function enviarParaTras(id) {
  const l = stickersDados.get().itens, it = l.find((i) => i.id === id);
  if (it) stickersDados.set({ itens: [it, ...l.filter((i) => i.id !== id)] });
}

export function remover(id) {
  stickersDados.set({ itens: stickersDados.get().itens.filter((i) => i.id !== id) });
  if (stickersUi.get().sel === id) stickersUi.set({ sel: null });
}

// Cada ferramenta tem o seu escopo: stickers do Numerar PDF não aparecem (nem contam) no miolo, e vice-versa.
export const escopoDe = (pagina) => (typeof pagina === "number" ? "miolo" : (/^(num|pdf|tal|emb|capa)/.exec(String(pagina)) || [, "outro"])[1]);

export function limparTudo(escopo) {
  stickersDados.set({ itens: escopo ? stickersDados.get().itens.filter((i) => escopoDe(i.pagina) !== escopo) : [] });
  stickersUi.set({ sel: null });
}

// Copia o sticker para todas as páginas (útil para bordas, fitas e marcas).
export function repetirEmTodas(id, totalPaginas, prefixo = "") {
  const base = stickersDados.get().itens.find((i) => i.id === id);
  if (!base) return;
  const extras = [];
  const chaves = Array.isArray(totalPaginas) ? totalPaginas : Array.from({ length: totalPaginas }, (_, p) => (prefixo ? `${prefixo}${p}` : p));
  for (const chave of chaves) {
    if (chave === base.pagina) continue;
    extras.push({ ...base, id: novoId(), pagina: chave });
  }
  stickersDados.set({ itens: [...stickersDados.get().itens, ...extras] });
}

// Página do outro lado da folha (0↔1, 2↔3…). Aceita chaves como "pdf-3" ou "capa1".
export function paginaPar(pagina) {
  if (typeof pagina === "number") return pagina % 2 === 0 ? pagina + 1 : pagina - 1;
  const m = /^(.*?)(\d+)$/.exec(String(pagina));
  if (!m) return null;
  const n = Number(m[2]);
  return `${m[1]}${n % 2 === 0 ? n + 1 : n - 1}`;
}

// Copia stickers (um ou todos de uma página) para o outro lado da folha.
// espelhar: inverte a posição horizontal, assim a borda externa e a margem de encadernação continuam coerentes.
export function copiarParaVerso(ids, espelhar = true) {
  const lista = stickersDados.get().itens.filter((i) => (Array.isArray(ids) ? ids.includes(i.id) : i.id === ids));
  const novos = [];
  for (const base of lista) {
    const par = paginaPar(base.pagina);
    if (par === null || par < 0) continue;
    novos.push({ ...base, id: novoId(), pagina: par, x: espelhar ? 100 - base.x : base.x });
  }
  if (novos.length) stickersDados.set({ itens: [...stickersDados.get().itens, ...novos] });
  return novos.length;
}
