import { useMemo } from "react";
import { DEFAULT_FOOTER_NAME } from "../config/appInfo";
import { TEMAS } from "../themes";
import { BUSINESS_PROFILES } from "../config/businessProfiles";
import { getVersiculoAleatorio } from "../utils/versiculos";
import { rodapeCfg } from "../lib/rodapeCfg";
import { tl } from "../i18n";

export default function Footer({
  name,
  type = "default",
  colorTheme = "classico",
  customColors = {},
  fontFamily = "sans-serif",
  hidden = false,
}) {
  const rc = rodapeCfg.useStore();
  const zoom = (Number(rc.tamanho) || 100) / 100;
  const temaBase = TEMAS[colorTheme] || TEMAS.classico;
  const perfil = BUSINESS_PROFILES[colorTheme] || BUSINESS_PROFILES.default;

  const displayName =
    name && name.trim() !== "" ? name : DEFAULT_FOOTER_NAME;

  const versiculo = useMemo(() => getVersiculoAleatorio(), []);

  const styleColor = customColors.primary || temaBase.text || "#000000";
  const secondaryColor = customColors.secondary || temaBase.border || "#cbd5e1";

  // Se hidden for true, NÃO RENDERIZA ABSOLUTAMENTE NADA
  if (hidden) {
    return null;
  }

  if (type === "biblical") {
    return (
      <div className="w-full mt-4 pt-2 border-t border-gray-300 flex flex-col items-center text-[9px] tracking-wide font-serif italic print:mt-2" style={{ zoom }}>
        <p className={`text-center max-w-[80%]`} style={{ color: styleColor }}>
          {versiculo}
        </p>
        {rc.mostrarCredito && <p
          className={`text-[8px] uppercase tracking-widest font-sans mt-1`}
          style={{
            color: customColors.primary || temaBase.accent || "#9ca3af",
          }}
        >{tl("Desenho de Miolo por: {0}", { 0: displayName })}</p>}
      </div>
    );
  }

  return (
    <div className="w-full mt-4 pt-2 border-t border-gray-300 flex justify-between items-center text-[9px] tracking-widest uppercase font-mono print:mt-2" style={{ zoom }}>
      <p className="text-gray-400">
        <span className={`font-semibold`} style={{ color: styleColor }}>
          {displayName}
        </span>
      </p>
      <p className="print:hidden text-gray-400">{perfil.slogan}</p>
    </div>
  );
}
