// Estatísticas de visita SEM cookies e sem dados pessoais (Plausible ou Umami).
// Só liga se a variável de ambiente existir; sem ela, não carrega nada e o site fica como estava.
//   Plausible: VITE_PLAUSIBLE_DOMAIN=www.chrisqueiroz.com.br   (opcional: VITE_PLAUSIBLE_SRC para self-host)
//   Umami:     VITE_UMAMI_ID=<website-id>                      (opcional: VITE_UMAMI_SRC, padrão cloud.umami.is)
// Os pageviews das telas (rotas) são contados sozinhos pelos dois. Os "eventos" abaixo dizem o que as pessoas usam.
const env = import.meta.env;
const PL = env.VITE_PLAUSIBLE_DOMAIN || "";
const UM = env.VITE_UMAMI_ID || "";
const local = typeof location !== "undefined" && /^(localhost|127\.|\[::1\])/.test(location.hostname);

export function iniciarAnalytics() {
  if (typeof document === "undefined" || local || (!PL && !UM)) return;
  try {
    const s = document.createElement("script");
    s.defer = true;
    if (PL) {
      s.src = env.VITE_PLAUSIBLE_SRC || "https://plausible.io/js/script.js";
      s.setAttribute("data-domain", PL);
    } else {
      s.src = env.VITE_UMAMI_SRC || "https://cloud.umami.is/script.js";
      s.setAttribute("data-website-id", UM);
    }
    document.head.appendChild(s);
  } catch { /* nunca quebra o app */ }
}

export function evento(nome, props) {
  try {
    if (window.plausible) window.plausible(nome, props ? { props } : undefined);
    else if (window.umami?.track) window.umami.track(nome, props);
  } catch { /* ignora */ }
}
