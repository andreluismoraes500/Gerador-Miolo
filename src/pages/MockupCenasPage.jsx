// Mockup Multi-Cenas: capa + encadernação (wire-o / espiral) sobre cenários fotográficos.
import { useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { toPng } from "html-to-image";
import { MdDownload, MdUploadFile, MdTune, MdContentCopy } from "react-icons/md";
import CenaMockup from "../components/mockup/CenaMockup";
import { FIOS, PRESETS_CENA } from "../lib/cenas";
import { lerImagem } from "../lib/lerImagem";
import Faixa from "../components/ui/Faixa";
import { tl } from "../i18n";

const entrada = "w-full rounded-lg border border-[#D8CBA8] bg-white px-2 py-1.5 text-sm";
const Bloco = ({ titulo, children }) => (
  <section className="rounded-xl border border-[#E8DFC8] bg-white p-3 flex flex-col gap-2.5">
    <h3 className="text-sm font-bold text-[#24344D]">{titulo}</h3>
    {children}
  </section>
);
const Seg = ({ valor, onChange, itens }) => (
  <div className="grid grid-flow-col auto-cols-fr rounded-lg border border-[#D8CBA8] overflow-hidden">
    {itens.map(([v, n]) => <button key={v} type="button" onClick={() => onChange(v)} className={`py-1.5 text-sm font-semibold ${valor === v ? "bg-[#24344D] text-white" : "bg-white text-[#24344D]"}`}>{n}</button>)}
  </div>
);

export default function MockupCenasPage() {
  const [presets, setPresets] = useState(PRESETS_CENA);
  const [id, setId] = useState("madeira");
  const [tipo, setTipo] = useState("spiral");
  const [metal, setMetal] = useState("#d4a63c");
  const [aneis, setAneis] = useState(22);
  const [espessura, setEspessura] = useState(14);
  const [capaUrl, setCapaUrl] = useState(null);
  const [titulo, setTitulo] = useState(tl("Planner da Noiva"));
  const [subtitulo, setSubtitulo] = useState("2026");
  const [corCapa, setCorCapa] = useState("#f6efe4");
  const [corDestaque, setCorDestaque] = useState("#c4788a");
  const [calib, setCalib] = useState(false);
  const [gerando, setGerando] = useState(false);
  const stage = useRef(null);
  const arq = useRef(null);
  const fundoArq = useRef(null);

  const cena = presets.find((p) => p.id === id);
  const setCena = (fn) => setPresets((l) => l.map((p) => (p.id === id ? fn(p) : p)));
  const setT = (k, v) => setCena((p) => ({ ...p, coverTransform: { ...p.coverTransform, [k]: v } }));
  const setL = (k, v) => setCena((p) => ({ ...p, lighting: { ...p.lighting, [k]: v } }));

  const enviarCapa = async (f) => { if (!f) return; try { setCapaUrl(await lerImagem(f, 1800)); } catch { toast.error(tl("Não foi possível ler a imagem.")); } };
  const enviarFundo = async (f) => { if (!f) return; try { const u = await lerImagem(f, 2400); setCena((p) => ({ ...p, backgroundUrl: u, thumbnailUrl: u })); } catch { toast.error(tl("Não foi possível ler a imagem.")); } };

  const baixar = async () => {
    if (!stage.current) return;
    setGerando(true);
    const guiaAntes = calib; setCalib(false);
    try {
      await new Promise((r) => setTimeout(r, 80));
      const w = stage.current.offsetWidth;
      const url = await toPng(stage.current, { pixelRatio: Math.max(1, 2400 / w), cacheBust: true });
      const a = document.createElement("a"); a.href = url; a.download = `mockup-${cena.id}.png`; a.click();
      toast.success(tl("PNG gerado."));
    } catch { toast.error(tl("Não foi possível gerar o PNG.")); }
    setCalib(guiaAntes); setGerando(false);
  };

  const json = JSON.stringify({ id: cena.id, name: cena.name, thumbnailUrl: "/cenas/" + cena.id + ".jpg", backgroundUrl: "/cenas/" + cena.id + ".jpg", aspectRatio: cena.aspectRatio, coverTransform: cena.coverTransform, lighting: cena.lighting }, null, 2);
  const copiar = async () => { try { await navigator.clipboard.writeText(json); toast.success(tl("JSON copiado.")); } catch { toast.error(tl("Selecione o texto e copie manualmente.")); } };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-24 grid gap-4 lg:grid-cols-[380px_1fr] items-start">
      <div className="flex flex-col gap-3 order-2 lg:order-1">
        <Bloco titulo={tl("1. Cena")}>
          <div className="grid grid-cols-2 gap-2">
            {presets.map((p) => (
              <button key={p.id} type="button" onClick={() => setId(p.id)} className={`rounded-lg overflow-hidden border-2 text-left ${p.id === id ? "border-[#24344D]" : "border-[#E8DFC8]"}`}>
                <div style={{ aspectRatio: "4 / 3", background: `url("${p.thumbnailUrl}") center/cover` }} />
                <div className="px-2 py-1 text-[11px] font-semibold text-[#24344D] leading-tight">{p.name}</div>
              </button>
            ))}
          </div>
        </Bloco>
        <Bloco titulo={tl("2. Encadernação")}>
          <Seg valor={tipo} onChange={setTipo} itens={[["wire-o", tl("Wire-o")], ["spiral", tl("Espiral")]]} />
          <div className="flex flex-wrap gap-2 items-center">
            {FIOS.map((m) => (
              <button key={m.cor} type="button" title={m.nome} aria-label={m.nome} onClick={() => setMetal(m.cor)} style={{ background: `radial-gradient(circle at 35% 30%, #fff8, ${m.cor} 45%, #0006)` }} className={`w-8 h-8 rounded-full border-2 shadow ${metal === m.cor ? "border-[#24344D] ring-2 ring-[#24344D]/30" : "border-white"}`} />
            ))}
            <input type="color" value={/^#/.test(metal) ? metal : "#c9a66b"} onChange={(e) => setMetal(e.target.value)} className="w-9 h-9 rounded-full" aria-label={tl("Cor personalizada do metal")} />
          </div>
          <Faixa rotulo={tl("Quantidade de argolas")} valor={aneis} min={10} max={40} step={1} onChange={setAneis} />
          <Faixa rotulo={tl("Espessura do caderno (mm)")} valor={espessura} min={6} max={30} step={1} onChange={setEspessura} />
        </Bloco>
        <Bloco titulo={tl("3. Capa")}>
          <div className="flex gap-2 flex-wrap">
            <button type="button" onClick={() => arq.current?.click()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#24344D] text-white text-sm font-semibold"><MdUploadFile size={16} />{" "}{tl("Enviar arte da capa")}</button>
            {capaUrl && <button type="button" onClick={() => setCapaUrl(null)} className="px-3 py-1.5 rounded-lg border border-[#D8CBA8] text-sm">{tl("Usar capa padrão")}</button>}
          </div>
          <input ref={arq} type="file" accept="image/*" hidden onChange={(e) => { enviarCapa(e.target.files[0]); e.target.value = ""; }} />
          {!capaUrl && (
            <>
              <label className="text-xs font-semibold text-[#24344D] flex flex-col gap-1">{tl("Título")}<input className={entrada} value={titulo} onChange={(e) => setTitulo(e.target.value)} /></label>
              <label className="text-xs font-semibold text-[#24344D] flex flex-col gap-1">{tl("Subtítulo")}<input className={entrada} value={subtitulo} onChange={(e) => setSubtitulo(e.target.value)} /></label>
              <label className="text-xs font-semibold text-[#24344D] flex items-center gap-2">{tl("Cor do papel da capa")}{" "}<input type="color" value={corCapa} onChange={(e) => setCorCapa(e.target.value)} className="w-8 h-8" /></label>
              <label className="text-xs font-semibold text-[#24344D] flex items-center gap-2">{tl("Cor das flores")}{" "}<input type="color" value={corDestaque} onChange={(e) => setCorDestaque(e.target.value)} className="w-8 h-8" /></label>
            </>
          )}
        </Bloco>
        <Bloco titulo={tl("Calibrar cena (opcional)")}>
          <label className="flex items-center gap-2 text-sm font-semibold text-[#24344D]"><input type="checkbox" checked={calib} onChange={(e) => setCalib(e.target.checked)} /> <MdTune />{" "}{tl("Modo calibrador")}</label>
          {calib && (
            <div className="flex flex-col gap-2">
              <div className="flex gap-2 flex-wrap">
                <button type="button" onClick={() => fundoArq.current?.click()} className="px-3 py-1.5 rounded-lg bg-[#24344D] text-white text-sm font-semibold">{tl("Trocar foto desta cena")}</button>
                <input ref={fundoArq} type="file" accept="image/*" hidden onChange={(e) => { enviarFundo(e.target.files[0]); e.target.value = ""; }} />
              </div>
              <Faixa rotulo={tl("Topo (%)")} valor={cena.coverTransform.top} min={-10} max={90} step={0.5} onChange={(v) => setT("top", v)} />
              <Faixa rotulo={tl("Esquerda (%)")} valor={cena.coverTransform.left} min={-10} max={90} step={0.5} onChange={(v) => setT("left", v)} />
              <Faixa rotulo={tl("Largura (%)")} valor={cena.coverTransform.width} min={10} max={100} step={0.5} onChange={(v) => setT("width", v)} />
              <Faixa rotulo={tl("Altura (%)")} valor={cena.coverTransform.height} min={10} max={100} step={0.5} onChange={(v) => setT("height", v)} />
              <Faixa rotulo={tl("Giro (°)")} valor={cena.coverTransform.rotate} min={-45} max={45} step={0.5} onChange={(v) => setT("rotate", v)} />
              <Faixa rotulo={tl("Ângulo da luz (°)")} valor={cena.lighting.lightAngle} min={0} max={360} step={1} onChange={(v) => setL("lightAngle", v)} />
              <Faixa rotulo={tl("Reflexo (0–1)")} valor={cena.lighting.highlightOpacity} min={0} max={1} step={0.01} onChange={(v) => setL("highlightOpacity", v)} />
              <Faixa rotulo={tl("Sombra (0–1)")} valor={cena.lighting.shadowOpacity} min={0} max={1} step={0.01} onChange={(v) => setL("shadowOpacity", v)} />
              <Seg valor={cena.lighting.paperTexture} onChange={(v) => setL("paperTexture", v)} itens={[["matte", "Fosco"], ["linen", "Linho"], ["smooth", "Liso"]]} />
              <label className="text-xs font-semibold text-[#24344D] flex items-center gap-2">{tl("Tom do ambiente")}{" "}<input type="color" value={cena.lighting.ambientTint} onChange={(e) => setL("ambientTint", e.target.value)} className="w-8 h-8" /></label>
              <textarea readOnly value={json} rows={9} className="w-full rounded-lg border border-[#D8CBA8] bg-[#faf7ee] p-2 text-[11px] font-mono" onFocus={(e) => e.target.select()} />
              <button type="button" onClick={copiar} className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-[#24344D] text-[#24344D] text-sm font-semibold"><MdContentCopy size={15} />{" "}{tl("Copiar ScenePreset (JSON)")}</button>
            </div>
          )}
        </Bloco>
      </div>
      <div className="order-1 lg:order-2 lg:sticky lg:top-[calc(var(--cab-h,70px)+12px)] flex flex-col gap-3">
        <div className="rounded-2xl border border-[#E8DFC8] bg-white p-2 shadow-sm">
          <CenaMockup ref={stage} cena={cena} capaUrl={capaUrl} titulo={titulo} subtitulo={subtitulo} corCapa={corCapa} corDestaque={corDestaque} tipo={tipo} metal={metal} aneis={aneis} espessura={espessura} guia={calib} />
        </div>
        <button type="button" onClick={baixar} disabled={gerando} className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#8f1d2c] text-white font-semibold disabled:opacity-60"><MdDownload size={18} /> {gerando ? "Gerando…" : tl("Baixar PNG")}</button>
      </div>
    </div>
  );
}
