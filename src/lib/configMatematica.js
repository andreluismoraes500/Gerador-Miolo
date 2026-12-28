// Matemática por níveis (estilo "treino diário"): cada operação tem uma trilha de níveis,
// do mais simples ao mais difícil. Cada nível tem uma folha de explicação e várias folhas
// de treino geradas na hora (sempre diferentes) + gabarito.
import { criarStore } from "./storeSimples";
import { registrar } from "./niveisMat";
import { tl } from "../i18n";

export const matCfg = criarStore("matematica-cfg", {
  operacao: "n1", de: 1, ate: 3, folhas: 4, explicar: true, capa: true, gabarito: true, seed: 1,
});

// ───── sorteio com semente (mesma configuração = mesmas folhas) ─────
const rng = (seed) => { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, l) => l[Math.floor(r() * l.length)];
const tent = (r, f, n = 300) => { let u = null; for (let i = 0; i < n; i += 1) { u = f(); if (u) return u; } return u; };
const temVaiUm = (a, b) => { let c = 0, x = a, y = b; while (x > 0 || y > 0 || c) { if ((x % 10) + (y % 10) + c >= 10) return true; c = 0; x = Math.floor(x / 10); y = Math.floor(y / 10); } return false; };
const temEmp = (a, b) => { let x = a, y = b; while (y > 0) { if (x % 10 < y % 10) return true; x = Math.floor(x / 10); y = Math.floor(y / 10); } return false; };
export { temVaiUm, temEmp };
const mdc = (a, b) => (b ? mdc(b, a % b) : a);

const soma = (f) => (r) => tent(r, () => { const [a, b] = f(r); return { op: "+", a, b, res: a + b }; });
const somaC = (lo1, hi1, lo2, hi2, vai) => (r) => tent(r, () => { const a = ri(r, lo1, hi1), b = ri(r, lo2, hi2); return temVaiUm(a, b) === vai ? { op: "+", a, b, res: a + b } : null; });
const subC = (lo1, hi1, lo2, hi2, emp) => (r) => tent(r, () => { const a = ri(r, lo1, hi1), b = ri(r, lo2, hi2); return b <= a && temEmp(a, b) === emp ? { op: "−", a, b, res: a - b } : null; });
const sub = (max, minA = 2) => (r) => { const a = ri(r, minA, max), b = ri(r, 1, a - 1); return { op: "−", a, b, res: a - b }; };
const multT = (tabs) => (r) => { const a = pick(r, tabs), b = ri(r, 1, 10); return r() < 0.5 ? { op: "×", a, b, res: a * b } : { op: "×", a: b, b: a, res: a * b }; };
const mult = (lo1, hi1, lo2, hi2) => (r) => { const a = ri(r, lo1, hi1), b = ri(r, lo2, hi2); return { op: "×", a, b, res: a * b }; };
const divT = (divs) => (r) => { const b = pick(r, divs), q = ri(r, 1, 10); return { op: "÷", a: b * q, b, res: q }; };
const divG = (lo, hi, resto, minA, maxA) => (r) => tent(r, () => { const b = ri(r, lo, hi), q = ri(r, Math.ceil(minA / b), Math.floor(maxA / b)), rs = resto ? ri(r, 1, b - 1) : 0, a = b * q + rs; return a >= minA && a <= maxA && q >= 2 ? { op: "÷", a, b, res: q, resto: rs } : null; });

const NOMES = [tl("Ana"), tl("Bia"), tl("Caio"), tl("Davi"), tl("Elisa"), tl("Félix"), tl("Gabi"), tl("Hugo"), tl("Isa"), tl("João"), tl("Lia"), tl("Mateus")];
const ITENS = [["balas", "bala"], ["figurinhas", "figurinha"], ["maçãs", "maçã"], ["livros", "livro"], ["balões", "balão"], ["lápis", "lápis"], ["carrinhos", "carrinho"], ["bolinhas", "bolinha"]];
const problema = (r) => {
  const n = pick(r, NOMES), [it] = pick(r, ITENS), t = ri(r, 0, 3);
  if (t === 0) { const a = ri(r, 5, 40), b = ri(r, 3, 30); return { tipo: "prob", txt: `${n} tinha ${a} ${it} e ganhou mais ${b}. Com quantas ${it} ficou?`, conta: `${a} + ${b}`, res: a + b }; }
  if (t === 1) { const a = ri(r, 20, 90), b = ri(r, 3, a - 1); return { tipo: "prob", txt: `${n} tinha ${a} ${it} e deu ${b} para um amigo. Quantas ${it} sobraram?`, conta: `${a} − ${b}`, res: a - b }; }
  if (t === 2) { const a = ri(r, 2, 9), b = ri(r, 2, 9); return { tipo: "prob", txt: tl("Em cada caixa cabem {0} {1}. Quantas {2} cabem em {3} caixas?", { 0: b, 1: it, 2: it, 3: a }), conta: `${a} × ${b}`, res: a * b }; }
  const b = ri(r, 2, 9), q = ri(r, 2, 9); return { tipo: "prob", txt: `${n} dividiu ${b * q} ${it} igualmente entre ${b} amigos. Quantas ${it} cada um recebeu?`, conta: `${b * q} ÷ ${b}`, res: q };
};

