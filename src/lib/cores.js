// Utilidades de cor: clareia / escurece uma cor (#hex) misturando com branco / preto.
const hex = (h) => { let s = String(h).replace("#", ""); if (s.length === 3) s = s.split("").map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) || 0); };
const rgb = (a) => `rgb(${a.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(",")})`;
export const claro = (c, f) => rgb(hex(c).map((v) => v + (255 - v) * f));
export const escuro = (c, f) => rgb(hex(c).map((v) => v * (1 - f)));
