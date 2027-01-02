import { tl } from "../i18n";
// src/components/MiniaturaModelo.jsx
//
// Miniatura desenhada em CSS que mostra, de forma esquemática, como é a página de cada
// modelo (linhas, horários, grade do mês, calendários, checklist...). Assim a galeria deixa
// de ser uma lista de nomes e o usuário reconhece o modelo só de olhar.

// Qual desenho usar para cada modelo (a chave é a mesma do manifest).
const PADRAO = {
  semData: "linhas", diario: "horas", diarioLivre: "linhas", diarioHorario: "horas",
  diarioFloral: "floral", floralMensal: "floral", floralAnual: "floral",
  diarioComercial: "linhas", diarioComercialDuplo: "duplo", mensalCompleto: "mes", mensalLivre: "mes",
  mensalComercialDuplo: "duplo", anualCompleto: "ano", anualLivre: "ano", anualComercialDuplo: "duplo",
  semanal: "semana", tarefas: "check", dadosPessoais: "dados", calendarios: "ano", plannerMensal: "mes",
  gratidao: "linhas", habitos: "tabela", financas: "tabela", conteudo: "mes", refeicoes: "semana",
  metas: "check", saude: "tabela", pet: "dados", capa: "capa", sono: "linhas", estudos: "semana",
  leitura: "tabela", viagem: "check", compras: "check", sonhos: "linhas", wishlist: "check",
  cadernoUniversitario: "pauta", pautado: "pauta", cadernoReceitas: "dados", bulletJournal: "pontos",
  babyBook: "floral", listaChamada: "tabela", boletim: "tabela", planoAula: "dados", caligrafia: "tracado",
  silabas: "tracado", caligrafiaAdulta: "tracado", numerosTracados: "tracado", matematica: "tabela", noivas: "check", partituras: "partitura",
  devocional: "linhas", agendaAnual: "horas", plannerDatado: "semana",
};
const POR_CATEGORIA = { agendas: "linhas", floral: "floral", bemestar: "check", organizacao: "check", escolar: "pauta", criativos: "pontos", avulsas: "dados" };

export const ROTULO_PADRAO = {
  linhas: "Linhas", horas: tl("Horários"), duplo: tl("2 dias por página"), mes: "Mensal", ano: "Anual", semana: tl("Semanal"),
  check: "Checklist", pontos: "Pontilhado", capa: tl("Capa"), dados: tl("Formulário"), tabela: "Tabela", floral: tl("Floral"),
  pauta: "Pautado", tracado: tl("Caligrafia"), partitura: "Partitura",
};

export const padraoDe = (key, categoria) => PADRAO[key] || POR_CATEGORIA[categoria] || "linhas";

// Cores de destaque por categoria (usadas na miniatura, no selo e no realce do card).
export const COR_CATEGORIA = {
  agendas: { fg: "#24344D", bg: "#E4ECF3" },
  floral: { fg: "#A6465B", bg: "#F6E4E8" },
  bemestar: { fg: "#2E7355", bg: "#E1F0E8" },
  organizacao: { fg: "#8B6A1F", bg: "#F3E8C9" },
  escolar: { fg: "#3D5FA0", bg: "#E3EAF7" },
  criativos: { fg: "#7A4A8C", bg: "#EEE3F3" },
  avulsas: { fg: "#5C5A55", bg: "#ECEAE4" },
};

const Linhas = ({ n = 7, gap = 6, cls = "" }) => (
  <div className={`flex flex-col ${cls}`} style={{ gap }}>
    {Array.from({ length: n }).map((_, i) => <i key={i} className="block h-px bg-current opacity-25" />)}
  </div>
);
const Faixa = ({ cor, h = 9 }) => <i className="block rounded-sm" style={{ background: cor, height: h }} />;