const frac = (r, dmax, lo = 2) => { const d = ri(r, lo, dmax), n = ri(r, 1, d - 1); return { n, d }; };

// fmt: h = linha horizontal · v = conta armada · div = chave · mult = armada com parciais · outros = formatos especiais
export const OPERACOES = {
  adicao: { nome: tl("Adição"), sim: "+", cor: "#2563eb", bg: "#eff6ff", niveis: [
    { nome: tl("Somas até 5"), fmt: "h", qtd: 20, gen: soma((r) => { const s = ri(r, 2, 5), a = ri(r, 1, s - 1); return [a, s - a]; }), ex: { k: "pontos", a: 3, b: 2, op: "+" }, passos: [tl("Conte os pontinhos do primeiro grupo."), tl("Conte os pontinhos do segundo grupo."), tl("Junte tudo e conte de novo: esse é o resultado!")], dica: tl("Use os dedinhos para ajudar a contar.") },
    { nome: tl("Somas até 10"), fmt: "h", qtd: 20, gen: soma((r) => { const s = ri(r, 4, 10), a = ri(r, 1, s - 1); return [a, s - a]; }), ex: { k: "pontos", a: 6, b: 3, op: "+" }, passos: [tl("Comece pelo número maior e guarde-o na cabeça."), tl("Conte para a frente a quantidade do outro número."), tl("O último número que você falou é o resultado.")], dica: tl("6 + 3: comece em 6 e conte 7, 8, 9.") },
    { nome: tl("Somas até 20"), fmt: "h", qtd: 20, gen: soma((r) => { const s = ri(r, 11, 20), a = ri(r, s - 10, 10); return [a, s - a]; }), ex: { k: "dez", a: 8, b: 5 }, passos: [tl("Complete a dezena: 8 precisa de 2 para chegar a 10."), tl("Tire esses 2 do outro número: 5 − 2 = 3."), tl("Agora é só somar 10 + 3 = 13.")], dica: tl("Formar 10 primeiro deixa tudo mais fácil.") },
    { nome: tl("Dezena + unidade"), fmt: "v", qtd: 16, gen: somaC(10, 89, 1, 9, false), ex: { k: "col", a: 34, b: 5, op: "+" }, passos: [tl("Escreva os números alinhados: unidade embaixo de unidade."), "Some as unidades: 4 + 5 = 9.", tl("Abaixe a dezena que ficou sozinha: 3.")], dica: tl("Número maior em cima, sempre alinhado à direita.") },
    { nome: tl("2 dígitos, sem vai-um"), fmt: "v", qtd: 16, gen: somaC(10, 79, 10, 49, false), ex: { k: "col", a: 32, b: 46, op: "+" }, passos: ["Some as unidades: 2 + 6 = 8.", "Some as dezenas: 3 + 4 = 7.", tl("O resultado é 78.")], dica: tl("Comece sempre pelas unidades (a coluna da direita).") },
    { nome: tl("2 dígitos, com vai-um"), fmt: "v", qtd: 16, gen: somaC(12, 89, 12, 89, true), ex: { k: "col", a: 47, b: 25, op: "+" }, passos: [tl("Unidades: 7 + 5 = 12. Escreva 2 e “vai 1” para a dezena."), tl("Dezenas: 4 + 2 = 6, mais o 1 que veio = 7."), tl("O resultado é 72.")], dica: tl("O “vai-um” é uma dezena que sobrou da coluna da direita.") },
    { nome: tl("3 dígitos"), fmt: "v", qtd: 12, gen: somaC(100, 499, 100, 499, false), ex: { k: "col", a: 214, b: 365, op: "+" }, passos: ["Some as unidades: 4 + 5 = 9.", "Some as dezenas: 1 + 6 = 7.", "Some as centenas: 2 + 3 = 5. Resultado: 579."], dica: tl("Três colunas: unidades, dezenas e centenas.") },
    { nome: tl("3 dígitos, com vai-um"), fmt: "v", qtd: 12, gen: somaC(120, 899, 120, 899, true), ex: { k: "col", a: 286, b: 157, op: "+" }, passos: ["6 + 7 = 13. Escreva 3 e vai 1.", "8 + 5 + 1 = 14. Escreva 4 e vai 1.", "2 + 1 + 1 = 4. Resultado: 443."], dica: tl("Cada coluna pode mandar um “vai-um” para a próxima.") },
    { nome: tl("4 dígitos"), fmt: "v", qtd: 12, gen: somaC(1000, 8999, 1000, 8999, true), ex: { k: "col", a: 3482, b: 1759, op: "+" }, passos: [tl("Comece pelas unidades e vá para a esquerda."), tl("Lembre de somar o “vai-um” em cada coluna."), "Confira se o resultado faz sentido."], dica: tl("Estimar ajuda: 3500 + 1800 é perto de 5300.") },
  ] },
  subtracao: { nome: tl("Subtração"), sim: "−", cor: "#e11d48", bg: "#fff1f2", niveis: [
    { nome: tl("Tirar até 5"), fmt: "h", qtd: 20, gen: sub(5), ex: { k: "pontos", a: 5, b: 2, op: "−" }, passos: [tl("Desenhe ou conte o primeiro número."), tl("Risque a quantidade que vai sair."), tl("Conte o que sobrou: esse é o resultado.")], dica: tl("Subtrair é tirar um pedaço.") },
    { nome: tl("Tirar até 10"), fmt: "h", qtd: 20, gen: sub(10, 4), ex: { k: "pontos", a: 8, b: 3, op: "−" }, passos: [tl("Comece no número maior."), tl("Conte para trás a quantidade que sai."), tl("Onde você parar é o resultado.")], dica: tl("8 − 3: conte para trás 7, 6, 5.") },
    { nome: tl("Tirar até 20"), fmt: "h", qtd: 20, gen: sub(20, 11), ex: { k: "dez", a: 14, b: 6, op: "−" }, passos: [tl("Tire primeiro o que precisa para chegar a 10: 14 − 4 = 10."), "Ainda faltam tirar 2 (porque 6 − 4 = 2).", "10 − 2 = 8."], dica: tl("Passar pelo 10 é um bom atalho.") },
    { nome: tl("Dezena − unidade"), fmt: "v", qtd: 16, gen: subC(15, 99, 1, 9, false), ex: { k: "col", a: 38, b: 5, op: "−" }, passos: ["Alinhe as unidades.", "Unidades: 8 − 5 = 3.", "Abaixe a dezena: 3. Resultado: 33."], dica: tl("O número maior fica sempre em cima.") },
    { nome: tl("2 dígitos, sem empréstimo"), fmt: "v", qtd: 16, gen: subC(20, 99, 10, 89, false), ex: { k: "col", a: 78, b: 35, op: "−" }, passos: ["Unidades: 8 − 5 = 3.", "Dezenas: 7 − 3 = 4.", "Resultado: 43."], dica: tl("Comece pela direita.") },
    { nome: tl("2 dígitos, com empréstimo"), fmt: "v", qtd: 16, gen: subC(21, 99, 12, 89, true), ex: { k: "col", a: 52, b: 27, op: "−" }, passos: [tl("2 − 7 não dá. Peça emprestado: o 5 vira 4 e o 2 vira 12."), "Unidades: 12 − 7 = 5.", "Dezenas: 4 − 2 = 2. Resultado: 25."], dica: tl("Emprestar é trocar 1 dezena por 10 unidades.") },
    { nome: tl("3 dígitos"), fmt: "v", qtd: 12, gen: subC(200, 999, 100, 699, false), ex: { k: "col", a: 758, b: 324, op: "−" }, passos: ["Unidades: 8 − 4 = 4.", "Dezenas: 5 − 2 = 3.", "Centenas: 7 − 3 = 4. Resultado: 434."], dica: tl("Confira somando: 434 + 324 = 758.") },
    { nome: tl("3 dígitos, com empréstimo"), fmt: "v", qtd: 12, gen: subC(210, 999, 110, 899, true), ex: { k: "col", a: 543, b: 287, op: "−" }, passos: [tl("3 − 7 não dá: empreste. Fica 13 − 7 = 6."), tl("Agora o 4 virou 3: 3 − 8 não dá. Empreste de novo: 13 − 8 = 5."), "O 5 virou 4: 4 − 2 = 2. Resultado: 256."], dica: tl("Tire a prova: some o resultado com o número de baixo.") },
    { nome: tl("4 dígitos"), fmt: "v", qtd: 12, gen: subC(2000, 9999, 1000, 8999, true), ex: { k: "col", a: 6403, b: 2758, op: "−" }, passos: [tl("Trabalhe coluna por coluna, da direita para a esquerda."), tl("Quando faltar, peça emprestado da coluna vizinha."), tl("Confira com a prova real (soma).")], dica: tl("Escreva com calma e bem alinhado.") },
  ] },
  multiplicacao: { nome: tl("Multiplicação"), sim: "×", cor: "#16a34a", bg: "#f0fdf4", niveis: [
    { nome: tl("Tabuadas do 2, 5 e 10"), fmt: "h", qtd: 20, gen: multT([2, 5, 10]), ex: { k: "grupos", a: 3, b: 4 }, passos: [tl("Multiplicar é somar grupos iguais."), tl("3 × 4 quer dizer 3 grupos com 4 em cada um."), "4 + 4 + 4 = 12."], dica: tl("Tabuada do 5 sempre termina em 0 ou 5.") },
    { nome: tl("Tabuadas do 1, 3 e 4"), fmt: "h", qtd: 20, gen: multT([1, 3, 4]), ex: { k: "tab", a: 3 }, passos: [tl("Conte de 3 em 3: 3, 6, 9, 12…"), "Decore a tabuada cantando.", tl("Treine sempre na mesma ordem.")], dica: tl("Quem sabe a do 2 já sabe a do 4: é o dobro!") },
    { nome: tl("Tabuadas do 6 e 7"), fmt: "h", qtd: 20, gen: multT([6, 7]), ex: { k: "tab", a: 6 }, passos: [tl("Use o que você já sabe: 6 × 3 é igual a 3 × 6."), tl("Troque a ordem se ficar mais fácil."), tl("Repita a tabuada em voz alta.")], dica: tl("A ordem dos números não muda o resultado.") },
    { nome: tl("Tabuadas do 8 e 9"), fmt: "h", qtd: 20, gen: multT([8, 9]), ex: { k: "tab", a: 9 }, passos: [tl("Na tabuada do 9, a soma dos algarismos do resultado é 9."), "9 × 4 = 36 → 3 + 6 = 9.", tl("Use isso para conferir.")], dica: tl("Com os dedos: 9 × 4, abaixe o 4º dedo. Ficam 3 à esquerda e 6 à direita.") },
    { nome: tl("Tabuada completa"), fmt: "h", qtd: 20, gen: multT([2, 3, 4, 5, 6, 7, 8, 9, 10]), ex: { k: "tab", a: 7 }, passos: [tl("Misture todas as tabuadas."), tl("Quanto mais treinar, mais rápido fica."), tl("Tente fazer a folha em menos tempo a cada dia.")], dica: tl("Anote o seu tempo no topo da folha.") },
    { nome: tl("2 dígitos × 1 dígito"), fmt: "v", qtd: 12, gen: mult(12, 49, 2, 9), ex: { k: "col", a: 24, b: 3, op: "×" }, passos: ["Multiplique as unidades: 3 × 4 = 12. Escreva 2, vai 1.", tl("Multiplique as dezenas: 3 × 2 = 6, mais 1 = 7."), "Resultado: 72."], dica: tl("O “vai-um” é somado depois de multiplicar.") },
    { nome: tl("3 dígitos × 1 dígito"), fmt: "v", qtd: 12, gen: mult(112, 499, 2, 9), ex: { k: "col", a: 132, b: 4, op: "×" }, passos: ["4 × 2 = 8.", "4 × 3 = 12. Escreva 2, vai 1.", tl("4 × 1 = 4, mais 1 = 5. Resultado: 528.")], dica: tl("Vá da direita para a esquerda.") },
    { nome: tl("2 dígitos × 2 dígitos"), fmt: "mult", qtd: 9, gen: mult(12, 49, 11, 29), ex: { k: "col", a: 23, b: 14, op: "×" }, passos: ["Multiplique 23 pelas unidades (4): 92.", tl("Coloque um 0 e multiplique pelas dezenas (1): 230."), "Some as duas linhas: 92 + 230 = 322."], dica: tl("A segunda linha começa com um zero.") },
  ] },
  divisao: { nome: tl("Divisão"), sim: "÷", cor: "#ea580c", bg: "#fff7ed", niveis: [
    { nome: tl("Dividir por 2 e por 5"), fmt: "h", qtd: 20, gen: divT([2, 5]), ex: { k: "repartir", a: 12, b: 3 }, passos: [tl("Dividir é repartir igualmente."), tl("12 ÷ 3: vamos repartir 12 pontinhos em 3 grupos."), tl("Cada grupo fica com 4.")], dica: tl("Dividir é o contrário de multiplicar: 3 × 4 = 12.") },
    { nome: tl("Dividir por 1 a 5"), fmt: "h", qtd: 20, gen: divT([1, 2, 3, 4, 5]), ex: { k: "tab", a: 4, inv: true }, passos: [tl("Pense na tabuada: 4 × ? = 20."), tl("Como 4 × 5 = 20, então 20 ÷ 4 = 5."), tl("A tabuada ajuda na divisão.")], dica: tl("Se sabe a tabuada, sabe dividir.") },
    { nome: tl("Dividir por 6 a 10"), fmt: "h", qtd: 20, gen: divT([6, 7, 8, 9, 10]), ex: { k: "tab", a: 7, inv: true }, passos: [tl("Procure na tabuada: 7 × ? = 42."), tl("7 × 6 = 42, então 42 ÷ 7 = 6."), tl("Treine até ficar automático.")], dica: tl("Divisão é tabuada de trás para a frente.") },
    { nome: tl("Tabuada completa"), fmt: "h", qtd: 20, gen: divT([2, 3, 4, 5, 6, 7, 8, 9]), ex: { k: "repartir", a: 15, b: 5 }, passos: [tl("Misture todas as divisões."), tl("Pergunte-se: quanto vezes o divisor dá o número?"), "Confirme multiplicando o resultado."], dica: tl("Prova real: quociente × divisor = dividendo.") },
    { nome: tl("2 dígitos ÷ 1 dígito"), fmt: "div", qtd: 12, gen: divG(2, 9, false, 20, 99), ex: { k: "chave", a: 84, b: 4 }, passos: [tl("8 ÷ 4 = 2. Escreva 2 no resultado."), tl("Desça o 4: 4 ÷ 4 = 1. Escreva 1."), "Resultado: 21."], dica: tl("Divida, multiplique, subtraia e desça o próximo número.") },
    { nome: tl("Com resto"), fmt: "div", qtd: 12, gen: divG(3, 9, true, 15, 99), ex: { k: "chave", a: 47, b: 5 }, passos: [tl("Quantas vezes o 5 cabe em 47? 9 vezes (45)."), "Sobram 47 − 45 = 2.", "Resultado: 9, resto 2."], dica: tl("O resto sempre é menor que o divisor.") },
    { nome: tl("3 dígitos ÷ 1 dígito"), fmt: "div", qtd: 9, gen: divG(2, 9, false, 100, 999), ex: { k: "chave", a: 372, b: 3 }, passos: [tl("3 ÷ 3 = 1. Desça o 7."), tl("7 ÷ 3 = 2, sobra 1. Desça o 2: 12 ÷ 3 = 4."), "Resultado: 124."], dica: tl("Vá devagar, um algarismo de cada vez.") },
  ] },
  fracoes: { nome: tl("Frações"), sim: "½", cor: "#7c3aed", bg: "#f5f3ff", niveis: [
    { nome: tl("Metades, terços e quartos"), fmt: "fd", qtd: 12, gen: (r) => ({ tipo: "fd", ...frac(r, 4), forma: pick(r, ["c", "b"]) }), ex: { k: "fracao", n: 3, d: 4 }, passos: [tl("O número de baixo diz em quantas partes iguais o inteiro foi dividido."), tl("O número de cima diz quantas partes estão pintadas."), tl("Aqui: 3 partes pintadas de 4 → três quartos.")], dica: tl("Numerador em cima, denominador embaixo.") },
    { nome: tl("Ler e escrever frações"), fmt: "fd", qtd: 12, gen: (r) => ({ tipo: "fd", ...frac(r, 8, 3), forma: pick(r, ["c", "b"]) }), ex: { k: "fracao", n: 5, d: 8 }, passos: [tl("Conte todas as partes: esse é o denominador."), tl("Conte as partes pintadas: esse é o numerador."), tl("Escreva a fração: 5 sobre 8.")], dica: tl("O denominador nunca é zero.") },
    { nome: tl("Somar (mesmo denominador)"), fmt: "ff", qtd: 16, gen: (r) => tent(r, () => { const d = ri(r, 3, 12), a = ri(r, 1, d - 2), b = ri(r, 1, d - a - 1); return b >= 1 ? { tipo: "ff", op: "+", a, b, d, res: a + b } : null; }), ex: { k: "somafr", a: 2, b: 1, d: 5 }, passos: [tl("Se os denominadores são iguais, mantenha o de baixo."), tl("Some só os numeradores: 2 + 1 = 3."), "Resultado: 3/5."], dica: tl("As partes têm o mesmo tamanho, então só contamos quantas são.") },
    { nome: tl("Subtrair (mesmo denominador)"), fmt: "ff", qtd: 16, gen: (r) => tent(r, () => { const d = ri(r, 3, 12), a = ri(r, 2, d - 1), b = ri(r, 1, a - 1); return { tipo: "ff", op: "−", a, b, d, res: a - b }; }), ex: { k: "somafr", a: 4, b: 1, d: 6, op: "−" }, passos: ["Mantenha o denominador.", "Subtraia os numeradores: 4 − 1 = 3.", "Resultado: 3/6."], dica: tl("Só o numerador muda.") },
    { nome: tl("Frações equivalentes"), fmt: "fe", qtd: 12, gen: (r) => { const { n, d } = frac(r, 6), k = ri(r, 2, 5); return { tipo: "fe", n, d, k, res: n * k }; }, ex: { k: "equiv", n: 1, d: 2, m: 2 }, passos: [tl("Multiplique em cima e embaixo pelo mesmo número."), "1/2 × 2/2 = 2/4.", tl("São frações diferentes que valem o mesmo.")], dica: tl("O que você faz embaixo, faz em cima.") },
    { nome: tl("Simplificar frações"), fmt: "fs", qtd: 12, gen: (r) => { const { n, d } = tent(r, () => { const f = frac(r, 6); return mdc(f.n, f.d) === 1 ? f : null; }), k = ri(r, 2, 5); return { tipo: "fs", a: n * k, b: d * k, n, d }; }, ex: { k: "equiv", n: 4, d: 8, m: 4, reduz: true }, passos: [tl("Procure um número que divida o de cima e o de baixo."), tl("4 e 8 podem ser divididos por 4."), "4/8 = 1/2."], dica: tl("Divida os dois pelo mesmo número.") },
  ] },
  numeros: { nome: tl("Números"), sim: "123", cor: "#0d9488", bg: "#f0fdfa", niveis: [
    { nome: tl("Sequência de 1 a 20"), fmt: "seq", qtd: 8, gen: (r) => seqP(r, 1, 20, 1, 3), ex: { k: "reta", de: 1, ate: 10 }, passos: [tl("Leia os números em ordem."), tl("Cada número é 1 maior que o anterior."), tl("Escreva os que estão faltando.")], dica: tl("Conte baixinho para encontrar o número que falta.") },
    { nome: tl("Sequência de 1 a 50"), fmt: "seq", qtd: 8, gen: (r) => seqP(r, 1, 50, 1, 4), ex: { k: "reta", de: 20, ate: 30 }, passos: [tl("Depois do 29 vem o 30."), tl("A cada 10, muda a dezena."), tl("Complete os espaços vazios.")], dica: tl("Depois do 9 sempre começa uma nova dezena.") },
    { nome: tl("Sequência de 1 a 100"), fmt: "seq", qtd: 8, gen: (r) => seqP(r, 1, 100, 1, 4), ex: { k: "reta", de: 90, ate: 100 }, passos: [tl("Leia a sequência em voz alta."), "Observe as dezenas: 80, 90, 100.", tl("Escreva os números que faltam.")], dica: tl("O 100 é o primeiro número com três algarismos.") },
    { nome: tl("Contar de 2, 5 e 10"), fmt: "seq", qtd: 8, gen: (r) => { const p = pick(r, [2, 5, 10]); return seqP(r, 0, 100, p, 4, p); }, ex: { k: "pulo", p: 5 }, passos: [tl("Descubra de quanto em quanto a sequência pula."), "De 5 em 5: 5, 10, 15, 20…", "Continue a contagem."], dica: tl("Olhe a diferença entre dois números vizinhos.") },
    { nome: tl("Antes, depois e entre"), fmt: "ade", qtd: 16, gen: (r) => ({ tipo: "ade", n: ri(r, 2, 98), modo: pick(r, ["antes", "depois", "entre"]) }), ex: { k: "reta", de: 44, ate: 48 }, passos: ["Antes: subtraia 1. Depois: some 1.", tl("Entre: o número tem um vizinho de cada lado."), tl("Escreva os vizinhos de cada número.")], dica: tl("O antecessor é 1 a menos; o sucessor é 1 a mais.") },
    { nome: tl("Maior, menor ou igual"), fmt: "comp", qtd: 20, gen: (r) => { const m = ri(r, 10, 99); return { tipo: "comp", a: ri(r, 1, m), b: r() < 0.15 ? 0 : ri(r, 1, m), igual: r() < 0.15 }; }, ex: { k: "comp", a: 47, b: 52 }, passos: [tl("Compare primeiro as dezenas: 4 é menor que 5."), "Se as dezenas forem iguais, compare as unidades.", tl("O jacaré sempre abre a boca para o maior: 47 < 52.")], dica: "O sinal “<” significa menor; “>” significa maior." },
    { nome: tl("Dezenas e unidades"), fmt: "du", qtd: 12, gen: (r) => ({ tipo: "du", n: ri(r, 11, 99) }), ex: { k: "valor", n: 47 }, passos: [tl("O algarismo da esquerda é a dezena."), tl("O da direita é a unidade."), "47 = 4 dezenas + 7 unidades = 40 + 7."], dica: tl("Cada dezena vale 10 unidades.") },
  ] },
  mista: { nome: tl("Operações mistas"), sim: "±×÷", cor: "#475569", bg: "#f1f5f9", niveis: [
    { nome: tl("+ e − até 20"), fmt: "h", qtd: 20, gen: (r) => (r() < 0.5 ? soma((q) => { const s = ri(q, 5, 20), a = ri(q, 1, s - 1); return [a, s - a]; })(r) : sub(20, 5)(r)), ex: { k: "pontos", a: 7, b: 4, op: "+" }, passos: [tl("Olhe o sinal antes de calcular."), "+ junta, − tira.", "Confira o resultado."], dica: tl("Circule o sinal de cada conta antes de começar.") },
    { nome: tl("+ e − até 100"), fmt: "h", qtd: 20, gen: (r) => (r() < 0.5 ? somaC(10, 70, 5, 29, r() < 0.5)(r) : subC(30, 99, 5, 29, r() < 0.5)(r)), ex: { k: "col", a: 36, b: 25, op: "+" }, passos: ["Decomponha: 36 + 25 = 30 + 20 + 6 + 5.", "30 + 20 = 50 e 6 + 5 = 11.", "50 + 11 = 61."], dica: tl("Separar dezenas e unidades facilita a conta de cabeça.") },
    { nome: tl("× e ÷ da tabuada"), fmt: "h", qtd: 20, gen: (r) => (r() < 0.5 ? multT([2, 3, 4, 5, 6, 7, 8, 9])(r) : divT([2, 3, 4, 5, 6, 7, 8, 9])(r)), ex: { k: "grupos", a: 4, b: 3 }, passos: ["× junta grupos iguais; ÷ reparte.", tl("Uma é a inversa da outra."), tl("Use a tabuada nas duas.")], dica: tl("6 × 7 = 42, então 42 ÷ 7 = 6.") },
    { nome: tl("As 4 operações"), fmt: "h", qtd: 20, gen: (r) => { const t = ri(r, 0, 3); return t === 0 ? somaC(10, 80, 5, 40, r() < 0.5)(r) : t === 1 ? subC(30, 99, 5, 29, r() < 0.5)(r) : t === 2 ? multT([2, 3, 4, 5, 6, 7, 8, 9])(r) : divT([2, 3, 4, 5, 6, 7, 8, 9])(r); }, ex: { k: "tab", a: 8 }, passos: [tl("Identifique o sinal de cada conta."), tl("Resolva com calma, uma por vez."), tl("Confira as respostas no final.")], dica: tl("Comece pelas contas que você acha mais fáceis.") },
    { nome: tl("Qual número falta?"), fmt: "falta", qtd: 16, gen: (r) => { const t = ri(r, 0, 2); if (t === 0) { const a = ri(r, 2, 40), b = ri(r, 2, 40); return { tipo: "falta", txt: [a, "+", "□", "=", a + b], res: b }; } if (t === 1) { const a = ri(r, 10, 60), b = ri(r, 2, a - 1); return { tipo: "falta", txt: [a, "−", "□", "=", a - b], res: b }; } const a = ri(r, 2, 9), b = ri(r, 2, 9); return { tipo: "falta", txt: ["□", "×", a, "=", a * b], res: b }; }, ex: { k: "falta" }, passos: [tl("O quadradinho esconde um número."), tl("Use a operação contrária: se tem +, use −."), tl("Teste: coloque o número e veja se a conta fecha.")], dica: "7 + □ = 12 → 12 − 7 = 5." },
    { nome: tl("Problemas com historinha"), fmt: "prob", qtd: 6, gen: problema, ex: { k: "prob" }, passos: [tl("Leia a historinha com atenção."), tl("Descubra: juntou (+), tirou (−), grupos iguais (×) ou repartiu (÷)?"), tl("Faça a conta e escreva a resposta.")], dica: tl("Sublinhe os números e a pergunta.") },
  ] },
};

