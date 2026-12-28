import { tl } from "../i18n";
// src/config/businessProfiles.js

// ============================================
// PERFIL BASE (padrão)
// ============================================
const BASE_PROFILE = {
  id: "default",
  nome: tl("Geral"),
  icon: "📋",
  description: tl("Perfil padrão para qualquer tipo de negócio"),
  slogan: tl("Organize sua agenda profissionalmente"),

  colors: {
    primary: "#475569",
    secondary: "#cbd5e1",
    background: "#f8fafc",
    numeroDia: "#1e293b",
    hora: "#1e293b", // cor para horários e textos da tabela
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Cliente"),
    servico: tl("Compromisso"),
    valor: "Valor",
    status: tl("Status"),
  },

  campos: {
    cliente: tl("Cliente"),
    servico: tl("Compromisso"),
    extra: tl("Observações"),
    valor: "Valor",
    status: tl("Status"),
  },

  layout: {
    mostrarValor: true,
    mostrarStatus: true,
    mostrarHoraInicio: true,
    mostrarHoraFim: false,
  },

  horario: {
    inicio: "08:00",
    fim: "20:00",
    intervalo: 30,
    diasUteis: [1, 2, 3, 4, 5],
  },

  placeholders: {
    cliente: tl("Nome do cliente"),
    servico: tl("Descreva o serviço"),
    extra: tl("Observações adicionais"),
    valor: "R$ 0,00",
    status: tl("Pendente / Concluído"),
  },

  keywords: ["geral", "padrão", "negócio"],
};

// ============================================
// PERFIL ADVOGADO
// ============================================
const ADVOGADO_PROFILE = {
  ...BASE_PROFILE,
  id: "advogado",
  nome: tl("Advogado"),
  icon: "⚖️",
  description: tl("Perfil otimizado para profissionais do direito"),
  slogan: tl("Organização jurídica profissional"),

  colors: {
    primary: "#44403c",
    secondary: "#d6d3d1",
    background: "#f5f5f4",
    numeroDia: "#1e293b",
    hora: "#1e293b",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Cliente"),
    servico: tl("Processo / Ação"),
    valor: "Honorários",
    status: tl("Status do Processo"),
  },

  campos: {
    cliente: tl("Cliente"),
    servico: tl("Processo / Ação"),
    extra: tl("Número do Processo"),
    valor: "Honorários",
    status: tl("Status do Processo"),
  },

  placeholders: {
    cliente: tl("Nome do cliente"),
    servico: tl("Nº do processo / Descrição"),
    extra: "Ex: 0012345-67.2023",
    valor: "R$ 0,00",
    status: tl("Andamento / Concluído"),
  },

  keywords: ["direito", "jurídico", "advocacia", "processo"],
};

// ============================================
// PERFIL MÉDICO
// ============================================
const MEDICO_PROFILE = {
  ...BASE_PROFILE,
  id: "medico",
  nome: tl("Médico"),
  icon: "🩺",
  description: tl("Perfil para profissionais da saúde"),
  slogan: tl("Agenda clínica profissional"),

  colors: {
    primary: "#0369a1",
    secondary: "#bae6fd",
    background: "#f0f9ff",
    numeroDia: "#1e293b",
    hora: "#0c4a6e",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Paciente"),
    servico: "Procedimento / Consulta",
    valor: "Valor da Consulta",
    status: tl("Status do Paciente"),
  },

  campos: {
    cliente: tl("Paciente"),
    servico: "Procedimento / Consulta",
    extra: tl("Convênio"),
    valor: "Valor da Consulta",
    status: tl("Status do Paciente"),
  },

  placeholders: {
    cliente: tl("Nome do paciente"),
    servico: tl("Tipo de consulta"),
    extra: tl("Nome do convênio"),
    valor: "R$ 0,00",
    status: "Agendado / Realizado",
  },

  keywords: ["saúde", "médico", "hospital", "consulta"],
};

// ============================================
// PERFIL MANICURE
// ============================================
const MANICURE_PROFILE = {
  ...BASE_PROFILE,
  id: "manicure",
  nome: tl("Manicure"),
  icon: "💅",
  description: tl("Perfil para profissionais de beleza e estética"),
  slogan: tl("Agenda de atendimentos"),

  colors: {
    primary: "#db2777",
    secondary: "#fbcfe8",
    background: "#fdf2f8",
    numeroDia: "#1e293b",
    hora: "#831843",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Cliente"),
    servico: tl("Serviço"),
    valor: "Valor",
    status: tl("Status"),
  },

  campos: {
    cliente: tl("Cliente"),
    servico: tl("Serviço"),
    extra: tl("Observações"),
    valor: "Valor",
    status: tl("Status"),
  },

  placeholders: {
    cliente: tl("Nome da cliente"),
    servico: "Ex: Unhas, Sobrancelha",
    extra: tl("Observações sobre o atendimento"),
    valor: "R$ 0,00",
    status: "Pendente / Realizado",
  },

  keywords: ["beleza", "estética", "unhas", "manicure"],
};

