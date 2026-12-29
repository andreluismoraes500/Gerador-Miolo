// Fotos em lote dos cartazes: sobe várias de uma vez e encaixa cada foto no produto pelo nome do arquivo.
const sem = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export const baseArq = (n) => sem(String(n).replace(/\.[a-z0-9]{2,5}$/i, "")).replace(/[^a-z0-9]+/g, " ").trim();
const tokens = (s) => baseArq(s).split(" ").filter(Boolean);
const tokIgual = (a, b) => a === b || (a.length >= 4 && b.length >= 4 && (a.startsWith(b.slice(0, 4)) && b.startsWith(a.slice(0, 4))));

// pontuação (0–2) de quanto o nome do arquivo combina com o cartaz
function pontos(arq, item, pos) {
  const base = baseArq(arq);
  if (!base) return 0;
  const col = baseArq(item.fotoArq || "");
  if (col && col === base) return 2;
  if (/^\d+$/.test(base)) return Number(base) === pos + 1 ? 1.2 : 0; // "3.jpg" = 3º cartaz
  const nome = baseArq(item.nome);
  if (base === nome) return 1.5;
  const a = tokens(arq), b = tokens(item.nome);
  if (!a.length || !b.length) return 0;
  const noNome = a.filter((t) => b.some((u) => tokIgual(t, u))).length / a.length;
  const noArq = b.filter((u) => a.some((t) => tokIgual(t, u))).length / b.length;
  return Math.max(noNome * (a.length > 1 || a[0].length >= 4 ? 1 : 0.5), noArq * 0.8);
}

// devolve { [idItem]: idFoto } só para quem ainda não tem foto
export function combinar(fotosNovas, itens, jaTem) {
  const pares = [];
  fotosNovas.forEach((f) => itens.forEach((it, p) => { if (!jaTem(it.id)) { const s = pontos(f.nome, it, p); if (s >= 0.6) pares.push([s, f.id, it.id]); } }));
  pares.sort((x, y) => y[0] - x[0]);
  const fUsada = new Set(), iUsado = new Set(), r = {};
  for (const [, f, i] of pares) { if (fUsada.has(f) || iUsado.has(i)) continue; fUsada.add(f); iUsado.add(i); r[i] = f; }
  return r;
}
export const ordemNatural = (a, b) => String(a.nome).localeCompare(String(b.nome), undefined, { numeric: true, sensitivity: "base" });
