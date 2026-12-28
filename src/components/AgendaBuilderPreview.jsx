// src/components/AgendaBuilderPreview.jsx
//
// Renderiza o "Modo Montagem":
// - Na tela: cada módulo aparece como um cartão empilhado, rotulado e na
//   ordem escolhida, reutilizando o preview normal de cada template.
// - Na impressão: os `.page-break` de CADA módulo são extraídos e
//   concatenados em UM ÚNICO `.print-container`, para que o navegador gere
//   um PDF/impressão contínua com paginação e margens espelhadas corretas
//   do início ao fim — sem precisar de html2canvas ou libs de PDF.

import { partiturasCfg } from "../lib/configPartituras";
import { pautadoCfg } from "../lib/configPautado";
import { devocionalCfg } from "../lib/configDevocional";
import { agendaAnualCfg } from "../lib/configAgendaAnual";
import { matCfg } from "../lib/configMatematica";
import { paginasAmostra } from "../lib/amostraPaginas";
import React, { useEffect, useState, useRef } from "react";
import { TEMPLATE_MANIFEST } from "../templates/manifest";
import { preloadTemplates, getCachedTemplate } from "../templates";
import { useAgendaConfig } from "../context/AgendaConfigContext";
import PlannerMensalLayout from "./layouts/PlannerMensalLayout";
import { usePdfReadySignal } from "../hooks/usePdfReadySignal";
import { tl } from "../i18n";

// Templates que geram os dias do ANO INTEIRO (miolo diário completo).
// Quando um destes estiver na Montagem junto com o "Planner Mensal", os dois
// são mesclados automaticamente: o planner de cada mês passa a sair logo
// antes dos dias daquele mês, em vez de sair todo de uma vez no início.
const ANNUAL_DAY_TEMPLATES = new Set([
  "anualCompleto",
  "anualLivre",
  "anualComercialDuplo",
]);

// Cada template, quando chamado com printing=true, sempre retorna:
//   <div className="print-container">{ ...um ou mais .page-break... }</div>
// Essa função "desembrulha" esse container e devolve só as páginas, com
// chaves únicas por módulo, prontas para serem concatenadas.
function extractPrintPages(renderedElement, keyPrefix) {
  if (!renderedElement || !renderedElement.props) return [];
  const { children } = renderedElement.props;
  if (children === undefined) return [];

  return React.Children.toArray(children).map((child, i) =>
    React.isValidElement(child)
      ? React.cloneElement(child, { key: `${keyPrefix}-${i}` })
      : child,
  );
}

