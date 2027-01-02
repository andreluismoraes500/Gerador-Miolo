// Agenda Anual Completa: estilos (Clássica / Pop Color / Planner), calendário
// do ano escolhido, semanas, feriados e a lista de páginas.
import { criarStore } from "./storeSimples";
import { feriadosDoAno } from "./configDevocional";
import { IDIOMA, nomesDias, nomesMeses, iniciaisDias, tl } from "../i18n";

export const ESTILOS = {
  classica: { nome: tl("Clássica (hora a hora)"), cor: "#e0a800", semana: 0 },
  pop: { nome: tl("Pop Color"), cor: "#ff5d8f", semana: 0 },
  planner: { nome: tl("Planner semanal e mensal"), cor: "#6f86b5", semana: 1 },
  linhas: { nome: tl("Dia com linhas (A5) — sáb. e dom. juntos"), cor: "#4a4a55", semana: 1 },
  joy: { nome: tl("Joy (gratidão, prioridades e lateral)"), cor: "#e8638b", semana: 0 },
  agendamento: { nome: tl("Agendamento datado A5 (azul)"), cor: "#2f6fb5", semana: 1 },
  aurora: { nome: tl("Aurora (foco, manhã/tarde/noite, bem-estar)"), cor: "#5f8f7e", semana: 1 },
  professor: { nome: tl("Professor (aulas, turmas, lembretes e correções)"), cor: "#c4493f", semana: 1 },
  estudante: { nome: tl("Estudante (metas, matérias, revisão e simulados)"), cor: "#5b5bd6", semana: 1 },
  bemestar: { nome: tl("Bem-estar (hábitos, humor e autocuidado)"), cor: "#8e6bb8", semana: 1 },
  negocios: { nome: tl("Negócios (metas, clientes, caixa e conteúdo)"), cor: "#0e6b6b", semana: 1 },
  executiva: { nome: tl("Executiva (6h–22h, mini calendário, Notas e Importante)"), cor: "#0f4a8f", semana: 1 },
};

