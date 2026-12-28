// Passatempos: gerador de Sudoku (4×4, 6×6 e 9×9, 5 níveis, solução única) e de Caça-palavras.
// Tudo é sorteado no navegador a partir de uma semente: "Gerar novos" só troca a semente.
import { TEMAS_CACA, TODOS_TEMAS, normalizar } from "./palavrasCaca.js";
import { tl } from "../i18n";

/* ---------- aleatório com semente ---------- */
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export const novaSemente = () => Math.floor(Math.random() * 4294967295);
const embaralhar = (arr, rng) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Sudoku ---------- */
export const NIVEIS_SUDOKU = { iniciante: tl("Iniciante"), facil: tl("Fácil"), medio: tl("Médio"), dificil: tl("Difícil"), especialista: tl("Especialista") };
export const ORDEM_NIVEIS = Object.keys(NIVEIS_SUDOKU);
export const TAMANHOS_SUDOKU = { 4: "4 × 4 (crianças)", 6: "6 × 6 (fácil de começar)", 9: "9 × 9 (clássico)" };
const CAIXA = { 4: [2, 2], 6: [2, 3], 9: [3, 3] }; // [altura, largura] da caixa
// pistas alvo por tamanho e nível
const PISTAS = {
  4: { iniciante: 11, facil: 9, medio: 7, dificil: 6, especialista: 5 },
  6: { iniciante: 26, facil: 21, medio: 17, dificil: 14, especialista: 12 },
  9: { iniciante: 50, facil: 41, medio: 34, dificil: 29, especialista: 24 },
};
export const caixaSudoku = (n) => CAIXA[n];

function prepara(n) {
  const [bh, bw] = CAIXA[n];
  const cx = (i) => Math.floor(i / n / bh) * bh + 0 + 0; // não usado
  const caixaDe = new Int8Array(n * n);
  for (let r = 0; r < n; r += 1) for (let c = 0; c < n; c += 1) caixaDe[r * n + c] = Math.floor(r / bh) * (n / bw) + Math.floor(c / bw);
  return { n, bh, bw, caixaDe, cx };
}

// Conta soluções (até `limite`). Se `rng` for dado, escolhe os candidatos em ordem aleatória e guarda a 1ª solução em `saida`.
function resolver(g, P, limite, rng, saida) {
  const { n, caixaDe } = P;
  const lin = new Int32Array(n), col = new Int32Array(n), cai = new Int32Array(n);
  const grade = Int8Array.from(g);
  for (let i = 0; i < n * n; i += 1) if (grade[i]) { const b = 1 << grade[i]; lin[(i / n) | 0] |= b; col[i % n] |= b; cai[caixaDe[i]] |= b; }
  const todos = ((1 << (n + 1)) - 1) & ~1;
  let achadas = 0;
  const busca = () => {
    let melhor = -1, melhorMask = 0, melhorQtd = 99;
    for (let i = 0; i < n * n; i += 1) {
      if (grade[i]) continue;
      const m = todos & ~(lin[(i / n) | 0] | col[i % n] | cai[caixaDe[i]]);
      let q = 0, x = m; while (x) { x &= x - 1; q += 1; }
      if (q < melhorQtd) { melhorQtd = q; melhor = i; melhorMask = m; if (q <= 1) break; }
    }
    if (melhor < 0) { achadas += 1; if (saida && achadas === 1) saida.set(grade); return achadas >= limite; }
    if (melhorQtd === 0) return false;
    let digs = []; for (let d = 1; d <= n; d += 1) if (melhorMask & (1 << d)) digs.push(d);
    if (rng) digs = embaralhar(digs, rng);
    const r = (melhor / n) | 0, c = melhor % n, b = caixaDe[melhor];
    for (const d of digs) {
      const bit = 1 << d;
      grade[melhor] = d; lin[r] |= bit; col[c] |= bit; cai[b] |= bit;
      const fim = busca();
      grade[melhor] = 0; lin[r] &= ~bit; col[c] &= ~bit; cai[b] &= ~bit;
      if (fim) return true;
    }
    return false;
  };
  busca();
  return achadas;
}

// Resolve só com "único possível" e "único lugar" (sem chute). Serve para limitar a dificuldade dos níveis fáceis.
function soSingles(g, P) {
  const { n, caixaDe, bh, bw } = P;
  const grade = Int8Array.from(g);
  const cand = (i) => {
    let m = 0;
    const r = (i / n) | 0, c = i % n;
    for (let k = 0; k < n; k += 1) { m |= 1 << grade[r * n + k]; m |= 1 << grade[k * n + c]; }
    const br = Math.floor(r / bh) * bh, bc = Math.floor(c / bw) * bw;
    for (let a = 0; a < bh; a += 1) for (let b = 0; b < bw; b += 1) m |= 1 << grade[(br + a) * n + bc + b];
    return ((1 << (n + 1)) - 1) & ~1 & ~m;
  };
  let mudou = true;
  while (mudou) {
    mudou = false;
    const cs = new Array(n * n).fill(0);
    for (let i = 0; i < n * n; i += 1) if (!grade[i]) cs[i] = cand(i);
    for (let i = 0; i < n * n; i += 1) {
      if (grade[i]) continue;
      const m = cs[i];
      if (m && (m & (m - 1)) === 0) { grade[i] = 31 - Math.clz32(m); mudou = true; return soSingles(grade, P); }
    }
    const unidades = [];
    for (let r = 0; r < n; r += 1) unidades.push(Array.from({ length: n }, (_, c) => r * n + c));
    for (let c = 0; c < n; c += 1) unidades.push(Array.from({ length: n }, (_, r) => r * n + c));
    for (let b = 0; b < n; b += 1) unidades.push([...Array(n * n).keys()].filter((i) => caixaDe[i] === b));
    for (const u of unidades) {
      for (let d = 1; d <= n; d += 1) {
        const lugares = u.filter((i) => !grade[i] && (cs[i] & (1 << d)));
        const ja = u.some((i) => grade[i] === d);
        if (!ja && lugares.length === 1) { grade[lugares[0]] = d; return soSingles(grade, P); }
      }
    }
  }
  return grade.every(Boolean);
}