const AgendaBuilderPreview = React.memo(function AgendaBuilderPreview({
  modules,
  customName,
  selectedDate,
  printing,
  businessProfile,
  businessProfileId,
}) {
  const {
    colorTheme,
    logo,
    footerType,
    footerHidden,
    customColors,
    fontFamily,
    watermarkSrc,
    watermarkOpacity,
    backgroundSrc,
    backgroundOpacity,
    capaNome,
    capaEstilo,
    capaFrase,
    setCapaFrase,
  } = useAgendaConfig();
  partiturasCfg.useStore(); // re-renderiza ao mudar os tipos de pauta
  pautadoCfg.useStore();
  devocionalCfg.useStore();
  agendaAnualCfg.useStore();
  matCfg.useStore();

  const baseLayoutProps = {
    footerName: customName,
    selectedDate,
    colorTheme,
    logo,
    footerType,
    footerHidden,
    customColors,
    fontFamily,
    watermarkSrc,
    watermarkOpacity,
    backgroundSrc,
    backgroundOpacity,
    businessType: businessProfileId || "default",
    businessProfile,
    capaNome,
    capaEstilo,
    capaFrase,
    setCapaFrase,
  };

  const validModules = modules.filter((m) => TEMPLATE_MANIFEST[m.templateKey]);
  const neededKeys = [...new Set(validModules.map((m) => m.templateKey))];

  const [loadedDefs, setLoadedDefs] = useState(() => {
    const initial = {};
    neededKeys.forEach((key) => {
      const cached = getCachedTemplate(key);
      if (cached) initial[key] = cached;
    });
    return initial;
  });
  const [loadError, setLoadError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setLoadError(null);
    preloadTemplates(neededKeys)
      .then((defs) => {
        if (cancelled) return;
        const next = {};
        neededKeys.forEach((key, i) => {
          next[key] = defs[i];
        });
        setLoadedDefs(next);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err);
      });
    return () => {
      cancelled = true;
    };
  }, [neededKeys.join(","), retryCount]);

  const allLoaded = neededKeys.every((key) => loadedDefs[key]);

  // 🔥 SINAL DE PDF PRONTO: espera o DOM estabilizar (todos os módulos e
  // suas ~centenas de .page-break já montados) antes de liberar o sinal.
  usePdfReadySignal(containerRef, {
    printing,
    ready: Boolean(printing && allLoaded && validModules.length > 0),
  });

  if (validModules.length === 0) {
    return (
      <div className="max-w-[210mm] w-full mx-auto p-16 text-center text-[#8a8272] border-2 border-dashed border-[#D8CBA8] rounded-xl bg-[#FBF8F1]">
        <p className="text-sm">{tl("Nenhum módulo adicionado ainda.")}<br />{tl("Use o painel acima para montar sua agenda completa.")}</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-[210mm] w-full mx-auto p-16 text-center text-[#8a8272] print:hidden flex flex-col items-center gap-2">
        <p className="text-sm">{tl("Não foi possível carregar um ou mais módulos.")}</p>
        <button
          type="button"
          onClick={() => setRetryCount((n) => n + 1)}
          className="text-xs text-[#8B6A1F] font-semibold underline underline-offset-2 hover:text-[#6B4F10]"
        >{tl("Tentar novamente")}</button>
      </div>
    );
  }

  if (!allLoaded) {
    return (
      <div className="max-w-[210mm] w-full mx-auto p-16 text-center text-[#8a8272] print:hidden">
        <p className="text-sm">{tl("Carregando módulos da agenda...")}</p>
      </div>
    );
  }

  // ── Impressão: achata tudo em um único print-container ──
  if (printing) {
    const temPlannerMensal = validModules.some(
      (m) => m.templateKey === "plannerMensal",
    );
    const modulosAnuais = validModules.filter((m) =>
      ANNUAL_DAY_TEMPLATES.has(m.templateKey),
    );
    const usarMesclagemMensal = temPlannerMensal && modulosAnuais.length > 0;
    const anoBase = parseInt(selectedDate.split("-")[0], 10);

    let jaMesclado = false;
    const allPages = validModules.flatMap((mod) => {
      const ehModuloEspecial =
        mod.templateKey === "plannerMensal" ||
        ANNUAL_DAY_TEMPLATES.has(mod.templateKey);

      if (usarMesclagemMensal && ehModuloEspecial) {
        if (jaMesclado) return [];
        jaMesclado = true;

        const paginasMescladas = [];
        for (let mes = 0; mes < 12; mes += 1) {
          paginasMescladas.push(
            <div key={`planner-${mod.uid}-mes${mes}`} className="page-break">
              <PlannerMensalLayout
                ano={anoBase}
                mes={mes}
                {...baseLayoutProps}
              />
            </div>,
          );
          modulosAnuais.forEach((modAnual) => {
            const defAnual = loadedDefs[modAnual.templateKey];
            const renderizado = defAnual.layout({
              ...baseLayoutProps,
              printing: true,
              apenasMes: mes,
            });
            paginasMescladas.push(
              ...extractPrintPages(renderizado, `${modAnual.uid}-mes${mes}`),
            );
          });
        }
        return paginasMescladas;
      }

      const def = loadedDefs[mod.templateKey];
      const rendered = def.layout({ ...baseLayoutProps, printing: true });
      return extractPrintPages(rendered, mod.uid);
    });

    return (
      <div ref={containerRef} className="print-container">
        {allPages}
      </div>
    );
  }

  // ── Tela: cada módulo como um cartão rotulado, na ordem escolhida ──
  return (
    <div ref={containerRef} className="flex flex-col gap-8 w-full items-center">
      {validModules.map((mod, idx) => {
        const def = loadedDefs[mod.templateKey];
        return (
          <div key={mod.uid} className="w-full max-w-[210mm]">
            <div className="flex items-center gap-2 mb-2 px-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B6A1F] bg-[#EFE4C8] border border-[#DEC98B] rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <span className="text-xs font-semibold text-[#24344D]">
                {def.nome}
              </span>
            </div>
            <div className="amostra-pg">
              {(() => {
                const am = paginasAmostra(def, baseLayoutProps, 3);
                return am.length > 0
                  ? am.map((pg, i) => React.cloneElement(pg, { key: i }))
                  : def.layout({ ...baseLayoutProps, printing: false });
              })()}
            </div>
          </div>
        );
      })}
    </div>
  );
});

export default AgendaBuilderPreview;
