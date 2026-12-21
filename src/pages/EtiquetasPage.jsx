// Etiquetas escolares: dezenas de modelos prontos (caderno, livro, lápis, redondas, marcador, crachá, por matéria),
// lista de nomes com quantidade e folha com várias etiquetas por página.
import NumInput from "../components/ui/NumInput";
import { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import EditorLivre from "../components/etiqueta/EditorLivre";
import Etiqueta from "../components/etiqueta/Etiqueta";
import BotaoPadrao from "../components/BotaoPadrao";
import Painel from "../components/ui/Painel";
import { Fluxo } from "../components/ui/Etapa";
import OpcoesFonte from "../components/ui/OpcoesFonte";
import { baixarPdfLeveFolhas, comAviso } from "../lib/pdfDaTela";
import BarraEditor, { useAbaMobile } from "../components/ui/BarraEditor";
import { useHistorico } from "../lib/historico";
import { lerCsv } from "../lib/capas";
import { MdUploadFile } from "react-icons/md";
import { PAPEIS } from "../lib/cartaoVisita";
import { aplicarModelo, cfgDoModelo, EMOJIS_ET, etiquetasCfg, FONTES_ET, FORMAS_ET, GRUPOS_MODELOS, LAYOUTS_ET, layoutFolhaEt, listaItens, MODELOS_ET, PADROES_ET, PALETAS_ET, TAMANHOS_ET } from "../lib/etiquetas";

const MM = 3.7795;
const entrada = "w-full rounded-lg border border-[#D8CBA8] bg-white px-2 py-1.5 text-sm";
const Campo = ({ rotulo, children, dica }) => (
  <div className="flex flex-col gap-1 text-xs text-[#24344D]"><span className="font-semibold">{rotulo}</span>{children}{dica && <span className="text-[11px] text-[#8B6A1F]">{dica}</span>}</div>
);
const Cor = ({ rotulo, valor, onChange }) => (
  <Campo rotulo={rotulo}><input type="color" className="h-8 w-full rounded" value={/^#[0-9a-f]{6}$/i.test(valor) ? valor : "#ffffff"} onChange={(e) => onChange(e.target.value)} /></Campo>
);

function Folha({ L, cfg, itens }) {
  return (
    <div className="et-folha" style={{ position: "relative", width: `${L.W}mm`, height: `${L.H}mm`, background: "#fff", overflow: "hidden" }}>
      {itens.map((it, i) => (
        <div key={i} style={{ position: "absolute", left: `${L.pos[i].x}mm`, top: `${L.pos[i].y}mm` }}>
          <Etiqueta cfg={cfg} it={it} guia={cfg.guias} />
        </div>
      ))}
    </div>
  );
}

export default function EtiquetasPage() {
  const cfg = etiquetasCfg.useStore();
  const set = (p) => etiquetasCfg.set(p);
  const abas = useAbaMobile();
  const hist = useHistorico(etiquetasCfg);
  const [folha, setFolha] = useState(0);
  const [grupo, setGrupo] = useState("Todos");
  const [sel, setSel] = useState(null);

  const itens = useMemo(() => listaItens(cfg), [cfg.nomes, cfg.qtd, cfg.materia, cfg.serie]);
  const lista = useMemo(() => itens.flatMap((i) => Array.from({ length: i.qtd }, () => i)), [itens]);
  const L = useMemo(() => layoutFolhaEt(cfg, lista.length), [cfg.w, cfg.h, cfg.papel, cfg.margem, cfg.espaco, cfg.orientacao, lista.length]);
  const fatia = (n) => lista.slice(n * L.porFolha, (n + 1) * L.porFolha);
  const fp = Math.min(folha, Math.max(L.folhas - 1, 0));
  const escala = Math.min(1, 620 / (L.W * MM));
  const amostra = { nome: "Ana Clara Souza", materia: "", serie: "5º ano B" };
  const tamIdx = TAMANHOS_ET.findIndex(([, a, b]) => a === cfg.w && b === cfg.h);

  const escolherPaleta = (p) => set({ cor1: p.c1, cor2: p.c2, fundo: p.fundo, texto: p.texto });
  const completar = () => {
    if (!L.porFolha) return;
    const falta = (L.porFolha - (lista.length % L.porFolha)) % L.porFolha;
    set({ qtd: cfg.qtd + Math.ceil(falta / itens.length) });
  };
  const imprimir = () => {
    if (!L.porFolha) { toast.error("A etiqueta não cabe nessa folha."); return; }
    window.print();
  };
  const adaptador = {
    nome: "Etiquetas", imgs: () => ({}), aplicarImgs: () => {}, vazio: () => !cfg.nomes.trim(),
    ler: () => ({ cfg: etiquetasCfg.get(), imgs: {}, stk: [] }),
    aplicar: (pr) => { setFolha(0); etiquetasCfg.set(pr.cfg); },
  };
  // Importa .csv/.txt: colunas "nome" (ou 1ª coluna), "materia" e "serie"/"turma" (opcionais).
  const importarCsv = async (f) => {
    const { rows, cols } = lerCsv(await f.text());
    const col = (...ns) => ns.find((n) => cols.includes(n));
    const cn = col("nome", "nomes", "aluno", "aluna", "name") || cols[0], cm = col("materia", "disciplina"), cs = col("serie", "turma", "ano");
    const linhas = rows.map((r) => [r[cn], cm && r[cm], cs && r[cs]]).filter((l) => l[0]).map((l) => (l[1] || l[2] ? `${l[0]} | ${l[1] || ""} | ${l[2] || ""}` : l[0]));
    if (!linhas.length) { toast.error("Não encontrei nomes nesse arquivo."); return; }
    set({ nomes: linhas.join("\n") }); toast.success(`${linhas.length} nomes importados`);
  };
  const baixarModelo = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFFnome;materia;serie\nMaria Souza;Matemática;5º ano B\nJoão Pereira;;5º ano B\n"], { type: "text/csv" }));
    a.download = "modelo-etiquetas.csv"; a.click();
  };
  const modelos = MODELOS_ET.filter((m) => grupo === "Todos" || m.grupo === grupo);

  return (
    <div className="et-raiz mx-auto max-w-7xl px-4 pt-6 pb-28">
      <style>{`
        .et-print { display: none; }
        @media print {
          @page { size: ${L.W}mm ${L.H}mm; margin: 0; }
          html, body { width: ${L.W}mm !important; height: auto !important; }
          .et-raiz { padding: 0 !important; margin: 0 !important; max-width: none !important; }
          .et-tela { display: none !important; }
          .et-print { display: block !important; }
          .et-print .et-folha { page-break-after: always; break-after: page; }
          .et-print .et-folha:last-child { page-break-after: auto; break-after: auto; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      <div className="et-tela grid gap-5 lg:grid-cols-[420px_minmax(0,1fr)]">
        <BarraEditor tipo="etiquetas" abas={abas} historico={hist} onImprimir={imprimir} onPdfLeve={comAviso((prog) => baixarPdfLeveFolhas({ raiz: ".et-print", folhas: ".et-folha", nome: "etiquetas", aoProgresso: prog }))} rotuloImprimir="Imprimir" adaptador={adaptador} aoRestaurar={() => {}} />
        <Fluxo cls={`flex flex-col gap-4 min-w-0 ${abas.clsEditar}`}>
          <Painel titulo="✨ Modelos prontos">
            <div className="flex flex-wrap gap-1.5">
              {["Todos", ...GRUPOS_MODELOS].map((g) => (
                <button key={g} type="button" onClick={() => setGrupo(g)} className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${grupo === g ? "border-[#24344D] bg-[#24344D] text-white" : "border-[#D8CBA8] bg-white text-[#24344D]"}`}>{g}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-[420px] overflow-auto pr-1">
              {modelos.map((m) => {
                const c = cfgDoModelo(m, cfg);
                const z = Math.min(150 / (c.w * MM), 84 / (c.h * MM));
                return (
                  <button key={m.id} type="button" onClick={() => { aplicarModelo(m); setSel(null); toast.success(`Modelo “${m.nome}” aplicado`); }} className={`flex flex-col items-center gap-1 rounded-xl border bg-white p-2 hover:border-[#24344D] ${cfg.modelo === m.id ? "border-[#24344D]" : "border-[#E8DFC8]"}`}>
                    <div style={{ width: 150, height: 84, display: "grid", placeItems: "center", overflow: "hidden" }}>
                      <div style={{ zoom: z }}><Etiqueta cfg={{ ...c, guias: false }} it={{ ...amostra, materia: c.materia }} /></div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#24344D] text-center leading-tight">{m.nome}</span>
                  </button>
                );
              })}
            </div>
          </Painel>

          <Painel titulo="✏️ Nomes e dados">
            <Campo rotulo="Nomes (um por linha)" dica="Opcional: “Nome | Matéria | Série” para mudar a matéria ou a série de uma linha. Vazio = etiqueta de exemplo.">
              <textarea className={`${entrada} min-h-[110px]`} value={cfg.nomes} onChange={(e) => set({ nomes: e.target.value })} placeholder={"Ana Clara Souza\nPedro Henrique | Matemática\nLívia Rocha | Inglês | 6º ano A"} />
            </Campo>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8CBA8] bg-white text-xs font-semibold cursor-pointer text-[#24344D]">
                <MdUploadFile /> Enviar arquivo .csv / .txt
                <input type="file" accept=".csv,.txt,text/csv,text/plain" className="hidden" onChange={(e) => { const f = e.target.files[0]; e.target.value = ""; if (f) importarCsv(f); }} />
              </label>
              <button type="button" onClick={baixarModelo} className="text-xs text-[#8B6A1F] underline">Baixar modelo .csv</button>
              <button type="button" onClick={() => set({ nomes: "" })} className="text-xs text-[#8B1D2C] underline">Limpar</button>
              <span className="text-[11px] text-[#6B6458]">{cfg.nomes.split("\n").filter((l) => l.trim()).length} nome(s). Colunas: nome, materia, serie (as duas últimas são opcionais).</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo="Cópias de cada nome"><NumInput min={1} max={500} className={entrada} value={cfg.qtd} onChange={(e) => set({ qtd: Math.max(1, Number(e.target.value) || 1) })} /></Campo>
              <Campo rotulo="Série / turma"><input className={entrada} value={cfg.serie} onChange={(e) => set({ serie: e.target.value })} placeholder="5º ano B" /></Campo>
              <Campo rotulo="Escola"><input className={entrada} value={cfg.escola} onChange={(e) => set({ escola: e.target.value })} placeholder="Escola Sol Nascente" /></Campo>
              <Campo rotulo="Matéria (opcional)"><input className={entrada} value={cfg.materia} onChange={(e) => set({ materia: e.target.value })} placeholder="Matemática" /></Campo>
            </div>
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={cfg.nomeVazio} onChange={(e) => set({ nomeVazio: e.target.checked })} /> Deixar o nome em branco (escrever à mão)</label>
            <Campo rotulo="Ícone">
              <div className="flex flex-wrap gap-1">
                {EMOJIS_ET.map((e) => (
                  <button key={e || "nenhum"} type="button" onClick={() => set({ emoji: e })} className={`h-8 min-w-8 rounded-lg border px-1 text-base ${cfg.emoji === e ? "border-[#24344D] bg-[#FBF3DC]" : "border-[#E8DFC8] bg-white"}`}>{e || "∅"}</button>
                ))}
              </div>
              <input className={`${entrada} mt-1`} value={cfg.emoji} onChange={(e) => set({ emoji: e.target.value })} placeholder="ou cole um emoji" />
            </Campo>
          </Painel>

          <Painel titulo="🎨 Visual">
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo="Layout"><select className={entrada} value={cfg.layout} onChange={(e) => set({ layout: e.target.value })}>{Object.entries(LAYOUTS_ET).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo>
              <Campo rotulo="Forma"><select className={entrada} value={cfg.forma} onChange={(e) => set({ forma: e.target.value })}>{Object.entries(FORMAS_ET).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo>
              <Campo rotulo="Fundo"><select className={entrada} value={cfg.padrao} onChange={(e) => set({ padrao: e.target.value })}>{Object.entries(PADROES_ET).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo>
              <Campo rotulo="Fonte do nome"><select className={entrada} value={cfg.fonte} onChange={(e) => set({ fonte: e.target.value })}><OpcoesFonte lista={FONTES_ET} /></select></Campo>
            </div>
            <Campo rotulo="Paletas">
              <div className="flex flex-wrap gap-1.5">
                {PALETAS_ET.map((p) => (
                  <button key={p.id} type="button" title={p.nome} onClick={() => escolherPaleta(p)} className="flex h-8 w-12 overflow-hidden rounded-lg border border-[#D8CBA8]">
                    <span style={{ background: p.c1, flex: 1 }} /><span style={{ background: p.c2, flex: 1 }} />
                  </button>
                ))}
              </div>
            </Campo>
            <div className="grid grid-cols-4 gap-2">
              <Cor rotulo="Principal" valor={cfg.cor1} onChange={(v) => set({ cor1: v })} />
              <Cor rotulo="Apoio" valor={cfg.cor2} onChange={(v) => set({ cor2: v })} />
              <Cor rotulo="Fundo" valor={cfg.fundo} onChange={(v) => set({ fundo: v })} />
              <Cor rotulo="Texto" valor={cfg.texto} onChange={(v) => set({ texto: v })} />
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
              <label className="flex items-center gap-2"><input type="checkbox" checked={cfg.maiusculas} onChange={(e) => set({ maiusculas: e.target.checked })} /> NOME EM MAIÚSCULAS</label>
              <label className="flex items-center gap-2">Borda {cfg.borda} mm <input type="range" min={0} max={2} step={0.1} value={cfg.borda} onChange={(e) => set({ borda: Number(e.target.value) })} /></label>
            </div>
          </Painel>
        </Fluxo>

        <div className={`pre-fixa flex flex-col gap-4 min-w-0 ${abas.clsVer}`}>
          <Painel titulo="🖐️ Editor livre: arraste cada detalhe e cole stickers">
            <EditorLivre cfg={cfg} it={itens[0]} sel={sel} setSel={setSel} />
          </Painel>

          <Painel titulo="📐 Tamanho e folha">
            <BotaoPadrao onClick={() => { etiquetasCfg.resetar(["papel", "margem", "espaco", "guias", "orientacao"]); toast.success("Medidas padrão restauradas"); }} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Campo rotulo="Tamanho pronto">
                <select className={entrada} value={tamIdx >= 0 ? tamIdx : "x"} onChange={(e) => { if (e.target.value !== "x") { const [, w, h] = TAMANHOS_ET[Number(e.target.value)]; set({ w, h }); } }}>
                  {TAMANHOS_ET.map(([n], i) => <option key={i} value={i}>{n}</option>)}<option value="x">Personalizado…</option>
                </select>
              </Campo>
              <Campo rotulo="Largura (mm)"><NumInput min={10} step={0.5} className={entrada} value={cfg.w} onChange={(e) => set({ w: Math.max(10, Number(e.target.value) || 10) })} /></Campo>
              <Campo rotulo="Altura (mm)"><NumInput min={8} step={0.5} className={entrada} value={cfg.h} onChange={(e) => set({ h: Math.max(8, Number(e.target.value) || 8) })} /></Campo>
              <Campo rotulo="Papel"><select className={entrada} value={cfg.papel} onChange={(e) => set({ papel: e.target.value })}>{Object.entries(PAPEIS).map(([k, v]) => <option key={k} value={k}>{v.nome}</option>)}</select></Campo>
              <Campo rotulo="Posição"><select className={entrada} value={cfg.orientacao} onChange={(e) => set({ orientacao: e.target.value })}><option value="auto">Automática</option><option value="retrato">Em pé</option><option value="paisagem">Deitada</option></select></Campo>
              <Campo rotulo="Linha de corte"><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={cfg.guias} onChange={(e) => set({ guias: e.target.checked })} /> mostrar</label></Campo>
              <Campo rotulo="Margem (mm)"><NumInput min={0} className={entrada} value={cfg.margem} onChange={(e) => set({ margem: Math.max(0, Number(e.target.value) || 0) })} /></Campo>
              <Campo rotulo="Espaço entre (mm)"><NumInput min={0} step={0.5} className={entrada} value={cfg.espaco} onChange={(e) => set({ espaco: Math.max(0, Number(e.target.value) || 0) })} /></Campo>
            </div>
            <div className="rounded-xl bg-white border border-[#D8CBA8] p-3 text-sm text-[#24344D] leading-relaxed">
              {L.porFolha ? (
                <><b>{L.porFolha} por folha</b> ({L.cols} × {L.rows}). Total: <b>{lista.length}</b> em <b>{L.folhas} {L.folhas === 1 ? "folha" : "folhas"}</b>
                  {lista.length % L.porFolha !== 0 && <> · a última tem {lista.length % L.porFolha}. <button type="button" className="underline font-semibold" onClick={completar}>Completar a folha</button></>}.</>
              ) : <span className="text-red-700">A etiqueta não cabe nessa folha com essas margens.</span>}
            </div>
            <p className="text-[11px] text-[#8B6A1F]">Imprima em escala 100% (sem “ajustar à página”), de preferência em papel adesivo. A linha cinza fina é a guia de corte.</p>
          </Painel>

          <Painel titulo="👀 Pré-visualização" cls="pre-fixa">
            {L.porFolha > 0 ? (
              <>
                <select className="self-start rounded-lg border border-[#D8CBA8] bg-white px-2 py-1 text-xs" value={fp} onChange={(e) => setFolha(Number(e.target.value))}>
                  {Array.from({ length: Math.min(L.folhas, 200) }).map((_, i) => <option key={i} value={i}>Folha {i + 1} de {L.folhas}</option>)}
                </select>
                <div className="overflow-auto rounded-lg bg-[#ddd] p-3">
                  <div style={{ zoom: escala, width: "fit-content", boxShadow: "0 4px 16px #0004" }}><Folha L={L} cfg={cfg} itens={fatia(fp)} /></div>
                </div>
              </>
            ) : <p className="text-sm text-[#8B6A1F]">Ajuste o tamanho para ver a folha.</p>}
          </Painel>
        </div>
      </div>

      <div className="et-print">
        {Array.from({ length: Math.min(L.folhas, 500) }).map((_, n) => <Folha key={n} L={L} cfg={cfg} itens={fatia(n)} />)}
      </div>
    </div>
  );
}
