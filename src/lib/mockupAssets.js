// Recortes reais (PNG/WebP com transparência) de wire-o, espiral e bloco, nas cores do catálogo.
import manifest from "../assets/mockup/manifest.json";

const urls = import.meta.glob("../assets/mockup/*.webp", { eager: true, query: "?url", import: "default" });

export const slug = (s) => s.toLowerCase().replace(/ /g, "-").replace(/ê/g, "e").replace(/á/g, "a").replace(/é/g, "e").replace(/ó/g, "o");

// retorna { href, w, h } ou null
export function assetImg(prefixo, nomeCor) {
  const nome = `${prefixo}-${slug(nomeCor)}`;
  const href = urls[`../assets/mockup/${nome}.webp`];
  const dim = manifest[nome];
  return href && dim ? { href, w: dim[0], h: dim[1] } : null;
}