// ============================================
// PERFIL PERSONAL TRAINER
// ============================================
const PERSONAL_TRAINER_PROFILE = {
  ...BASE_PROFILE,
  id: "personalTrainer",
  nome: tl("Personal Trainer"),
  icon: "💪",
  description: tl("Perfil para profissionais de educação física"),
  slogan: tl("Transforme vidas através do movimento"),

  colors: {
    primary: "#dc2626",
    secondary: "#fca5a5",
    background: "#fef2f2",
    numeroDia: "#1e293b",
    hora: "#7f1d1d",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Aluno"),
    servico: "Treino / Atividade",
    valor: "Valor da Sessão",
    status: tl("Progresso"),
  },

  campos: {
    cliente: tl("Aluno"),
    servico: "Treino / Atividade",
    extra: tl("Série / Carga"),
    valor: "Valor da Sessão",
    status: tl("Progresso"),
  },

  placeholders: {
    cliente: tl("Nome do aluno"),
    servico: "Ex: Treino A - Superiores",
    extra: "3x12 supino, 4x10 remada",
    valor: "R$ 0,00",
    status: tl("Iniciante / Intermediário / Avançado"),
  },

  keywords: ["treino", "academia", "fitness", "musculação"],
};

// ============================================
// PERFIL PSICÓLOGO
// ============================================
const PSICOLOGO_PROFILE = {
  ...BASE_PROFILE,
  id: "psicologo",
  nome: tl("Psicólogo(a)"),
  icon: "🧠",
  description: tl("Perfil para profissionais da psicologia"),
  slogan: tl("Cuidando da mente e das emoções"),

  colors: {
    primary: "#7c3aed",
    secondary: "#c4b5fd",
    background: "#f5f3ff",
    numeroDia: "#1e293b",
    hora: "#4c1d95",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Paciente"),
    servico: tl("Sessão / Abordagem"),
    valor: "Valor da Sessão",
    status: tl("Evolução"),
  },

  campos: {
    cliente: tl("Paciente"),
    servico: tl("Sessão / Abordagem"),
    extra: tl("Tema da Sessão"),
    valor: "Valor da Sessão",
    status: tl("Evolução"),
  },

  placeholders: {
    cliente: tl("Nome do paciente"),
    servico: tl("Abordagem: TCC / Psicanálise"),
    extra: tl("Trabalhando ansiedade"),
    valor: "R$ 0,00",
    status: tl("Evolução positiva"),
  },

  keywords: ["psicologia", "terapia", tl("saúde mental"), "bem-estar"],
};

// ============================================
// PERFIL FOTÓGRAFO
// ============================================
const FOTOGRAFO_PROFILE = {
  ...BASE_PROFILE,
  id: "fotografo",
  nome: tl("Fotógrafo"),
  icon: "📸",
  description: tl("Perfil para fotógrafos profissionais"),
  slogan: tl("Capturando momentos especiais"),

  colors: {
    primary: "#1a1a2e",
    secondary: "#e2e8f0",
    background: "#fafafa",
    numeroDia: "#1e293b",
    hora: "#0f172a",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Cliente"),
    servico: tl("Tipo de Ensaio"),
    valor: "Valor do Pacote",
    status: tl("Status"),
  },

  campos: {
    cliente: tl("Cliente"),
    servico: tl("Tipo de Ensaio"),
    extra: tl("Local"),
    valor: "Valor do Pacote",
    status: tl("Status"),
  },

  placeholders: {
    cliente: tl("Nome do cliente"),
    servico: tl("Ex: Casamento, Aniversário"),
    extra: tl("Local do ensaio"),
    valor: "R$ 0,00",
    status: "Agendado / Realizado",
  },

  keywords: ["fotografia", "ensaio", "fotos", "casamento"],
};

