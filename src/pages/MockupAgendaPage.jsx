// Mockup de agenda: capa fechada em 3/4 e folhas abertas, com wire-o/espiral coloridos e elástico.
import NumInput from "../components/ui/NumInput";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { MdDownload, MdUploadFile } from "react-icons/md";
import { carregarImg, desenharAberta, desenharFechada, FIOS, FORMATOS, mockCfg } from "../lib/mockupAgenda";
import { FONTES } from "../lib/cartaoVisita";
import { lerImagem } from "../lib/lerImagem";
import { abrirPdf, renderPagina } from "../lib/pdfPagina";
import BotaoPadrao from "../components/BotaoPadrao";
import Painel from "../components/ui/Painel";
import { Fluxo } from "../components/ui/Etapa";
import Faixa from "../components/ui/Faixa";
import BarraEditor, { useAbaMobile } from "../components/ui/BarraEditor";
import { useHistorico } from "../lib/historico";
import { temImagem } from "../lib/projetos";
import OpcoesFonte from "../components/ui/OpcoesFonte";
import { tl } from "../i18n";

const entrada = "w-full rounded-lg border border-[#D8CBA8] bg-white px-2 py-1.5 text-sm";
const Campo = ({ rotulo, children }) => (<div className="flex flex-col gap-1 text-xs text-[#24344D]"><span className="font-semibold">{rotulo}</span>{children}</div>);
const Cores = ({ valor, onChange, lista }) => (
  <div className="flex flex-wrap gap-2">
    {lista.map((f) => <button key={f.cor} type="button" title={f.nome} aria-label={f.nome} onClick={() => onChange(f.cor)} style={{ background: f.cor }} className={`w-7 h-7 rounded-full border-2 shadow ${valor === f.cor ? "border-[#24344D]" : "border-white"}`} />)}
    <input type="color" value={valor} onChange={(e) => onChange(e.target.value)} className="w-7 h-7 rounded-full" aria-label={tl("Cor personalizada")} />
  </div>
);
const CORES_CAPA = [{ nome: tl("Rosa"), cor: "#d6567a" }, { nome: tl("Azul"), cor: "#2f6fd0" }, { nome: tl("Verde"), cor: "#5f8f6b" }, { nome: tl("Lavanda"), cor: "#7b5cc4" }, { nome: tl("Marinho"), cor: "#24344D" }, { nome: tl("Terracota"), cor: "#c0643a" }, { nome: tl("Preto"), cor: "#26272b" }, { nome: tl("Dourado"), cor: "#b8862d" }];
const CORES_BORDA = [{ nome: tl("Cinza-azulado"), cor: "#9fb0c0" }, { nome: tl("Bege"), cor: "#d8c9ab" }, { nome: tl("Rosa"), cor: "#e9b4c3" }, { nome: tl("Verde"), cor: "#9db8a3" }, { nome: tl("Marinho"), cor: "#3b4d6b" }, { nome: tl("Branco"), cor: "#efefef" }];
const CORES_ELASTICO = [{ nome: tl("Creme"), cor: "#e9e4d9" }, { nome: tl("Preto"), cor: "#26272b" }, { nome: tl("Marinho"), cor: "#24344D" }, { nome: tl("Rosa"), cor: "#e86a9a" }, { nome: tl("Vermelho"), cor: "#c9243a" }, { nome: tl("Dourado"), cor: "#d4a63c" }, { nome: tl("Cinza"), cor: "#8f949c" }];

