// Passatempos: sudoku (vários níveis e tamanhos) e caça-palavras, sempre sorteados na hora.
// "Gerar novos jogos" troca a semente; "trocar este" sorteia só um jogo; o código da semente reproduz a mesma folha.
import { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { MdCasino, MdContentCopy } from "react-icons/md";
import NumInput from "../components/ui/NumInput";
import Painel from "../components/ui/Painel";
import { Fluxo } from "../components/ui/Etapa";
import OpcoesFonte from "../components/ui/OpcoesFonte";
import BotaoPadrao from "../components/BotaoPadrao";
import BarraEditor, { useAbaMobile } from "../components/ui/BarraEditor";
import { useHistorico } from "../lib/historico";
import { baixarPdfLeveFolhas, comAviso } from "../lib/pdfDaTela";
import { FONTES_TODAS } from "../lib/fontes";
import { NIVEIS_CACA, NIVEIS_SUDOKU, novaSemente, ORDEM_NIVEIS, TAMANHOS_SUDOKU } from "../lib/passatempos";
import { montarJogos, PALETAS_PA, PAPEIS_PA, passaCfg, TEMAS_CACA, TEMAS_DICAS, TODOS_TEMAS } from "../lib/passatemposCfg";
import { estrelas } from "../components/passatempos/Jogos";
import { montarPaginas } from "../components/passatempos/Paginas";
import { tl } from "../i18n";

const MM = 3.7795;
const entrada = "w-full rounded-lg border border-[#D8CBA8] bg-white px-2 py-1.5 text-sm";
const Campo = ({ rotulo, children, dica }) => (
  <div className="flex flex-col gap-1 text-xs text-[#24344D]"><span className="font-semibold">{rotulo}</span>{children}{dica && <span className="text-[11px] text-[#8B6A1F]">{dica}</span>}</div>
);
const Chip = ({ ativo, onClick, children }) => (
  <button type="button" onClick={onClick} className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${ativo ? "border-[#24344D] bg-[#24344D] text-white" : "border-[#D8CBA8] bg-white text-[#24344D]"}`}>{children}</button>
);
export default function PassatemposPage() {
  const cfg = passaCfg.useStore();
  const set = (p) => passaCfg.set(p);
  const abas = useAbaMobile();
  const hist = useHistorico(passaCfg);
  const [pg, setPg] = useState(0);
  const { W, H } = PAPEIS_PA[cfg.papel] || PAPEIS_PA.a4;

  const chaveJogos = JSON.stringify([cfg.semente, cfg.trocas, cfg.usarSudoku, cfg.qtdSudoku, cfg.tamSudoku, cfg.modoNivel, cfg.nivelSudoku, cfg.usarCaca, cfg.qtdCaca, cfg.temaCaca, cfg.nivelCaca, cfg.tamCaca, cfg.nPalavras, cfg.extras, cfg.usarCruz, cfg.qtdCruz, cfg.modoCruz, cfg.temaCruz, cfg.nPalavrasCruz]);
  const jogos = useMemo(() => montarJogos(cfg), [chaveJogos]); // eslint-disable-line react-hooks/exhaustive-deps
  const trocar = (k) => set({ trocas: { ...cfg.trocas, [k]: (cfg.trocas[k] || 0) + 1 } });
  const telaPaginas = montarPaginas(cfg, jogos, W, H, trocar);
  const impPaginas = montarPaginas(cfg, jogos, W, H, null);
  const p = Math.min(pg, Math.max(0, telaPaginas.length - 1));
  const escala = Math.min(1, 640 / (W * MM));
  const gerar = () => { set({ semente: novaSemente(), trocas: {} }); toast.success(tl("Jogos novos sorteados! 🎲")); };
  const semJogo = !cfg.usarSudoku && !cfg.usarCaca && !cfg.usarCruz;
  const aviso = jogos.cacas.reduce((a, j) => a + (j.falhou.length || 0), 0);

  const adaptador = {
    nome: tl("Passatempos"), imgs: () => ({}), aplicarImgs: () => {}, vazio: () => true,
    ler: () => ({ cfg: passaCfg.get(), imgs: {}, stk: [] }),
    aplicar: (pr) => { setPg(0); passaCfg.set(pr.cfg); },
  };

  return (
    <div className="pa-raiz mx-auto max-w-7xl px-4 pt-6 pb-28">
      <style>{`
        .pa-print { display: none; }
        @media print {
          @page { size: ${W}mm ${H}mm; margin: 0; }
          html, body { width: ${W}mm !important; height: auto !important; }
          .pa-raiz { padding: 0 !important; margin: 0 !important; max-width: none !important; }
          .pa-tela { display: none !important; }
          .pa-print { display: block !important; }
          .pa-print .pa-folha { page-break-after: always; break-after: page; }
          .pa-print .pa-folha:last-child { page-break-after: auto; break-after: auto; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      <div className="pa-tela grid gap-5 lg:grid-cols-[420px_minmax(0,1fr)]">
        <BarraEditor tipo="passatempos" abas={abas} historico={hist} onImprimir={() => window.print()} onPdfLeve={comAviso((prog) => baixarPdfLeveFolhas({ raiz: ".pa-print", folhas: ".pa-folha", nome: "passatempos", aoProgresso: prog }))} rotuloImprimir={tl("Imprimir")} adaptador={adaptador} aoRestaurar={() => {}} />
        <Fluxo cls={`flex flex-col gap-4 min-w-0 ${abas.clsEditar}`}>
          <Painel titulo={tl("🖨️ Imprimir: o que incluir")}>
            <div className="grid grid-cols-3 gap-2">
              {[["usarSudoku", "🔢", tl("Sudoku")], ["usarCaca", "🔤", tl("Caça-palavras")], ["usarCruz", "✏️", tl("Palavras cruzadas")]].map(([k, emo, nome]) => {
                const on = !!cfg[k];
                const ligados = ["usarSudoku", "usarCaca", "usarCruz"].filter((x) => cfg[x]).length;
                return (
                  <button key={k} type="button" aria-pressed={on} onClick={() => { if (on && ligados === 1) { toast(tl("Deixe pelo menos um tipo marcado.")); return; } set({ [k]: !on }); }}
                    className={`relative flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-3 text-xs font-bold ${on ? "border-[#24344D] bg-[#24344D] text-white" : "border-[#D8CBA8] bg-white text-[#24344D] hover:border-[#B8933D]"}`}>
                    <span className="text-xl leading-none">{emo}</span>{nome}
                    <span className={`absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full text-[10px] ${on ? "bg-[#E0A800] text-[#24344D]" : "border border-[#D8CBA8]"}`}>{on ? "✓" : ""}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#8B6A1F]">{tl("Marque um, dois ou os três. A impressão e o PDF levam só o que estiver marcado.")}</p>
          </Painel>

          <Painel titulo={tl("🎲 Sorteio")}>
            <button type="button" onClick={gerar} className="flex items-center justify-center gap-2 rounded-xl bg-[#24344D] px-4 py-3 text-base font-bold text-white shadow hover:opacity-90"><MdCasino size={22} />{" "}{tl("Gerar novos jogos")}</button>
            <p className="text-[11px] text-[#8B6A1F]">{tl("Cada clique sorteia tudo de novo. Para trocar só um jogo, use o botão “🎲 trocar” em cima dele na pré-visualização.")}</p>
            <Campo rotulo={tl("Código do sorteio")} dica={tl("Digite o mesmo código para reproduzir exatamente os mesmos jogos (útil para imprimir de novo ou guardar o gabarito).")}>
              <div className="flex gap-2">
                <NumInput min={0} className={entrada} value={cfg.semente} onChange={(e) => set({ semente: Math.max(0, Math.floor(Number(e.target.value) || 0)), trocas: {} })} />
                <button type="button" title={tl("Copiar código")} className="rounded-lg border border-[#D8CBA8] bg-white px-2" onClick={() => { navigator.clipboard?.writeText(String(cfg.semente)); toast.success(tl("Código copiado")); }}><MdContentCopy /></button>
              </div>
            </Campo>
          </Painel>

          {cfg.usarSudoku && <Painel titulo={tl("🔢 Sudoku")}>
            {(<>
              <div className="grid grid-cols-2 gap-3">
                <Campo rotulo={tl("Quantos jogos")}><NumInput min={1} max={30} className={entrada} value={cfg.qtdSudoku} onChange={(e) => set({ qtdSudoku: Math.min(30, Math.max(1, Number(e.target.value) || 1)) })} /></Campo>
                <Campo rotulo={tl("Por página")}><select className={entrada} value={cfg.ppSudoku} onChange={(e) => set({ ppSudoku: Number(e.target.value) })}><option value={1}>{tl("1 (grande)")}</option><option value={2}>2</option><option value={4}>{tl("4 (pequenos)")}</option></select></Campo>
                <Campo rotulo={tl("Tamanho da grade")}><select className={entrada} value={cfg.tamSudoku} onChange={(e) => set({ tamSudoku: Number(e.target.value) })}>{Object.entries(TAMANHOS_SUDOKU).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo>
                <Campo rotulo={tl("Como escolher o nível")}><select className={entrada} value={cfg.modoNivel} onChange={(e) => set({ modoNivel: e.target.value })}><option value="unico">{tl("Um só nível")}</option><option value="progressivo">{tl("Do fácil ao difícil")}</option><option value="misturado">{tl("Misturado (sorteado)")}</option></select></Campo>
              </div>
              {cfg.modoNivel === "unico" && (
                <div className="flex flex-wrap gap-1.5">{ORDEM_NIVEIS.map((n) => <Chip key={n} ativo={cfg.nivelSudoku === n} onClick={() => set({ nivelSudoku: n })}>{NIVEIS_SUDOKU[n]} {estrelas(n).replace(/☆/g, "")}</Chip>)}</div>
              )}
              <p className="text-[11px] text-[#8B6A1F]">{tl("Todo jogo tem uma única solução. Quanto mais difícil, menos números já vêm preenchidos.")}</p>
            </>)}
          </Painel>}

          {cfg.usarCaca && <Painel titulo={tl("🔤 Caça-palavras")}>
            {(<>
              <div className="grid grid-cols-2 gap-3">
                <Campo rotulo={tl("Quantos jogos")}><NumInput min={1} max={20} className={entrada} value={cfg.qtdCaca} onChange={(e) => set({ qtdCaca: Math.min(20, Math.max(1, Number(e.target.value) || 1)) })} /></Campo>
                <Campo rotulo={tl("Por página")}><select className={entrada} value={cfg.ppCaca} onChange={(e) => set({ ppCaca: Number(e.target.value) })}><option value={1}>{tl("1 (grande)")}</option><option value={2}>2</option></select></Campo>
                <Campo rotulo={tl("Tema")}><select className={entrada} value={cfg.temaCaca} onChange={(e) => set({ temaCaca: e.target.value })}><option value="variado">{tl("🎲 Variado (um tema por jogo)")}</option><optgroup label={tl("Banco com 10 mil palavras")}>{TODOS_TEMAS.filter((t) => t.banco).map((t) => <option key={t.id} value={t.id}>{t.emoji} {t.nome}</option>)}</optgroup><optgroup label={tl("Temas")}>{TEMAS_CACA.map((t) => <option key={t.id} value={t.id}>{t.emoji} {t.nome}</option>)}</optgroup></select></Campo>
                <Campo rotulo={tl("Nível")}><select className={entrada} value={cfg.nivelCaca} onChange={(e) => set({ nivelCaca: e.target.value })}>{Object.entries(NIVEIS_CACA).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo>
                <Campo rotulo={tl("Nº de palavras")}><NumInput min={5} max={30} className={entrada} value={cfg.nPalavras} onChange={(e) => set({ nPalavras: Math.min(30, Math.max(5, Number(e.target.value) || 5)) })} /></Campo>
                <Campo rotulo={tl("Tamanho da grade")} dica={tl("0 = automático")}><NumInput min={0} max={24} className={entrada} value={cfg.tamCaca} onChange={(e) => set({ tamCaca: Math.min(24, Math.max(0, Number(e.target.value) || 0)) })} /></Campo>
              </div>
              <Campo rotulo={tl("Suas palavras (opcional)")} dica={tl("Uma por linha ou separadas por vírgula. Elas entram em todos os jogos; o resto é sorteado do tema.")}>
                <textarea className={`${entrada} min-h-[64px]`} value={cfg.extras} onChange={(e) => set({ extras: e.target.value })} placeholder={tl("Maria\nJoão\nEscola Sol")} />
              </Campo>
              {aviso > 0 && <p className="text-[11px] text-red-700">{tl("{0} palavra(s) não couberam na grade e ficaram de fora. Aumente o tamanho da grade.", { 0: aviso })}</p>}
            </>)}
          </Painel>}

          {cfg.usarCruz && <Painel titulo={tl("✏️ Palavras cruzadas")}>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo={tl("Quantas cruzadas")}><NumInput min={1} max={12} className={entrada} value={cfg.qtdCruz} onChange={(e) => set({ qtdCruz: Math.min(12, Math.max(1, Number(e.target.value) || 1)) })} /></Campo>
              <Campo rotulo={tl("Nº de palavras")}><NumInput min={6} max={24} className={entrada} value={cfg.nPalavrasCruz} onChange={(e) => set({ nPalavrasCruz: Math.min(24, Math.max(6, Number(e.target.value) || 6)) })} /></Campo>
            </div>
            <Campo rotulo={tl("Estilo")}>
              <div className="flex flex-wrap gap-1.5">
                <Chip ativo={cfg.modoCruz === "dicas"} onClick={() => set({ modoCruz: "dicas", temaCruz: TEMAS_DICAS.some((t) => t.id === cfg.temaCruz) ? cfg.temaCruz : "animais" })}>{tl("💡 Com dicas")}</Chip>
                <Chip ativo={cfg.modoCruz === "encaixe"} onClick={() => set({ modoCruz: "encaixe" })}>{tl("🧩 Encaixe (lista de palavras)")}</Chip>
              </div>
            </Campo>
            <Campo rotulo={tl("Tema")} dica={cfg.modoCruz === "dicas" ? tl("Cada palavra tem uma dica escrita.") : tl("Sem dicas: você recebe a lista e encaixa na grade. Aceita o banco de 10 mil palavras.")}>
              <select className={entrada} value={cfg.temaCruz} onChange={(e) => set({ temaCruz: e.target.value })}>
                <option value="variado">{tl("🎲 Variado (um tema por jogo)")}</option>
                {cfg.modoCruz === "dicas"
                  ? TEMAS_DICAS.map((t) => <option key={t.id} value={t.id}>{t.emoji} {t.nome}</option>)
                  : (<><optgroup label={tl("Banco com 10 mil palavras")}>{TODOS_TEMAS.filter((t) => t.banco).map((t) => <option key={t.id} value={t.id}>{t.emoji} {t.nome}</option>)}</optgroup><optgroup label={tl("Temas")}>{TEMAS_CACA.map((t) => <option key={t.id} value={t.id}>{t.emoji} {t.nome}</option>)}</optgroup></>)}
              </select>
            </Campo>
          </Painel>}

          <Painel titulo={tl("🎨 Visual e folha")}>
            <Campo rotulo={tl("Cores")}>
              <div className="flex flex-wrap gap-1.5">
                {PALETAS_PA.map((x) => (
                  <button key={x.id} type="button" title={x.nome} onClick={() => set({ paleta: x.id })} className={`flex h-8 w-12 overflow-hidden rounded-lg border-2 ${cfg.paleta === x.id ? "border-[#24344D]" : "border-[#D8CBA8]"}`}>
                    <span style={{ background: x.c1, flex: 1 }} /><span style={{ background: x.c2, flex: 1 }} />
                  </button>
                ))}
              </div>
            </Campo>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo={tl("Papel")}><select className={entrada} value={cfg.papel} onChange={(e) => set({ papel: e.target.value })}>{Object.entries(PAPEIS_PA).map(([k, v]) => <option key={k} value={k}>{v.nome}</option>)}</select></Campo>
              <Campo rotulo={tl("Fonte dos títulos")}><select className={entrada} value={cfg.fonte} onChange={(e) => set({ fonte: e.target.value })}><option value="">{tl("Padrão")}</option><OpcoesFonte lista={FONTES_TODAS.map(([v, n, peso]) => [v, n, peso])} /></select></Campo>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
              <label className="flex items-center gap-2"><input type="checkbox" checked={cfg.cabecalho} onChange={(e) => set({ cabecalho: e.target.checked })} />{" "}{tl("Linhas de Nome e Data")}</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={cfg.gabarito} onChange={(e) => set({ gabarito: e.target.checked })} />{" "}{tl("Páginas de respostas no final")}</label>
            </div>
            <BotaoPadrao onClick={() => { passaCfg.resetar(["papel", "fonte", "paleta", "cabecalho", "gabarito"]); toast.success(tl("Visual padrão restaurado")); }} />
          </Painel>
        </Fluxo>

        <div className={`pre-fixa flex flex-col gap-4 min-w-0 ${abas.clsVer}`}>
          <Painel titulo={tl("👀 Pré-visualização")} cls="pre-fixa">
            {semJogo || !telaPaginas.length ? <p className="text-sm text-[#8B6A1F]">{tl("Escolha em “O que imprimir” para ver as folhas.")}</p> : (
              <>
                <div className="flex items-center gap-2">
                  <button type="button" className="rounded-lg border border-[#D8CBA8] bg-white px-3 py-1 text-xs font-semibold" disabled={p === 0} onClick={() => setPg(p - 1)}>◀</button>
                  <select className="rounded-lg border border-[#D8CBA8] bg-white px-2 py-1 text-xs" value={p} onChange={(e) => setPg(Number(e.target.value))}>
                    {telaPaginas.map((_, i) => <option key={i} value={i}>{tl("Folha {0} de {1}", { 0: i + 1, 1: telaPaginas.length })}</option>)}
                  </select>
                  <button type="button" className="rounded-lg border border-[#D8CBA8] bg-white px-3 py-1 text-xs font-semibold" disabled={p >= telaPaginas.length - 1} onClick={() => setPg(p + 1)}>▶</button>
                </div>
                <div className="overflow-auto rounded-lg bg-[#ddd] p-3">
                  <div style={{ zoom: escala, width: "fit-content", boxShadow: "0 4px 16px #0004" }}>{telaPaginas[p]}</div>
                </div>
              </>
            )}
          </Painel>
        </div>
      </div>

      <div className="pa-print">{impPaginas}</div>
    </div>
  );
}
