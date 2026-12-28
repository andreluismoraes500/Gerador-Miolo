// Numerar / carimbar PDF: coloque letras, números, dias da semana, datas ou qualquer texto em sequência
// nas páginas de um PDF, arrastando para a posição desejada.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { MdUploadFile, MdContentCopy, MdDeleteOutline, MdVisibility, MdVisibilityOff, MdDownload, MdPrint, MdChevronLeft, MdChevronRight, MdCenterFocusStrong } from "react-icons/md";
import Etapa, { Passos, NavEtapas } from "../components/ui/Etapa";
import { extrairPaleta, houveTroca, paginaParaCanvas, recolorirCanvas } from "../lib/recolorPdf";
import Faixa from "../components/ui/Faixa";
import NumInput from "../components/ui/NumInput";
import { criarStore } from "../lib/storeSimples";
import { FONTES_TODAS } from "../lib/fontes";
import { abrirPdf } from "../lib/pdfPagina";
import { analisarTransbordo } from "../lib/numerarPdf";
import { lerCsv } from "../lib/capas";
import { ACEITA_ARQUIVOS, arquivosParaPdf } from "../lib/imagemParaPdf";
import { PainelStickers, StickerLayer } from "../components/StickersEditor";
import { stickersDados, stickersUi, repetirEmTodas } from "../lib/stickers";
import { CARIMBO_BASE, SAIDA_PADRAO, diasDoAno, paginaOrigem, totalFinal, FORMATOS_DATA, MESES, MODELOS_RAPIDOS, SEMANA, TIPOS_SEQ, carregarFonte, criarCarimbo, gerarPdfNumerado, renderCarimbo, textoDaPagina, indiceNaSequencia } from "../lib/numerarPdf";
import { tl } from "../i18n";

const store = criarStore("numerarPdf.v1", { carimbos: [], sel: "", saida: SAIDA_PADRAO });
function girarHex(h, graus) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let H = 0, S = 0;
  if (d) { S = d / (1 - Math.abs(2 * l - 1)); H = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; H *= 60; }
  H = (((H + graus) % 360) + 360) % 360;
  const C = (1 - Math.abs(2 * l - 1)) * S, X = C * (1 - Math.abs(((H / 60) % 2) - 1)), m = l - C / 2;
  const [a, bb, cc] = H < 60 ? [C, X, 0] : H < 120 ? [X, C, 0] : H < 180 ? [0, C, X] : H < 240 ? [0, X, C] : H < 300 ? [X, 0, C] : [C, 0, X];
  return `#${[a, bb, cc].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("")}`;
}
const PT_MM = 25.4 / 72;
const CORES = ["#e8636a", "#b8566b", "#8f1d2c", "#c9a24b", "#24344D", "#2f6f5e", "#6b5b4b", "#111111", "#ffffff"];
const entrada = "w-full rounded-lg border border-[#D8CBA8] bg-white px-2.5 py-2 text-sm text-[#24344D]";
const rot = "flex flex-col gap-1 text-[11px] font-semibold text-[#6B6458]";