// Modelos prontos: um clique ajusta estilo, dias por página, horários e páginas especiais.
export const MODELOS_PRONTOS = [
  { id: "classica1", nome: tl("Clássica"), desc: tl("Amarela, com horário (7h–19h). Escolha 1 ou 2 dias por página nos ajustes"), cfg: { estilo: "classica", cor: "#e0a800", semanaComeca: 0, diasPorPagina: 1, horaIni: 7, horaFim: 19, mesesContinuos: false, anotacoesMes: true, calendarios: 2, planejamentoAnual: true, dados: true, contatosPag: 0, anotacoesIni: 1, anotacoesFim: 2 } },
  { id: "joy", nome: tl("Joy 1dpp"), desc: tl("Domingo, gratidão do dia, lateral, mês e controle financeiro"), cfg: { estilo: "joy", cor: "#e8638b", semanaComeca: 0, diasPorPagina: 1, horaIni: 7, horaFim: 19, financeiro: true, mesesContinuos: false, anotacoesMes: true, calendarios: 2, planejamentoAnual: true, dados: true, contatosPag: 0, anotacoesIni: 0, anotacoesFim: 1 } },
  { id: "popcont", nome: tl("Pop Color 2dpp"), desc: tl("Meses contínuos, 2 dias por página, horário 7h–13h, contatos"), cfg: { estilo: "pop", cor: "#ff5d8f", semanaComeca: 0, diasPorPagina: 2, horaIni: 7, horaFim: 13, mesesContinuos: true, anotacoesMes: true, calendarios: 2, planejamentoAnual: true, dados: true, contatosPag: 3, contatosModelo: "lista", contatosPos: "fim", anotacoesIni: 1, anotacoesFim: 2 } },
  { id: "agendamento", nome: tl("Agendamento datado A5 – azul"), desc: tl("Segunda a domingo, horários, clientes, financeiro do dia e do mês, análise mensal"), cfg: { estilo: "agendamento", cor: "#2f6fb5", semanaComeca: 1, diasPorPagina: 1, extrasPlanner: false, mesesContinuos: false, anotacoesMes: false, calendarios: 0, planejamentoAnual: true, dados: true, contatosPag: 0, anotacoesIni: 1, anotacoesFim: 2 } },
  { id: "executiva", nome: tl("Executiva azul 1dpp"), desc: tl("Segunda a sexta 1 dia por página, sáb. e dom. juntos, 6h–22h, estação, semana, mini calendário, Notas e Importante"), cfg: { estilo: "executiva", cor: "#0f4a8f", semanaComeca: 1, diasPorPagina: 1, horaIni: 6, horaFim: 22, fimSemanaJunto: true, gradeMensal: true, mesesContinuos: false, anotacoesMes: false, calendarios: 2, planejamentoAnual: true, dados: true, contatosPag: 0, anotacoesIni: 1, anotacoesFim: 2 } },
  { id: "aurora", nome: tl("Aurora sálvia"), desc: tl("Foco do dia, manhã/tarde/noite, água, humor e gratidão. 1 ou 2 dias por página nos ajustes"), cfg: { estilo: "aurora", cor: "#5f8f7e", semanaComeca: 1, diasPorPagina: 1, mesesContinuos: false, anotacoesMes: false, gradeMensal: true, calendarios: 2, planejamentoAnual: true, dados: true, contatosPag: 0, anotacoesIni: 1, anotacoesFim: 2 } },
  { id: "professor", nome: tl("Professor maçã"), desc: tl("Aulas, lembretes, correções, presença, notas, horário e dias letivos. 1 ou 2 dias por página nos ajustes"), cfg: { estilo: "professor", cor: "#c4493f", semanaComeca: 1, diasPorPagina: 2, incluirSabado: false, presencaPorMes: 1, notasPorBim: 1, gradeMensal: true, extrasPlanner: false, anotacoesMes: false, calendarios: 2, planejamentoAnual: true, dados: true, contatosPag: 0, anotacoesIni: 1, anotacoesFim: 2 } },
  { id: "estudante", nome: tl("Estudante índigo"), desc: tl("Metas do ano, matérias, provas, dia com blocos de estudo e pomodoros, revisão espaçada e simulados. 1 ou 2 dias por página nos ajustes"), cfg: { estilo: "estudante", cor: "#5b5bd6", semanaComeca: 1, diasPorPagina: 1, mesesContinuos: false, anotacoesMes: false, gradeMensal: true, extrasPlanner: false, calendarios: 2, planejamentoAnual: true, dados: true, contatosPag: 0, anotacoesIni: 1, anotacoesFim: 2 } },
  { id: "bemestar", nome: tl("Bem-estar lilás"), desc: tl("Intenções, roda da vida, humor do ano, hábitos do mês e dia com humor, água, sono e gratidão. 1 ou 2 dias por página nos ajustes"), cfg: { estilo: "bemestar", cor: "#8e6bb8", semanaComeca: 1, diasPorPagina: 1, mesesContinuos: false, anotacoesMes: false, gradeMensal: true, extrasPlanner: false, calendarios: 2, planejamentoAnual: false, dados: true, contatosPag: 0, anotacoesIni: 1, anotacoesFim: 2 } },
  { id: "negocios", nome: tl("Negócios petróleo"), desc: tl("Visão do negócio, metas trimestrais, fluxo de caixa, calendário de conteúdo e dia com prioridades e clientes. 1 ou 2 dias por página nos ajustes"), cfg: { estilo: "negocios", cor: "#0e6b6b", semanaComeca: 1, diasPorPagina: 1, incluirSabado: true, mesesContinuos: false, anotacoesMes: false, gradeMensal: true, extrasPlanner: false, calendarios: 2, planejamentoAnual: true, dados: true, contatosPag: 0, anotacoesIni: 1, anotacoesFim: 2 } },
];