export function gerarSudoku(n, nivel, seed) {
  const P = prepara(n);
  const rng = mulberry32(seed);
  const vazio = new Int8Array(n * n);
  const sol = new Int8Array(n * n);
  resolver(vazio, P, 1, rng, sol);
  const alvo = PISTAS[n][nivel];
  const exigeSingles = nivel === "iniciante" || nivel === "facil" || (nivel === "medio" && n === 9);
  const g = Int8Array.from(sol);
  // remoção simétrica (par oposto) para ficar bonito; testa unicidade a cada retirada
  const ordem = embaralhar([...Array(n * n).keys()], rng);
  let pistas = n * n;
  for (const i of ordem) {
    if (pistas <= alvo) break;
    if (!g[i]) continue;
    const j = n * n - 1 - i;
    const salvo = [g[i], g[j]];
    const par = j !== i && g[j] && pistas - 2 >= alvo;
    g[i] = 0; if (par) g[j] = 0;
    const ok = resolver(g, P, 2) === 1 && (!exigeSingles || soSingles(g, P));
    if (ok) pistas -= par ? 2 : 1;
    else { g[i] = salvo[0]; if (par) g[j] = salvo[1]; }
  }
  return { n, nivel, seed, grade: Array.from(g), solucao: Array.from(sol), pistas: g.reduce((a, v) => a + (v ? 1 : 0), 0) };
}

/* ---------- Caça-palavras ---------- */
export const NIVEIS_CACA = { facil: tl("Fácil (→ e ↓)"), medio: tl("Médio (+ diagonais)"), dificil: tl("Difícil (todas as direções)") };
const DIRS = {
  facil: [[0, 1], [1, 0]],
  medio: [[0, 1], [1, 0], [1, 1], [-1, 1]],
  dificil: [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]],
};
export const TAM_PADRAO_CACA = { facil: 10, medio: 14, dificil: 16 };
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const PESOS = "AAAAAAEEEEEIIIIOOOOUUBCCDDFGHJLLMMNNPPQRRSSTTVXZ";

export function gerarCaca({ palavras, n, nivel, seed }) {
  const rng = mulberry32(seed);
  const dirs = DIRS[nivel];
  const grade = Array.from({ length: n }, () => Array(n).fill(""));
  const lista = palavras.map((p) => ({ exibir: p, chave: normalizar(p) })).filter((w) => w.chave.length >= 3 && w.chave.length <= n);
  lista.sort((a, b) => b.chave.length - a.chave.length);
  const pos = [], falhou = [];
  for (const w of lista) {
    let ok = false;
    for (let t = 0; t < 400 && !ok; t += 1) {
      const [dr, dc] = dirs[Math.floor(rng() * dirs.length)];
      const r0 = Math.floor(rng() * n), c0 = Math.floor(rng() * n);
      const r1 = r0 + dr * (w.chave.length - 1), c1 = c0 + dc * (w.chave.length - 1);
      if (r1 < 0 || r1 >= n || c1 < 0 || c1 >= n) continue;
      let cabe = true;
      for (let k = 0; k < w.chave.length; k += 1) { const x = grade[r0 + dr * k][c0 + dc * k]; if (x && x !== w.chave[k]) { cabe = false; break; } }
      if (!cabe) continue;
      for (let k = 0; k < w.chave.length; k += 1) grade[r0 + dr * k][c0 + dc * k] = w.chave[k];
      pos.push({ exibir: w.exibir, chave: w.chave, r: r0, c: c0, dr, dc }); ok = true;
    }
    if (!ok) falhou.push(w.exibir);
  }
  const letras = lista.map((w) => w.chave).join("") || ABC;
  for (let r = 0; r < n; r += 1) for (let c = 0; c < n; c += 1) if (!grade[r][c]) grade[r][c] = rng() < 0.5 ? letras[Math.floor(rng() * letras.length)] : PESOS[Math.floor(rng() * PESOS.length)];
  return { n, nivel, seed, grade, pos, falhou };
}

export function sortearPalavras(temaId, qtd, extras, seed) {
  const rng = mulberry32(seed ^ 0x9e3779b9);
  const tema = TODOS_TEMAS.find((t) => t.id === temaId) || TEMAS_CACA[0];
  const meus = extras.filter(Boolean);
  const base = embaralhar(tema.palavras, rng).slice(0, Math.max(0, qtd - meus.length));
  return [...meus, ...base];
}
export { TEMAS_CACA, TODOS_TEMAS };
