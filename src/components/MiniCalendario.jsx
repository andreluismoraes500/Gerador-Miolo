// src/components/MiniCalendario.jsx
//
// Mini calendário do mês, para o canto superior esquerdo das páginas do
// Diário Comercial (1 dia/página e 2 dias/página). Marca o dia em foco
// com um selo sólido — estilo comercial/profissional, sem enfeites.

import { getFeriado, getComemorativa } from "../utils/agendaUtils";
import { iniciaisDias } from "../i18n";

const DIAS_SEMANA = iniciaisDias(0);

function gerarSemanas(ano, mes) {
  const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
  const totalDias = new Date(ano, mes + 1, 0).getDate();
  const semanas = [];
  let semanaAtual = Array(7).fill(null);
  let cursor = primeiroDiaSemana;
  for (let d = 1; d <= totalDias; d++) {
    semanaAtual[cursor] = d;
    cursor++;
    if (cursor === 7) {
      semanas.push(semanaAtual);
      semanaAtual = Array(7).fill(null);
      cursor = 0;
    }
  }
  if (semanaAtual.some((v) => v !== null)) semanas.push(semanaAtual);
  return semanas;
}

export default function MiniCalendario({
  data,
  diaSecundario, // opcional: um segundo dia a destacar (folha de 2 dias/página)
  primaryColor = "#000000",
  secondaryColor = "#cbd5e1",
  compact = false,
}) {
  const ano = data.getFullYear();
  const mes = data.getMonth();
  const semanas = gerarSemanas(ano, mes);
  const diaFoco = data.getDate();
  const diaFoco2 =
    diaSecundario && diaSecundario.getMonth() === mes
      ? diaSecundario.getDate()
      : null;

  const cellSize = compact ? "h-[10px] w-[10px] text-[6.5px]" : "h-[15px] w-[15px] text-[9px]";
  const boxWidth = compact ? "w-[29mm]" : "w-[44mm]";
  const nomeMes = data.toLocaleDateString("pt-BR", { month: "long" });

  return (
    <div
      className={`mini-cal shrink-0 select-none rounded-lg border bg-white ${boxWidth} ${
        compact ? "p-1" : "p-2"
      }`}
      style={{
        borderColor: secondaryColor,
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
      }}
    >
      <p
        className={`text-center capitalize font-bold leading-none ${
          compact ? "text-[7px] mb-[2px]" : "text-[10px] mb-1.5"
        }`}
        style={{ color: primaryColor }}
      >
        {nomeMes} <span className="font-normal opacity-60">{ano}</span>
      </p>
      <div
        className={`grid grid-cols-7 border-b mb-[2px] ${
          compact ? "gap-x-0 pb-[1px]" : "gap-x-[2px] pb-[3px]"
        }`}
        style={{ borderBottomColor: secondaryColor }}
      >
        {DIAS_SEMANA.map((d, i) => (
          <span
            key={i}
            className={`flex items-center justify-center font-bold ${cellSize}`}
            style={{ color: primaryColor, opacity: 0.75 }}
          >
            {d}
          </span>
        ))}
      </div>

      <div
        className={`grid grid-cols-7 gap-y-[2px] ${
          compact ? "gap-x-0" : "gap-x-[2px]"
        }`}
      >
        {semanas.map((semana, si) =>
          semana.map((dia, di) => {
            if (!dia) return <span key={`${si}-${di}`} className={cellSize} />;

            const emFoco = dia === diaFoco || dia === diaFoco2;
            const dataCell = new Date(ano, mes, dia);
            const ehFeriado = !!getFeriado(dataCell);
            const ehComemorativa = !ehFeriado && !!getComemorativa(dataCell);

            let estilo = { color: di === 0 || di === 6 ? "#9ca3af" : "#374151" };
            let classe = `flex items-center justify-center leading-none ${cellSize}`;

            if (emFoco) {
              classe += " font-bold rounded-full";
              estilo = { backgroundColor: primaryColor, color: "#ffffff" };
            } else if (ehFeriado) {
              classe += " font-bold";
              estilo = { color: "#b91c1c" };
            } else if (ehComemorativa) {
              classe += " font-semibold";
              estilo = { color: "#b45309" };
            }

            return (
              <span key={`${si}-${di}`} className={classe} style={estilo}>
                {dia}
              </span>
            );
          })
        )}
      </div>
    </div>
  );
}
