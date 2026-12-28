// src/components/EtapasAgenda.jsx
//
// Indicador de etapas do fluxo da agenda (Modelo → Configurações → Visualização).
// Aparece só nessas três páginas e deixa claro onde o usuário está e o que vem depois.

import { NavLink, useLocation } from "react-router-dom";
import { MdCheck } from "react-icons/md";
import { tl } from "../i18n";

const ETAPAS = [
  { to: "/templates", titulo: tl("Modelo"), dica: tl("Escolha o miolo") },
  { to: "/config", titulo: tl("Configurações"), dica: tl("Cores, fonte e páginas") },
  { to: "/preview", titulo: tl("Visualização"), dica: tl("Confira e baixe o PDF") },
];

export default function EtapasAgenda() {
  const { pathname } = useLocation();
  const atual = ETAPAS.findIndex((e) => e.to === pathname);
  if (atual < 0) return null;
  return (
    <nav aria-label={tl("Etapas da agenda")} className="print:hidden max-w-6xl mx-auto px-5 sm:px-6 pt-5">
      <ol className="flex items-center gap-2 sm:gap-3">
        {ETAPAS.map((e, i) => {
          const feito = i < atual, ativo = i === atual;
          return (
            <li key={e.to} className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 last:flex-none">
              <NavLink to={e.to} aria-current={ativo ? "step" : undefined} className="flex items-center gap-2.5 min-w-0 group">
                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border-2 transition-colors ${
                  ativo ? "bg-[#24344D] border-[#24344D] text-[#F6F1E7]" : feito ? "bg-[#B8933D] border-[#B8933D] text-white" : "bg-[#FBF8F1] border-[#D8CBA8] text-[#8B6A1F]"
                }`}>
                  {feito ? <MdCheck className="w-4 h-4" /> : i + 1}
                </span>
                <span className="min-w-0 hidden sm:block leading-tight">
                  <span className={`block text-xs font-bold truncate ${ativo ? "text-[#24344D]" : "text-[#6B6458] group-hover:text-[#24344D]"}`}>{e.titulo}</span>
                  <span className="block text-[10px] text-[#8B6A1F] truncate">{e.dica}</span>
                </span>
                {ativo && <span className="sm:hidden text-xs font-bold text-[#24344D]">{e.titulo}</span>}
              </NavLink>
              {i < ETAPAS.length - 1 && <span aria-hidden="true" className={`h-0.5 flex-1 rounded-full ${feito ? "bg-[#B8933D]" : "bg-[#D8CBA8]"}`} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
