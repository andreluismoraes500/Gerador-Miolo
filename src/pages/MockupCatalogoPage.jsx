// Mockup de catálogo: agenda/caderno A5 com wire-o, espiral e elástico (vista de cima, fundo quadriculado).
import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { toPng } from "html-to-image";
import { MdDownload, MdUploadFile, MdDeleteOutline } from "react-icons/md";
import MockupCatalogo from "../components/mockup/MockupCatalogo";
import { COR_ELASTICO, COR_LIGA, LIGACOES, MODELOS_CAT } from "../lib/mockupCatalogo";
import { lerImagem } from "../lib/lerImagem";
import { abrirPdf, renderPagina } from "../lib/pdfPagina";
import Etapa, { Passos, NavEtapas } from "../components/ui/Etapa";

const FUNDOS = [["Creme", "#fffdf8"], ["Branco", "#ffffff"], ["Rosa", "#fde8ee"], ["Azul bebê", "#e3f3fb"], ["Menta", "#e4f6ec"], ["Lavanda", "#eeeaf9"], ["Bege", "#f3e9db"], ["Cinza", "#eceef0"], ["Grafite", "#2b2d33"]];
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

const Up = ({ rotulo, onFile, primario = false, accept = "image/*" }) => (
  <label className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${primario ? "bg-[#8B1D2C] text-white" : "border border-[#D8CBA8] bg-white text-[#24344D]"}`}>
    <MdUploadFile /> {rotulo}
    <input type="file" accept={accept} className="hidden" onChange={(e) => { const f = e.target.files[0]; e.target.value = ""; if (f) onFile(f); }} />
  </label>
);
const Remover = ({ onClick, children }) => <button type="button" onClick={onClick} className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1D2C]"><MdDeleteOutline /> {children}</button>;

export default function MockupCatalogoPage() {
  const [modelo, setModelo] = useState("agenda");
  const [liga, setLiga] = useState("espiralGrosso");
  const [cor, setCor] = useState(6);
  const [elastico, setElastico] = useState(true);
  const [corEl, setCorEl] = useState(1);
  const [capa, setCapa] = useState("");
  const [paginaE, setPaginaE] = useState("");
  const [paginaD, setPaginaD] = useState("");
  const [pdfDoc, setPdfDoc] = useState(null);
  const [pdfN, setPdfN] = useState(1);
  const [corFundo, setCorFundo] = useState("#fffdf8");
  const [grade, setGrade] = useState(true);
  const [fundoUrl, setFundoUrl] = useState("");
  const [gerando, setGerando] = useState(false);
  const [etapa, setEtapa] = useState(0);
  const ref = useRef(null);

  const m = MODELOS_CAT.find((x) => x.id === modelo);
  const aberto = modelo === "aberto";
  const semElastico = modelo === "horizontal" || modelo === "bloco" || aberto;
  const semEspiral = modelo === "horizontal" || modelo === "bloco";
  const ligaEf = semEspiral ? "wireo" : liga;
  const trocarModelo = (id) => {
    const n = MODELOS_CAT.find((x) => x.id === id);
    setModelo(id); setElastico(n.padrao.elastico);
    if (id === "horizontal" || id === "bloco") setLiga("wireo"); else setLiga(n.padrao.liga);
    if (id === "agenda") setCor(6);
  };

  // páginas do miolo a partir de um PDF (esquerda = página N, direita = N+1)
  const abrirMiolo = async (f) => {
    try { const d = await abrirPdf(f); setPdfDoc(d); setPdfN(1); } catch { toast.error("Não consegui abrir esse PDF."); }
  };
  useEffect(() => {
    if (!pdfDoc) return undefined;
    let vivo = true;
    (async () => {
      try {
        const e = pdfN <= pdfDoc.numPages ? await renderPagina(pdfDoc, pdfN, 900) : "";
        const d = pdfN + 1 <= pdfDoc.numPages ? await renderPagina(pdfDoc, pdfN + 1, 900) : "";
        if (vivo) { setPaginaE(e); setPaginaD(d); }
      } catch { /* mantém o que já está */ }
    })();
    return () => { vivo = false; };
  }, [pdfDoc, pdfN]);
  const lerPagina = (set) => async (f) => { try { setPdfDoc(null); set(await lerImagem(f, 1600)); } catch { toast.error("Não consegui ler a imagem."); } };

  const baixar = async (parte = "inteira") => {
    setGerando(true);
    try {
      const url = await toPng(ref.current, { pixelRatio: 2000 / ref.current.clientWidth, cacheBust: true });
      let saida = url;
      if (aberto && parte !== "inteira") {
        const img = new Image(); img.src = url; await img.decode();
        const k = img.width / 1000, [x, y, w, h] = m.cover, meio = x + w + 25;
        const x0 = parte === "esquerda" ? x - 50 : meio, larg = w + 75, y0 = y - 50, alt = h + 110;
        const cv = document.createElement("canvas"); cv.width = Math.round(larg * k); cv.height = Math.round(alt * k);
        cv.getContext("2d").drawImage(img, x0 * k, y0 * k, larg * k, alt * k, 0, 0, cv.width, cv.height);
        saida = cv.toDataURL("image/png");
      }
      const a = document.createElement("a"); a.href = saida; a.download = `mockup-${modelo}${aberto && parte !== "inteira" ? `-${parte}` : ""}.png`; a.click();
    } catch { toast.error("Não consegui gerar a imagem."); }
    setGerando(false);
  };

  const PASSOS = ["Formato", "Encadernação", ...(semElastico ? [] : ["Elástico"]), aberto ? "Páginas" : "Capa", "Fundo", "Baixar"];
  const iEl = semElastico ? -1 : 2, iCapa = semElastico ? 2 : 3, iFundo = iCapa + 1, iBaixar = iCapa + 2;
  const et = Math.min(etapa, PASSOS.length - 1);

  return (
    <div className="max-w-[1250px] mx-auto px-3 sm:px-5 py-5 flex flex-col gap-4">
      <header>
        <h1 className="text-xl sm:text-2xl font-bold text-[#24344D]">Mockup de catálogo — wire-o, espiral e elástico</h1>
        <p className="text-sm text-[#6B6458]">Siga as etapas: formato, encadernação, capa, fundo e download. Sai uma imagem quadrada pronta para vitrine.</p>
      </header>
      <div className="grid lg:grid-cols-[400px_1fr] gap-4 items-start">
        <div className="flex flex-col gap-3 order-2 lg:order-1">
          <Passos etapa={et} setEtapa={setEtapa} passos={PASSOS} />
          <Etapa n={0} atual={et} titulo="1 · Formato" dica="Escolha o tipo de caderno.">
            <div className="flex flex-wrap gap-1.5">{MODELOS_CAT.map((x) => <Chip key={x.id} ativo={modelo === x.id} onClick={() => trocarModelo(x.id)}>{x.nome}</Chip>)}</div>
          </Etapa>
          <Etapa n={1} atual={et} titulo="2 · Encadernação" dica={`${COR_LIGA.length} cores disponíveis.`}>
            <div className="flex flex-wrap gap-1.5">
              {LIGACOES.filter(([v]) => v === "wireo" || !semEspiral).map(([v, nome]) => <Chip key={v} ativo={ligaEf === v} onClick={() => setLiga(v)}>{nome}</Chip>)}
            </div>
            <Cores lista={COR_LIGA} sel={cor} onSel={setCor} />
          </Etapa>
          {!semElastico && (
            <Etapa n={iEl} atual={et} titulo="3 · Elástico" dica="Cor do elástico do caderno.">
              <div className="flex gap-1.5"><Chip ativo={elastico} onClick={() => setElastico(true)}>Com elástico</Chip><Chip ativo={!elastico} onClick={() => setElastico(false)}>Sem elástico</Chip></div>
              {elastico && <Cores lista={COR_ELASTICO} sel={corEl} onSel={setCorEl} />}
            </Etapa>
          )}
          <Etapa n={iCapa} atual={et} titulo={`${iCapa + 1} · ${aberto ? "Páginas do meio" : "Sua capa"}`} dica={aberto ? "Envie as folhas do miolo (esquerda e direita) ou um PDF." : "Envie a imagem da capa."}>
            {!aberto ? (
              <div className="flex flex-wrap gap-2 items-center">
                <Up primario rotulo="Enviar capa (imagem)" onFile={async (f) => { try { setCapa(await lerImagem(f, 1800)); } catch { toast.error("Não consegui ler a imagem."); } }} />
                {capa && <Remover onClick={() => setCapa("")}>Usar capa de exemplo</Remover>}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap gap-2 items-center">
                  <Up primario accept="application/pdf" rotulo="Enviar PDF do miolo" onFile={abrirMiolo} />
                  {pdfDoc && (
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#24344D]">Começar na página
                      <input type="number" min="1" max={pdfDoc.numPages} value={pdfN} onChange={(e) => setPdfN(Math.max(1, Math.min(pdfDoc.numPages, parseInt(e.target.value, 10) || 1)))} className="w-16 border border-[#D8CBA8] rounded-lg px-2 py-1 text-sm" /> de {pdfDoc.numPages}
                    </label>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <Up rotulo="Página esquerda (imagem)" onFile={lerPagina(setPaginaE)} />
                  <Up rotulo="Página direita (imagem)" onFile={lerPagina(setPaginaD)} />
                  {(paginaE || paginaD) && <Remover onClick={() => { setPaginaE(""); setPaginaD(""); setPdfDoc(null); }}>Usar páginas de exemplo</Remover>}
                </div>
              </div>
            )}
          </Etapa>
          <Etapa n={iFundo} atual={et} titulo={`${iFundo + 1} · Fundo`} dica="Cor, quadriculado ou uma foto.">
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
              <Up rotulo="Usar uma foto de fundo" onFile={async (f) => { try { setFundoUrl(await lerImagem(f, 2000)); } catch { toast.error("Não consegui ler a imagem."); } }} />
              {fundoUrl && <Remover onClick={() => setFundoUrl("")}>Tirar a foto</Remover>}
            </div>
          </Etapa>
          <Etapa n={iBaixar} atual={et} titulo={`${iBaixar + 1} · Baixar`} dica={aberto ? "Baixe o caderno inteiro ou só um dos lados." : "Imagem PNG de 2000 × 2000 px."}>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => baixar("inteira")} disabled={gerando} className="inline-flex items-center justify-center gap-2 bg-[#8B1D2C] disabled:opacity-60 text-white font-semibold text-sm py-3 px-5 rounded-xl">
                <MdDownload className="text-lg" /> {gerando ? "Gerando…" : aberto ? "Baixar inteira" : "Baixar PNG"}
              </button>
              {aberto && <button type="button" onClick={() => baixar("esquerda")} disabled={gerando} className="inline-flex items-center justify-center gap-2 border border-[#8B1D2C] text-[#8B1D2C] disabled:opacity-60 font-semibold text-sm py-3 px-5 rounded-xl"><MdDownload className="text-lg" /> Só o lado esquerdo</button>}
              {aberto && <button type="button" onClick={() => baixar("direita")} disabled={gerando} className="inline-flex items-center justify-center gap-2 border border-[#8B1D2C] text-[#8B1D2C] disabled:opacity-60 font-semibold text-sm py-3 px-5 rounded-xl"><MdDownload className="text-lg" /> Só o lado direito</button>}
            </div>
          </Etapa>
          <NavEtapas etapa={et} setEtapa={setEtapa} total={PASSOS.length} />
        </div>
        <div className="order-1 lg:order-2 lg:sticky lg:top-[calc(var(--cab-h,64px)+8px)]">
          <div ref={ref} className="rounded-xl overflow-hidden border border-[#E8DFC8] shadow-sm bg-white">
            <MockupCatalogo modelo={modelo} liga={ligaEf} corLiga={COR_LIGA[cor][1]} elastico={!semElastico && elastico} corElastico={COR_ELASTICO[corEl][1]} capaUrl={capa} paginaE={paginaE} paginaD={paginaD} corFundo={corFundo} grade={grade} fundoUrl={fundoUrl} />
          </div>
        </div>
      </div>
    </div>
  );
}