function seqP(r, min, max, passo, vazios, comecaMultiplo) {
  const len = 8, ini = comecaMultiplo ? ri(r, 0, Math.floor((max - passo * (len - 1)) / passo)) * passo : ri(r, min, max - passo * (len - 1));
  const vals = Array.from({ length: len }, (_, i) => ini + i * passo);
  const idx = new Set(); while (idx.size < vazios) idx.add(ri(r, 1, len - 2));
  return { tipo: "seq", vals, vazios: [...idx].sort((a, b) => a - b) };
}

export const ORDEM_OPERACOES = ["adicao", "subtracao", "multiplicacao", "divisao", "fracoes", "numeros", "mista"];
export const ORDEM_NIVEIS = registrar(OPERACOES, { ri, pick, tent, base: { ...OPERACOES }, somaC, subC, mult, multT, divT, divG, problema, NOMES });

export function gerarProblemas(op, nivel, seed, n) {
  const def = OPERACOES[op].niveis[nivel - 1], r = rng(seed * 7919 + nivel * 104729 + op.length * 31);
  const out = [], vistos = new Set();
  for (let i = 0; i < n * 6 && out.length < n; i += 1) {
    const p = def.gen(r); if (!p) continue;
    const k = JSON.stringify(p); if (vistos.has(k) && i < n * 5) continue; vistos.add(k); out.push(p);
  }
  return out;
}

