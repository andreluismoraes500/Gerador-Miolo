// Monta as folhas (sudoku, caça-palavras e respostas) a partir dos jogos sorteados.
import { PALETAS_PA } from "../../lib/passatemposCfg";
import { areaFolha, Caca, Cruzada, DicasCruzada, estrelas, FolhaPa, ListaEncaixe, ListaPalavras, nomeNivel, Sudoku } from "./Jogos";
import { tl } from "../../i18n";

const fatiar = (a, k) => Array.from({ length: Math.ceil(a.length / k) }, (_, i) => a.slice(i * k, (i + 1) * k));

// Botão "trocar este" só aparece na tela (nunca na impressão).
const Trocar = ({ onClick }) => onClick ? (
  <button type="button" onClick={onClick} className="pa-trocar" title={tl("Sortear só este jogo")} style={{ position: "absolute", top: 0, right: 0, zIndex: 3, background: "#24344D", color: "#fff", border: 0, borderRadius: 999, padding: "3px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>{tl("🎲 trocar")}</button>
) : null;

function Titulo({ texto, pal, f }) {
  return <div style={{ textAlign: "center", marginBottom: `${2 * f}mm`, fontSize: `${3.8 * f}mm`, fontWeight: 800, color: pal.c1 }}>{texto}</div>;
}

export function montarPaginas(cfg, jogos, W, H, trocar) {
  const pal = PALETAS_PA.find((p) => p.id === cfg.paleta) || PALETAS_PA[0];
  const { aw, ah, f } = areaFolha(W, H, cfg);
  const paginas = [];
  const t = (k) => (trocar ? () => trocar(k) : null);

  // ---- Sudoku
  const cols = cfg.ppSudoku === 4 ? 2 : 1, linhas = cfg.ppSudoku === 4 ? 2 : cfg.ppSudoku;
  const sw = aw / cols, sh = ah / linhas;
  fatiar(jogos.sudokus, cfg.ppSudoku).forEach((grupo, pi) => {
    const lado = Math.max(20, Math.min(sw - 6 * f, sh - 12 * f, 150));
    paginas.push({ chave: `su${pi}`, titulo: tl("Sudoku"), sub: tl("Complete a grade: cada linha, coluna e caixa leva todos os números sem repetir."), conteudo: (
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${linhas}, 1fr)`, width: "100%", height: "100%" }}>
        {grupo.map((j) => (
          <div key={j.key} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 0 }}>
            <Trocar onClick={t(j.key)} />
            <Titulo f={f} pal={pal} texto={`${tl("Jogo {0}", { 0: Number(j.key.slice(1)) + 1 })} · ${nomeNivel(j.nivel)} ${estrelas(j.nivel)}`} />
            <Sudoku jogo={j} lado={lado} pal={pal} />
          </div>
        ))}
      </div>
    ) });
  });

  // ---- Caça-palavras
  fatiar(jogos.cacas, cfg.ppCaca).forEach((grupo, pi) => {
    paginas.push({ chave: `ca${pi}`, titulo: tl("Caça-palavras"), sub: tl("Encontre as palavras na horizontal, vertical e diagonal."), conteudo: (
      <div style={{ display: "grid", gridTemplateRows: `repeat(${cfg.ppCaca}, 1fr)`, width: "100%", height: "100%", gap: `${3 * f}mm` }}>
        {grupo.map((j) => {
          const lado1 = (() => { const listaH = Math.ceil(j.pos.length / 3) * 6 * f + 10 * f; return Math.max(40, Math.min(aw, ah - listaH - 10 * f)); })();
          const duas = cfg.ppCaca === 2;
          const ladoD = Math.max(40, Math.min(ah / 2 - 14 * f, (aw - 4) * 0.62));
          return (
            <div key={j.key} style={{ position: "relative", display: "flex", flexDirection: duas ? "row" : "column", alignItems: duas ? "center" : "center", justifyContent: "center", gap: `${4 * f}mm`, minHeight: 0 }}>
              <Trocar onClick={t(j.key)} />
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <Titulo f={f} pal={pal} texto={`${j.tema.emoji} ${j.tema.nome} · ${[tl("Fácil"), tl("Médio"), tl("Difícil")][["facil", "medio", "dificil"].indexOf(j.nivel)]}`} />
                <Caca jogo={j} lado={duas ? ladoD : lado1} pal={pal} />
              </div>
              <div style={{ flex: duas ? 1 : "none", width: duas ? "auto" : "100%", minWidth: 0, padding: duas ? 0 : `${3 * f}mm ${4 * f}mm 0` }}>
                <div style={{ fontSize: `${3.6 * f}mm`, fontWeight: 900, color: pal.c2, marginBottom: `${1.5 * f}mm` }}>{tl("Palavras ({0})", { 0: j.pos.length })}</div>
                <ListaPalavras jogo={j} pal={pal} f={f} colunas={duas ? 1 : 3} />
              </div>
            </div>
          );
        })}
      </div>
    ) });
  });


  // ---- Palavras cruzadas (uma por folha)
  jogos.cruzadas.forEach((j, pi) => {
    const dicas = cfg.modoCruz === "dicas";
    const nLin = dicas ? Math.max(j.palavras.filter((x) => x.dir === "H").length, j.palavras.filter((x) => x.dir === "V").length) : Math.ceil(j.palavras.length / 4) + 3;
    const listaH = nLin * (dicas ? 5.6 : 4.7) * f + 14 * f;
    const lado = Math.max(60, Math.min(aw, ah - listaH - 12 * f));
    paginas.push({ chave: `cr${pi}`, titulo: tl("Palavras cruzadas"), sub: dicas ? tl("Leia as dicas e escreva uma letra em cada quadradinho.") : tl("Encaixe todas as palavras da lista na grade."), conteudo: (
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: `${4 * f}mm`, height: "100%" }}>
        <Trocar onClick={t(j.key)} />
        <div style={{ fontSize: `${3.8 * f}mm`, fontWeight: 800, color: pal.c1 }}>{j.tema.emoji} {j.tema.nome}</div>
        <Cruzada jogo={j} lado={lado} pal={pal} />
        {dicas ? <DicasCruzada jogo={j} pal={pal} f={f} /> : <ListaEncaixe jogo={j} pal={pal} f={f} />}
      </div>
    ) });
  });

  // ---- Gabaritos
  if (cfg.gabarito) {
    fatiar(jogos.sudokus, 6).forEach((grupo, pi) => {
      const lado = Math.min(aw / 2 - 8 * f, ah / 3 - 12 * f);
      paginas.push({ chave: `gs${pi}`, titulo: tl("Respostas"), sub: tl("Sudoku: em cor, os números que você precisava descobrir."), conteudo: (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "repeat(3, 1fr)", width: "100%", height: "100%" }}>
          {grupo.map((j) => (
            <div key={j.key} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <Titulo f={f} pal={pal} texto={tl("Jogo {0}", { 0: Number(j.key.slice(1)) + 1 })} />
              <Sudoku jogo={j} lado={lado} pal={pal} resposta />
            </div>
          ))}
        </div>
      ) });
    });
    fatiar(jogos.cacas, 4).forEach((grupo, pi) => {
      const lado = Math.min(aw / 2 - 8 * f, ah / 2 - 14 * f);
      paginas.push({ chave: `gc${pi}`, titulo: tl("Respostas"), sub: tl("Caça-palavras: as palavras estão destacadas."), conteudo: (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", width: "100%", height: "100%" }}>
          {grupo.map((j) => (
            <div key={j.key} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <Titulo f={f} pal={pal} texto={`${j.tema.emoji} ${j.tema.nome}`} />
              <Caca jogo={j} lado={lado} pal={pal} resposta />
            </div>
          ))}
        </div>
      ) });
    });
    fatiar(jogos.cruzadas, 4).forEach((grupo, pi) => {
      const lado = Math.min(aw / 2 - 8 * f, ah / 2 - 14 * f);
      paginas.push({ chave: `gx${pi}`, titulo: tl("Respostas"), sub: tl("Palavras cruzadas."), conteudo: (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", width: "100%", height: "100%" }}>
          {grupo.map((j) => (
            <div key={j.key} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <Titulo f={f} pal={pal} texto={`${j.tema.emoji} ${j.tema.nome}`} />
              <Cruzada jogo={j} lado={lado} pal={pal} resposta />
            </div>
          ))}
        </div>
      ) });
    });
  }
  return paginas.map((p, i) => (
    <FolhaPa key={p.chave} W={W} H={H} cfg={cfg} pal={pal} titulo={p.titulo} sub={p.sub} num={`${i + 1} / ${paginas.length}`}>{p.conteudo}</FolhaPa>
  ));
}

