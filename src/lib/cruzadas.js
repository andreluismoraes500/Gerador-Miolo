// Gerador de palavras cruzadas: encaixa as palavras cruzando letras, sem encostar palavras paralelas.
import { mulberry32 } from "./passatempos.js";
import { normalizar } from "./palavrasCaca.js";

const S = 44; // tabuleiro de trabalho (depois é recortado)
const embaralhar = (arr, rng) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function tentar(itens, max, rng) {
  const g = Array.from({ length: S }, () => Array(S).fill(""));
  const dir = Array.from({ length: S }, () => Array(S).fill(0)); // bit 1 = horizontal, 2 = vertical
  const postas = [];
  let r0 = S, r1 = 0, c0 = S, c1 = 0;

  const valido = (w, r, c, h) => {
    const dr = h ? 0 : 1, dc = h ? 1 : 0, L = w.chave.length;
    const er = r + dr * L, ec = c + dc * L;
    if (r < 1 || c < 1 || er > S - 1 || ec > S - 1 || r + (h ? 0 : L - 1) > S - 2 || c + (h ? L - 1 : 0) > S - 2) return -1;
    if (g[r - dr][c - dc] || g[er][ec]) return -1;
    let cruz = 0;
    for (let i = 0; i < L; i += 1) {
      const rr = r + dr * i, cc = c + dc * i, x = g[rr][cc];
      if (x) {
        if (x !== w.chave[i] || (dir[rr][cc] & (h ? 1 : 2))) return -1;
        cruz += 1;
      } else if (g[rr + dc][cc + dr] || g[rr - dc][cc - dr]) return -1;
    }
    return cruz;
  };
  const por = (w, r, c, h) => {
    const dr = h ? 0 : 1, dc = h ? 1 : 0;
    for (let i = 0; i < w.chave.length; i += 1) { const rr = r + dr * i, cc = c + dc * i; g[rr][cc] = w.chave[i]; dir[rr][cc] |= h ? 1 : 2; }
    r0 = Math.min(r0, r); c0 = Math.min(c0, c); r1 = Math.max(r1, r + dr * (w.chave.length - 1)); c1 = Math.max(c1, c + dc * (w.chave.length - 1));
    postas.push({ ...w, r, c, h });
  };

  const fila = embaralhar(itens, rng).sort((a, b) => b.chave.length - a.chave.length + (rng() - 0.5) * 3);
  const primeira = fila.shift();
  por(primeira, Math.floor(S / 2), Math.floor((S - primeira.chave.length) / 2), true);
  for (let passo = 0; passo < 3 && fila.length && postas.length < max; passo += 1) {
    for (let k = 0; k < fila.length && postas.length < max; k += 1) {
      const w = fila[k];
      let melhor = null, melhorPts = -1e9;
      for (let r = r0 - w.chave.length; r <= r1 + 1; r += 1) {
        for (let c = c0 - w.chave.length; c <= c1 + 1; c += 1) {
          for (const h of [true, false]) {
            const cruz = valido(w, r, c, h);
            if (cruz < 1) continue;
            const R0 = Math.min(r0, r), R1 = Math.max(r1, r + (h ? 0 : w.chave.length - 1)), C0 = Math.min(c0, c), C1 = Math.max(c1, c + (h ? w.chave.length - 1 : 0));
            const alt = R1 - R0 + 1, lar = C1 - C0 + 1;
            const pts = cruz * 6 - Math.max(alt, lar) * 2 - Math.abs(alt - lar) + rng() * 3;
            if (pts > melhorPts) { melhorPts = pts; melhor = [r, c, h]; }
          }
        }
      }
      if (melhor) { por(w, melhor[0], melhor[1], melhor[2]); fila.splice(k, 1); k -= 1; }
    }
  }
  const alt = r1 - r0 + 1, lar = c1 - c0 + 1;
  return { g, postas, r0, c0, alt, lar };
}

// itens: [{ exibir, dica }] — devolve a grade recortada, as palavras numeradas e o que não coube.
export function gerarCruzada({ itens, seed, max = 14 }) {
  const lista = [], vistos = new Set();
  itens.forEach((it) => {
    const chave = normalizar(it.exibir);
    if (chave.length < 3 || chave.length > 14 || vistos.has(chave)) return;
    vistos.add(chave); lista.push({ ...it, chave });
  });
  const rng = mulberry32(seed ^ 0x51ed270b);
  const candidatas = embaralhar(lista, rng).slice(0, Math.ceil(max * 2.2));
  let melhor = null, melhorPts = -1;
  for (let t = 0; t < 40; t += 1) {
    const r = tentar(candidatas, max, rng);
    const pts = r.postas.length * 1000 - Math.max(r.alt, r.lar) * 10 - r.alt * r.lar * 0.1;
    if (pts > melhorPts) { melhorPts = pts; melhor = r; }
    if (r.postas.length >= max && t > 8) break;
  }
  const { g, postas, r0, c0, alt, lar } = melhor;
  const grade = Array.from({ length: alt }, (_, r) => Array.from({ length: lar }, (_, c) => g[r0 + r][c0 + c]));
  const palavras = postas.map((p) => ({ exibir: p.exibir, dica: p.dica || "", resp: p.chave, r: p.r - r0, c: p.c - c0, dir: p.h ? "H" : "V" }));
  // numeração: da esquerda para a direita, de cima para baixo
  const nums = new Map(); let n = 0;
  palavras.slice().sort((a, b) => a.r - b.r || a.c - b.c).forEach((p) => { const k = `${p.r},${p.c}`; if (!nums.has(k)) { n += 1; nums.set(k, n); } p.num = nums.get(k); });
  return { linhas: alt, colunas: lar, grade, palavras, numeros: nums, sobrou: lista.length - palavras.length };
}