// ============================================
// PERFIL CONSULTOR
// ============================================
const CONSULTOR_PROFILE = {
  ...BASE_PROFILE,
  id: "consultor",
  nome: tl("Consultor"),
  icon: "💼",
  description: tl("Perfil para consultores e assessores"),
  slogan: tl("Consultoria profissional de resultados"),

  colors: {
    primary: "#0f766e",
    secondary: "#ccfbf1",
    background: "#f0fdfa",
    numeroDia: "#1e293b",
    hora: "#134e4a",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Cliente"),
    servico: "Projeto / Consultoria",
    valor: "Valor do Projeto",
    status: tl("Status"),
  },

  campos: {
    cliente: tl("Cliente"),
    servico: "Projeto / Consultoria",
    extra: tl("Prazo"),
    valor: "Valor do Projeto",
    status: tl("Status"),
  },

  placeholders: {
    cliente: tl("Nome do cliente"),
    servico: tl("Ex: Planejamento Estratégico"),
    extra: tl("Prazo: 30 dias"),
    valor: "R$ 0,00",
    status: tl("Em andamento / Concluído"),
  },

  keywords: ["consultoria", "projetos", "estratégia", "negócios"],
};

// ============================================
// PERFIL PROFESSOR
// ============================================
const PROFESSOR_PROFILE = {
  ...BASE_PROFILE,
  id: "professor",
  nome: tl("Professor"),
  icon: "📚",
  description: tl("Perfil para educadores e professores"),
  slogan: tl("Educação que transforma"),

  colors: {
    primary: "#b45309",
    secondary: "#fde68a",
    background: "#fffbeb",
    numeroDia: "#1e293b",
    hora: "#78350f",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Aluno"),
    servico: "Disciplina / Aula",
    valor: "Valor da Hora",
    status: tl("Status"),
  },

  campos: {
    cliente: tl("Aluno"),
    servico: "Disciplina / Aula",
    extra: tl("Turma"),
    valor: "Valor da Hora",
    status: tl("Status"),
  },

  placeholders: {
    cliente: tl("Nome do aluno"),
    servico: tl("Ex: Matemática, Português"),
    extra: "Turma A / B",
    valor: "R$ 0,00",
    status: "Pendente / Realizado",
  },

  keywords: ["educação", "aula", "professor", "escola"],
};

// ============================================
// PERFIL DENTISTA
// ============================================
const DENTISTA_PROFILE = {
  ...BASE_PROFILE,
  id: "dentista",
  nome: tl("Dentista"),
  icon: "🦷",
  description: tl("Perfil para cirurgiões-dentistas e clínicas odontológicas"),
  slogan: tl("Sorrisos organizados, agenda impecável"),

  colors: {
    primary: "#0e7490",
    secondary: "#a5f3fc",
    background: "#ecfeff",
    numeroDia: "#1e293b",
    hora: "#164e63",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Paciente"),
    servico: tl("Procedimento"),
    valor: "Valor do Procedimento",
    status: tl("Status do Tratamento"),
  },

  campos: {
    cliente: tl("Paciente"),
    servico: tl("Procedimento"),
    extra: tl("Convênio / Plano"),
    valor: "Valor do Procedimento",
    status: tl("Status do Tratamento"),
  },

  placeholders: {
    cliente: tl("Nome do paciente"),
    servico: tl("Ex: Limpeza, Canal, Restauração"),
    extra: tl("Nome do convênio"),
    valor: "R$ 0,00",
    status: tl("Em andamento / Concluído"),
  },

  keywords: ["dentista", "odontologia", "dental", "ortodontia"],
};

// ============================================
// PERFIL NUTRICIONISTA
// ============================================
const NUTRICIONISTA_PROFILE = {
  ...BASE_PROFILE,
  id: "nutricionista",
  nome: tl("Nutricionista"),
  icon: "🥗",
  description: tl("Perfil para nutricionistas e consultórios de nutrição"),
  slogan: tl("Saúde e equilíbrio em cada consulta"),

  colors: {
    primary: "#15803d",
    secondary: "#bbf7d0",
    background: "#f0fdf4",
    numeroDia: "#1e293b",
    hora: "#14532d",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Paciente"),
    servico: tl("Tipo de Consulta"),
    valor: "Valor da Consulta",
    status: tl("Evolução"),
  },

  campos: {
    cliente: tl("Paciente"),
    servico: tl("Tipo de Consulta"),
    extra: "Objetivo / Plano Alimentar",
    valor: "Valor da Consulta",
    status: tl("Evolução"),
  },

  placeholders: {
    cliente: tl("Nome do paciente"),
    servico: tl("Ex: Retorno, Avaliação inicial"),
    extra: tl("Emagrecimento / Ganho de massa"),
    valor: "R$ 0,00",
    status: tl("Em acompanhamento"),
  },

  keywords: ["nutrição", "dieta", "alimentação", "nutricionista"],
};