const UN = ["", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
const DZ = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
// 2025 → "Dois mil e vinte e cinco"
export function anoPorExtenso(n) {
  const mil = Math.floor(n / 1000), r = n % 1000;
  const cen = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];
  const resto = (x) => (x < 20 ? UN[x] : `${DZ[Math.floor(x / 10)]}${x % 10 ? ` e ${UN[x % 10]}` : ""}`);
  const partes = [`${UN[mil]} mil`];
  if (r === 100) partes.push("e cem");
  else if (r >= 100) { partes.push(cen[Math.floor(r / 100)]); if (r % 100) partes.push(`e ${resto(r % 100)}`); }
  else if (r > 0) partes.push(`e ${resto(r)}`);
  const t = partes.join(" ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const ANO = new Date().getFullYear();

export const agendaAnualCfg = criarStore("agenda-anual-cfg", {
  estilo: "classica",
  ano: ANO + (new Date().getMonth() >= 9 ? 1 : 0),
  cor: "#e0a800",
  fonteTitulo: "'DM Serif Display', serif",
  semanaComeca: 0, // 0 = domingo, 1 = segunda
  diasPorPagina: 1, // 1 ou 2 (clássica / pop)
  fimSemanaJunto: true, // estilo "linhas": sábado e domingo dividem a página
  presencaPorMes: 1, // estilo professor: listas de presença por mês
  notasPorBim: 1, // estilo professor: páginas de notas por bimestre
  incluirSabado: false, // estilo professor: inclui sábados
  gradeMensal: true, // estilo "linhas": página de planejamento do mês
  horaIni: 7,
  horaFim: 19,
  escalaTexto: 100,
  escalaCal: 115,
  mesesContinuos: false,
  anotacoesMes: true,
  dados: true,
  calendarios: 2,
  planejamentoAnual: true,
  anotacoesIni: 1,
  extrasPlanner: true,
  semData: false, // versão sem data: dias, meses, ano e feriados em branco
  mensagensBiblicas: false, // uma mensagem bíblica por página
  mbEscopo: "dias", // "dias" = só páginas dos dias/semanas · "todas" = todas as páginas internas
  mbPosicao: "rodape", // rodape | topo
  mbOrdem: "embaralhar", // embaralhar | sequencia
  mbTemas: {}, // temas desmarcados (id → false)
  mbMeus: "", // versículos do usuário, um por linha: texto (Livro 1:1)
  mbSoMeus: false,
  extrasSel: {}, // páginas extras desmarcadas (id → false); vazio = todas
  modelo: "", // modelo pronto escolhido
  financeiro: true, // estilo Joy: controle financeiro do mês
  contatosPag: 0, // páginas de contatos (0 = nenhuma)
  contatosModelo: "lista", // lista | cartoes
  contatosPos: "fim", // fim | inicio
  anotacoesFim: 2,
});

// Páginas extras que o usuário pode incluir (todas, por padrão) em qualquer estilo de agenda.
export const EXTRAS = [
  { id: "roda", nome: tl("Roda da vida"), tipos: ["roda"] },
  { id: "desejos", nome: tl("Meus desejos"), tipos: ["desejos"] },
  { id: "objetivos", nome: tl("Objetivos e metas"), tipos: ["objetivos1", "objetivos2", "objetivos3"] },
  { id: "habitos", nome: tl("Rastreador de hábitos"), tipos: ["habitos"] },
  { id: "aniversarios", nome: tl("Aniversários"), tipos: ["aniversarios"] },
  { id: "logins", nome: tl("Logins e senhas"), tipos: ["logins1", "logins2"] },
  { id: "livros", nome: tl("Livros e cursos"), tipos: ["livros"] },
  { id: "filmes", nome: tl("Filmes e séries"), tipos: ["filmes"] },
  { id: "viagens", nome: tl("Viagens"), tipos: ["viagens1", "viagens2"] },
  { id: "consultas", nome: tl("Consultas e exames"), tipos: ["consultas"] },
  { id: "registros", nome: tl("Registros especiais"), tipos: ["registros"] },
];
export const extraAtivo = (cfg, id) => (cfg.extrasSel || {})[id] !== false;

/* ---------- nomes ---------- */
export const DIAS_PT = IDIOMA === "pt" ? ["Domingo", tl("Segunda"), tl("Terça"), tl("Quarta"), tl("Quinta"), tl("Sexta"), tl("Sábado")] : nomesDias();
export const DIAS_EN = [tl("Sunday"), tl("Monday"), tl("Tuesday"), tl("Wednesday"), tl("Thursday"), tl("Friday"), tl("Saturday")];
export const DIAS_ES = ["Domingo", tl("Lunes"), tl("Martes"), tl("Miércoles"), tl("Jueves"), tl("Viernes"), tl("Sábado")];
export const MESES_PT = nomesMeses();
export const MESES_EN = [tl("January"), tl("February"), tl("March"), tl("April"), tl("May"), tl("June"), tl("July"), tl("August"), tl("September"), tl("October"), tl("November"), tl("December")];
export const MESES_ES = [tl("Enero"), tl("Febrero"), tl("Marzo"), tl("Abril"), tl("Mayo"), tl("Junio"), tl("Julio"), tl("Agosto"), tl("Septiembre"), tl("Octubre"), tl("Noviembre"), tl("Diciembre")];
export const INICIAIS = iniciaisDias(0);

export const dois = (n) => String(n).padStart(2, "0");

export function mix(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.round(v + (255 - v) * f).toString(16).padStart(2, "0");
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`;
}

export function diaDoAno(d) {
  return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 1)) / 86400000) + 1;
}
// Semana do ano começando no domingo (ou segunda), como nas agendas impressas.
export function semanaDoAno(d, inicio = 0) {
  const j1 = new Date(d.getFullYear(), 0, 1).getDay();
  const off = (j1 - inicio + 7) % 7;
  return Math.floor((diaDoAno(d) - 1 + off) / 7) + 1;
}

// Estação do ano no hemisfério sul (Brasil).
export function estacaoDoAno(d) {
  const v = (d.getMonth() + 1) * 100 + d.getDate();
  if (v >= 1221 || v < 320) return "Verão";
  if (v < 621) return "Outono";
  if (v < 923) return "Inverno";
  return tl("Primavera");
}
export const diasRestantesAno = (d) => (new Date(d.getFullYear(), 11, 31) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000;

// Células do mês (null = vazio), semana começando em `inicio`.
export function celulasMes(ano, mes, inicio = 0) {
  const prim = (new Date(ano, mes, 1).getDay() - inicio + 7) % 7;
  const total = new Date(ano, mes + 1, 0).getDate();
  const cel = Array(prim).fill(null).concat(Array.from({ length: total }, (_, i) => i + 1));
  while (cel.length % 7 || cel.length < 35) cel.push(null);
  return cel;
}
export const cabecalhoSemana = (inicio) => Array.from({ length: 7 }, (_, i) => INICIAIS[(i + inicio) % 7]);

export function mapaFeriados(ano) {
  const m = {};
  feriadosDoAno(ano).forEach((f) => { m[`${f.mes + 1}-${f.dia}`] = f.nome; });
  return m;
}

/* ---------- lista de páginas ---------- */
const diasDoMes = (ano, mes) => new Date(ano, mes + 1, 0).getDate();

function montarPaginasAnualBase(cfg) {
  // versão sem data: usa um ano bissexto só como molde (366 dias); nenhuma data aparece nas páginas
  const { estilo } = cfg;
  const ano = cfg.semData ? 2024 : cfg.ano;
  // versão sem data: só as páginas de calendário (grades em branco para preencher)
  if (cfg.semData) return Array.from({ length: Math.max(1, cfg.calendarios) }, () => ({ tipo: "calendarios", ano }));
  const p = [{ tipo: "capa" }];
  if (cfg.dados) p.push({ tipo: "dados" });
  for (let i = 0; i < cfg.calendarios; i += 1) p.push({ tipo: "calendarios", ano: ano + i });
  if (cfg.planejamentoAnual) {
    if (estilo === "planner") for (let i = 0; i < 4; i += 1) p.push({ tipo: "planAnualLista", parte: i });
    else for (let i = 0; i < 2; i += 1) p.push({ tipo: "planAnual", parte: i });
  }
  for (let i = 0; i < cfg.anotacoesIni; i += 1) p.push({ tipo: "anotacoes" });

  const contatos = () => { for (let i = 0; i < (cfg.contatosPag || 0); i += 1) p.push({ tipo: "contatos" }); };
  if (cfg.contatosPos === "inicio") contatos();
  if (cfg.extrasPlanner) EXTRAS.forEach((x) => { if (extraAtivo(cfg, x.id)) x.tipos.forEach((t) => p.push({ tipo: t })); });

  if (estilo === "planner") {
    if (cfg.ref) p.splice(p.findIndex((x) => x.tipo === "dados"), 1, { tipo: "dadosRef" }); // modelo "Planner Datado"
    for (let m = 0; m < 12; m += 1) {
      p.push({ tipo: cfg.ref ? "mesObjetivosRef" : "mesObjetivos", mes: m });
      p.push({ tipo: "mesPlanejamento", mes: m });
      p.push({ tipo: "mesFinanceiro", mes: m });
      p.push({ tipo: "mesBalanco", mes: m });
      // semanas (seg-dom) cuja quinta cai no mês; janeiro inclui a semana do dia 1º
      let seg = new Date(ano, m, 1);
      seg.setDate(seg.getDate() - ((seg.getDay() + 6) % 7));
      for (let k = 0; k < 7; k += 1) {
        const qui = new Date(seg); qui.setDate(qui.getDate() + 3);
        if (qui.getFullYear() === ano && qui.getMonth() === m) {
          p.push({ tipo: "semanaA", seg: seg.getTime(), mes: m });
          p.push({ tipo: "semanaB", seg: seg.getTime(), mes: m });
        } else if (m === 0 && k === 0 && qui.getFullYear() < ano) {
          p.push({ tipo: "semanaA", seg: seg.getTime(), mes: m });
          p.push({ tipo: "semanaB", seg: seg.getTime(), mes: m });
        }
        seg = new Date(seg); seg.setDate(seg.getDate() + 7);
        if (qui.getFullYear() > ano || (qui.getFullYear() === ano && qui.getMonth() > m)) break;
      }
      p.push({ tipo: cfg.ref ? "mesReflexaoRef" : "mesReflexao", mes: m });
      p.push({ tipo: "anotacoes", estilo: "pontilhado" });
    }
  } else if (estilo === "linhas") {
    for (let m = 0; m < 12; m += 1) {
      if (cfg.gradeMensal) p.push({ tipo: "mesGrade", mes: m });
      const n = diasDoMes(ano, m);
      const dois2 = cfg.diasPorPagina === 2;
      for (let d = 1; d <= n; d += 1) {
        const dt = new Date(ano, m, d);
        if (dois2 && d < n) { p.push({ tipo: "diaLinhas", dias: [dt.getTime(), new Date(ano, m, d + 1).getTime()] }); d += 1; }
        else if (!dois2 && cfg.fimSemanaJunto && dt.getDay() === 6 && d < n) { p.push({ tipo: "diaLinhas", dias: [dt.getTime(), new Date(ano, m, d + 1).getTime()] }); d += 1; }
        else p.push({ tipo: "diaLinhas", dias: [dt.getTime()] });
      }
      if (cfg.anotacoesMes && m < 11) p.push({ tipo: "anotacoes" });
    }
  } else if (estilo === "aurora") {
    const porPag = cfg.diasPorPagina === 2 ? 2 : 1;
    for (let m = 0; m < 12; m += 1) {
      if (cfg.gradeMensal) p.push({ tipo: "mesAurora", mes: m });
      const dias = [];
      for (let d = 1; d <= diasDoMes(ano, m); d += 1) dias.push(new Date(ano, m, d).getTime());
      for (let k = 0; k < dias.length; k += porPag) p.push({ tipo: "diaAurora", dias: dias.slice(k, k + porPag) });
      if (cfg.anotacoesMes && m < 11) p.push({ tipo: "anotacoes" });
    }
  } else if (estilo === "professor") {
    const porPag = cfg.diasPorPagina === 1 ? 1 : 2;
    p.push({ tipo: "profTurmas" }, { tipo: "profHorario" });
    for (let m = 0; m < 12; m += 1) {
      if (cfg.gradeMensal) p.push({ tipo: "mesProf", mes: m });
      for (let k = 0; k < (cfg.presencaPorMes ?? 1); k += 1) p.push({ tipo: "profPresenca", mes: m, n: k });
      const dias = [];
      for (let d = 1; d <= diasDoMes(ano, m); d += 1) {
        const dt = new Date(ano, m, d);
        if (dt.getDay() === 0 || (dt.getDay() === 6 && !cfg.incluirSabado)) continue;
        dias.push(dt.getTime());
      }
      for (let k = 0; k < dias.length; k += porPag) p.push({ tipo: "diaProf", dias: dias.slice(k, k + porPag) });
      const bim = [3, 6, 9, 11].indexOf(m);
      if (bim >= 0) for (let k = 0; k < (cfg.notasPorBim ?? 1); k += 1) p.push({ tipo: "profNotas", bim, n: k });
      if (cfg.anotacoesMes && m < 11) p.push({ tipo: "anotacoes" });
    }
  } else if (estilo === "estudante") {
    const porPag = cfg.diasPorPagina === 2 ? 2 : 1;
    p.push({ tipo: "estMetas" }, { tipo: "estMaterias" }, { tipo: "estProvas" });
    for (let m = 0; m < 12; m += 1) {
      if (cfg.gradeMensal) p.push({ tipo: "mesEst", mes: m });
      p.push({ tipo: "estRevisao", mes: m });
      const dias = [];
      for (let d = 1; d <= diasDoMes(ano, m); d += 1) dias.push(new Date(ano, m, d).getTime());
      for (let k = 0; k < dias.length; k += porPag) p.push({ tipo: "diaEst", dias: dias.slice(k, k + porPag) });
      if (m % 3 === 2) p.push({ tipo: "estSimulados", n: m });
      if (cfg.anotacoesMes && m < 11) p.push({ tipo: "anotacoes" });
    }
  } else if (estilo === "bemestar") {
    const porPag = cfg.diasPorPagina === 2 ? 2 : 1;
    p.push({ tipo: "bemIntencao" }, { tipo: "roda" }, { tipo: "bemPixels" });
    for (let m = 0; m < 12; m += 1) {
      if (cfg.gradeMensal) p.push({ tipo: "mesBem", mes: m });
      p.push({ tipo: "bemHabitos", mes: m });
      const dias = [];
      for (let d = 1; d <= diasDoMes(ano, m); d += 1) dias.push(new Date(ano, m, d).getTime());
      for (let k = 0; k < dias.length; k += porPag) p.push({ tipo: "diaBem", dias: dias.slice(k, k + porPag) });
      if (cfg.anotacoesMes && m < 11) p.push({ tipo: "anotacoes" });
    }
  } else if (estilo === "negocios") {
    const porPag = cfg.diasPorPagina === 2 ? 2 : 1;
    p.push({ tipo: "negVisao" });
    for (let m = 0; m < 12; m += 1) {
      if (m % 3 === 0) p.push({ tipo: "negOKR", tri: m / 3 });
      if (cfg.gradeMensal) p.push({ tipo: "mesNeg", mes: m });
      p.push({ tipo: "negFluxo", mes: m }, { tipo: "negConteudo", mes: m });
      const dias = [];
      for (let d = 1; d <= diasDoMes(ano, m); d += 1) {
        const dt = new Date(ano, m, d);
        if (dt.getDay() === 0 || (dt.getDay() === 6 && !cfg.incluirSabado)) continue;
        dias.push(dt.getTime());
      }
      for (let k = 0; k < dias.length; k += porPag) p.push({ tipo: "diaNeg", dias: dias.slice(k, k + porPag) });
      if (cfg.anotacoesMes && m < 11) p.push({ tipo: "anotacoes" });
    }
  } else if (estilo === "executiva") {
    for (let m = 0; m < 12; m += 1) {
      if (cfg.gradeMensal) p.push({ tipo: "exMes", mes: m });
      const n = diasDoMes(ano, m);
      for (let d = 1; d <= n; d += 1) {
        const dt = new Date(ano, m, d);
        // sábado + domingo dividem a página (como na agenda impressa)
        if (cfg.fimSemanaJunto && dt.getDay() === 6 && d < n) { p.push({ tipo: "diaExec", dias: [dt.getTime(), new Date(ano, m, d + 1).getTime()] }); d += 1; }
        else p.push({ tipo: "diaExec", dias: [dt.getTime()] });
      }
      if (cfg.anotacoesMes && m < 11) p.push({ tipo: "anotacoes" });
    }
  } else if (estilo === "agendamento") {
    if (!cfg.semData) { p.push({ tipo: "agFeriados", ano }); p.push({ tipo: "agFeriados", ano: ano + 1 }); }
    for (let m = 0; m < 12; m += 1) {
      p.push({ tipo: "agMes", mes: m });
      p.push({ tipo: "agFin", mes: m });
      for (let d = 1; d <= diasDoMes(ano, m); d += 1) p.push({ tipo: "agDia", dia: new Date(ano, m, d).getTime() });
      p.push({ tipo: "agAnalise", mes: m });
    }
  } else if (estilo === "joy") {
    for (let m = 0; m < 12; m += 1) {
      p.push({ tipo: "mesJoy", mes: m });
      if (cfg.financeiro) p.push({ tipo: "joyFin", mes: m });
      for (let d = 1; d <= diasDoMes(ano, m); d += 1) p.push({ tipo: "diaJoy", dia: new Date(ano, m, d).getTime() });
      if (cfg.anotacoesMes) p.push({ tipo: "anotacoes" });
    }
  } else {
    const porPag = cfg.diasPorPagina === 2 ? 2 : 1;
    let pendente = [];
    const fecha = () => {
      while (pendente.length) {
        const grupo = pendente.splice(0, porPag);
        while (grupo.length < porPag) grupo.push(null);
        p.push({ tipo: "dia", dias: grupo.map((t) => (t === null ? null : t)) });
      }
    };
    for (let m = 0; m < 12; m += 1) {
      for (let d = 1; d <= diasDoMes(ano, m); d += 1) pendente.push(new Date(ano, m, d).getTime());
      if (!cfg.mesesContinuos) fecha();
      else while (pendente.length >= porPag) { const g = pendente.splice(0, porPag); p.push({ tipo: "dia", dias: g }); }
      if (cfg.anotacoesMes && m < 11) { if (cfg.mesesContinuos) fecha(); p.push({ tipo: "anotacoes" }); }
    }
    fecha();
  }
  for (let i = 0; i < cfg.anotacoesFim; i += 1) p.push({ tipo: "anotacoes" });
  if (cfg.contatosPos !== "inicio") contatos();
  return p;
}

const TIPOS_DIA = new Set(["dia", "diaJoy", "agDia", "diaLinhas", "diaExec", "diaAurora", "diaProf", "diaEst", "diaBem", "diaNeg", "semanaA", "semanaB"]);
// Lista de páginas + (opcional) o número da mensagem bíblica de cada página.
export function montarPaginasAnual(cfg) {
  const p = montarPaginasAnualBase(cfg);
  if (cfg.mensagensBiblicas) {
    let n = 0;
    p.forEach((it) => { if (it.tipo !== "capa" && (cfg.mbEscopo === "todas" || TIPOS_DIA.has(it.tipo))) { it.vers = n; n += 1; } });
  }
  return p;
}
