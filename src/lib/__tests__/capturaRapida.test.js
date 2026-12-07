import { describe, it, expect } from "vitest";
import { podarFontes } from "../capturaRapida";

const css = `@font-face{font-family:A;src:url(data:font/woff2;base64,AAA);unicode-range:U+0000-00FF,U+0131}
@font-face{font-family:A;src:url(data:font/woff2;base64,BBB);unicode-range:U+0400-045F}
@font-face{font-family:A;src:url(data:font/woff2;base64,CCC);unicode-range:U+01??}
@font-face{font-family:B;src:url(data:font/woff2;base64,DDD)}`;

describe("podarFontes", () => {
  it("mantém só os subconjuntos usados pelo texto", () => {
    const r = podarFontes(css, "Olá, mundo 123");
    expect(r).toContain("AAA");
    expect(r).not.toContain("BBB");
    expect(r).not.toContain("CCC");
    expect(r).toContain("DDD"); // sem unicode-range: sempre fica
  });
  it("aceita faixas com ? e intervalos", () => {
    const r = podarFontes(css, "Ā");
    expect(r).toContain("CCC");
    expect(podarFontes(css, "Ж")).toContain("BBB");
  });
});

import { lerFontFaces, casarFace } from "../capturaRapida";

describe("fontes remotas", () => {
  const css = `@font-face{font-family:'Inter';font-style:normal;font-weight:400;src:url(https://x/a.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131}
@font-face{font-family:'Inter';font-style:normal;font-weight:400;src:url(https://x/b.woff2) format('woff2');unicode-range:U+0100-02AF}`;
  it("lê as faces e casa com a FontFace carregada", () => {
    const regras = lerFontFaces(css);
    expect(regras).toHaveLength(2);
    const r = casarFace({ family: '"Inter"', weight: "400", style: "normal", unicodeRange: "U+0000-00FF, U+0131" }, regras);
    expect(r.url).toBe("https://x/a.woff2");
    expect(casarFace({ family: "Inter", weight: "700", style: "normal", unicodeRange: "U+0000-00FF" }, regras)).toBeNull();
  });
});
