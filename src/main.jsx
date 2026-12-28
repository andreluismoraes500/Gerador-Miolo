import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { prepararIdioma } from "./i18n";

// Vite dispara este evento quando um chunk (import dinâmico) falha ao
// carregar — típico após um deploy novo ou rede instável na 1ª visita.
// Recarrega UMA vez por sessão para pegar o build atual.
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  try {
    if (sessionStorage.getItem("miolos:preload-reload") === "1") return;
    sessionStorage.setItem("miolos:preload-reload", "1");
  } catch {
    /* sem sessionStorage: recarrega mesmo assim, uma vez por carregamento */
  }
  window.location.reload();
});

// O dicionário do idioma carrega ANTES do app (alguns textos são montados na importação dos módulos).
prepararIdioma().then(async () => {
  const [{ default: App }, { default: ErrorBoundary }, { iniciarAnalytics }] = await Promise.all([
    import("./App.jsx"), import("./components/ErrorBoundary.jsx"), import("./lib/analytics"),
  ]);
  iniciarAnalytics();
  // ErrorBoundary na raiz: se algo quebrar nos Providers ou no layout, o
  // usuário vê a mensagem com "Recarregar" em vez de uma tela branca.
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
});