// ============================================
// PERFIL BARBEIRO
// ============================================
const BARBEIRO_PROFILE = {
  ...BASE_PROFILE,
  id: "barbeiro",
  nome: tl("Barbeiro"),
  icon: "💈",
  description: tl("Perfil para barbeiros e barbearias"),
  slogan: tl("Estilo e precisão em cada corte"),

  colors: {
    primary: "#1c1917",
    secondary: "#d6d3d1",
    background: "#fafaf9",
    numeroDia: "#1e293b",
    hora: "#292524",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Cliente"),
    servico: tl("Serviço"),
    valor: "Valor",
    status: tl("Status"),
  },

  campos: {
    cliente: tl("Cliente"),
    servico: tl("Serviço"),
    extra: tl("Observações"),
    valor: "Valor",
    status: tl("Status"),
  },

  placeholders: {
    cliente: tl("Nome do cliente"),
    servico: "Ex: Corte, Barba, Sobrancelha",
    extra: tl("Preferências do cliente"),
    valor: "R$ 0,00",
    status: tl("Agendado / Concluído"),
  },

  keywords: ["barbearia", "barbeiro", "corte", "barba"],
};

// ============================================
// PERFIL TATUADOR
// ============================================
const TATUADOR_PROFILE = {
  ...BASE_PROFILE,
  id: "tatuador",
  nome: tl("Tatuador(a)"),
  icon: "🖋️",
  description: tl("Perfil para tatuadores e estúdios de tatuagem"),
  slogan: tl("Arte que fica para sempre"),

  colors: {
    primary: "#18181b",
    secondary: "#a1a1aa",
    background: "#f4f4f5",
    numeroDia: "#1e293b",
    hora: "#09090b",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Cliente"),
    servico: tl("Estilo / Tema da Tattoo"),
    valor: "Valor da Sessão",
    status: tl("Status"),
  },

  campos: {
    cliente: tl("Cliente"),
    servico: tl("Estilo / Tema da Tattoo"),
    extra: tl("Tamanho / Local no Corpo"),
    valor: "Valor da Sessão",
    status: tl("Status"),
  },

  placeholders: {
    cliente: tl("Nome do cliente"),
    servico: "Ex: Realismo, Fineline",
    extra: tl("Ex: 15cm, antebraço"),
    valor: "R$ 0,00",
    status: tl("Orçado / Agendado / Concluído"),
  },

  keywords: ["tatuagem", "tattoo", "tatuador", "estúdio"],
};

// ============================================
// PERFIL DESIGNER DE SOBRANCELHAS
// ============================================
const DESIGNER_SOBRANCELHAS_PROFILE = {
  ...BASE_PROFILE,
  id: "designerSobrancelhas",
  nome: tl("Designer de Sobrancelhas"),
  icon: "✨",
  description: tl("Perfil para designers de sobrancelhas e cílios"),
  slogan: tl("Realçando o seu melhor olhar"),

  colors: {
    primary: "#9d174d",
    secondary: "#fbcfe8",
    background: "#fdf2f8",
    numeroDia: "#1e293b",
    hora: "#831843",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Cliente"),
    servico: tl("Serviço"),
    valor: "Valor",
    status: tl("Status"),
  },

  campos: {
    cliente: tl("Cliente"),
    servico: tl("Serviço"),
    extra: tl("Técnica Utilizada"),
    valor: "Valor",
    status: tl("Status"),
  },

  placeholders: {
    cliente: tl("Nome da cliente"),
    servico: tl("Ex: Design, Henna, Micropigmentação"),
    extra: "Ex: Fio a fio, volume russo",
    valor: "R$ 0,00",
    status: "Agendado / Realizado",
  },

  keywords: ["sobrancelha", "cílios", "design", "henna", "micropigmentação"],
};

