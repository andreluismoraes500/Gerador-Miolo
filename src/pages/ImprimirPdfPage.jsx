// Imprimir PDF próprio com as mesmas opções de impressão do gerador:
// A4/A5/A6, 2 ou 4 por folha, só frente / só verso.
import Faixa from "../components/ui/Faixa";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { LadosImpressao } from "../components/OpcoesImpressao";
import { aguardarImagens, FORMATOS, impressao, prepararImpressao } from "../lib/configImpressao";
import { lerPdf, parseIntervalo, QUALIDADES } from "../lib/pdfImpressao";
import { gerarPdfLeve } from "../lib/pdfLeve";
import { pdfCfg, TONS } from "../lib/configPdf";
import PdfFolha from "../components/PdfFolha";
import { PainelStickers, StickerPortais } from "../components/StickersEditor";
import { stickersDados, stickersUi } from "../lib/stickers";
import { ACEITA_ARQUIVOS, arquivosParaPdf } from "../lib/imagemParaPdf";
import { tl } from "../i18n";

export default function ImprimirPdfPage() {
  const [nome, setNome] = useState("");
  const [paginas, setPaginas] = useState([]); // [{url, larg, alt}]
  const [total, setTotal] = useState(0);
  const [lendo, setLendo] = useState(false);
  const [intervalo, setIntervalo] = useState("");
  const [girar, setGirar] = useState(true);
  const [inv, setInv] = useState({}); // páginas com giro invertido manualmente
  const [ajuste, setAjuste] = useState("caber"); // caber | preencher
  const [bgImg, setBgImg] = useState(null);
  const [marcaImg, setMarcaImg] = useState(null);
  const cfg = pdfCfg.useStore();
  const repetirImp = impressao.useStore().repetir;
  const stItens = stickersDados.useStore().itens;
  const { editando } = stickersUi.useStore();
  const token = useRef(0);
  const [arquivo, setArquivo] = useState(null);
  const [qual, setQual] = useState("normal");
  const lerImg = (set) => (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const r = new FileReader();
    r.onload = () => set(r.result);
    r.readAsDataURL(f);
  };
  const { formato } = impressao.useStore();

  useEffect(() => () => { token.current += 1; }, []);

  const carregar = async (f, q) => {
    const meu = (token.current += 1);
    setNome(f.name);
    setArquivo(f);
    setPaginas([]);
    setTotal(0);
    setLendo(true);
    try {
      await lerPdf(f, {
        qualidade: q,
        onTotal: setTotal,
        onPagina: (i, p) => meu === token.current && setPaginas((a) => { const n = [...a]; n[i] = p; return n; }),
        cancelado: () => meu !== token.current,
      });
    } catch (err) {
      console.error(err);
      toast.error(tl("Não consegui ler esse PDF (protegido por senha ou corrompido?)."));
      setNome("");
      setArquivo(null);
    } finally {
      if (meu === token.current) setLendo(false);
    }
  };
  const enviar = async (e) => {
    const fs = Array.from(e.target.files || []);
    e.target.value = "";
    if (!fs.length) return;
    let f;
    try { f = await arquivosParaPdf(fs); } catch {
      toast.error(tl("Escolha um PDF ou imagens JPG/PNG."));
      return;
    }
    setIntervalo("");
    await carregar(f, qual);
  };
  const trocarQualidade = (q) => { setQual(q); if (arquivo) carregar(arquivo, q); };

  const escolhidas = parseIntervalo(intervalo, total).filter((i) => paginas[i]);
  const mb = escolhidas.reduce((t, i) => t + (paginas[i]?.bytes || 0), 0) / 1048576;
  const f = FORMATOS.find((x) => x.id === formato) || FORMATOS[0];
  const porFolha = f.cols * f.rows;
  const deitado = !girar && !!paginas[escolhidas[0]] && paginas[escolhidas[0]].larg > paginas[escolhidas[0]].alt;
  const rep = f.livro ? 1 : repetirImp || 1;
  const sequencia = escolhidas.flatMap((i) => Array.from({ length: rep }, (_, n) => ({ i, n }))); // 1,1,2,2… igual ao PDF leve
  const folhas = Math.ceil(sequencia.length / porFolha);

  const [gerando, setGerando] = useState("");
  const baixarLeve = async () => {
    if (!escolhidas.length) { toast.error(tl("Nenhuma página escolhida.")); return; }
    try {
      setGerando("0%");
      const primeira = paginas[escolhidas[0]];
      const bytes = await gerarPdfLeve({
        paginas, indices: escolhidas, formato, lados: impressao.get().lados, ajuste, girar, inv,
        paisagem: !girar && !!primeira && primeira.larg > primeira.alt,
        extras: { cfg, bgImg, marcaImg, stickers: stickersDados.get().itens },
        aoProgresso: (a, t) => setGerando(`${Math.round((a / t) * 100)}%`),
      });
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url; a.download = `${(nome || "miolo").replace(/\.pdf$/i, "")}-impressao.pdf`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      toast.success(tl("PDF leve pronto: {0} MB. Abra e imprima por ele.", { 0: (bytes.length / 1048576).toFixed(1) }));
    } catch (err) {
      console.error(err);
      toast.error(tl("Não consegui gerar o PDF leve."));
    } finally { setGerando(""); }
  };
  const imprimir = async () => {
    if (!escolhidas.length) return toast.error(tl("Nenhuma página selecionada."));
    const primeira = paginas[escolhidas[0]];
    const paisagem = !girar && !!primeira && primeira.larg > primeira.alt;
    const restaurar = prepararImpressao({ ...impressao.get(), paisagem });
    try { await aguardarImagens(document.querySelector(".print-container") || document); } catch { /* segue mesmo assim */ }
    window.print();
    restaurar();
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-6 py-6 flex flex-col gap-5">
      <div className="print:hidden flex flex-col gap-5">
        <div>
          <h2 className="text-xl font-semibold text-[#24344D]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{tl("Imprimir PDF")}</h2>
          <p className="text-sm text-[#6B6458]">{tl("Suba qualquer PDF e imprima com as mesmas opções do gerador: A4, A5, A6, 2 ou 4 por folha, só frente ou só verso.")}</p>
        </div>

        <label className="border-2 border-dashed border-[#D8CBA8] hover:border-[#B8933D] bg-[#FBF8F1] rounded-2xl p-8 text-center cursor-pointer block transition">
          <input type="file" accept={ACEITA_ARQUIVOS} multiple className="hidden" onChange={enviar} />
          <span className="text-3xl block">📄</span>
          <b className="text-[#24344D] text-sm">{nome || tl("Clique para escolher um PDF")}</b>
          <span className="block text-xs text-[#8B6A1F] mt-1">
            {lendo ? tl("Preparando páginas… {0}/{1}", { 0: paginas.filter(Boolean).length, 1: total || "?" }) : total ? tl("{0} páginas lidas", { 0: total }) : tl("O arquivo fica só no seu navegador — nada é enviado.")}
          </span>
        </label>

        {total > 0 && (
          <div className="bg-[#FBF8F1] border border-[#D8CBA8] rounded-xl p-4 flex flex-col gap-3 text-xs text-[#24344D]">
            <div className="flex flex-wrap items-end gap-4">
              <label className="flex flex-col gap-1">{tl("Qualidade da imagem (quanto maior, mais pesado o trabalho de impressão)")}<select value={qual} onChange={(e) => trocarQualidade(e.target.value)} className="border border-[#D8CBA8] rounded-lg px-2.5 py-2 bg-white">
                  {Object.entries(QUALIDADES).map(([k, v]) => <option key={k} value={k}>{v.nome}</option>)}
                </select>
              </label>
              <span className={mb > 120 ? "text-red-700 font-semibold" : "text-[#6B6458]"}>{tl("{0} página(s) ≈ {1} MB{2}", { 0: escolhidas.length, 1: mb.toFixed(0), 2: mb > 120 ? " — pesado: imprima em partes (ex.: 1-20, depois 21-40) ou use Qualidade Normal/Rascunho." : "" })}</span>
            </div>
            <LadosImpressao />
            <div className="flex flex-wrap items-end gap-4">
              <label className="flex flex-col gap-1">{tl("Páginas (ex.: 1-5, 8, 10-12 — vazio = todas)")}<input value={intervalo} onChange={(e) => setIntervalo(e.target.value)} placeholder={tl("todas")} className="border border-[#D8CBA8] rounded-lg px-2.5 py-2 bg-white w-56" />
              </label>
              <label className="flex flex-col gap-1">{tl("Ajuste na folha")}<select value={ajuste} onChange={(e) => setAjuste(e.target.value)} className="border border-[#D8CBA8] rounded-lg px-2.5 py-2 bg-white">
                  <option value="caber">{tl("Caber inteira (sem cortar)")}</option>
                  <option value="preencher">{tl("Preencher a folha (pode cortar bordas)")}</option>
                </select>
              </label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={girar} onChange={(e) => setGirar(e.target.checked)} />{tl("Girar páginas deitadas (paisagem)")}</label>
              {deitado && <span className="text-[11px] text-[#8B6A1F]">{tl("Modo paisagem: a folha é montada em pé com as páginas deitadas empilhadas (2 por folha A4). Vire pela borda curta.")}</span>}
            </div>
            <div className="border-t border-[#D8CBA8]/70 pt-3 flex flex-col gap-3">
              <b>{tl("🎨 Fundo da página")}</b>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => pdfCfg.set({ bgCor: "" })} className={`px-2.5 py-1 rounded-lg border bg-white ${!cfg.bgCor ? "border-[#24344D]" : "border-[#D8CBA8]"}`}>{tl("Sem fundo")}</button>
                {TONS.map((c) => <button key={c} type="button" aria-label={c} onClick={() => pdfCfg.set({ bgCor: c })} className={`w-7 h-7 rounded-full border-2 ${cfg.bgCor === c ? "border-[#24344D]" : "border-white shadow"}`} style={{ background: c }} />)}
                <input type="color" value={cfg.bgCor || "#ffffff"} onChange={(e) => pdfCfg.set({ bgCor: e.target.value })} className="w-8 h-8 rounded cursor-pointer" aria-label={tl("Outra cor")} />
                <div className="w-full sm:w-64"><Faixa rotulo={tl("Intensidade")} valor={cfg.bgOp} min={5} max={100} un="%" onChange={(v) => pdfCfg.set({ bgOp: v })} /></div>
                <label className="px-2.5 py-1 rounded-lg border border-[#D8CBA8] bg-white cursor-pointer">{tl("🖼️ Imagem de fundo")}<input type="file" accept="image/*" className="hidden" onChange={lerImg(setBgImg)} /></label>
                {bgImg && <button type="button" onClick={() => setBgImg(null)} className="text-[#8B2E3F] underline">{tl("remover imagem")}</button>}
              </div>
              <b>{tl("💧 Marca d'água")}</b>
              <div className="flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1">{tl("Tipo")}<select value={cfg.marcaTipo} onChange={(e) => pdfCfg.set({ marcaTipo: e.target.value })} className="border border-[#D8CBA8] rounded-lg px-2.5 py-2 bg-white">
                    <option value="nenhuma">{tl("Nenhuma")}</option><option value="texto">{tl("Texto")}</option><option value="imagem">{tl("Imagem / logo")}</option>
                  </select>
                </label>
                {cfg.marcaTipo === "texto" && <>
                  <label className="flex flex-col gap-1">{tl("Texto")}<input value={cfg.marcaTexto} onChange={(e) => pdfCfg.set({ marcaTexto: e.target.value })} className="border border-[#D8CBA8] rounded-lg px-2.5 py-2 bg-white w-40" /></label>
                  <label className="flex flex-col gap-1">{tl("Cor")}<input type="color" value={cfg.marcaCor} onChange={(e) => pdfCfg.set({ marcaCor: e.target.value })} className="w-10 h-9 rounded" /></label>
                </>}
                {cfg.marcaTipo === "imagem" && (
                  <label className="px-2.5 py-2 rounded-lg border border-[#D8CBA8] bg-white cursor-pointer">{marcaImg ? "Trocar imagem" : "Escolher imagem"}<input type="file" accept="image/*" className="hidden" onChange={lerImg(setMarcaImg)} /></label>
                )}
                {cfg.marcaTipo !== "nenhuma" && <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full pt-1">
                  <Faixa rotulo={tl("Transparência")} valor={cfg.marcaOp} min={3} max={80} un="%" onChange={(v) => pdfCfg.set({ marcaOp: v })} />
                  <Faixa rotulo={tl("Tamanho")} valor={cfg.marcaTam} min={8} max={80} un=" mm" onChange={(v) => pdfCfg.set({ marcaTam: v })} />
                  <Faixa rotulo={tl("Giro")} valor={cfg.marcaGiro} min={-90} max={90} un="°" onChange={(v) => pdfCfg.set({ marcaGiro: v })} />
                </div>}
              </div>
              <PainelStickers prefixo="pdf-" escopo="pdf" />
            </div>
            <p className="text-[11px] text-[#8B6A1F]">{tl("{0} página(s){1} → {2} folha(s) {3}. Na caixa de impressão do navegador, deixe", { 0: escolhidas.length, 1: rep > 1 ? ` × ${rep} cópias seguidas = ${sequencia.length} páginas` : "", 2: folhas, 3: f.id === "a4" ? "A4" : f.nome.toLowerCase() })}{" "}<b>{tl("escala 100%")}</b> e <b>{tl("margens: nenhuma")}</b>.
            </p>
            <button type="button" onClick={baixarLeve} disabled={lendo || !!gerando} className="self-start bg-[#8B1D2C] disabled:opacity-50 text-white font-semibold text-sm py-2.5 px-6 rounded-xl">
              {gerando ? tl("Gerando PDF leve… {0}", { 0: gerando }) : tl("⬇️ Baixar PDF leve (recomendado para imprimir)")}
            </button>
            <p className="text-[11px] text-[#6B6458] -mt-1">{tl("Gera um PDF pequeno e já organizado (frente/verso, 2 por folha, brochura…) para abrir e mandar para a impressora. Leva também o fundo, a marca d'água e os stickers.")}</p>
            <button type="button" onClick={imprimir} disabled={lendo} className="self-start bg-[#24344D] disabled:opacity-50 text-[#F6F1E7] font-semibold text-sm py-2.5 px-6 rounded-xl">{tl("🖨️ Imprimir / salvar PDF")}</button>
          </div>
        )}

        {total > 0 && !editando && (
          <div className="flex flex-wrap gap-3">
            {Array.from({ length: total }).map((_, i) => {
              const p = paginas[i];
              const fora = !escolhidas.includes(i);
              return (
                <div key={i} className={`relative bg-white border border-[#D8CBA8] rounded-md overflow-hidden ${fora ? "opacity-30" : ""}`} style={{ width: deitado ? 184 : 130, height: deitado ? 130 : 184 }}>
                  {p ? <div style={{ zoom: (deitado ? 184 : 130) / (deitado ? 1123 : 794) }} className={deitado ? "pdf-deitada" : ""}><PdfFolha p={p} cfg={cfg} bgImg={bgImg} marcaImg={marcaImg} ajuste={ajuste} girar={girar} inverter={inv[i]} /></div> : <span className="text-[10px] text-gray-400">…</span>}
                  <button type="button" title={tl("Girar esta página 90°")} aria-label={tl("Girar página {0}", { 0: i + 1 })} onClick={() => setInv((o) => ({ ...o, [i]: !o[i] }))} className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full text-xs shadow ${inv[i] ? "bg-[#8B1D2C] text-white" : "bg-white/90 text-[#24344D] border border-[#D8CBA8]"}`}>⟳</button>
                  <span className="absolute bottom-0 right-0 bg-[#24344D]/80 text-white text-[9px] px-1.5 rounded-tl">{i + 1}</span>
                  {!fora && rep > 1 && <span className="absolute top-0 right-0 bg-[#8f1d2c] text-white text-[10px] font-bold px-1.5 rounded-bl">×{rep}</span>}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <StickerPortais ativo={escolhidas.length > 0 && (editando || stItens.length > 0)} />
      {escolhidas.length > 0 && (
        <div className="print-container hidden print:block">
          {sequencia.map(({ i, n }) => {
            const p = paginas[i];
            return (
              <div key={`${i}-${n}`} className="page-break" data-stkey={`pdf-${i}`}>
                <PdfFolha p={p} cfg={cfg} bgImg={bgImg} marcaImg={marcaImg} ajuste={ajuste} girar={girar} inverter={inv[i]} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