// Escolha de uma folha: em branco, exemplo, pautada, imagem ou página de PDF.
function FonteFolha({ titulo, tipo, onTipo, onImagem }) {
  const arq = useRef(null);
  const [doc, setDoc] = useState(null);
  const [pag, setPag] = useState(1);
  const escolher = async (f) => {
    if (!f) return;
    try {
      if (f.type === "application/pdf" || /\.pdf$/i.test(f.name)) { const d = await abrirPdf(f); setDoc(d); setPag(1); onImagem(await renderPagina(d, 1)); }
      else { setDoc(null); onImagem(await lerImagem(f, 1600)); }
      if (tipo === "branco") onTipo("imagem");
    } catch { toast.error(tl("Não foi possível ler o arquivo.")); }
  };
  const irPara = async (n) => { if (!doc) return; const v = Math.min(doc.numPages, Math.max(1, n)); setPag(v); onImagem(await renderPagina(doc, v)); };
  return (
    <div className="flex flex-col gap-2 border border-[#E8DFC8] rounded-xl bg-white p-2.5">
      <span className="text-xs font-semibold text-[#24344D]">{titulo}</span>
      <select className={entrada} value={tipo} onChange={(e) => onTipo(e.target.value)}>
        <option value="branco">{tl("Em branco")}</option><option value="pertence">{tl("“Pertence a:” (exemplo)")}</option><option value="linhas">{tl("Pautada")}</option><option value="imagem">{tl("Somente imagem / PDF")}</option>
      </select>
      <div className="flex items-center gap-2 flex-wrap">
        <button type="button" onClick={() => arq.current?.click()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#24344D] text-white text-xs font-semibold"><MdUploadFile size={15} />{" "}{tl("Enviar imagem ou PDF")}</button>
        {doc && <label className="text-xs flex items-center gap-1">{tl("Página")}{" "}<NumInput min={1} max={doc.numPages} value={pag} onChange={(e) => irPara(Number(e.target.value) || 1)} className="w-16 rounded-lg border border-[#D8CBA8] px-2 py-1" />{" "}{tl("de {0}", { 0: doc.numPages })}</label>}
      </div>
      <input ref={arq} type="file" accept="image/*,application/pdf" hidden onChange={(e) => { escolher(e.target.files[0]); e.target.value = ""; }} />
    </div>
  );
}

function baixar(cv, nome) {
  cv.toBlob((b) => { if (!b) return; const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }, "image/png");
}

export default function MockupAgendaPage() {
  const cfg = mockCfg.useStore();
  const set = (p) => mockCfg.set(p);
  const abas = useAbaMobile();
  const hist = useHistorico(mockCfg);
  const [srcs, setSrcs] = useState({ capa: null, p1: null, p2: null, fundo: null });
  const cvF = useRef(null), cvA = useRef(null);
  const capaInp = useRef(null);
  const fundoInp = useRef(null);
  const enviarFundo = async (f) => { if (!f) return; try { const s = await lerImagem(f, 2000); setSrcs((o) => ({ ...o, fundo: s })); set({ fundo: "imagem" }); toast.success(tl("Foto de fundo carregada.")); } catch { toast.error(tl("Não foi possível ler a imagem.")); } };
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try { await Promise.all(["italic 40px 'Great Vibes'", "20px 'Montserrat'", "20px 'Playfair Display'", `40px ${cfg.tituloFonte}`].map((f) => document.fonts.load(f))); } catch { /* fontes opcionais */ }
      const [capa, p1, p2, fundoImg] = await Promise.all([carregarImg(srcs.capa), carregarImg(srcs.p1), carregarImg(srcs.p2), carregarImg(srcs.fundo)]);
      if (!vivo) return;
      if (cvF.current) desenharFechada(cvF.current, cfg, { capa, fundo: fundoImg });
      if (cvA.current) desenharAberta(cvA.current, cfg, { p1, p2, fundo: fundoImg });
      setPronto(true);
    })();
    return () => { vivo = false; };
  }, [cfg, srcs]);

  const enviarCapa = async (f) => { if (!f) return; try { const s = await lerImagem(f, 1600); setSrcs((o) => ({ ...o, capa: s })); toast.success(tl("Imagem carregada.")); } catch { toast.error(tl("Não foi possível ler a imagem.")); } };

  const adaptador = {
    nome: tl("Mockup da agenda"),
    imgs: () => ({ srcs }),
    aplicarImgs: (i) => { setSrcs(i?.srcs || { capa: null, p1: null, p2: null }); },
    vazio: () => !temImagem(srcs),
    ler: () => ({ cfg: mockCfg.get(), imgs: { srcs }, stk: [] }),
    aplicar: (pr) => { setSrcs(pr.imgs?.srcs || { capa: null, p1: null, p2: null }); mockCfg.set(pr.cfg); },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-28">
      <div className="grid gap-5 lg:grid-cols-[380px_minmax(0,1fr)]">
        <BarraEditor tipo="mockup" abas={abas} historico={hist} rotuloImprimir={tl("Imprimir")} adaptador={adaptador} aoRestaurar={() => {}} />
        <Fluxo cls={`flex flex-col gap-4 min-w-0 ${abas.clsEditar}`}>
          <BotaoPadrao onClick={() => { mockCfg.resetar(["formato", "espessura", "yaw", "pitch", "passo", "posElastico", "larguraElastico", "tituloX", "tituloY", "tituloTam", "cantos", "capaModo", "capaZoom", "capaX", "capaY", "ajuste", "folhaZoom", "folhaX", "folhaY"]); toast.success(tl("Medidas padrão restauradas")); }} />
          <Painel titulo={tl("📐 Agenda")}>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo={tl("Formato")}><select className={entrada} value={cfg.formato} onChange={(e) => set({ formato: e.target.value })}>{Object.entries(FORMATOS).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}</select></Campo>
              <Faixa rotulo={tl("Espessura")} valor={cfg.espessura} min={6} max={40} un="mm" onChange={(v) => set({ espessura: v })} />
            </div>
          </Painel>

          <Painel titulo={tl("📕 Capa")}>
            <div className="flex flex-wrap gap-2 items-center">
              <button type="button" onClick={() => capaInp.current?.click()} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#24344D] text-white text-xs font-semibold"><MdUploadFile size={16} />{" "}{tl("Enviar arte da capa")}</button>
              {srcs.capa && <button type="button" onClick={() => setSrcs((o) => ({ ...o, capa: null }))} className="px-3 py-2 rounded-xl border border-[#D8CBA8] text-xs">{tl("Remover")}</button>}
              <input ref={capaInp} type="file" accept="image/*" hidden onChange={(e) => { enviarCapa(e.target.files[0]); e.target.value = ""; }} />
            </div>
            {srcs.capa && (
              <div className="flex flex-col gap-2 border border-[#E8DFC8] rounded-xl bg-white p-2.5">
                <Campo rotulo={tl("Ajuste da arte")}><select className={entrada} value={cfg.capaModo} onChange={(e) => set({ capaModo: e.target.value })}><option value="inteira">{tl("Automático — cabe inteira (recomendado)")}</option><option value="preencher">{tl("Preencher (corta o excesso)")}</option></select></Campo>
                <div className="grid grid-cols-3 gap-2">
                  <Faixa rotulo={tl("Zoom")} valor={cfg.capaZoom} min={0.2} max={3} step={0.02} un="×" onChange={(v) => set({ capaZoom: v })} />
                  <Faixa rotulo={tl("Horiz.")} valor={cfg.capaX} min={-100} max={100} onChange={(v) => set({ capaX: v })} />
                  <Faixa rotulo={tl("Vert.")} valor={cfg.capaY} min={-100} max={100} onChange={(v) => set({ capaY: v })} />
                </div>
                <button type="button" className="self-start underline font-semibold text-xs" onClick={() => set({ capaModo: "inteira", capaZoom: 1, capaX: 0, capaY: 0 })}>{tl("↺ Restaurar enquadramento")}</button>
              </div>
            )}
            <Campo rotulo={tl("Cor da capa (sem arte) e dos detalhes")}><Cores valor={cfg.corCapa} onChange={(c) => set({ corCapa: c })} lista={CORES_CAPA} /></Campo>
            <Campo rotulo={tl("Cor da lateral / bordas da capa dura")}><Cores valor={cfg.corBorda} onChange={(c) => set({ corBorda: c })} lista={CORES_BORDA} /></Campo>
            <Campo rotulo={tl("Título (vazio = só a arte)")}><input className={entrada} value={cfg.tituloAgenda} onChange={(e) => set({ tituloAgenda: e.target.value })} /></Campo>
            <div className="grid grid-cols-3 gap-1.5 w-40">
              {[[15, 12, "↖"], [50, 12, "↑"], [85, 12, "↗"], [20, 50, "←"], [50, 50, "•"], [80, 50, "→"], [15, 88, "↙"], [50, 88, "↓"], [85, 88, "↘"]].map(([x, y, t]) => (
                <button key={t} type="button" title={tl("Posição do título")} onClick={() => set({ tituloX: x, tituloY: y })} className={`rounded-lg border py-1 text-sm ${cfg.tituloX === x && cfg.tituloY === y ? "bg-[#24344D] text-white" : "bg-white border-[#D8CBA8]"}`}>{t}</button>))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Faixa rotulo={tl("Horizontal")} valor={cfg.tituloX} min={5} max={95} un="%" onChange={(v) => set({ tituloX: v })} />
              <Faixa rotulo={tl("Vertical")} valor={cfg.tituloY} min={4} max={96} un="%" onChange={(v) => set({ tituloY: v })} />
              <Faixa rotulo={tl("Tamanho")} valor={cfg.tituloTam} min={3} max={26} onChange={(v) => set({ tituloTam: v })} />
              <Campo rotulo={tl("Cor do título sobre a arte")}><input type="color" className="h-8 w-full" value={cfg.corTitulo} onChange={(e) => set({ corTitulo: e.target.value })} /></Campo>
            </div>
            <Campo rotulo={tl("Estilo da fonte")}><select className={entrada} value={cfg.tituloFonte} onChange={(e) => set({ tituloFonte: e.target.value })}>
              <OpcoesFonte lista={FONTES} />
            </select></Campo>
            <Faixa rotulo={tl("Cantos")} valor={cfg.cantos} min={0} max={8} un="mm" onChange={(v) => set({ cantos: v })} />
            <label className="flex gap-2 items-center text-xs"><input type="checkbox" checked={cfg.brilho} onChange={(e) => set({ brilho: e.target.checked })} />{" "}{tl("Brilho na capa")}</label>
          </Painel>

          <Painel titulo={tl("📄 Miolo (folhas abertas)")}>
            <FonteFolha titulo={tl("Folha da esquerda")} tipo={cfg.src1} onTipo={(t) => set({ src1: t })} onImagem={(s) => setSrcs((o) => ({ ...o, p1: s }))} />
            <FonteFolha titulo={tl("Folha da direita (primeira folha)")} tipo={cfg.src2} onTipo={(t) => set({ src2: t })} onImagem={(s) => setSrcs((o) => ({ ...o, p2: s }))} />
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo={tl("Ajuste da imagem")}><select className={entrada} value={cfg.ajuste} onChange={(e) => set({ ajuste: e.target.value })}><option value="inteira">{tl("Automático — cabe inteira")}</option><option value="preencher">{tl("Preencher a folha")}</option></select></Campo>
              <Campo rotulo={tl("Cor do papel")}><input type="color" className="h-8 w-full" value={cfg.papel} onChange={(e) => set({ papel: e.target.value })} /></Campo>
              <Faixa rotulo={tl("Zoom")} valor={cfg.folhaZoom} min={0.2} max={3} step={0.02} un="×" onChange={(v) => set({ folhaZoom: v })} />
              <div className="grid grid-cols-2 gap-2"><Faixa rotulo={tl("Horiz.")} valor={cfg.folhaX} min={-100} max={100} onChange={(v) => set({ folhaX: v })} /><Faixa rotulo={tl("Vert.")} valor={cfg.folhaY} min={-100} max={100} onChange={(v) => set({ folhaY: v })} /></div>
            </div>
          </Painel>

          <Painel titulo={tl("🌀 Wire-o / espiral")}>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo={tl("Tipo")}><select className={entrada} value={cfg.tipoWire} onChange={(e) => set({ tipoWire: e.target.value, passo: e.target.value === "wireo" ? 8.5 : 9.5 })}><option value="espiral">{tl("Espiral (helicoidal)")}</option><option value="wireo">{tl("Wire-o (duplo)")}</option></select></Campo>
              <Faixa rotulo={tl("Passo entre anéis")} valor={cfg.passo} min={6} max={14} step={0.5} un="mm" onChange={(v) => set({ passo: v })} />
            </div>
            <Campo rotulo={tl("Cor do wire-o / espiral")}><Cores valor={cfg.corWire} onChange={(c) => set({ corWire: c })} lista={FIOS} /></Campo>
          </Painel>

          <Painel titulo={tl("➰ Elástico")}>
            <label className="flex gap-2 items-center text-xs"><input type="checkbox" checked={cfg.elastico} onChange={(e) => set({ elastico: e.target.checked })} />{" "}{tl("Com elástico")}</label>
            {cfg.elastico && (<>
              <Campo rotulo={tl("Cor do elástico")}><Cores valor={cfg.corElastico} onChange={(c) => set({ corElastico: c })} lista={CORES_ELASTICO} /></Campo>
              <div className="grid grid-cols-2 gap-3">
                <Faixa rotulo={tl("Distância da borda")} valor={cfg.posElastico} min={5} max={40} un="mm" onChange={(v) => set({ posElastico: v })} />
                <Faixa rotulo={tl("Largura")} valor={cfg.larguraElastico} min={3} max={16} un="mm" onChange={(v) => set({ larguraElastico: v })} />
              </div>
            </>)}
          </Painel>

          <Painel titulo={tl("🎬 Cena")}>
            <div className="grid grid-cols-2 gap-3">
              <Faixa rotulo={tl("Giro")} valor={cfg.yaw} min={8} max={60} un="°" onChange={(v) => set({ yaw: v })} />
              <Faixa rotulo={tl("Inclinação")} valor={cfg.pitch} min={0} max={40} un="°" onChange={(v) => set({ pitch: v })} />
              <Campo rotulo={tl("Fundo")}><select className={entrada} value={cfg.fundo} onChange={(e) => set({ fundo: e.target.value })}><option value="estudio">{tl("Estúdio")}</option><option value="imagem">{tl("Minha foto / imagem de fundo")}</option><option value="cor">{tl("Cor lisa")}</option><option value="transparente">{tl("Transparente (PNG)")}</option></select></Campo>
              <Campo rotulo={tl("Cor do fundo")}><input type="color" className="h-8 w-full" value={cfg.corFundo} onChange={(e) => set({ corFundo: e.target.value })} /></Campo>
            </div>
            <button type="button" onClick={() => set({ yaw: 8, pitch: 0, giroPlano: -2 })} className="self-start px-3 py-2 rounded-xl border border-[#D8CBA8] bg-white text-xs font-semibold text-[#24344D]">{tl("📸 Vista de cima (foto de mesa / flat lay)")}</button>
            <Faixa rotulo={tl("Girar a agenda sobre o fundo")} valor={cfg.giroPlano} min={-30} max={30} step={0.5} un="°" onChange={(v) => set({ giroPlano: v })} />
            <div className="flex flex-col gap-2 border border-[#E8DFC8] rounded-xl bg-white p-2.5">
              <div className="flex flex-wrap gap-2 items-center">
                <button type="button" onClick={() => fundoInp.current?.click()} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#24344D] text-white text-xs font-semibold"><MdUploadFile /> {srcs.fundo ? tl("Trocar foto de fundo") : tl("Enviar foto de fundo")}</button>
                {srcs.fundo && <button type="button" onClick={() => { setSrcs((o) => ({ ...o, fundo: null })); set({ fundo: "estudio" }); }} className="px-3 py-2 rounded-xl border border-[#D8CBA8] text-xs">{tl("Remover")}</button>}
                <input ref={fundoInp} type="file" accept="image/*" hidden onChange={(e) => { enviarFundo(e.target.files[0]); e.target.value = ""; }} />
              </div>
              <p className="text-[11px] text-[#8B6A1F]">{tl("Use uma foto de mesa, tecido ou ambiente sem caderno: a agenda é colocada por cima, com sombra.")}</p>
              {srcs.fundo && (
                <div className="grid grid-cols-3 gap-2">
                  <Faixa rotulo={tl("Zoom")} valor={cfg.fundoZoom} min={1} max={3} step={0.02} un="×" onChange={(v) => set({ fundoZoom: v })} />
                  <Faixa rotulo={tl("Horiz.")} valor={cfg.fundoX} min={-100} max={100} onChange={(v) => set({ fundoX: v })} />
                  <Faixa rotulo={tl("Vert.")} valor={cfg.fundoY} min={-100} max={100} onChange={(v) => set({ fundoY: v })} />
                </div>
              )}
            </div>
          </Painel>
        </Fluxo>

        <div className={`flex flex-col gap-4 min-w-0 pre-fixa ${abas.clsVer}`}>
          <Painel titulo={tl("📕 Capa fechada")}>
            <canvas ref={cvF} width={1500} height={1300} className="w-full h-auto rounded-xl bg-[#eee]" />
            <button type="button" disabled={!pronto} onClick={() => baixar(cvF.current, "agenda-fechada.png")} className="self-start inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#8B1D2C] text-white text-sm font-bold"><MdDownload size={18} />{" "}{tl("Baixar PNG")}</button>
          </Painel>
          <Painel titulo={tl("📖 Agenda aberta")}>
            <canvas ref={cvA} width={1800} height={1100} className="w-full h-auto rounded-xl bg-[#eee]" />
            <button type="button" disabled={!pronto} onClick={() => baixar(cvA.current, "agenda-aberta.png")} className="self-start inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#8B1D2C] text-white text-sm font-bold"><MdDownload size={18} />{" "}{tl("Baixar PNG")}</button>
          </Painel>
        </div>
      </div>
    </div>
  );
}
