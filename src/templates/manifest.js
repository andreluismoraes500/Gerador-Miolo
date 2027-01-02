import { tl } from "../i18n";
// src/templates/manifest.js
//
// Metadados de todos os templates (chave + nome de exibição), SEM importar
// os componentes de layout em si. Isso é o que permite às telas de seleção
// (TemplateSelector, BuilderPanel) montar a galeria/dropdown sem puxar o
// código pesado dos ~37 templates para o bundle inicial.
//
// Se adicionar um novo template, lembre de registrar o nome aqui também
// (e o loader correspondente em `./index.js`).

// Categorias da galeria, na ordem em que aparecem na tela.
export const TEMPLATE_CATEGORIAS = [
  { id: "agendas", nome: tl("Agendas"), descricao: tl("Diário, semanal, mensal e anual") },
  { id: "floral", nome: tl("Floral"), descricao: tl("Agendas com visual floral") },
  { id: "bemestar", nome: tl("Vida e bem-estar"), descricao: tl("Hábitos, saúde, gratidão, pet e bebê") },
  { id: "organizacao", nome: tl("Organização e finanças"), descricao: tl("Tarefas, finanças, compras e viagem") },
  { id: "escolar", nome: tl("Escolar e estudos"), descricao: tl("Estudos, leitura e material de professor") },
  { id: "criativos", nome: tl("Cadernos criativos"), descricao: tl("Bullet journal, receitas, caligrafia e mais") },
  { id: "avulsas", nome: tl("Páginas avulsas"), descricao: tl("Capa e dados pessoais") },
];

export const TEMPLATE_MANIFEST = {
  semData: { nome: tl("Agenda Sem Data (Permanente)"), categoria: "agendas" },
  diario: { nome: tl("Diário"), categoria: "agendas" },
  diarioLivre: { nome: tl("Diário Livre"), categoria: "agendas" },
  diarioHorario: { nome: tl("Diário Hora a Hora (amplo)"), categoria: "agendas" },
  diarioFloral: { nome: tl("Agenda Floral"), categoria: "floral" },
  floralMensal: { nome: tl("Agenda Floral (mensal)"), categoria: "floral" },
  floralAnual: { nome: tl("Agenda Floral (anual)"), categoria: "floral" },
  diarioComercial: { nome: tl("Diário Comercial (sem horário)"), categoria: "agendas" },
  diarioComercialDuplo: { nome: tl("Diário Comercial (2 dias por página)"), categoria: "agendas" },
  mensalCompleto: { nome: tl("Mensal (completo)"), categoria: "agendas" },
  mensalLivre: { nome: tl("Mensal (agenda comercial)"), categoria: "agendas" },
  mensalComercialDuplo: { nome: tl("Mensal Comercial (2 dias por página)"), categoria: "agendas" },
  anualCompleto: { nome: tl("Anual (completo)"), categoria: "agendas" },
  anualLivre: { nome: tl("Anual (agenda comercial)"), categoria: "agendas" },
  anualComercialDuplo: { nome: tl("Anual Comercial (2 dias por página)"), categoria: "agendas" },
  semanal: { nome: tl("Semanal"), categoria: "agendas" },
  tarefas: { nome: tl("Lista de Tarefas"), categoria: "organizacao" },
  dadosPessoais: { nome: tl("Dados Pessoais"), categoria: "avulsas" },
  calendarios: { nome: tl("Calendários"), categoria: "agendas" },
  plannerMensal: { nome: tl("Planner Mensal"), categoria: "agendas" },
  gratidao: { nome: tl("Diário de Gratidão"), categoria: "bemestar" },
  habitos: { nome: tl("Rastreador de Hábitos"), categoria: "bemestar" },
  financas: { nome: tl("Planejamento Financeiro"), categoria: "organizacao" },
  conteudo: { nome: tl("Planner de Conteúdo"), categoria: "organizacao" },
  refeicoes: { nome: tl("Agenda de Refeições"), categoria: "bemestar" },
  metas: { nome: tl("Mapa de Metas"), categoria: "bemestar" },
  saude: { nome: tl("Registro de Saúde"), categoria: "bemestar" },
  pet: { nome: tl("Pet"), categoria: "bemestar" },
  capa: { nome: tl("Capa"), categoria: "avulsas" },
  sono: { nome: tl("Sono & Bem-estar"), categoria: "bemestar" },
  estudos: { nome: tl("Planner de Estudos"), categoria: "escolar" },
  leitura: { nome: tl("Controle de Leitura"), categoria: "escolar" },
  viagem: { nome: tl("Planner de Viagem"), categoria: "organizacao" },
  compras: { nome: tl("Lista de Compras"), categoria: "organizacao" },
  sonhos: { nome: tl("Diário de Sonhos"), categoria: "bemestar" },
  wishlist: { nome: tl("Wishlist de Metas"), categoria: "organizacao" },
  cadernoUniversitario: { nome: tl("Caderno Universitário"), categoria: "escolar" },
  pautado: { nome: tl("Caderno Pautado (só linhas)"), categoria: "escolar" },
  cadernoReceitas: { nome: tl("Caderno de Receitas Culinárias"), categoria: "criativos" },
  bulletJournal: { nome: tl("Bullet Journal / Caderno Pontilhado"), categoria: "criativos" },
  babyBook: { nome: tl("Diário de Bebê"), categoria: "bemestar" },
  listaChamada: { nome: tl("Lista de Chamada"), categoria: "escolar" },
  boletim: { nome: tl("Boletim Escolar"), categoria: "escolar" },
  planoAula: { nome: tl("Plano de Aula"), categoria: "escolar" },
  caligrafia: { nome: tl("Guia de Caligrafia"), categoria: "criativos" },
  caligrafiaAdulta: { nome: tl("Caligrafia para Adultos"), categoria: "criativos" },
  matematica: { nome: tl("Matemática por Níveis (treino)"), categoria: "escolar" },
  silabas: { nome: tl("Sílabas e Palavras (caligrafia)"), categoria: "criativos" },
  numerosTracados: { nome: tl("Números e Traçados (caligrafia)"), categoria: "criativos" },
  noivas: { nome: tl("Planner de Noivas"), categoria: "criativos" },
  partituras: { nome: tl("Caderno de Partituras"), categoria: "criativos" },
  devocional: { nome: tl("Diário Devocional"), categoria: "criativos" },
  biblia: { nome: tl("Bíblia: estudo e leitura (simplificada e completa)"), categoria: "criativos" },
  agendaAnual: { nome: tl("Agenda Anual Completa"), categoria: "agendas" },
  plannerDatado: { nome: tl("Planner Datado (wire-o)"), categoria: "agendas" },
};

export const TEMPLATE_KEYS = Object.keys(TEMPLATE_MANIFEST);

/**
 * Agrupa os templates por categoria (na ordem de TEMPLATE_CATEGORIAS).
 * `filtro` opcional: texto buscado no nome (sem acento/maiúsculas).
 * Retorna [{ ...categoria, itens: [{ key, nome }] }] sem categorias vazias.
 */
const norm = (t) =>
  t.normalize(tl("NFD")).replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function getTemplatesPorCategoria(filtro = "") {
  const q = norm(filtro.trim());
  return TEMPLATE_CATEGORIAS.map((cat) => ({
    ...cat,
    itens: Object.entries(TEMPLATE_MANIFEST)
      .filter(([, t]) => t.categoria === cat.id)
      .filter(([, t]) => !q || norm(t.nome).includes(q))
      .map(([key, t]) => ({ key, nome: t.nome })),
  })).filter((cat) => cat.itens.length > 0);
}
