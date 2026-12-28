// Atualiza título, descrição, canonical e redes sociais conforme a página aberta (o app é uma SPA).
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { IMG_SOCIAL, seoDaRota } from "../lib/seo";
import { tl } from "../i18n";

const meta = (sel, attr, valor) => {
  let el = document.head.querySelector(sel);
  if (!el) { el = document.createElement(sel.startsWith("link") ? "link" : "meta"); const m = sel.match(/\[(\w+)="([^"]+)"\]/); if (m) el.setAttribute(m[1], m[2]); document.head.appendChild(el); }
  el.setAttribute(attr, valor);
};

export default function SeoRota() {
  const { pathname } = useLocation();
  useEffect(() => {
    const s0 = seoDaRota(pathname);
    const s = { ...s0, titulo: tl("{0} | Miolos de Agenda", { 0: tl(s0.titulo.replace(" | Miolos de Agenda", "")) }), descricao: tl(s0.descricao) };
    document.title = s.titulo;
    meta('meta[name="description"]', "content", s.descricao);
    meta('link[rel="canonical"]', "href", s.url);
    meta('meta[name="robots"]', "content", s.indexar ? "index, follow, max-image-preview:large" : "noindex, nofollow");
    meta('meta[property="og:title"]', "content", s.titulo);
    meta('meta[property="og:description"]', "content", s.descricao);
    meta('meta[property="og:url"]', "content", s.url);
    meta('meta[property="og:image"]', "content", IMG_SOCIAL);
    meta('meta[name="twitter:title"]', "content", s.titulo);
    meta('meta[name="twitter:description"]', "content", s.descricao);
  }, [pathname]);
  return null;
}
