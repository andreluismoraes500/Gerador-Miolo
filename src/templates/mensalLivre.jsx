// src/templates/mensalLivre.jsx
//
// Template "Mensal (agenda comercial)" — mesma estrutura do Mensal (completo),
// mas usando o layout DiaComercial (sem grade de horário fixa, sem colunas de
// pagamento Dinheiro/Cartão/Pix) — igual ao Diário Comercial, só que para o
// mês inteiro.

import DiaComercial from "../components/layouts/DiaComercial";
import { MdCalendarToday } from "react-icons/md";
import { gerarDiasDoMes } from "../utils/agendaUtils";
import { tl } from "../i18n";

export default {
  nome: tl("Mensal (agenda comercial)"),
  layout: (props) => {
    const { selectedDate, printing, ...rest } = props;
    const [y, m] = selectedDate.split("-").map(Number);
    const data = new Date(y, m - 1, 1);
    const dias = gerarDiasDoMes(y, m - 1);

    if (!printing) {
      return (
        <div className="max-w-[210mm] mx-auto p-12 text-center">
          <div>
            <MdCalendarToday className="mx-auto text-gray-300 w-10 h-10 mb-3" />
            <p className="text-md font-light text-gray-700">{tl("Agenda Mensal (comercial):{0}", { 0: " " })}<span className="font-semibold capitalize">
                {data.toLocaleDateString("pt-BR", {
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </p>
            <p className="text-xs text-gray-400 mt-2">{tl("Tema:")}{" "}<span className="uppercase font-bold">{props.colorTheme}</span>{tl(". Sem horário fixo e sem colunas de pagamento (Dinheiro/Cartão/Pix).")}</p>
          </div>
        </div>
      );
    }

    return (
      <div className="print-container">
        {dias.map((dia, i) => (
          <div key={i} className="page-break">
            <DiaComercial data={dia} {...rest} />
          </div>
        ))}
      </div>
    );
  },
};
