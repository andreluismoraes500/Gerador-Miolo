// Gera dist/<rota>/index.html com title/description/canonical próprios (SEO e prévia no WhatsApp/Facebook).
import fs from "node:fs";
import path from "node:path";
import { SEO_ROTAS, FAQ, SITE, seoDaRota } from "../src/lib/seo.js";

const dist = path.resolve("dist");
const base = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const trocaMeta = (h, re, novo) => (re.test(h) ? h.replace(re, novo) : h);

const links = Object.entries(SEO_ROTAS).filter(([r]) => r !== "/")
  .map(([r, v]) => `<li><a href="${r}">${esc(v.h1 || v.titulo)}</a></li>`).join("");

for (const rota of Object.keys(SEO_ROTAS)) {
  const s = seoDaRota(rota);
  const t = esc(s.titulo), d = esc(s.descricao), u = s.url;
  let h = base;
  h = h.replace(/<title>.*?<\/title>/s, `<title>${t}</title>`);
  h = trocaMeta(h, /<meta name="description"[^>]*>/, `<meta name="description" content="${d}" />`);
  h = trocaMeta(h, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${u}" />`);
  h = trocaMeta(h, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${t}" />`);
  h = trocaMeta(h, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${d}" />`);
  h = trocaMeta(h, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${u}" />`);
  h = trocaMeta(h, /<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${t}" />`);
  h = trocaMeta(h, /<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${d}" />`);
  if (rota !== "/") h = h.replace(/<script type="application\/ld\+json">.*?<\/script>/s, "");
  else {
    const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
    h = h.replace("</head>", `<script type="application/ld+json">${JSON.stringify(faq)}</script></head>`);
  }
  const h1 = esc(SEO_ROTAS[rota].h1 || SEO_ROTAS[rota].titulo);
  h = h.replace('<div id="root"></div>', `<div id="root"></div><noscript><h1>${h1}</h1><p>${d}</p><ul>${links}</ul></noscript>`);
  const dir = rota === "/" ? dist : path.join(dist, rota);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), h);
}
console.log("prerender: " + Object.keys(SEO_ROTAS).length + " rotas");