function Desenho({ tipo, cor }) {
  switch (tipo) {
    case "horas":
      return (<><Faixa cor={cor} /><div className="mt-2 flex flex-col gap-[5px]">{Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="flex items-center gap-1"><i className="block w-2 h-[3px] rounded-full" style={{ background: cor, opacity: 0.55 }} /><i className="block flex-1 h-px bg-current opacity-25" /></div>))}</div></>);
    case "mes":
      return (<><Faixa cor={cor} /><div className="mt-2 grid grid-cols-7 gap-[2px]">{Array.from({ length: 35 }).map((_, i) => (
        <i key={i} className="block aspect-square rounded-[1px]" style={{ background: i % 7 === 6 ? cor : "currentColor", opacity: i % 7 === 6 ? 0.28 : 0.14 }} />))}</div></>);
    case "ano":
      return (<div className="grid grid-cols-3 gap-x-2 gap-y-2.5 mt-0.5">{Array.from({ length: 12 }).map((_, i) => (
        <div key={i}><i className="block h-[3px] rounded-full mb-[2px]" style={{ background: cor }} /><div className="grid grid-cols-7 gap-px">{Array.from({ length: 21 }).map((__, j) => <i key={j} className="block aspect-square bg-current opacity-20" />)}</div></div>))}</div>);
    case "semana":
      return (<><Faixa cor={cor} /><div className="mt-2 grid grid-cols-2 gap-1.5">{Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="rounded-[2px] border border-current/20 p-[3px]"><i className="block h-[3px] w-1/2 rounded-full mb-1" style={{ background: cor, opacity: 0.7 }} /><Linhas n={2} gap={4} /></div>))}</div></>);
    case "check":
      return (<><Faixa cor={cor} /><div className="mt-2 flex flex-col gap-[6px]">{Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-1.5"><i className="block w-[6px] h-[6px] rounded-full border" style={{ borderColor: cor }} /><i className="block flex-1 h-px bg-current opacity-25" /></div>))}</div></>);
    case "pontos":
      return <div className="absolute inset-3 opacity-70" style={{ backgroundImage: `radial-gradient(${cor} 1.1px, transparent 1.2px)`, backgroundSize: "9px 9px" }} />;
    case "capa":
      return (<div className="absolute inset-0 flex flex-col items-center justify-center gap-2" style={{ background: `linear-gradient(160deg, ${cor}, ${cor}cc)` }}>
        <i className="block w-9 h-9 rounded-full border-2 border-white/70" /><i className="block w-12 h-[3px] rounded-full bg-white/80" /><i className="block w-8 h-[3px] rounded-full bg-white/50" /></div>);
    case "dados":
      return (<><Faixa cor={cor} /><div className="mt-2 flex flex-col gap-[7px]">{Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-end gap-1.5"><i className="block w-5 h-[3px] rounded-full" style={{ background: cor, opacity: 0.6 }} /><i className="block flex-1 h-px bg-current opacity-30" /></div>))}</div></>);
    case "tabela":
      return (<><Faixa cor={cor} /><div className="mt-2 grid grid-cols-4 border-l border-t border-current/20">{Array.from({ length: 36 }).map((_, i) => (
        <i key={i} className="block h-[9px] border-r border-b border-current/20" style={i < 4 ? { background: cor, opacity: 0.18 } : undefined} />))}</div></>);
    case "floral":
      return (<><div className="relative h-10 -mx-1 -mt-1">{[[4, 4, 14], [20, 0, 10], [32, 8, 16], [46, 2, 9]].map(([l, t, s], i) => (
        <i key={i} className="absolute block rounded-full" style={{ left: l, top: t, width: s, height: s, background: cor, opacity: 0.22 + i * 0.06 }} />))}</div>
        <div className="mt-1"><Linhas n={7} gap={6} /></div></>);
    case "pauta":
      return (<div className="relative"><i className="absolute block w-px h-[92px] -top-1" style={{ left: 9, background: "#d9534f", opacity: 0.5 }} /><div className="pl-3 pt-1"><Linhas n={9} gap={7} /></div></div>);
    case "tracado":
      return (<div className="flex flex-col gap-2 pt-1">{Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-[3px]"><i className="block h-px bg-current opacity-30" /><i className="block h-px opacity-40" style={{ background: `repeating-linear-gradient(90deg, ${cor} 0 3px, transparent 3px 6px)` }} /><i className="block h-px bg-current opacity-30" /></div>))}</div>);
    case "partitura":
      return (<div className="flex flex-col gap-2.5 pt-1">{Array.from({ length: 4 }).map((_, i) => <Linhas key={i} n={5} gap={2.5} />)}</div>);
    case "duplo":
      return (<div className="flex flex-col gap-2">{[0, 1].map((k) => (<div key={k}><Faixa cor={cor} h={6} /><div className="mt-1.5"><Linhas n={4} gap={5} /></div></div>))}</div>);
    default: // linhas
      return (<><Faixa cor={cor} /><div className="mt-2"><Linhas n={9} gap={6} /></div></>);
  }
}

export default function MiniaturaModelo({ tipo, categoria, tamanho = "md" }) {
  const c = COR_CATEGORIA[categoria] || COR_CATEGORIA.agendas;
  const h = tamanho === "lg" ? "h-44" : "h-36";
  return (
    <div className={`relative ${h} rounded-xl overflow-hidden flex items-center justify-center`} style={{ background: c.bg }} aria-hidden="true">
      <div className="relative h-[86%] aspect-[3/4] bg-white rounded-[3px] overflow-hidden p-2.5 shadow-[0_6px_16px_-6px_rgba(36,52,77,.45)] text-[#24344D] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-[-1.5deg]">
        <Desenho tipo={tipo} cor={c.fg} />
      </div>
    </div>
  );
}
