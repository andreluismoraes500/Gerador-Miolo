// Últimas ferramentas abertas (para o "Continue de onde parou" da página inicial).
const CHAVE = "ferramentas-recentes";
const IGNORAR = ["/", "/sobre", "/config", "/preview"];
export const lerRecentes = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { return []; } };
export function registrarRecente(caminho) {
  if (IGNORAR.includes(caminho)) return;
  try { localStorage.setItem(CHAVE, JSON.stringify([caminho, ...lerRecentes().filter((c) => c !== caminho)].slice(0, 6))); } catch { /* sem storage */ }
}
