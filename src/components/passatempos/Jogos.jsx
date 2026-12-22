// Peças visuais dos passatempos: grade de sudoku, caça-palavras e a folha com cabeçalho.
import { caixaSudoku, NIVEIS_SUDOKU, ORDEM_NIVEIS } from "../../lib/passatempos";

export const estrelas = (nivel) => { const k = ORDEM_NIVEIS.indexOf(nivel) + 1; return "★".repeat(k) + "☆".repeat(5 - k); };

export function Sudoku({ jogo, lado, pal, resposta = false }) {
  const { n, grade, solucao } = jogo;
  const [bh, bw] = caixaSudoku(n);
  const cel = lado / n;
  return (
    <div style={{ width: `${lado}mm`, height: `${lado}mm`, display: "grid", gridTemplateColumns: `repeat(${n}, 1fr)`, gridTemplateRows: `repeat(${n}, 1fr)`, border: `0.9mm solid ${pal.c1}`, borderRadius: "1.6mm", overflow: "hidden", boxSizing: "border-box", background: "#fff" }}>
      {grade.map((v, i) => {
        const r = Math.floor(i / n), c = i % n;
        const caixa = Math.floor(r / bh) * (n / bw) + Math.floor(c / bw);
        const par = (Math.floor(r / bh) + Math.floor(c / bw)) % 2 === 0;
        const dado = !!v, mostra = v || (resposta ? solucao[i] : 0);
        return (
          <div key={i} data-caixa={caixa} style={{
            display: "grid", placeItems: "center", boxSizing: "border-box",
            background: par ? pal.suave : "#fff",
            borderRight: c === n - 1 ? "none" : `${(c + 1) % bw === 0 ? 0.6 : 0.15}mm solid ${(c + 1) % bw === 0 ? pal.c1 : "#9aa0b4"}`,
            borderBottom: r === n - 1 ? "none" : `${(r + 1) % bh === 0 ? 0.6 : 0.15}mm solid ${(r + 1) % bh === 0 ? pal.c1 : "#9aa0b4"}`,
            fontSize: `${cel * 0.6}mm`, fontWeight: dado ? 800 : 600, color: dado ? "#1f2937" : pal.c2, lineHeight: 1,
          }}>{mostra || ""}</div>
        );
      })}
    </div>
  );
}

export function Caca({ jogo, lado, pal, resposta = false }) {
  const { n, grade, pos } = jogo;
  const marca = new Map();
  if (resposta) pos.forEach((p, k) => { for (let t = 0; t < p.chave.length; t += 1) marca.set(`${p.r + p.dr * t},${p.c + p.dc * t}`, k % 2 ? pal.c2 : pal.c1); });
  const cel = lado / n;
  return (
    <div style={{ width: `${lado}mm`, height: `${lado}mm`, display: "grid", gridTemplateColumns: `repeat(${n}, 1fr)`, gridTemplateRows: `repeat(${n}, 1fr)`, border: `0.9mm solid ${pal.c1}`, borderRadius: "1.6mm", overflow: "hidden", boxSizing: "border-box", background: "#fff" }}>
      {grade.flatMap((linha, r) => linha.map((ch, c) => {
        const m = marca.get(`${r},${c}`);
        return (
          <div key={`${r}-${c}`} style={{ display: "grid", placeItems: "center", fontSize: `${cel * 0.58}mm`, fontWeight: 700, lineHeight: 1, color: m ? "#fff" : "#1f2937", background: m || ((r + c) % 2 ? "#fff" : pal.suave), borderRadius: m ? "30%" : 0 }}>{ch}</div>
        );
      }))}
    </div>
  );
}

export function ListaPalavras({ jogo, pal, f, colunas = 3, resposta = false }) {
  const itens = [...jogo.pos].sort((a, b) => a.exibir.localeCompare(b.exibir, "pt"));
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${colunas}, 1fr)`, gap: `${1.2 * f}mm ${3 * f}mm`, fontSize: `${3.6 * f}mm`, fontWeight: 700, color: "#1f2937" }}>
      {itens.map((p) => (
        <div key={p.chave} style={{ display: "flex", alignItems: "center", gap: `${1.6 * f}mm`, whiteSpace: "nowrap" }}>
          <span style={{ width: `${3.4 * f}mm`, height: `${3.4 * f}mm`, flex: "none", border: `0.4mm solid ${pal.c1}`, borderRadius: "0.8mm", background: resposta ? pal.c1 : "#fff" }} />
          {p.exibir}
        </div>
      ))}
    </div>
  );
}

// Folha com cabeçalho (título + Nome/Data) e rodapé; o conteúdo recebe a área livre.
export function FolhaPa({ W, H, cfg, pal, titulo, sub, num, children }) {
  const f = W / 210;
  const hdr = cfg.cabecalho ? 24 * Math.max(f, 0.8) : 15 * Math.max(f, 0.8);
  const m = 10 * f + 2;
  return (
    <div className="pa-folha" style={{ position: "relative", width: `${W}mm`, height: `${H}mm`, background: "#fff", overflow: "hidden", boxSizing: "border-box", fontFamily: cfg.fonte || "system-ui, sans-serif", color: "#1f2937" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${3.2 * f}mm`, background: `linear-gradient(90deg, ${pal.c1}, ${pal.c2})` }} />
      <div style={{ position: "absolute", left: `${m}mm`, right: `${m}mm`, top: `${7 * f}mm`, height: `${hdr}mm`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: `${4 * f}mm` }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: `${8.5 * f}mm`, fontWeight: 900, color: pal.c1, lineHeight: 1 }}>{titulo}</div>
          {sub && <div style={{ fontSize: `${3.6 * f}mm`, fontWeight: 700, color: pal.c2, marginTop: `${1.2 * f}mm` }}>{sub}</div>}
        </div>
        {cfg.cabecalho && (
          <div style={{ display: "flex", flexDirection: "column", gap: `${3 * f}mm`, width: `${W * 0.42}mm`, fontSize: `${3.4 * f}mm`, fontWeight: 700 }}>
            {["Nome:", "Data:"].map((t) => <div key={t} style={{ display: "flex", gap: `${1.5 * f}mm`, borderBottom: `0.35mm solid ${pal.c1}`, paddingBottom: "0.4mm" }}>{t}</div>)}
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: `${m}mm`, right: `${m}mm`, top: `${7 * f + hdr + 3 * f}mm`, bottom: `${9 * f}mm` }}>{children}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: `${3 * f}mm`, textAlign: "center", fontSize: `${3 * f}mm`, color: "#8a8fa3", fontWeight: 600 }}>{num}</div>
    </div>
  );
}

export const nomeNivel = (n) => NIVEIS_SUDOKU[n];

export function areaFolha(W, H, cfg) {
  const f = W / 210;
  const hdr = cfg.cabecalho ? 24 * Math.max(f, 0.8) : 15 * Math.max(f, 0.8);
  const m = 10 * f + 2;
  return { aw: W - 2 * m, ah: H - (7 * f + hdr + 3 * f) - 9 * f, f };
}
