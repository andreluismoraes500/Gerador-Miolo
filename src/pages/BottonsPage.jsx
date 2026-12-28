// Bottons: suba várias imagens, defina a quantidade de cada uma e imprima as folhas
// com cada imagem em um quadrado (guia circular de corte e área visível).
import NumInput from "../components/ui/NumInput";
import { useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { MdDeleteOutline, MdPrint, MdUploadFile } from "react-icons/md";
import { calcularBottons, bottonsCfg, DIAMETROS } from "../lib/bottons";
import { PAPEIS } from "../lib/cartaoVisita";
import { lerImagem } from "../lib/lerImagem";
import { AJ_PADRAO, corDoCanto } from "../lib/imagemAjuste";
import ImgAjustada from "../components/ImgAjustada";
import ControlesImagem from "../components/ControlesImagem";
import BotaoPadrao from "../components/BotaoPadrao";
import Painel from "../components/ui/Painel";
import { Fluxo } from "../components/ui/Etapa";
import Faixa from "../components/ui/Faixa";
import { baixarPdfLeveFolhas, comAviso } from "../lib/pdfDaTela";
import BarraEditor, { useAbaMobile } from "../components/ui/BarraEditor";
import { useHistorico } from "../lib/historico";
import { temImagem } from "../lib/projetos";
import { tl } from "../i18n";

const MM = 3.7795;
const entrada = "w-full rounded-lg border border-[#D8CBA8] bg-white px-2 py-1.5 text-sm";
const Campo = ({ rotulo, children, dica }) => (
  <div className="flex flex-col gap-1 text-xs text-[#24344D]"><span className="font-semibold">{rotulo}</span>{children}{dica && <span className="text-[11px] text-[#8B6A1F]">{dica}</span>}</div>
);

function Celula({ img, cfg, cell }) {
  const c = cell / 2, rc = cell / 2 - 0.1, rv = cfg.diametro / 2;
  return (
    <div style={{ position: "relative", width: `${cell}mm`, height: `${cell}mm`, overflow: "hidden", background: "#fff" }}>
      <ImgAjustada src={img.src} modo={img.modo} zoom={img.zoom} x={img.x} y={img.y} bg={img.bg} />
      {cfg.guias && (
        <svg style={{ position: "absolute", inset: 0 }} width={`${cell}mm`} height={`${cell}mm`} viewBox={`0 0 ${cell} ${cell}`}>
          <circle cx={c} cy={c} r={rc} fill="none" stroke="#000" strokeWidth="0.2" />
          {cfg.guiaVisivel && <circle cx={c} cy={c} r={rv} fill="none" stroke="#fff" strokeWidth="0.25" strokeDasharray="1.2 0.8" />}
          {cfg.guiaVisivel && <circle cx={c} cy={c} r={rv} fill="none" stroke="#000" strokeWidth="0.1" strokeDasharray="1.2 0.8" strokeDashoffset="1" />}
        </svg>
      )}
    </div>
  );
}

function Folha({ L, cfg, itens }) {
  return (
    <div className="bt-folha" style={{ position: "relative", width: `${L.W}mm`, height: `${L.H}mm`, background: "#fff", overflow: "hidden" }}>
      {itens.map((img, i) => (
        <div key={i} style={{ position: "absolute", left: `${L.posicoes[i].x}mm`, top: `${L.posicoes[i].y}mm` }}>
          <Celula img={img} cfg={cfg} cell={L.cell} />
        </div>
      ))}
    </div>
  );
}

export default function BottonsPage() {
  const cfg = bottonsCfg.useStore();
  const set = (p) => bottonsCfg.set(p);
  const abas = useAbaMobile();
  const hist = useHistorico(bottonsCfg);
  const [imgs, setImgs] = useState([]);
  const [folha, setFolha] = useState(0);
  const inp = useRef(null);

  const lista = useMemo(() => imgs.flatMap((im) => Array.from({ length: Math.max(0, im.qtd) }, () => im)), [imgs]);
  const L = useMemo(() => calcularBottons(cfg, lista.length), [cfg, lista.length]);
  const folhas = L.folhas;
  const fatia = (i) => lista.slice(i * L.porFolha, (i + 1) * L.porFolha);
  const fp = Math.min(folha, Math.max(folhas - 1, 0));

  const enviar = async (files) => {
    for (const f of files) {
      try { const src = await lerImagem(f, 1400); const bgAuto = await corDoCanto(src); setImgs((l) => [...l, { id: Math.random().toString(36).slice(2), src, nome: f.name, qtd: 1, ...AJ_PADRAO, bg: bgAuto, bgAuto }]); }
      catch { toast.error(tl("Não foi possível ler {0}", { 0: f.name })); }
    }
  };
  const alt = (id, p) => setImgs((l) => l.map((i) => (i.id === id ? { ...i, ...p } : i)));
  const todas = (qtd) => setImgs((l) => l.map((i) => ({ ...i, qtd })));
  const completar = () => {
    if (!L.porFolha || !imgs.length) return;
    // distribui as sobras da última folha entre as imagens, em ordem
    let sobra = (L.porFolha - (lista.length % L.porFolha)) % L.porFolha;
    setImgs((l) => l.map((i, k) => { const extra = Math.floor(sobra / (l.length - k)); sobra -= extra; return { ...i, qtd: i.qtd + extra }; }));
  };
  const imprimir = () => {
    if (!lista.length) { toast.error(tl("Envie ao menos uma imagem.")); return; }
    if (!L.porFolha) { toast.error(tl("O botton não cabe nessa folha.")); return; }
    window.print();
  };
  const escala = Math.min(1, 620 / (L.W * MM));

  const adaptador = {
    nome: tl("Bottons"),
    imgs: () => ({ imgs }),
    aplicarImgs: (i) => { setImgs(i?.imgs || []); },
    vazio: () => imgs.length === 0,
    ler: () => ({ cfg: bottonsCfg.get(), imgs: { imgs }, stk: [] }),
    aplicar: (pr) => { setImgs(pr.imgs?.imgs || []); setFolha(0); bottonsCfg.set(pr.cfg); },
  };

  return (
    <div className="bt-raiz mx-auto max-w-7xl px-4 pt-6 pb-28">
      <style>{`
        .bt-print { display: none; }
        @media print {
          @page { size: ${L.W}mm ${L.H}mm; margin: 0; }
          html, body { width: ${L.W}mm !important; height: auto !important; }
          .bt-raiz { padding: 0 !important; margin: 0 !important; max-width: none !important; }
          .bt-tela { display: none !important; }
          .bt-print { display: block !important; }
          .bt-print .bt-folha { page-break-after: always; break-after: page; }
          .bt-print .bt-folha:last-child { page-break-after: auto; break-after: auto; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      <div className="bt-tela grid gap-5 lg:grid-cols-[380px_minmax(0,1fr)]">
        <BarraEditor tipo="bottons" abas={abas} historico={hist} onImprimir={imprimir} onPdfLeve={comAviso((prog) => baixarPdfLeveFolhas({ raiz: ".bt-print", folhas: ".bt-folha", nome: "bottons", aoProgresso: prog }))} rotuloImprimir={tl("Imprimir")} adaptador={adaptador} aoRestaurar={() => {}} />
        <Fluxo cls={`flex flex-col gap-4 min-w-0 ${abas.clsEditar}`}>
          <Painel titulo={tl("🖼️ Imagens dos bottons")}>
            <button type="button" onClick={() => inp.current?.click()} className="self-start inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#24344D] text-white text-sm font-semibold"><MdUploadFile size={18} />{" "}{tl("Enviar imagens (várias)")}</button>
            <input ref={inp} type="file" accept="image/*" multiple hidden onChange={(e) => { enviar([...e.target.files]); e.target.value = ""; }} />
            {imgs.length > 1 && (
              <div className="flex items-center gap-2 text-xs"><span>{tl("Mesma quantidade para todas:")}</span>
                <NumInput min={1} max={500} defaultValue={1} className="w-16 rounded-lg border border-[#D8CBA8] px-2 py-1" onChange={(e) => todas(Math.max(0, Number(e.target.value) || 0))} /></div>
            )}
            {!imgs.length && <p className="text-[11px] text-[#8B6A1F]">{tl("Cada imagem vira um quadrado na folha, já com o círculo de corte do botton. Defina quantos bottons de cada imagem você quer.")}</p>}
            <ul className="flex flex-col gap-3">
              {imgs.map((im) => (
                <li key={im.id} className="flex gap-3 border border-[#E8DFC8] rounded-xl bg-white p-2">
                  <div style={{ width: 84, height: 84, flexShrink: 0, borderRadius: 8, overflow: "hidden", position: "relative" }}>
                    <div style={{ zoom: 84 / (L.cell * MM) }}><Celula img={im} cfg={cfg} cell={L.cell} /></div>
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-1 text-xs text-[#24344D]">
                    <div className="flex items-center gap-2">
                      <span className="truncate flex-1 font-semibold" title={im.nome}>{im.nome}</span>
                      <button type="button" aria-label={tl("Remover")} onClick={() => setImgs((l) => l.filter((i) => i.id !== im.id))}><MdDeleteOutline size={18} /></button>
                    </div>
                    <label className="flex items-center gap-2">{tl("Quantidade")}{" "}<NumInput min={0} max={1000} value={im.qtd} onChange={(e) => alt(im.id, { qtd: Math.max(0, Number(e.target.value) || 0) })} className="w-16 rounded-lg border border-[#D8CBA8] px-2 py-1" /></label>
                    <ControlesImagem a={{ ...AJ_PADRAO, ...im }} bgAuto={im.bgAuto} mudar={(p) => alt(im.id, p)} />
                  </div>
                </li>
              ))}
            </ul>
          </Painel>
        </Fluxo>

        <div className={`pre-fixa flex flex-col gap-4 min-w-0 ${abas.clsVer}`}>
          <Painel titulo={tl("🖨️ Botton e folha")}>
            <BotaoPadrao onClick={() => { bottonsCfg.resetar(); setImgs((l) => l.map((i) => ({ ...i, ...AJ_PADRAO, bg: i.bgAuto || "" }))); toast.success(tl("Medidas padrão restauradas")); }} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Campo rotulo={tl("Diâmetro do botton (mm)")}>
                <select className={entrada} value={DIAMETROS.includes(cfg.diametro) ? cfg.diametro : "x"} onChange={(e) => e.target.value !== "x" && set({ diametro: Number(e.target.value) })}>
                  {DIAMETROS.map((d) => <option key={d} value={d}>{tl("{0} mm", { 0: d })}</option>)}<option value="x">{tl("Outro…")}</option>
                </select>
                {!DIAMETROS.includes(cfg.diametro) && <NumInput className={entrada} value={cfg.diametro} onChange={(e) => set({ diametro: Math.max(10, Number(e.target.value) || 10) })} />}
              </Campo>
              <Campo rotulo={tl("Dobra (mm)")} dica={tl("Corte = {0} mm. Confira com a sua máquina.", { 0: (cfg.diametro + 2 * cfg.dobra).toFixed(1) })}><NumInput step={0.5} min={0} className={entrada} value={cfg.dobra} onChange={(e) => set({ dobra: Math.max(0, Number(e.target.value) || 0) })} /></Campo>
              <Campo rotulo={tl("Papel")}><select className={entrada} value={cfg.papel} onChange={(e) => set({ papel: e.target.value })}>{Object.entries(PAPEIS).map(([k, v]) => <option key={k} value={k}>{v.nome}</option>)}</select></Campo>
              <Campo rotulo={tl("Margem (mm)")}><NumInput min={0} className={entrada} value={cfg.margem} onChange={(e) => set({ margem: Math.max(0, Number(e.target.value) || 0) })} /></Campo>
              <Campo rotulo={tl("Espaço entre quadrados (mm)")}><NumInput min={0} className={entrada} value={cfg.espaco} onChange={(e) => set({ espaco: Math.max(0, Number(e.target.value) || 0) })} /></Campo>
              <Campo rotulo={tl("Posição")}><select className={entrada} value={cfg.orientacao} onChange={(e) => set({ orientacao: e.target.value })}><option value="auto">{tl("Automática")}</option><option value="retrato">{tl("Em pé")}</option><option value="paisagem">{tl("Deitada")}</option></select></Campo>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
              <label className="flex items-center gap-2"><input type="checkbox" checked={cfg.guias} onChange={(e) => set({ guias: e.target.checked })} />{" "}{tl("Círculo de corte")}</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={cfg.guiaVisivel} onChange={(e) => set({ guiaVisivel: e.target.checked })} disabled={!cfg.guias} />{" "}{tl("Área visível (tracejado)")}</label>
            </div>
            <div className="rounded-xl bg-white border border-[#D8CBA8] p-3 text-sm text-[#24344D] leading-relaxed">
              {L.porFolha ? (
                <><b>{tl("{0} bottons por folha", { 0: L.porFolha })}</b>{" "}{tl("({0} × {1}). Total:", { 0: L.cols, 1: L.rows })}{" "}<b>{lista.length}</b>{" "}{tl("{0} em", { 0: lista.length === 1 ? "botton" : "bottons" })}{" "}<b>{folhas} {folhas === 1 ? tl("folha") : tl("folhas")}</b>
                  {lista.length > 0 && lista.length % L.porFolha !== 0 && <>{" "}{tl("· a última folha tem {0} (faltam {1} para completar).", { 0: lista.length % L.porFolha, 1: L.porFolha - (lista.length % L.porFolha) })}{" "}<button type="button" className="underline font-semibold" onClick={completar}>{tl("Completar a folha")}</button></>}.</>
              ) : <span className="text-red-700">{tl("O botton não cabe nessa folha com essas margens.")}</span>}
            </div>
            <p className="text-[11px] text-[#8B6A1F]">{tl("Imprima em escala 100% (sem “ajustar à página”). Recorte no círculo de corte; o tracejado mostra o que ficará visível no botton.")}</p>
          </Painel>

          <Painel titulo={tl("👀 Pré-visualização")} cls="pre-fixa">
            {lista.length > 0 && L.porFolha > 0 ? (
              <>
                <select className="self-start rounded-lg border border-[#D8CBA8] bg-white px-2 py-1 text-xs" value={fp} onChange={(e) => setFolha(Number(e.target.value))}>
                  {Array.from({ length: Math.min(folhas, 200) }).map((_, i) => <option key={i} value={i}>{tl("Folha {0} de {1}", { 0: i + 1, 1: folhas })}</option>)}
                </select>
                <div className="overflow-auto rounded-lg bg-[#ddd] p-3">
                  <div style={{ zoom: escala, width: "fit-content", boxShadow: "0 4px 16px #0004" }}><Folha L={L} cfg={cfg} itens={fatia(fp)} /></div>
                </div>
              </>
            ) : <p className="text-sm text-[#8B6A1F]">{tl("Envie imagens para ver a folha.")}</p>}
          </Painel>
        </div>
      </div>

      <div className="bt-print">
        {Array.from({ length: folhas }).map((_, i) => <Folha key={i} L={L} cfg={cfg} itens={fatia(i)} />)}
      </div>
    </div>
  );
}