// ============================================
// PERFIL CORRETOR DE IMÓVEIS
// ============================================
const CORRETOR_IMOVEIS_PROFILE = {
  ...BASE_PROFILE,
  id: "corretorImoveis",
  nome: tl("Corretor de Imóveis"),
  icon: "🏠",
  description: tl("Perfil para corretores e consultores imobiliários"),
  slogan: tl("Conectando pessoas ao lar ideal"),

  colors: {
    primary: "#78350f",
    secondary: "#fde68a",
    background: "#fffbeb",
    numeroDia: "#1e293b",
    hora: "#451a03",
  },

  labels: {
    hora: tl("Hora"),
    cliente: tl("Cliente"),
    servico: tl("Tipo de Imóvel / Visita"),
    valor: "Valor do Imóvel",
    status: tl("Status da Negociação"),
  },

  campos: {
    cliente: tl("Cliente"),
    servico: tl("Tipo de Imóvel / Visita"),
    extra: tl("Endereço do Imóvel"),
    valor: "Valor do Imóvel",
    status: tl("Status da Negociação"),
  },

  placeholders: {
    cliente: tl("Nome do cliente"),
    servico: tl("Ex: Visita, Apresentação de proposta"),
    extra: tl("Endereço completo do imóvel"),
    valor: "R$ 0,00",
    status: tl("Em negociação / Fechado"),
  },

  keywords: ["imóveis", "corretor", "imobiliária", "aluguel", "venda"],
};

// ============================================
// PERFIL VETERINÁRIO
// ============================================
const VETERINARIO_PROFILE = {
  ...BASE_PROFILE,
  id: "veterinario",
  nome: tl("Veterinário(a)"),
  icon: "🐾",
  description: tl("Perfil para veterinários e clínicas veterinárias"),
  slogan: tl("Cuidando de quem não pode falar"),

  colors: {
    primary: "#0d9488",
    secondary: "#99f6e4",
    background: "#f0fdfa",
    numeroDia: "#1e293b",
    hora: "#115e59",
  },

  labels: {
    hora: tl("Hora"),
    cliente: "Tutor / Pet",
    servico: tl("Procedimento"),
    valor: "Valor da Consulta",
    status: tl("Status do Atendimento"),
  },

  campos: {
    cliente: "Tutor / Pet",
    servico: tl("Procedimento"),
    extra: tl("Espécie / Raça"),
    valor: "Valor da Consulta",
    status: tl("Status do Atendimento"),
  },

  placeholders: {
    cliente: tl("Nome do tutor e do pet"),
    servico: "Ex: Consulta, Vacina, Cirurgia",
    extra: tl("Ex: Cão, SRD"),
    valor: "R$ 0,00",
    status: "Agendado / Atendido",
  },

  keywords: ["veterinário", "pet", "animais", tl("clínica veterinária")],
};

// ============================================
// EXPORTAÇÕES
// ============================================

export const BUSINESS_PROFILES = {
  default: BASE_PROFILE,
  advogado: ADVOGADO_PROFILE,
  medico: MEDICO_PROFILE,
  manicure: MANICURE_PROFILE,
  personalTrainer: PERSONAL_TRAINER_PROFILE,
  psicologo: PSICOLOGO_PROFILE,
  fotografo: FOTOGRAFO_PROFILE,
  consultor: CONSULTOR_PROFILE,
  professor: PROFESSOR_PROFILE,
  dentista: DENTISTA_PROFILE,
  nutricionista: NUTRICIONISTA_PROFILE,
  barbeiro: BARBEIRO_PROFILE,
  tatuador: TATUADOR_PROFILE,
  designerSobrancelhas: DESIGNER_SOBRANCELHAS_PROFILE,
  corretorImoveis: CORRETOR_IMOVEIS_PROFILE,
  veterinario: VETERINARIO_PROFILE,
};

export function getBusinessProfile(id) {
  return BUSINESS_PROFILES[id] || BUSINESS_PROFILES.default;
}

export function getBusinessProfileOptions() {
  return Object.values(BUSINESS_PROFILES).map((profile) => ({
    id: profile.id,
    label: `${profile.icon} ${profile.nome}`,
    description: profile.description,
    icon: profile.icon,
    nome: profile.nome,
  }));
}

export function getBusinessProfileByKeyword(keyword) {
  const lowerKeyword = keyword.toLowerCase();
  return (
    Object.values(BUSINESS_PROFILES).find((profile) =>
      profile.keywords?.some((k) => k.toLowerCase().includes(lowerKeyword)),
    ) || BUSINESS_PROFILES.default
  );
}

export const BUSINESS_PROFILES_LEGACY = Object.fromEntries(
  Object.entries(BUSINESS_PROFILES).map(([key, profile]) => [
    key,
    {
      nome: profile.nome,
      theme: key,
      icon: profile.icon,
      slogan: profile.slogan,
      campos: profile.campos,
    },
  ]),
);

export default BUSINESS_PROFILES;