const PASSOS = ["Carimbos", tl("Texto"), tl("Páginas"), tl("Aparência"), tl("Posição"), tl("Cores"), tl("Total"), "Gerar"];
const INFO = {
  1: [tl("🔖 1. Seus carimbos"), tl("Cada carimbo é um texto que muda de página em página (letras, números, datas…). Escolha um modelo para começar; pode ter vários.")],
  2: [tl("✍️ 2. O que escrever"), tl("Escolha o tipo de sequência e como ela começa.")],
  3: [tl("📄 3. Em quais páginas"), tl("Defina de onde até onde o carimbo aparece e se repete.")],
  4: [tl("🎨 4. Aparência"), "Fonte, tamanho, cor, fundo, contorno e sombra."],
  5: [tl("📍 5. Posição"), tl("Arraste o texto na página ao lado ou digite a medida em mm.")],
  6: [tl("🌈 6. Cores do PDF"), tl("Extraia as cores do seu PDF e troque cada uma pela que quiser (opcional).")],
  7: [tl("🗂️ 7. Quantas páginas terá o PDF final?"), tl("Para ano inteiro ou numerações longas, repita uma página até chegar ao total.")],
  8: ["⬇️ 8. Gerar", tl("Confira a prévia e baixe ou imprima o PDF numerado.")],
};
const Bloco = ({ n, atual, children }) => <Etapa n={n - 1} atual={atual} titulo={INFO[n][0]} dica={INFO[n][1]}>{children}</Etapa>;
const Chips = ({ valor, opcoes, onChange }) => (
  <div className="flex flex-wrap gap-1.5">
    {opcoes.map(([v, t]) => (
      <button key={String(v)} type="button" onClick={() => onChange(v)} className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${valor === v ? "bg-[#24344D] text-white border-[#24344D]" : "bg-white text-[#24344D] border-[#D8CBA8]"}`}>{t}</button>
    ))}
  </div>
);

// "Repetir em todas as páginas" do sticker selecionado (o painel padrão depende do DOM de impressão, que aqui não existe)
function StickerRepetir({ total }) {
  const { sel } = stickersUi.useStore();
  const { itens } = stickersDados.useStore();
  const it = itens.find((i) => i.id === sel);
  if (!it || !String(it.pagina).startsWith("num-")) return null;
  return (
    <button type="button" className="border border-[#D8CBA8] rounded-lg px-2.5 py-1.5 bg-white text-xs font-semibold text-[#24344D]"
      onClick={() => { repetirEmTodas(it.id, Array.from({ length: total }, (_, i) => `num-${i}`)); toast.success(tl("Repetido em todas as páginas")); }}>{tl("Repetir o sticker selecionado em todas as páginas")}</button>
  );
}

export default function NumerarPdfPage() {
  const { carimbos, sel, saida } = store.useStore();
  const [arq, setArq] = useState(null);
  const [doc, setDoc] = useState(null);
  const [etapa, setEtapa] = useState(0);
  const [cores, setCores] = useState({ lista: [], sigma: 32, k: 8, ativo: true });
  const [matiz, setMatiz] = useState(0);
  const [opPdf, setOpPdf] = useState(100); // opacidade do PDF de fundo (100 = original)
  const [aviso, setAviso] = useState(null);
  const [nSrc, setNSrc] = useState(0);
  const [anoAtalho, setAnoAtalho] = useState(new Date().getFullYear() + 1);
  const [pagBruta, setPag] = useState(1);
  const [fundo, setFundo] = useState(null); // { url, w, h } (w,h em pontos)
  const [imgs, setImgs] = useState({});
  const [larg, setLarg] = useState(520);
  const [gerando, setGerando] = useState(null);
  const [guias, setGuias] = useState({ x: false, y: false });
  const areaRef = useRef(null);
  const inputRef = useRef(null);

  const total = totalFinal(saida, nSrc);
  const pag = Math.max(1, Math.min(pagBruta, total || 1));
  const srcPag = paginaOrigem(saida, pag, nSrc || 1);
  const mudarSaida = (parc) => store.set({ saida: { ...store.get().saida, ...parc } });
  const c = carimbos.find((x) => x.id === sel) || null;
  const mudar = useCallback((parc) => store.set({ carimbos: store.get().carimbos.map((x) => (x.id === store.get().sel ? { ...x, ...parc } : x)) }), []);

  // abrir PDF
  const abrir = async (entrada) => {
    if (!entrada || (entrada.length === 0)) return;
    try {
      const f = await arquivosParaPdf(entrada.length !== undefined && !entrada.name ? entrada : [entrada]);
      const d = await abrirPdf(f);
      setArq(f); setDoc(d); setNSrc(d.numPages); setPag(1);
      if (!store.get().carimbos.length) { const n = criarCarimbo(MODELOS_RAPIDOS[0].c); store.set({ carimbos: [n], sel: n.id }); }
    } catch { toast.error(tl("Não consegui abrir. Use um PDF ou imagens JPG/PNG.")); }
  };

  const chaveCores = cores.ativo ? JSON.stringify([cores.lista.map((x) => [x.de, x.para]), cores.sigma]) : "";
  // página de fundo
  useEffect(() => {
    if (!doc) return undefined;
    let vivo = true;
    (async () => {
      const pg = await doc.getPage(Math.min(srcPag, doc.numPages)), v0 = pg.getViewport({ scale: 1 }), v = pg.getViewport({ scale: 1100 / v0.width });
      const cv = document.createElement("canvas"); cv.width = Math.round(v.width); cv.height = Math.round(v.height);
      await pg.render({ canvasContext: cv.getContext("2d"), viewport: v }).promise;
      if (cores.ativo && houveTroca(cores.lista)) recolorirCanvas(cv, cores.lista, cores.sigma);
      if (vivo) setFundo({ url: cv.toDataURL("image/jpeg", 0.88), w: v0.width, h: v0.height });
    })();
    return () => { vivo = false; };
  }, [doc, srcPag, chaveCores]);

  // avisa se o texto mais longo da sequência passa da borda
  const chaveAviso = JSON.stringify([c, total, fundo?.w]);
  useEffect(() => {
    let vivo = true;
    Promise.resolve(c && fundo ? analisarTransbordo(c, total, fundo.w, fundo.h) : null).then((r) => { if (vivo) setAviso(r); });
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveAviso]);

  const extrairCores = async () => {
    if (!doc) return;
    const r = await paginaParaCanvas(doc, Math.min(srcPag, doc.numPages), 260);
    const im = r.canvas.getContext("2d").getImageData(0, 0, r.canvas.width, r.canvas.height);
    setCores((o) => ({ ...o, lista: extrairPaleta(im, o.k) })); setMatiz(0);
  };
  const trocaCor = (i, para) => setCores((o) => ({ ...o, lista: o.lista.map((x, j) => (j === i ? { ...x, para } : x)) }));
  const girarMatiz = (graus) => {
    setMatiz(graus);
    setCores((o) => ({ ...o, lista: o.lista.map((x) => ({ ...x, para: girarHex(x.de, graus) })) }));
  };

  // largura da área de visualização
  useEffect(() => {
    const el = areaRef.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => setLarg(Math.max(240, Math.min(el.clientWidth, 760))));
    ro.observe(el); return () => ro.disconnect();
  }, [!!fundo]);

  const escala = fundo ? larg / fundo.w : 1; // px de tela por ponto
  const altura = fundo ? fundo.h * escala : 0;

  // imagens dos carimbos desta página
  const chave = JSON.stringify([carimbos, pag, total, escala]);
  useEffect(() => {
    if (!fundo) return undefined;
    let vivo = true;
    (async () => {
      const novo = {};
      for (const k of carimbos) {
        if (!k.ativo) continue;
        let t = textoDaPagina(k, pag, total), fantasma = false;
        if (!t) { t = textoDaPagina({ ...k, de: 1, ate: 0, quais: "todas" }, 1, total); fantasma = true; }
        if (!t) continue;
        await carregarFonte(k);
        const r = renderCarimbo(k, t, escala * 2);
        novo[k.id] = { url: r.canvas.toDataURL(), w: r.w / 2, h: r.h / 2, ox: r.ox / 2, oy: r.oy / 2, fantasma };
      }
      if (vivo) setImgs(novo);
    })();
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave, !!fundo]);

  // arrastar
  const arrastar = (e, k) => {
    e.preventDefault(); store.set({ sel: k.id });
    const box = areaRef.current.querySelector("[data-pagina]").getBoundingClientRect();
    const alvo = e.currentTarget; alvo.setPointerCapture(e.pointerId);
    const dx = (e.clientX - box.left) / box.width - k.fx, dy = (e.clientY - box.top) / box.height - k.fy;
    const mv = (ev) => {
      let fx = Math.min(1, Math.max(0, (ev.clientX - box.left) / box.width - dx));
      let fy = Math.min(1, Math.max(0, (ev.clientY - box.top) / box.height - dy));
      const sx = Math.abs(fx - 0.5) < 0.012, sy = Math.abs(fy - 0.5) < 0.012;
      if (sx) fx = 0.5; if (sy) fy = 0.5;
      setGuias({ x: sx, y: sy });
      mudar({ fx: +fx.toFixed(4), fy: +fy.toFixed(4) });
    };
    const fim = () => { alvo.removeEventListener("pointermove", mv); alvo.removeEventListener("pointerup", fim); setGuias({ x: false, y: false }); };
    alvo.addEventListener("pointermove", mv); alvo.addEventListener("pointerup", fim);
  };

  let amostra = "";
  if (c && total) {
    const v = [];
    for (let p = 1; p <= total && v.length < 14; p++) { const t = textoDaPagina(c, p, total); if (t) v.push(t); }
    amostra = v.join("  ·  ") + (v.length >= 14 ? "  …" : "");
  }

  const adicionar = (m) => {
    const n = criarCarimbo(m ? m.c : {});
    if (!n.nome) n.nome = "Carimbo";
    store.set({ carimbos: [...store.get().carimbos, n], sel: n.id });
  };
  const duplicar = () => { if (!c) return; const n = { ...c, id: criarCarimbo().id, nome: tl("{0} (cópia)", { 0: c.nome || "Carimbo" }), fy: Math.min(1, c.fy + 0.05) }; store.set({ carimbos: [...carimbos, n], sel: n.id }); };
  const apagar = () => { if (!c) return; const r = carimbos.filter((x) => x.id !== c.id); store.set({ carimbos: r, sel: r[0]?.id || "" }); };

  const montar = async () => {
    const bytes = new Uint8Array(await arq.arrayBuffer());
    const recolor = cores.ativo && houveTroca(cores.lista) ? { doc, lista: cores.lista, sigma: cores.sigma } : null;
    return gerarPdfNumerado({ bytes, carimbos, saida, recolor, opacidadePdf: opPdf, stickers: stickersDados.get().itens, onProgresso: setGerando });
  };
  const gerar = async () => {
    if (!arq) return;
    try {
      setGerando(0);
      const out = await montar();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([out], { type: "application/pdf" }));
      a.download = `${arq.name.replace(/\.pdf$/i, "")}-numerado.pdf`; a.click();
      toast.success(tl("PDF gerado!"));
    } catch (e) { console.error(e); toast.error(tl("Não consegui gerar o PDF.")); }
    setGerando(null);
  };
  const imprimirNav = async () => {
    if (!arq) return;
    try {
      setGerando(0);
      const out = await montar();
      const url = URL.createObjectURL(new Blob([out], { type: "application/pdf" }));
      const ifr = document.createElement("iframe");
      ifr.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0";
      ifr.onload = () => setTimeout(() => {
        try { ifr.contentWindow.focus(); ifr.contentWindow.print(); } catch { window.open(url, "_blank"); }
      }, 600);
      ifr.src = url; document.body.appendChild(ifr);
      setTimeout(() => ifr.remove(), 10 * 60 * 1000);
      toast(tl("Abrindo a impressão do navegador…"));
    } catch (e) { console.error(e); toast.error(tl("Não consegui preparar a impressão.")); }
    setGerando(null);
  };

  const wMm = fundo ? fundo.w * PT_MM : 210, hMm = fundo ? fundo.h * PT_MM : 297;
  const tipo = c?.tipo;
  const fontesPorGrupo = useMemo(() => { const g = {}; FONTES_TODAS.forEach((f) => { (g[f[3]] ||= []).push(f); }); return g; }, []);

  return (
    <div className="max-w-[1400px] mx-auto px-3 sm:px-5 py-5 flex flex-col gap-4">
      <header>
        <h1 className="text-xl sm:text-2xl font-bold text-[#24344D]">{tl("Numerar PDF — letras, números, dias e datas em sequência")}</h1>
        <p className="text-sm text-[#6B6458]">{tl("Abra um PDF, escolha o que escrever (A, B, C… / 1, 2, 3… / Segunda, Terça… / datas) e arraste para onde quiser em todas as páginas.")}</p>
      </header>

      {!arq ? (
        <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); abrir(Array.from(e.dataTransfer.files)); }}
          className="rounded-2xl border-2 border-dashed border-[#D8CBA8] bg-[#FFFBF0] py-14 px-4 grid place-items-center text-center gap-3">
          <MdUploadFile className="text-5xl text-[#8B1D2C]" />
          <div className="text-[#24344D] font-semibold">{tl("Arraste o PDF ou imagens (JPG, PNG) aqui, ou escolha o arquivo")}</div>
          <button type="button" onClick={() => inputRef.current?.click()} className="bg-[#8B1D2C] text-white font-semibold text-sm py-2.5 px-6 rounded-xl">{tl("Escolher PDF ou imagem")}</button>
        </div>
      ) : null}
      <input ref={inputRef} type="file" accept={ACEITA_ARQUIVOS} multiple hidden onChange={(e) => { abrir(Array.from(e.target.files)); e.target.value = ""; }} />

      {arq && (
        <div className="grid lg:grid-cols-[400px_1fr] gap-4 items-start">
          <div className="flex flex-col gap-3 order-2 lg:order-1">
            <Passos etapa={etapa} setEtapa={setEtapa} passos={PASSOS} />
            <Bloco n="1" atual={etapa}>
              <div className="flex flex-wrap gap-1.5">
                {carimbos.map((k) => (
                  <div key={k.id} className={`flex items-center rounded-lg border text-xs font-semibold ${k.id === sel ? "border-[#24344D] bg-[#24344D] text-white" : "border-[#D8CBA8] bg-white text-[#24344D]"}`}>
                    <button type="button" onClick={() => store.set({ sel: k.id })} className="px-2.5 py-1.5">{k.nome || "Carimbo"}</button>
                    <button type="button" aria-label={tl("mostrar/ocultar")} onClick={() => store.set({ carimbos: carimbos.map((x) => (x.id === k.id ? { ...x, ativo: !x.ativo } : x)) })} className="pr-2 opacity-80">{k.ativo ? <MdVisibility /> : <MdVisibilityOff />}</button>
                  </div>
                ))}
              </div>
              <label className={rot}>{tl("Adicionar carimbo")}<select className={entrada} value="" onChange={(e) => { const m = MODELOS_RAPIDOS[Number(e.target.value)]; if (m) adicionar(m); }}>
                  <option value="">{tl("＋ Escolha um modelo…")}</option>
                  {MODELOS_RAPIDOS.map((m, i) => <option key={m.nome} value={i}>{m.nome}</option>)}
                </select>
              </label>
              {c && (
                <div className="flex gap-2">
                  <button type="button" onClick={duplicar} className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-semibold border border-[#D8CBA8] rounded-lg py-1.5"><MdContentCopy />{" "}{tl("Duplicar")}</button>
                  <button type="button" onClick={apagar} className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-semibold border border-[#E3B7BD] text-[#8B1D2C] rounded-lg py-1.5"><MdDeleteOutline />{" "}{tl("Excluir")}</button>
                </div>
              )}
            </Bloco>

            {c && (<>
              <Bloco n="2" atual={etapa}>
                <label className={rot}>{tl("Nome deste carimbo")}<input className={entrada} value={c.nome} onChange={(e) => mudar({ nome: e.target.value })} /></label>
                <label className={rot}>{tl("Tipo de sequência")}<select className={entrada} value={c.tipo} onChange={(e) => mudar({ tipo: e.target.value })}>{TIPOS_SEQ.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}</select>
                </label>
                {(tipo === "letras" || tipo === "letrasMin") && (<>
                  <label className={rot}>{tl("Começar na letra")}<select className={entrada} value={c.inicio} onChange={(e) => mudar({ inicio: Number(e.target.value) })}>{Array.from({ length: 26 }, (_, i) => <option key={i} value={i + 1}>{String.fromCharCode(65 + i)}</option>)}</select>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#24344D]"><input type="checkbox" checked={c.continua} onChange={(e) => mudar({ continua: e.target.checked })} />{" "}{tl("Depois do Z continuar com AA, AB… (senão volta ao A)")}</label>
                </>)}
                {(tipo === "numeros" || tipo === "romanos") && (
                  <div className="grid grid-cols-2 gap-2">
                    <label className={rot}>{tl("Começar em")}<NumInput className={entrada} value={c.inicio} min={-9999} max={99999} onChange={(e) => mudar({ inicio: Number(e.target.value) })} /></label>
                    {tipo === "numeros" && <label className={rot}>{tl("Zeros à esquerda (ex.: 001)")}<NumInput className={entrada} value={c.zeros} min={0} max={6} onChange={(e) => mudar({ zeros: Number(e.target.value) })} /></label>}
                  </div>
                )}
                {(tipo === "semana" || tipo === "meses") && (<>
                  <div className="grid grid-cols-2 gap-2">
                    <label className={rot}>{tl("Começar em")}<select className={entrada} value={c.diaIni} onChange={(e) => mudar({ diaIni: Number(e.target.value) })}>
                        {(tipo === "semana" ? (c.soUteis ? SEMANA.slice(1, 6) : SEMANA) : MESES).map((n, i) => <option key={n} value={tipo === "semana" && c.soUteis ? i + 1 : i}>{n}</option>)}
                      </select>
                    </label>
                    <label className={rot}>{tl("Escrever como")}<select className={entrada} value={c.forma} onChange={(e) => mudar({ forma: e.target.value })}>
                        <option value="completo">{tipo === "semana" ? "Segunda-feira" : "Janeiro"}</option>
                        {tipo === "semana" && <option value="simples">{tl("Segunda")}</option>}
                        <option value="curto">{tipo === "semana" ? "Seg" : "Jan"}</option>
                        <option value="inicial">{tipo === "semana" ? "S" : "J"}</option>
                      </select>
                    </label>
                  </div>
                  {tipo === "semana" && <label className="flex items-center gap-2 text-xs font-semibold text-[#24344D]"><input type="checkbox" checked={c.soUteis} onChange={(e) => mudar({ soUteis: e.target.checked, diaIni: 1 })} />{" "}{tl("Só dias úteis (segunda a sexta)")}</label>}
                </>)}
                {tipo === "datas" && (<>
                  <Chips valor={c.anoInteiro} onChange={(v) => mudar({ anoInteiro: v })} opcoes={[[true, tl("Ano inteiro")], [false, "Escolher data inicial"]]} />
                  {c.anoInteiro ? (
                    <label className={rot}>{tl("Ano (1º de janeiro a 31 de dezembro, um dia por página)")}<NumInput className={entrada} value={c.ano} min={1900} max={2200} onChange={(e) => mudar({ ano: Number(e.target.value) })} />
                    </label>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <label className={rot}>{tl("Data inicial")}<input type="date" className={entrada} value={c.dataIni} onChange={(e) => mudar({ dataIni: e.target.value })} /></label>
                      <label className={rot}>{tl("Avançar de")}<div className="flex gap-1.5">
                          <NumInput className={`${entrada} !w-16`} value={c.dataPasso} min={1} max={365} onChange={(e) => mudar({ dataPasso: Number(e.target.value) })} />
                          <select className={entrada} value={c.dataUn} onChange={(e) => mudar({ dataUn: e.target.value })}><option value="dia">{tl("dia(s)")}</option><option value="semana">{tl("semana(s)")}</option><option value="mes">{tl("mês(es)")}</option></select>
                        </div>
                      </label>
                    </div>
                  )}
                  {(c.anoInteiro || c.dataUn === "dia") && <label className="flex items-center gap-2 text-xs font-semibold text-[#24344D]"><input type="checkbox" checked={c.dataSemFds} onChange={(e) => mudar({ dataSemFds: e.target.checked })} />{" "}{tl("Pular sábados e domingos")}</label>}
                  <label className={rot}>{tl("Formato")}<select className={entrada} value={c.dataFmt} onChange={(e) => mudar({ dataFmt: e.target.value })}>{FORMATOS_DATA.map(([f, ex]) => <option key={f} value={f}>{ex}</option>)}</select>
                  </label>
                  {c.anoInteiro && (() => { const n = diasDoAno(Number(c.ano) || anoAtalho, c.dataSemFds); return total < n ? (
                    <div className="rounded-lg bg-[#FFF3E0] border border-[#F0C98A] px-2.5 py-2 text-xs text-[#6b4a12] flex flex-col gap-1.5">{tl("O PDF final tem {0} página(s), mas o ano {1} precisa de {2}.", { 0: total, 1: c.ano, 2: n })}<button type="button" onClick={() => { setAnoAtalho(Number(c.ano)); mudarSaida({ modo: nSrc === 1 ? "ciclar" : "repetir", total: n, base: srcPag }); }} className="self-start bg-[#8B1D2C] text-white font-semibold rounded-lg px-3 py-1.5">{tl("Gerar {0} páginas", { 0: n })}</button>
                    </div>) : <p className="text-[11px] text-[#6B6458]">{tl("{0} datas ({1} páginas). Páginas que sobrarem ficam sem data.", { 0: n, 1: total })}</p>; })()}
                </>)}
                {tipo === "lista" && (<>
                  <label className={rot}>{tl("Um item por linha (repete do começo quando acabar)")}<textarea rows={6} className={`${entrada} font-mono text-xs`} value={c.lista} placeholder={tl("Maria Souza\nJoão Pereira")} onChange={(e) => mudar({ lista: e.target.value })} /></label>
                  <div className="flex flex-wrap gap-2 items-center">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8CBA8] bg-white text-xs font-semibold cursor-pointer text-[#24344D]">
                      <MdUploadFile />{" "}{tl("Enviar arquivo .csv / .txt")}<input type="file" accept=".csv,.txt,text/csv,text/plain" className="hidden" onChange={async (e) => {
                        const f = e.target.files[0]; e.target.value = ""; if (!f) return;
                        const { rows, cols } = lerCsv(await f.text());
                        const itens = rows.map((r) => r[cols[0]]).filter(Boolean);
                        if (!itens.length) { toast.error(tl("Não encontrei itens nesse arquivo.")); return; }
                        mudar({ lista: itens.join("\n") }); toast.success(tl("{0} itens importados", { 0: itens.length }));
                      }} />
                    </label>
                    <button type="button" onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\uFEFFnome\nMaria Souza\nJoão Pereira\nAna Lima\n"], { type: "text/csv" })); a.download = "modelo-lista.csv"; a.click(); }} className="text-xs text-[#8B6A1F] underline">{tl("Baixar modelo .csv")}</button>
                    <button type="button" onClick={() => mudar({ lista: "" })} className="text-xs text-[#8B1D2C] underline">{tl("Limpar")}</button>
                  </div>
                  <p className="text-[11px] text-[#6B6458]">{tl("Cole do Excel/Planilhas ou envie um arquivo (a primeira coluna vira a lista).")}{" "}<b>{tl("{0} item(ns)", { 0: String(c.lista || "").split("\n").filter((l) => l.trim()).length })}</b>.</p>
                </>)}
                {tipo === "fixo" && <label className={rot}>{tl("Texto")}<input className={entrada} value={c.texto} onChange={(e) => mudar({ texto: e.target.value })} /></label>}
                {!["fixo", "lista"].includes(tipo) && (
                  <label className={rot}>{tl("Pular de quanto em quanto?")}<NumInput className={entrada} value={c.passo} min={-50} max={50} onChange={(e) => mudar({ passo: Number(e.target.value) || 1 })} /></label>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <label className={rot}>{tl("Antes do texto")}<input className={entrada} value={c.prefixo} placeholder={tl("ex.: Página ")} onChange={(e) => mudar({ prefixo: e.target.value })} /></label>
                  <label className={rot}>{tl("Depois do texto")}<input className={entrada} value={c.sufixo} placeholder={tl("ex.: ª")} onChange={(e) => mudar({ sufixo: e.target.value })} /></label>
                </div>
                <div className="rounded-lg bg-[#FFF8E6] border border-[#EAD9A8] px-2.5 py-2 text-xs text-[#5a4a1c]"><b>{tl("Sequência:")}</b> {amostra || "—"}</div>
              </Bloco>

              <Bloco n="3" atual={etapa}>
                <div className="grid grid-cols-2 gap-2">
                  <label className={rot}>{tl("Da página")}<NumInput className={entrada} value={c.de} min={1} max={Math.max(1, total)} onChange={(e) => mudar({ de: Number(e.target.value) })} /></label>
                  <label className={rot}>{tl("Até a página (0 = última)")}<NumInput className={entrada} value={c.ate} min={0} max={Math.max(1, total)} onChange={(e) => mudar({ ate: Number(e.target.value) })} /></label>
                </div>
                <Chips valor={c.quais} onChange={(v) => mudar({ quais: v })} opcoes={[["todas", "Todas"], ["impares", tl("Só ímpares")], ["pares", tl("Só pares")]]} />
                <label className={rot}>{tl("Repetir cada item em quantas páginas seguidas? (ex.: 2 → A,A,B,B)")}<NumInput className={entrada} value={c.repetir} min={1} max={200} onChange={(e) => mudar({ repetir: Number(e.target.value) })} /></label>
              </Bloco>

              <Bloco n="4" atual={etapa}>
                <label className={rot}>{tl("Fonte")}<select className={entrada} value={c.fonte} style={{ fontFamily: c.fonte }} onChange={(e) => { const f = FONTES_TODAS.find((x) => x[0] === e.target.value); mudar({ fonte: e.target.value, peso: f?.[2] ?? c.peso }); }}>
                    {Object.entries(fontesPorGrupo).map(([g, l]) => <optgroup key={g} label={g}>{l.map((f) => <option key={f[0]} value={f[0]}>{f[1]}</option>)}</optgroup>)}
                  </select>
                </label>
                <Faixa rotulo={tl("Tamanho")} valor={c.tam} min={4} max={300} un=" pt" onChange={(v) => mudar({ tam: v })} />
                <div className={rot}>{tl("Cor")}<div className="flex flex-wrap items-center gap-1.5">
                    {CORES.map((x) => <button key={x} type="button" aria-label={x} onClick={() => mudar({ cor: x })} className={`w-6 h-6 rounded-full border ${c.cor.toLowerCase() === x ? "ring-2 ring-offset-1 ring-[#24344D]" : "border-[#D8CBA8]"}`} style={{ background: x }} />)}
                    <input type="color" value={c.cor} onChange={(e) => mudar({ cor: e.target.value })} className="w-8 h-7 p-0 border border-[#D8CBA8] rounded cursor-pointer" aria-label={tl("cor personalizada")} />
                    <input className={`${entrada} !w-24 !py-1 font-mono`} value={c.cor} onChange={(e) => /^#[0-9a-f]{6}$/i.test(e.target.value) && mudar({ cor: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className={rot}>{tl("Espessura")}<select className={entrada} value={c.peso} onChange={(e) => mudar({ peso: Number(e.target.value) })}>{[[300, "Fina"], [400, "Normal"], [500, "Média"], [600, "Semi-negrito"], [700, "Negrito"], [800, "Extra"]].map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
                  </label>
                  <label className={rot}>{tl("Estilo")}<Chips valor={c.italico} onChange={(v) => mudar({ italico: v })} opcoes={[[false, "Normal"], [true, tl("Itálico")]]} /></label>
                  <label className={rot}>{tl("Negrito (bold)")}<Chips valor={!!c.negrito} onChange={(v) => mudar({ negrito: v, ...(v && c.peso < 700 ? { peso: 700 } : {}) })} opcoes={[[false, "Normal"], [true, "Negrito"]]} /></label>
                </div>
                <Faixa rotulo={tl("Girar")} valor={c.rot} min={-180} max={180} un="°" onChange={(v) => mudar({ rot: v })} />
                <Faixa rotulo={tl("Transparência (100 = sólido)")} valor={c.opac} min={5} max={100} un="%" onChange={(v) => mudar({ opac: v })} />
                <div className={rot}>{tl("Fundo atrás do texto")}<Chips valor={c.fundo} onChange={(v) => mudar({ fundo: v })} opcoes={[["nenhum", tl("Nenhum")], ["circulo", tl("Círculo")], ["pilula", tl("Pílula")], ["arredondado", "Arredondado"], ["quadrado", tl("Quadrado")]]} />
                </div>
                {c.fundo !== "nenhum" && (
                  <div className="flex items-center gap-3">
                    <label className={`${rot} flex-row items-center gap-2`}>{tl("Cor do fundo")}<input type="color" value={c.corFundo} onChange={(e) => mudar({ corFundo: e.target.value })} className="w-8 h-7 p-0 border border-[#D8CBA8] rounded" /></label>
                    <div className="flex-1"><Faixa rotulo={tl("Folga")} valor={c.pad} min={0} max={60} un=" pt" onChange={(v) => mudar({ pad: v })} /></div>
                  </div>
                )}
                <div className="flex items-center gap-3 flex-wrap">
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#24344D]"><input type="checkbox" checked={c.sombra} onChange={(e) => mudar({ sombra: e.target.checked })} />{" "}{tl("Sombra suave")}</label>
                </div>
                <Faixa rotulo={tl("Contorno do texto")} valor={c.contorno} min={0} max={12} step={0.5} un=" pt" onChange={(v) => mudar({ contorno: v })} />
                {c.contorno > 0 && <label className={`${rot} flex-row items-center gap-2`}>{tl("Cor do contorno")}<input type="color" value={c.corContorno} onChange={(e) => mudar({ corContorno: e.target.value })} className="w-8 h-7 p-0 border border-[#D8CBA8] rounded" /></label>}
              </Bloco>

              <Bloco n="5" atual={etapa}>
                <div className="grid grid-cols-2 gap-2">
                  <label className={rot}>{tl("Da esquerda (mm)")}<NumInput className={entrada} step={0.5} value={+(c.fx * wMm).toFixed(1)} min={0} max={Math.round(wMm)} onChange={(e) => mudar({ fx: Math.min(1, Math.max(0, Number(e.target.value) / wMm)) })} /></label>
                  <label className={rot}>{tl("Do topo (mm)")}<NumInput className={entrada} step={0.5} value={+(c.fy * hMm).toFixed(1)} min={0} max={Math.round(hMm)} onChange={(e) => mudar({ fy: Math.min(1, Math.max(0, Number(e.target.value) / hMm)) })} /></label>
                </div>
                <div className={rot}>{tl("O ponto indica o texto…")}<Chips valor={c.align} onChange={(v) => mudar({ align: v })} opcoes={[["left", tl("Início")], ["center", "Centro"], ["right", "Fim"]]} />
                </div>
                <label className={rot}>{tl("Largura máxima do texto (mm) — 0 = sem limite; textos mais longos encolhem sozinhos")}<NumInput className={entrada} value={Math.round(c.larguraMax * PT_MM)} min={0} max={Math.round(wMm)} onChange={(e) => mudar({ larguraMax: Number(e.target.value) / PT_MM })} />
                </label>
                {aviso?.ruins > 0 && (
                  <div className="rounded-lg bg-[#FDECEC] border border-[#E9A7A7] px-2.5 py-2 text-xs text-[#7a1f1f] flex flex-col gap-1.5">
                    <b>{tl("⚠ Em {0} página(s) o texto passa da borda e fica cortado/torto.", { 0: aviso.ruins })}</b>
                    <span>{tl("O mais longo está na página {0} ({1} mm de largura). Dica: com dois textos lado a lado, use \"Fim\" no da esquerda e \"Início\" no da direita.", { 0: aviso.pagPior, 1: Math.round(aviso.pior * PT_MM) })}</span>
                    <div className="flex flex-wrap gap-1.5">
                      <button type="button" onClick={() => mudar({ tam: aviso.tamQueCabe })} className="bg-[#8B1D2C] text-white font-semibold rounded-lg px-3 py-1.5">{tl("Reduzir fonte para {0} pt", { 0: aviso.tamQueCabe })}</button>
                      <button type="button" onClick={() => setPag(aviso.pagPior)} className="border border-[#E9A7A7] bg-white font-semibold rounded-lg px-3 py-1.5">{tl("Ver a página {0}", { 0: aviso.pagPior })}</button>
                    </div>
                  </div>
                )}
                {aviso && aviso.ruins === 0 && <p className="text-[11px] text-[#2f6f5e] font-semibold">{tl("✓ Todos os textos cabem na página.")}</p>}
                <div className="flex gap-2">
                  <button type="button" onClick={() => mudar({ fx: 0.5 })} className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-semibold border border-[#D8CBA8] rounded-lg py-1.5"><MdCenterFocusStrong />{" "}{tl("Centralizar na horizontal")}</button>
                  <button type="button" onClick={() => mudar({ fy: 0.5 })} className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-semibold border border-[#D8CBA8] rounded-lg py-1.5"><MdCenterFocusStrong />{" "}{tl("Centralizar na vertical")}</button>
                </div>
              </Bloco>
            </>)}

            <Bloco n="6" atual={etapa}>
              <Faixa rotulo={tl("Opacidade do PDF (100 = original, menos = mais claro)")} valor={opPdf} min={0} max={100} un="%" onChange={setOpPdf} />
              <button type="button" onClick={extrairCores} className="inline-flex items-center justify-center gap-2 bg-[#8B1D2C] text-white font-semibold text-sm py-2.5 px-5 rounded-xl">{tl("🎨 Extrair as cores {0}", { 0: cores.lista.length ? "de novo" : "desta página" })}</button>
              <Faixa rotulo={tl("Quantidade de cores")} valor={cores.k} min={3} max={14} onChange={(v) => setCores((o) => ({ ...o, k: v }))} />
              {cores.lista.length > 0 && (<>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#24344D]"><input type="checkbox" checked={cores.ativo} onChange={(e) => setCores((o) => ({ ...o, ativo: e.target.checked }))} />{" "}{tl("Aplicar as trocas no PDF final")}</label>
                <div className="grid gap-1.5">
                  {cores.lista.map((x, i) => (
                    <div key={i} className="flex items-center gap-2 rounded-lg border border-[#E8DFC8] bg-white px-2 py-1.5">
                      <span className="w-7 h-7 rounded-full border border-[#D8CBA8]" style={{ background: x.de }} title={x.de} />
                      <span className="text-[#6B6458]">→</span>
                      <input type="color" value={x.para} onChange={(e) => trocaCor(i, e.target.value)} className="w-9 h-8 p-0 border border-[#D8CBA8] rounded cursor-pointer" aria-label={`nova cor ${i + 1}`} />
                      <span className="text-[11px] font-mono text-[#6B6458] flex-1">{x.de} → {x.para}</span>
                      <span className="text-[11px] font-semibold text-[#24344D]">{x.pct.toFixed(0)}%</span>
                      {x.de !== x.para && <button type="button" onClick={() => trocaCor(i, x.de)} className="text-xs text-[#8B1D2C]" aria-label={tl("voltar à cor original")}>↺</button>}
                    </div>
                  ))}
                </div>
                <Faixa rotulo={tl("Girar todas as cores (matiz)")} valor={matiz} min={-180} max={180} un="°" onChange={girarMatiz} />
                <Faixa rotulo={tl("Suavidade da troca (maior = mistura mais)")} valor={cores.sigma} min={12} max={90} onChange={(v) => setCores((o) => ({ ...o, sigma: v }))} />
                <button type="button" onClick={() => { setMatiz(0); setCores((o) => ({ ...o, lista: o.lista.map((x) => ({ ...x, para: x.de })) })); }} className="self-start text-xs font-semibold text-[#8B1D2C] underline">{tl("Voltar todas às cores originais")}</button>
              </>)}
              <p className="text-[11px] text-[#6B6458]">{tl("A prévia ao lado já mostra as trocas. Ao recolorir, as páginas do PDF viram imagem de alta qualidade (o texto original deixa de ser selecionável). Os degradês e sombras são mantidos. Recolorir muitas páginas diferentes deixa o arquivo grande; para o ano inteiro, use um modelo de 1 página.")}</p>
            </Bloco>

            <Bloco n="7" atual={etapa}>
              <Chips valor={saida.modo} onChange={(v) => mudarSaida({ modo: v })} opcoes={[["original", tl("Só as do PDF ({0})", { 0: nSrc })], ["repetir", tl("Repetir uma página")], ["ciclar", tl("Repetir todas em ordem")]]} />
              {saida.modo !== "original" && (<>
                <div className="grid grid-cols-2 gap-2">
                  <label className={rot}>{tl("Total de páginas")}<NumInput className={entrada} value={saida.total} min={1} max={5000} onChange={(e) => mudarSaida({ total: Number(e.target.value) })} /></label>
                  {saida.modo === "repetir" && <label className={rot}>{tl("Repetir a página")}<NumInput className={entrada} value={saida.base} min={1} max={Math.max(1, nSrc)} onChange={(e) => mudarSaida({ base: Number(e.target.value) })} /></label>}
                </div>
                <div className={rot}>{tl("Atalhos para o ano")}<div className="flex flex-wrap gap-1.5 items-center">
                    <NumInput className="w-20 rounded-md border border-[#D8CBA8] px-1.5 py-1 text-sm text-center" value={anoAtalho} min={1900} max={2200} onChange={(e) => setAnoAtalho(Number(e.target.value))} />
                    <button type="button" onClick={() => mudarSaida({ total: diasDoAno(anoAtalho) })} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-[#D8CBA8] bg-white text-[#24344D]">{tl("{0} dias", { 0: diasDoAno(anoAtalho) })}</button>
                    <button type="button" onClick={() => mudarSaida({ total: diasDoAno(anoAtalho, true) })} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-[#D8CBA8] bg-white text-[#24344D]">{tl("{0} dias úteis", { 0: diasDoAno(anoAtalho, true) })}</button>
                    <button type="button" onClick={() => mudarSaida({ total: 52 })} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-[#D8CBA8] bg-white text-[#24344D]">{tl("52 semanas")}</button>
                    <button type="button" onClick={() => mudarSaida({ total: 12 })} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-[#D8CBA8] bg-white text-[#24344D]">{tl("12 meses")}</button>
                    <button type="button" onClick={() => mudarSaida({ total: 26 })} title={tl("Uma página para cada letra, de A a Z")} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-[#D8CBA8] bg-white text-[#24344D]">{tl("26 letras (alfabeto)")}</button>
                  </div>
                </div>
              </>)}
              <p className="text-[11px] text-[#6B6458]">{saida.modo === "original" ? tl("Mantém exatamente as páginas do PDF.") : saida.modo === "repetir" ? tl("A página {0} é copiada {1} vezes (o arquivo continua leve).", { 0: saida.base, 1: total }) : tl("As {0} página(s) se repetem em ordem até chegar a {1}.", { 0: nSrc, 1: total })}</p>
            </Bloco>

            <Bloco n="8" atual={etapa}>
              <button type="button" onClick={gerar} disabled={gerando !== null || !carimbos.some((k) => k.ativo)} className="inline-flex items-center justify-center gap-2 bg-[#8B1D2C] disabled:opacity-50 text-white font-semibold text-sm py-3 px-6 rounded-xl">
                <MdDownload className="text-lg" /> {gerando !== null ? tl("Gerando… {0}%", { 0: Math.round(gerando * 100) }) : tl("Baixar PDF numerado ({0} páginas)", { 0: total })}
              </button>
              <button type="button" onClick={imprimirNav} disabled={gerando !== null || !carimbos.some((k) => k.ativo)} className="inline-flex items-center justify-center gap-2 bg-[#24344D] disabled:opacity-50 text-white font-semibold text-sm py-3 px-6 rounded-xl">
                <MdPrint className="text-lg" />{" "}{tl("Imprimir pelo navegador")}</button>
              <p className="text-[11px] text-[#6B6458]">{tl("Gera o mesmo PDF e abre a janela de impressão do navegador. Se ela não abrir, o PDF abre numa aba: use Ctrl+P (⌘+P no Mac).")}</p>
              <button type="button" onClick={() => { setArq(null); setDoc(null); setNSrc(0); setFundo(null); setImgs({}); }} className="text-xs font-semibold text-[#6B6458] underline self-start">{tl("Trocar PDF")}</button>
              <p className="text-[11px] text-[#6B6458]">{tl("As páginas originais ficam intactas (continuam nítidas); o texto é gravado por cima em alta resolução. Seus carimbos ficam salvos neste navegador.")}</p>
            </Bloco>
            <NavEtapas etapa={etapa} setEtapa={setEtapa} total={PASSOS.length} />
            <PainelStickers prefixo="num-" semRepetir escopo="num" />
            <StickerRepetir total={total} />
          </div>

          <div className="order-1 lg:order-2 lg:sticky lg:top-[calc(var(--cab-h,64px)+8px)] flex flex-col gap-2">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <button type="button" onClick={() => setPag((p) => Math.max(1, p - 1))} className="p-1.5 rounded-lg border border-[#D8CBA8] bg-white" aria-label={tl("página anterior")}><MdChevronLeft /></button>
              <span className="text-sm font-semibold text-[#24344D] flex items-center gap-1.5">{tl("Página")}<NumInput className="w-16 rounded-md border border-[#D8CBA8] px-1.5 py-1 text-sm text-center" value={pag} min={1} max={Math.max(1, total)} onChange={(e) => setPag(Number(e.target.value))} />{" "}{tl("de {0}", { 0: total })}</span>
              <button type="button" onClick={() => setPag((p) => Math.min(total, p + 1))} className="p-1.5 rounded-lg border border-[#D8CBA8] bg-white" aria-label={tl("próxima página")}><MdChevronRight /></button>
            </div>
            <input type="range" min={1} max={Math.max(1, total)} value={pag} onChange={(e) => setPag(Number(e.target.value))} aria-label={tl("página")} />
            {aviso?.ruins > 0 && <button type="button" onClick={() => setEtapa(4)} className="text-xs font-semibold rounded-lg bg-[#FDECEC] border border-[#E9A7A7] text-[#7a1f1f] px-3 py-1.5">{tl("⚠ O texto passa da borda em {0} página(s) — clique para corrigir", { 0: aviso.ruins })}</button>}
            <div ref={areaRef} className="w-full flex justify-center bg-[#EDE6D3] rounded-xl p-2 sm:p-3">
              {fundo ? (
                <div data-pagina className="relative bg-white shadow-lg select-none touch-none overflow-hidden" style={{ width: larg - 0, height: altura }}>
                  <img src={fundo.url} alt="" draggable={false} className="absolute inset-0 w-full h-full" style={{ opacity: opPdf / 100 }} />
                  {guias.x && <div className="absolute top-0 bottom-0 left-1/2 w-px bg-[#e11d74]" />}
                  {guias.y && <div className="absolute left-0 right-0 top-1/2 h-px bg-[#e11d74]" />}
                  {carimbos.map((k) => { const im = imgs[k.id]; if (!im) return null; const ativo = k.id === sel;
                    return (
                      <img key={k.id} src={im.url} alt="" draggable={false} onPointerDown={(e) => arrastar(e, k)} title={k.nome}
                        className={`absolute cursor-move ${ativo ? "outline outline-1 outline-dashed outline-[#24344D]" : ""}`}
                        style={{ left: k.fx * larg + im.ox, top: k.fy * altura + im.oy, width: im.w, height: im.h, opacity: (k.opac / 100) * (im.fantasma ? 0.35 : 1), outlineOffset: -1 }} />
                    ); })}
                  {/* stickers: camada do tamanho real da página (mm), reduzida para caber na prévia */}
                  <div style={{ position: "absolute", left: 0, top: 0, width: `${wMm}mm`, height: `${hMm}mm`, pointerEvents: "none", transformOrigin: "0 0", transform: `scale(${larg / (wMm * 3.7795)})` }}>
                    <StickerLayer pagina={`num-${pag - 1}`} fundoPassa />
                  </div>
                </div>
              ) : <div className="py-24 text-sm text-[#6B6458]">{tl("Carregando página…")}</div>}
            </div>
            <p className="text-[11px] text-center text-[#6B6458]">{tl("Arraste o texto para posicionar. Linha rosa = centro da página. {0}", { 0: c && indiceNaSequencia(c, pag, total) < 0 ? "Este carimbo não aparece nesta página (aparece esmaecido só para posicionar)." : "" })}</p>
          </div>
        </div>
      )}
    </div>
  );
}
void CARIMBO_BASE;