export function respostaTexto(p) {
  if (p.tipo === "txt") return p.res.replace(/-(?=\d)/g, "−");
  if (p.tipo === "tb") return p.ys.join(", ").replace(/-/g, "−");
  if (p.tipo === "prob") return String(p.res);
  if (p.tipo === "seq") return p.vazios.map((i) => p.vals[i]).join(", ");
  if (p.tipo === "ade") return p.modo === "antes" ? p.n - 1 : p.modo === "depois" ? p.n + 1 : `${p.n - 1} e ${p.n + 1}`;
  if (p.tipo === "comp") return p.a > p.b ? ">" : p.a < p.b ? "<" : "=";
  if (p.tipo === "du") return `${Math.floor(p.n / 10)} e ${p.n % 10}`;
  if (p.tipo === "fd") return `${p.n}/${p.d}`;
  if (p.tipo === "ff") return `${p.res}/${p.d}`;
  if (p.tipo === "fe") return p.res;
  if (p.tipo === "fs") return `${p.n}/${p.d}`;
  return p.resto ? `${p.res} r${p.resto}` : p.res;
}

// Lista de páginas na ordem de impressão.
export function montarFolhas(c) {
  const op = OPERACOES[c.operacao] || OPERACOES.adicao, max = op.niveis.length;
  const de = Math.min(Math.max(1, c.de), max), ate = Math.min(Math.max(de, c.ate), max);
  const p = [];
  if (c.capa) p.push({ tipo: "capa", de, ate });
  const treinos = [];
  for (let nv = de; nv <= ate; nv += 1) {
    if (c.explicar) p.push({ tipo: "explica", nivel: nv });
    for (let k = 0; k < c.folhas; k += 1) {
      const folha = { tipo: "treino", nivel: nv, k, probs: gerarProblemas(c.operacao, nv, c.seed * 997 + k, op.niveis[nv - 1].qtd) };
      p.push(folha); treinos.push(folha);
    }
  }
  if (c.gabarito) for (let i = 0; i < treinos.length; i += 6) p.push({ tipo: "gabarito", folhas: treinos.slice(i, i + 6), parte: i / 6 + 1 });
  return p;
}
