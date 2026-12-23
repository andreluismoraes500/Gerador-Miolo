// Temas do app: escolha salva no navegador. "auto" segue o modo claro/escuro do sistema.
import { useCallback, useEffect } from "react";
import { criarStore } from "./storeSimples";

export const TEMAS = [
  { id: "papel", nome: "Papel", dica: "O visual clássico", escuro: false, cores: ["#F6F1E7", "#24344D", "#B8933D"] },
  { id: "oceano", nome: "Oceano", dica: "Azul fresco", escuro: false, cores: ["#EEF4F8", "#0F5F8C", "#E08E2B"] },
  { id: "rose", nome: "Rosé", dica: "Suave e delicado", escuro: false, cores: ["#FBF0F2", "#B0316A", "#D18B2F"] },
  { id: "floresta", nome: "Floresta", dica: "Verde calmo", escuro: false, cores: ["#F0F4EC", "#2A6B4A", "#C99A2E"] },
  { id: "noite", nome: "Noite", dica: "Escuro azulado", escuro: true, cores: ["#0F1420", "#5B7CFA", "#E3B861"] },
  { id: "ameixa", nome: "Ameixa", dica: "Escuro violeta", escuro: true, cores: ["#17111F", "#A66BFF", "#F0B96B"] },
];
export const temaCfg = criarStore("tema-cfg", { escolha: "papel" });

const escuroSistema = () => { try { return window.matchMedia("(prefers-color-scheme: dark)").matches; } catch { return false; } };
export const temaEfetivo = (escolha) => (escolha === "auto" ? (escuroSistema() ? "noite" : "papel") : TEMAS.some((t) => t.id === escolha) ? escolha : "papel");

export function aplicarTema(escolha, animar = false) {
  const el = document.documentElement;
  const id = temaEfetivo(escolha);
  if (animar) { el.classList.add("tema-anim"); setTimeout(() => el.classList.remove("tema-anim"), 450); }
  el.dataset.tema = id;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", { papel: "#24344D", oceano: "#0F5F8C", rose: "#B0316A", floresta: "#2A6B4A", noite: "#0F1420", ameixa: "#17111F" }[id]);
}

export function useTema() {
  const { escolha } = temaCfg.useStore();
  useEffect(() => {
    aplicarTema(escolha);
    if (escolha !== "auto") return undefined;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const f = () => aplicarTema("auto", true);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, [escolha]);
  const trocar = useCallback((e) => { aplicarTema(e, true); temaCfg.set({ escolha: e }); }, []);
  return [escolha, trocar];
}
