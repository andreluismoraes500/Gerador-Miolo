// src/context/AgendaConfigContext.jsx
import { createContext, useContext, useCallback, useMemo } from "react";
import { usePersistedState } from "../hooks/usePersistedState";
import { tl } from "../i18n";

const AgendaConfigContext = createContext(null);

export function AgendaConfigProvider({ children }) {
  // --- aparência ---
  const [logo, setLogo] = usePersistedState("agenda-logo", null);
  const [colorTheme, setColorTheme] = usePersistedState(
    "agenda-colorTheme",
    "classico",
  );
  const [primaryColor, setPrimaryColor] = usePersistedState(
    "agenda-primaryColor",
    "#1e293b",
  );
  const [secondaryColor, setSecondaryColor] = usePersistedState(
    "agenda-secondaryColor",
    "#94a3b8",
  );
  const [bgColor, setBgColor] = usePersistedState("agenda-bgColor", "#f8fafc");
  const [fontFamily, setFontFamily] = usePersistedState(
    "agenda-fontFamily",
    "sans-serif",
  );
  const [watermarkSrc, setWatermarkSrc] = usePersistedState(
    "agenda-watermarkSrc",
    null,
  );
  const [watermarkOpacity, setWatermarkOpacity] = usePersistedState(
    "agenda-watermarkOpacity",
    0.03,
  );
  const [backgroundSrc, setBackgroundSrc] = usePersistedState(
    "agenda-backgroundSrc",
    null,
  );
  const [backgroundOpacity, setBackgroundOpacity] = usePersistedState(
    "agenda-backgroundOpacity",
    0.12,
  );

  // --- CORES DOS DIAS DO CALENDÁRIO ---
  const [domingoColor, setDomingoColor] = usePersistedState(
    "agenda-domingoColor",
    "#ef4444",
  );
  const [sabadoColor, setSabadoColor] = usePersistedState(
    "agenda-sabadoColor",
    "#3b82f6",
  );
  const [diaNormalColor, setDiaNormalColor] = usePersistedState(
    "agenda-diaNormalColor",
    "#374151",
  );
  const [feriadoColor, setFeriadoColor] = usePersistedState(
    "agenda-feriadoColor",
    "#dc2626",
  );
  const [comemorativaColor, setComemorativaColor] = usePersistedState(
    "agenda-comemorativaColor",
    "#b45309",
  );

  // --- COR DO NÚMERO DO DIA ---
  const [numeroDiaColor, setNumeroDiaColor] = usePersistedState(
    "agenda-numeroDiaColor",
    "#000000",
  );

  // --- COR DOS HORÁRIOS ---
  const [horaColor, setHoraColor] = usePersistedState(
    "agenda-horaColor",
    "#000000",
  );

  // --- COR DO TEXTO DA TABELA (campos editáveis) ---
  const [tableTextColor, setTableTextColor] = usePersistedState(
    "agenda-tableTextColor",
    "#1e293b",
  );

  // --- COR DO MÊS/ANO NO CABEÇALHO ---
  const [mesColor, setMesColor] = usePersistedState(
    "agenda-mesColor",
    "#9ca3af",
  );

  // --- COR DO NOME DO DIA DA SEMANA ---
  const [diaSemanaColor, setDiaSemanaColor] = usePersistedState(
    "agenda-diaSemanaColor",
    "#000000",
  );

  // --- RÓTULOS DAS COLUNAS ---
  const [colunaHora, setColunaHora] = usePersistedState(
    "agenda-colunaHora",
    tl("Hora"),
  );
  const [colunaCliente, setColunaCliente] = usePersistedState(
    "agenda-colunaCliente",
    tl("Cliente"),
  );
  const [colunaServico, setColunaServico] = usePersistedState(
    "agenda-colunaServico",
    tl("Serviço"),
  );
  const [colunaValor, setColunaValor] = usePersistedState(
    "agenda-colunaValor",
    tl("Valor"),
  );
  const [colunaStatus, setColunaStatus] = usePersistedState(
    "agenda-colunaStatus",
    tl("Status"),
  );

  // --- conteúdo da capa ---
  const [capaNome, setCapaNome] = usePersistedState("agenda-capaNome", "");
  const [capaEstilo, setCapaEstilo] = usePersistedState(
    "agenda-capaEstilo",
    "classico",
  );
  const [capaFrase, setCapaFrase] = usePersistedState("agenda-capaFrase", "");

  // --- rodapé ---
  const [footerType, setFooterType] = usePersistedState(
    "agenda-footerType",
    "default",
  );
  const [footerHidden, setFooterHidden] = usePersistedState(
    "agenda-footerHidden",
    false,
  );

  const removeLogo = useCallback(() => setLogo(null), [setLogo]);
  const removeWatermark = useCallback(
    () => setWatermarkSrc(null),
    [setWatermarkSrc],
  );
  const removeBackground = useCallback(
    () => setBackgroundSrc(null),
    [setBackgroundSrc],
  );

  const customColors = useMemo(
    () => ({
      primary: primaryColor,
      secondary: secondaryColor,
      background: bgColor,
      domingo: domingoColor,
      sabado: sabadoColor,
      diaNormal: diaNormalColor,
      feriado: feriadoColor,
      comemorativa: comemorativaColor,
      numeroDia: numeroDiaColor,
      hora: horaColor,
      tableText: tableTextColor,
      mes: mesColor,
      diaSemana: diaSemanaColor,
    }),
    [
      primaryColor,
      secondaryColor,
      bgColor,
      domingoColor,
      sabadoColor,
      diaNormalColor,
      feriadoColor,
      comemorativaColor,
      numeroDiaColor,
      horaColor,
      tableTextColor,
      mesColor,
      diaSemanaColor,
    ],
  );

  const value = useMemo(
    () => ({
      logo,
      setLogo,
      removeLogo,
      colorTheme,
      setColorTheme,
      primaryColor,
      setPrimaryColor,
      secondaryColor,
      setSecondaryColor,
      bgColor,
      setBgColor,
      domingoColor,
      setDomingoColor,
      sabadoColor,
      setSabadoColor,
      diaNormalColor,
      setDiaNormalColor,
      feriadoColor,
      setFeriadoColor,
      comemorativaColor,
      setComemorativaColor,
      numeroDiaColor,
      setNumeroDiaColor,
      horaColor,
      setHoraColor,
      tableTextColor,
      setTableTextColor,
      mesColor,
      setMesColor,
      diaSemanaColor,
      setDiaSemanaColor,
      colunaHora,
      setColunaHora,
      colunaCliente,
      setColunaCliente,
      colunaServico,
      setColunaServico,
      colunaValor,
      setColunaValor,
      colunaStatus,
      setColunaStatus,
      customColors,
      fontFamily,
      setFontFamily,
      watermarkSrc,
      setWatermarkSrc,
      watermarkOpacity,
      setWatermarkOpacity,
      removeWatermark,
      backgroundSrc,
      setBackgroundSrc,
      backgroundOpacity,
      setBackgroundOpacity,
      removeBackground,
      capaNome,
      setCapaNome,
      capaEstilo,
      setCapaEstilo,
      capaFrase,
      setCapaFrase,
      footerType,
      setFooterType,
      footerHidden,
      setFooterHidden,
    }),
    [
      logo,
      setLogo,
      removeLogo,
      colorTheme,
      setColorTheme,
      primaryColor,
      setPrimaryColor,
      secondaryColor,
      setSecondaryColor,
      bgColor,
      setBgColor,
      domingoColor,
      setDomingoColor,
      sabadoColor,
      setSabadoColor,
      diaNormalColor,
      setDiaNormalColor,
      feriadoColor,
      setFeriadoColor,
      comemorativaColor,
      setComemorativaColor,
      numeroDiaColor,
      setNumeroDiaColor,
      horaColor,
      setHoraColor,
      tableTextColor,
      setTableTextColor,
      mesColor,
      setMesColor,
      diaSemanaColor,
      setDiaSemanaColor,
      colunaHora,
      setColunaHora,
      colunaCliente,
      setColunaCliente,
      colunaServico,
      setColunaServico,
      colunaValor,
      setColunaValor,
      colunaStatus,
      setColunaStatus,
      customColors,
      fontFamily,
      setFontFamily,
      watermarkSrc,
      setWatermarkSrc,
      watermarkOpacity,
      setWatermarkOpacity,
      removeWatermark,
      backgroundSrc,
      setBackgroundSrc,
      backgroundOpacity,
      setBackgroundOpacity,
      removeBackground,
      capaNome,
      setCapaNome,
      capaEstilo,
      setCapaEstilo,
      capaFrase,
      setCapaFrase,
      footerType,
      setFooterType,
      footerHidden,
      setFooterHidden,
    ],
  );

  return (
    <AgendaConfigContext.Provider value={value}>
      {children}
    </AgendaConfigContext.Provider>
  );
}

export function useAgendaConfig() {
  const ctx = useContext(AgendaConfigContext);
  if (!ctx)
    throw new Error("useAgendaConfig must be used within AgendaConfigProvider");
  return ctx;
}
