// src/components/AgendaPreview.jsx
//
// Componente de visualização pura: recebe apenas dados de conteúdo e delega
// aparência (cores, logo, fonte, etc.) ao contexto AgendaConfig.

import { partiturasCfg } from "../lib/configPartituras";
import { pautadoCfg } from "../lib/configPautado";
import { devocionalCfg } from "../lib/configDevocional";
import { agendaAnualCfg } from "../lib/configAgendaAnual";
import { matCfg } from "../lib/configMatematica";
import React, { useEffect, useState, useRef } from "react";
import { loadTemplate, getCachedTemplate } from "../templates";
import { useAgendaConfig } from "../context/AgendaConfigContext";
import { paginasAmostra } from "../lib/amostraPaginas";
import { StickerLayer } from "./StickersEditor";
import { stickersDados } from "../lib/stickers";
import { usePdfReadySignal } from "../hooks/usePdfReadySignal";
import { tl } from "../i18n";

const AgendaPreview = React.memo(function AgendaPreview({
  template,
  customName,
  paid,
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
  const stickersItens = stickersDados.useStore().itens;
  devocionalCfg.useStore();
  agendaAnualCfg.useStore();
  matCfg.useStore();

  const [currentTemplate, setCurrentTemplate] = useState(() =>
    getCachedTemplate(template),
  );
  const [loadError, setLoadError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const cached = getCachedTemplate(template);
    if (cached) {
      setCurrentTemplate(cached);
      setLoadError(null);
    } else {
      setCurrentTemplate(null);
      setLoadError(null);
      loadTemplate(template)
        .then((def) => {
          if (!cancelled) setCurrentTemplate(def);
        })
        .catch((err) => {
          if (!cancelled) setLoadError(err);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [template, retryCount]);

  // 🔥 SINAL DE PDF PRONTO: só é seguro observar o DOM depois que o
  // template já foi carregado (currentTemplate existe). O hook cuida de
  // esperar o DOM estabilizar antes de liberar window.__PDF_READY__.
  usePdfReadySignal(containerRef, {
    printing,
    ready: Boolean(printing && currentTemplate),
  });

  if (loadError) {
    return (
      <div className="agenda-preview-container flex flex-col items-center justify-center gap-2 py-24 text-xs text-[#8a8272] print:hidden">
        <p>{tl("Não foi possível carregar este modelo.")}</p>
        <button
          type="button"
          onClick={() => setRetryCount((n) => n + 1)}
          className="text-[#8B6A1F] font-semibold underline underline-offset-2 hover:text-[#6B4F10]"
        >{tl("Tentar novamente")}</button>
      </div>
    );
  }

  if (!currentTemplate) {
    return (
      <div className="agenda-preview-container flex items-center justify-center py-24 text-xs text-[#8a8272] print:hidden">{tl("Carregando modelo...")}</div>
    );
  }

  const layoutProps = {
    footerName: customName,
    selectedDate,
    printing,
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

  if (!printing) {
    const temStickers = stickersItens.some((i) => typeof i.pagina === "number");
    const amostra = paginasAmostra(currentTemplate, layoutProps);
    if (amostra.length > 0) {
      return (
        <div ref={containerRef} className="flex flex-col items-center gap-3 w-full">
          <p className="text-xs text-[#6B6458] text-center">{tl("Prévia das primeiras páginas — é como sairá na impressão.")}</p>
          <div className="amostra-pg">
          {amostra.map((pg, i) => (
            // stickers também aparecem na prévia (mesmo índice de página da impressão)
            React.cloneElement(pg, { key: i }, ...React.Children.toArray(pg.props.children), temStickers && <StickerLayer key="stk" pagina={i} />)
          ))}
          </div>
        </div>
      );
    }
  }

  return (
    <div
      ref={containerRef}
      className={`agenda-preview-container ${printing ? "is-printing" : ""}`}
    >
      {currentTemplate.layout(layoutProps)}
    </div>
  );
});

export default AgendaPreview;
