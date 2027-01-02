// Idioma e país do app. Fonte dos textos = português (a própria frase é a chave).
//   tl("Baixar PDF")               → "Download PDF" (en) / "Descargar PDF" (es) / "Baixar PDF" (pt)
//   tl("Página {n} de {total}", { n: 2, total: 9 })
// Idioma/país: escolha salva no navegador; em "auto" usa o idioma do navegador (navigator.languages).
// Trocar o idioma recarrega a página (simples e garante que PDFs e telas fiquem 100% no idioma novo).
import { createElement, Fragment } from "react";
import { criarStore } from "../lib/storeSimples";

export const PAISES = {
  BR: { nome: "Brasil", lang: "pt", locale: "pt-BR", papel: "a4", semana: 0, feriados: "BR" },
  PT: { nome: "Portugal", lang: "pt", locale: "pt-PT", papel: "a4", semana: 1, feriados: "PT" },
  US: { nome: "United States", lang: "en", locale: "en-US", papel: "letter", semana: 0, feriados: "US" },
  CA: { nome: "Canada", lang: "en", locale: "en-CA", papel: "letter", semana: 0, feriados: "CA" },
  GB: { nome: "United Kingdom", lang: "en", locale: "en-GB", papel: "a4", semana: 1, feriados: "GB" },
  AU: { nome: "Australia", lang: "en", locale: "en-AU", papel: "a4", semana: 1, feriados: "AU" },
  ES: { nome: "España", lang: "es", locale: "es-ES", papel: "a4", semana: 1, feriados: "ES" },
  MX: { nome: "México", lang: "es", locale: "es-MX", papel: "letter", semana: 0, feriados: "MX" },
  AR: { nome: "Argentina", lang: "es", locale: "es-AR", papel: "a4", semana: 1, feriados: "AR" },
};
// países que usam papel Carta (Letter) além dos acima, quando vierem na tag do navegador
const LETTER = new Set(["US", "CA", "MX", "CO", "VE", "CL", "PH", "CR", "PA", "DO", "GT", "SV", "HN", "NI", "PR"]);

export const idiomaCfg = criarStore("idioma-cfg", { escolha: "auto" });

// "auto" → país do navegador; se o país não está na lista, cai no padrão do idioma (pt→BR, es→ES, outros→US)
function paisDoNavegador() {
  let langs = [];
  try { langs = navigator.languages?.length ? [...navigator.languages] : [navigator.language || "en-US"]; } catch { langs = ["en-US"]; }
  for (const tag of langs) {
    const [l, reg] = String(tag).replace("_", "-").split("-");
    const lang = (l || "").toLowerCase();
    const R = (reg || "").toUpperCase();
    if (R && PAISES[R] && PAISES[R].lang === lang) return R;
    if (lang === "pt") return R === "PT" ? "PT" : "BR";
    if (lang === "es") return R && PAISES[R] ? R : "ES";
    if (lang === "en") return R && PAISES[R] ? R : R && LETTER.has(R) ? "US" : R ? "GB" : "US";
  }
  return "US";
}

export function paisAtual() {
  const e = idiomaCfg.get().escolha;
  if (e && e !== "auto" && PAISES[e]) return e;
  return paisDoNavegador();
}
export const PAIS = paisAtual();
export const CFG = PAISES[PAIS];
export const IDIOMA = CFG.lang;          // "pt" | "en" | "es"
export const LOCALE = CFG.locale;        // "pt-BR", "en-US"...
export const PAPEL_PADRAO = CFG.papel;   // "a4" | "letter"
export const PRIMEIRO_DIA_SEMANA = CFG.semana; // 0 = domingo, 1 = segunda

let DICT = null;
export let PACOTE = null; // palavras do caça-palavras/cruzadas no idioma (null = português, que fica nos arquivos de lib)
// carrega só o dicionário do idioma em uso (chamar antes de importar o resto do app)
export async function prepararIdioma() {
  if (IDIOMA === "en") { DICT = (await import("./en.json")).default; PACOTE = (await import("./palavras_en.js")).default; }
  else if (IDIOMA === "es") { DICT = (await import("./es.json")).default; PACOTE = (await import("./palavras_es.js")).default; }
}
export function tl(texto, vars) {
  let r = texto;
  if (DICT) {
    if (Object.prototype.hasOwnProperty.call(DICT, texto)) r = DICT[texto];
    else { // chave com espaços nas pontas ("Semana "): traduz o miolo e devolve os espaços
      const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(texto);
      if ((m[1] || m[3]) && Object.prototype.hasOwnProperty.call(DICT, m[2])) r = m[1] + DICT[m[2]] + m[3];
    }
  }
  if (!vars) return r;
  // variável que é elemento React (ex.: <span>): devolve uma lista de pedaços em vez de texto
  if (Object.values(vars).some((v) => v && typeof v === "object" && !(v instanceof Number))) {
    return r.split(/(\{\w+\})/).map((parte, i) => {
      const m = /^\{(\w+)\}$/.exec(parte);
      return m && m[1] in vars ? createElement(Fragment, { key: i }, vars[m[1]]) : parte;
    });
  }
  return r.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}

export function trocarIdioma(escolha) {
  idiomaCfg.set({ escolha });
  try { location.reload(); } catch { /* ok */ }
}

// ---- datas no idioma/país ----
const fmt = (opts, d) => new Intl.DateTimeFormat(LOCALE, opts).format(d);
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
export const nomesMeses = () => Array.from({ length: 12 }, (_, m) => cap(fmt({ month: "long" }, new Date(2021, m, 15))));
export const nomesMesesCurtos = () => Array.from({ length: 12 }, (_, m) => cap(fmt({ month: "short" }, new Date(2021, m, 15)).replace(".", "")));
// índice 0 = domingo (como Date#getDay)
export const nomesDias = () => Array.from({ length: 7 }, (_, d) => cap(fmt({ weekday: "long" }, new Date(2021, 7, 1 + d))));
export const nomesDiasCurtos = () => Array.from({ length: 7 }, (_, d) => cap(fmt({ weekday: "short" }, new Date(2021, 7, 1 + d)).replace(".", "")));
export const formatarData = (d, opts = { dateStyle: "long" }) => fmt(opts, d);
export const nomePapel = () => (PAPEL_PADRAO === "letter" ? "Letter" : "A4");

// documento
try { document.documentElement.lang = LOCALE; } catch { /* ok */ }

// 7 nomes de dias começando em `inicio` (0 = domingo, 1 = segunda…)
const giro = (arr, inicio) => Array.from({ length: 7 }, (_, i) => arr[(i + inicio) % 7]);
export const diasCurtos = (inicio = 0) => giro(nomesDiasCurtos(), inicio);
export const diasLongos = (inicio = 0) => giro(nomesDias(), inicio);
export const iniciaisDias = (inicio = 0) => giro(Array.from({ length: 7 }, (_, d) => cap(fmt({ weekday: "narrow" }, new Date(2021, 7, 1 + d)))), inicio);
// pt: "Segunda"+"-feira"; outros idiomas não têm o sufixo
export const SUF_FEIRA = IDIOMA === "pt" ? "-feira" : "";
export const PAPEL_CARTA = PAPEL_PADRAO === "letter" ? "carta" : "a4"; // chave usada em PAPEIS
