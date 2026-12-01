// Mockup de catálogo: agenda/caderno A5 com wire-o, espiral e elástico (vista de cima, fundo quadriculado).
import { useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { toPng } from "html-to-image";
import { MdDownload, MdUploadFile, MdDeleteOutline } from "react-icons/md";
import MockupCatalogo from "../components/mockup/MockupCatalogo";
import { COR_ELASTICO, COR_LIGA, LIGACOES, MODELOS_CAT } from "../lib/mockupCatalogo";
import { lerImagem } from "../lib/lerImagem";

const FUNDOS = [["Creme", "#fffdf8"], ["Branco", "#ffffff"], ["Rosa", "#fde8ee"], ["Azul bebê", "#e3f3fb"], ["Menta", "#e4f6ec"], ["Lavanda", "#eeeaf9"], ["Bege", "#f3e9db"], ["Cinza", "#eceef0"], ["Grafite", "#2b2d33"]];
const Bloco = ({ n, titulo, children }) => (
  <section className="rounded-xl border border-[#E8DFC8] bg-white p-3.5 flex flex-col gap-2.5">
    <h3 className="text-sm font-bold text-[#24344D] flex items-center gap-2"><span className="w-6 h-6 rounded-full bg-[#24344D] text-white text-xs grid place-items-center">{n}</span>{titulo}</h3>
    {children}
  </section>
);
const Chip = ({ ativo, onClick, children }) => (
  <button type="button" onClick={onClick} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${ativo ? "bg-[#24344D] text-white border-[#24344D]" : "bg-white text-[#24344D] border-[#D8CBA8]"}`}>{children}</button>
);
const Cores = ({ lista, sel, onSel }) => (
  <div className="flex flex-wrap gap-2">
    {lista.map(([nome, cor], i) => (
      <button key={nome} type="button" title={nome} aria-label={nome} onClick={() => onSel(i)} className="flex flex-col items-center gap-1 w-[58px]">
        <span className={`w-8 h-8 rounded-full border ${sel === i ? "ring-2 ring-offset-2 ring-[#24344D]" : "border-[#D8CBA8]"}`} style={{ background: cor }} />
        <span className="text-[9.5px] leading-tight text-center text-[#6B6458]">{nome}</span>
      </button>
    ))}
  </div>
);

export default function MockupCatalogoPage() {
  const [modelo, setModelo] = useState("agenda");
  const [liga, setLiga] = useState("espiralGrosso");
  const [cor, setCor] = useState(6);
  const [elastico, setElastico] = useState(true);
  const [corEl, setCorEl] = useState(1);
  const [capa, setCapa] = useState("");
  const [corFundo, setCorFundo] = useState("#fffdf8");
  const [grade, setGrade] = useState(true);
  const [fundoUrl, setFundoUrl] = useState("");
  const [gerando, setGerando] = useState(false);
  const ref = useRef(null);

  const m = MODELOS_CAT.find((x) => x.id === modelo);
  const trocarModelo = (id) => {
    const n = MODELOS_CAT.find((x) => x.id === id);
    setModelo(id); setLiga(n.padrao.liga); setElastico(n.padrao.elastico);
    if (id === "agenda") setCor(6);
  };
  const semElastico = modelo === "horizontal" || modelo === "bloco" || modelo === "aberto";
  const semEspiral = modelo === "horizontal" || modelo === "bloco" || modelo === "aberto";

  const baixar = async () => {
    setGerando(true);
    try {
      const url = await toPng(ref.current, { pixelRatio: 2000 / ref.current.clientWidth, cacheBust: true });
      const a = document.createElement("a"); a.href = url; a.download = `mockup-${modelo}.png`; a.click();
    } catch { toast.error("Não consegui gerar a imagem."); }
    setGerando(false);
  };

  return (
    <div className="max-w-[1250px] mx-auto px-3 sm:px-5 py-5 flex flex-col gap-4">
      <header>
        <h1 className="text-xl sm:text-2xl font-bold text-[#24344D]">Mockup de catálogo — wire-o, espiral e elástico</h1>
        <p className="text-sm text-[#6B6458]">Envie a sua capa e escolha o formato, a encadernação e as cores. Sai uma imagem quadrada pronta para vitrine.</p>
      </header>
      <div className="grid lg:grid-cols-[380px_1fr] gap-4 items-start">
        <div className="flex flex-col gap-3 order-2 lg:order-1">
          <Bloco n="1" titulo="Formato">
            <div className="flex flex-wrap gap-1.5">{MODELOS_CAT.map((x) => <Chip key={x.id} ativo={modelo === x.id} onClick={() => trocarModelo(x.id)}>{x.nome}</Chip>)}</div>
          </Bloco>
          <Bloco n="2" titulo="Encadernação">
            <div className="flex flex-wrap gap-1.5">
              {LIGACOES.filter(([v]) => v === "wireo" || !semEspiral).map(([v, nome]) => <Chip key={v} ativo={liga === v} onClick={() => setLiga(v)}>{nome}</Chip>)}
            </div>
            <Cores lista={COR_LIGA} sel={cor} onSel={setCor} />
          </Bloco>
          {!semElastico && (
            <Bloco n="3" titulo="Elástico">
              <div className="flex gap-1.5"><Chip ativo={elastico} onClick={() => setElastico(true)}>Com elástico</Chip><Chip ativo={!elastico} onClick={() => setElastico(false)}>Sem elástico</Chip></div>
              {elastico && <Cores lista={COR_ELASTICO} sel={corEl} onSel={setCorEl} />}
            </Bloco>
          )}
          <Bloco n={semElastico ? "3" : "4"} titulo="Sua capa">
            <div className="flex flex-wrap gap-2 items-center">
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#8B1D2C] text-white text-xs font-semibold cursor-pointer">
                <MdUploadFile /> Enviar capa (imagem)
                <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { setCapa(await lerImagem(f, 1800)); } catch { toast.error("Não consegui ler a imagem."); } }} />
              </label>
              {capa && <button type="button" onClick={() => setCapa("")} className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1D2C]"><MdDeleteOutline /> Usar capa de exemplo</button>}
            </div>
          </Bloco>
          <Bloco n={semElastico ? "4" : "5"} titulo="Fundo">
            <div className="flex flex-wrap gap-2 items-center">
              {FUNDOS.map(([nome, c]) => (
                <button key={c} type="button" title={nome} aria-label={nome} onClick={() => { setCorFundo(c); setFundoUrl(""); }} className="flex flex-col items-center gap-1 w-[54px]">
                  <span className={`w-8 h-8 rounded-full border ${corFundo === c && !fundoUrl ? "ring-2 ring-offset-2 ring-[#24344D]" : "border-[#D8CBA8]"}`} style={{ background: c }} />
                  <span className="text-[9.5px] text-[#6B6458]">{nome}</span>
                </button>
              ))}
              <label className="flex flex-col items-center gap-1 w-[54px] cursor-pointer"><input type="color" value={corFundo} onChange={(e) => { setCorFundo(e.target.value); setFundoUrl(""); }} className="w-8 h-8 p-0 border border-[#D8CBA8] rounded-full cursor-pointer" /><span className="text-[9.5px] text-[#6B6458]">Outra cor</span></label>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#24344D]"><input type="checkbox" checked={grade} onChange={(e) => setGrade(e.target.checked)} /> Mostrar quadriculado</label>
            <div className="flex flex-wrap gap-2 items-center">
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D8CBA8] bg-white text-[#24344D] text-xs font-semibold cursor-pointer">
                <MdUploadFile /> Usar uma foto de fundo
                <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { setFundoUrl(await lerImagem(f, 2000)); } catch { toast.error("Não consegui ler a imagem."); } }} />
              </label>
              {fundoUrl && <button type="button" onClick={() => setFundoUrl("")} className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1D2C]"><MdDeleteOutline /> Tirar a foto</button>}
            </div>
          </Bloco>
        </div>
        <div className="order-1 lg:order-2 flex flex-col gap-3 lg:sticky lg:top-[calc(var(--cab-h,64px)+8px)]">
          <div ref={ref} className="rounded-xl overflow-hidden border border-[#E8DFC8] shadow-sm bg-white">
            <MockupCatalogo modelo={modelo} liga={m.id === "bloco" || m.id === "horizontal" || m.id === "aberto" ? "wireo" : liga} corLiga={COR_LIGA[cor][1]} elastico={!semElastico && elastico} corElastico={COR_ELASTICO[corEl][1]} capaUrl={capa} corFundo={corFundo} grade={grade} fundoUrl={fundoUrl} />
          </div>
          <button type="button" onClick={baixar} disabled={gerando} className="inline-flex items-center justify-center gap-2 bg-[#8B1D2C] disabled:opacity-60 text-white font-semibold text-sm py-3 px-6 rounded-xl self-start">
            <MdDownload className="text-lg" /> {gerando ? "Gerando…" : "Baixar PNG"}
          </button>
        </div>
      </div>
    </div>
  );
}
