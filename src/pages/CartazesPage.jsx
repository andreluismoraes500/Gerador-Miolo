// Cartazes de supermercado: modelos prontos, foto do produto, logo, cores e layout ajustáveis.
import NumInput from "../components/ui/NumInput";
import { useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { MdContentCopy, MdDeleteOutline, MdAdd, MdPrint, MdUploadFile } from "react-icons/md";
import Cartaz from "../components/cartaz/Cartaz";
import EditorCamadas from "../components/camadas/Camadas";
import { camadasIniciais, CAMPOS_CZ, cartazCfg, FONTES_CZ, FORMATOS_CZ, itemNovo, LAYOUTS_CZ, MODELOS_CZ, PADROES_CZ } from "../lib/cartaz";
import { encaixar } from "../lib/calendario";
import { PAPEIS } from "../lib/cartaoVisita";
import { lerImagem } from "../lib/lerImagem";
import BotaoPadrao from "../components/BotaoPadrao";
import Painel from "../components/ui/Painel";
import { Fluxo } from "../components/ui/Etapa";
import Faixa from "../components/ui/Faixa";
import { baixarPdfLeveFolhas, comAviso } from "../lib/pdfDaTela";
import BarraEditor, { useAbaMobile } from "../components/ui/BarraEditor";
import { useHistorico } from "../lib/historico";
import { temImagem } from "../lib/projetos";
import OpcoesFonte from "../components/ui/OpcoesFonte";
import { combinar, ordemNatural } from "../lib/fotosCartaz";
import { csvParaCartazes, MODELO_CSV, lerArquivoTexto } from "../lib/csvCartaz";
import { tl } from "../i18n";

const MM = 3.7795;
const entrada = "w-full rounded-lg border border-[#D8CBA8] bg-white px-2 py-1.5 text-sm";
const Campo = ({ rotulo, children }) => (<div className="flex flex-col gap-1 text-xs text-[#24344D]"><span className="font-semibold">{rotulo}</span>{children}</div>);
const Cor = ({ rotulo, valor, onChange }) => (<label className="flex items-center gap-2 text-xs text-[#24344D]"><input type="color" value={valor} onChange={(e) => onChange(e.target.value)} className="h-7 w-10 rounded" />{rotulo}</label>);
const MOSAICOS = { "1x1": tl("1 folha (normal)"), "2x1": tl("2 folhas lado a lado"), "1x2": tl("2 folhas, uma sobre a outra"), "3x1": tl("3 folhas lado a lado"), "1x3": tl("3 folhas, uma sobre a outra"), "2x2": tl("4 folhas (2 × 2)"), "3x2": tl("6 folhas (3 × 2)"), "2x3": tl("6 folhas (2 × 3)"), "3x3": tl("9 folhas (3 × 3)") };
const AMOSTRA = itemNovo({ nome: tl("ARROZ TIPO 1 5KG"), de: "29,90", por: "24,99", unid: "un" });

export default function CartazesPage() {
  const cfg = cartazCfg.useStore();
  const set = (p) => cartazCfg.set(p);
  const abas = useAbaMobile();
  const hist = useHistorico(cartazCfg);
  const [fotos, setFotos] = useState({});
  const [logo, setLogo] = useState(null);
  const [selId, setSelId] = useState(cfg.itens[0]?.id);
  const fotoInp = useRef(null), logoInp = useRef(null), csvInp = useRef(null);
  const [pool, setPool] = useState([]); // todas as fotos enviadas em lote: { id, nome, src }
  const lote = useRef(null);
  const [slot, setSlot] = useState(null);
  const [editando, setEditando] = useState(false);
  const [colar, setColar] = useState(false);
  const [texto, setTexto] = useState("");
  const [substituir, setSubstituir] = useState(true);

  const itens = cfg.itens;
  const item = itens.find((i) => i.id === selId) || itens[0];
  const setItem = (p) => set({ itens: itens.map((i) => (i.id === item.id ? { ...i, ...p } : i)) });
  const novo = () => { const n = itemNovo({ nome: tl("NOVO PRODUTO"), por: "" }); set({ itens: [...itens, n] }); setSelId(n.id); };
  const duplicar = () => { const n = { ...item, id: itemNovo().id }; set({ itens: [...itens, n] }); setFotos((o) => (o[item.id] ? { ...o, [n.id]: o[item.id] } : o)); setSelId(n.id); };
  const remover = () => { if (itens.length < 2) { toast.error(tl("Mantenha pelo menos um cartaz.")); return; } const r = itens.filter((i) => i.id !== item.id); set({ itens: r }); setSelId(r[0].id); };
  const aplicarModelo = (m) => { const { id, nome, ...estilo } = m; void nome; set({ ...estilo, modelo: id }); };

  // mosaico: um cartaz grande dividido em várias folhas (cola com durex)
  const [mc, mr] = (cfg.mosaico || "1x1").split("x").map(Number);
  const mos = mc * mr > 1;
  const P = PAPEIS[cfg.papel] || PAPEIS.a4;
  const [Sw, Sh] = cfg.orient === "paisagem" ? [Math.max(P.w, P.h), Math.min(P.w, P.h)] : [Math.min(P.w, P.h), Math.max(P.w, P.h)];
  const col = Math.max(0, Number(cfg.colagem) || 0);
  const aw = Sw - 2 * col, ah = Sh - 2 * col;
  const [fw, fh] = useMemo(() => {
    if (mos) return [aw * mc, ah * mr];
    const [, w, h] = FORMATOS_CZ[cfg.formato];
    return cfg.orient === "paisagem" ? [h, w] : [w, h];
  }, [cfg.formato, cfg.orient, mos, aw, ah, mc, mr]);

  // folhas de impressão: cada cartaz × cópias, encaixados no papel escolhido
  const todos = useMemo(() => itens.flatMap((i) => Array.from({ length: Math.max(1, Number(i.copias) || 1) }, () => i)), [itens]);
  const igual = !mos && ((fw === P.w && fh === P.h) || (fw === P.h && fh === P.w));
  const N = useMemo(() => (mos ? { W: Sw, H: Sh, porFolha: 1, pos: [{ x: 0, y: 0 }] } : encaixar(cfg.papel, fw, fh, igual ? 0 : cfg.margem, igual ? 0 : cfg.espaco)), [mos, Sw, Sh, cfg.papel, fw, fh, igual, cfg.margem, cfg.espaco]);
  const semMargem = useMemo(() => (igual || mos ? 0 : encaixar(cfg.papel, fw, fh, 0, 0).porFolha), [cfg.papel, fw, fh, igual, mos]);
  const folhas = useMemo(() => {
    if (!N.porFolha) return [];
    if (mos) return todos.flatMap((it) => Array.from({ length: mc * mr }, (_, t) => ({ it, c: t % mc, r: Math.floor(t / mc), n: t + 1 })));
    const f = [];
    for (let i = 0; i < todos.length; i += N.porFolha) f.push(todos.slice(i, i + N.porFolha));
    return f;
  }, [N, todos, mos, mc, mr]);

  const enviarFoto = async (f) => { if (!f) return; try { const s = await lerImagem(f, 1400); setFotos((o) => ({ ...o, [item.id]: s })); toast.success(tl("Imagem carregada.")); } catch { toast.error(tl("Não foi possível ler a imagem.")); } };
  const idFotoDe = (itId) => pool.find((p) => p.src === fotos[itId])?.id || "";
  const enviarLote = async (arquivos) => {
    const lista = Array.from(arquivos || []).filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp)$/i.test(f.name)).slice(0, 300);
    if (!lista.length) return;
    const tid = toast.loading(tl("Lendo {0} foto(s)…", { 0: lista.length }));
    const novas = [];
    for (const f of lista.sort(ordemNatural.bind(null))) {
      try { novas.push({ id: Math.random().toString(36).slice(2, 10), nome: f.name, src: await lerImagem(f, 1400) }); } catch { /* ignora a foto ilegível */ }
    }
    const comb = combinar(novas, itens, (id) => !!fotos[id]);
    const porId = Object.fromEntries(novas.map((n) => [n.id, n]));
    setPool((p) => [...p, ...novas]);
    setFotos((o) => { const n = { ...o }; Object.entries(comb).forEach(([it, f]) => { n[it] = porId[f].src; }); return n; });
    toast.dismiss(tid);
    toast.success(tl("{0} foto(s) enviada(s); {1} já encaixada(s) pelo nome.", { 0: novas.length, 1: Object.keys(comb).length }));
  };
  const atribuir = (itId, fotoId) => setFotos((o) => { const n = { ...o }; const f = pool.find((p) => p.id === fotoId); if (f) n[itId] = f.src; else delete n[itId]; return n; });
  const distribuir = () => {
    const usadas = new Set(Object.values(fotos));
    const livres = pool.filter((p) => !usadas.has(p.src)).sort(ordemNatural);
    const sem = itens.filter((i) => !fotos[i.id]);
    if (!livres.length || !sem.length) { toast.error(tl("Não há fotos livres ou cartazes sem foto.")); return; }
    setFotos((o) => { const n = { ...o }; sem.forEach((it, k) => { if (livres[k]) n[it.id] = livres[k].src; }); return n; });
    toast.success(tl("{0} foto(s) distribuída(s) na ordem.", { 0: Math.min(livres.length, sem.length) }));
  };
  const removerTodas = () => {
    if (!window.confirm(tl("Remover todas as fotos dos cartazes e as enviadas em lote?"))) return;
    setFotos({}); setPool([]); toast.success(tl("Fotos removidas."));
  };
  const aplicarAjusteTodos = () => { set({ itens: itens.map((i) => ({ ...i, fotoModo: item.fotoModo, fotoZoom: item.fotoZoom, fotoX: item.fotoX, fotoY: item.fotoY })) }); toast.success(tl("Ajuste da foto aplicado a todos os cartazes.")); };
  const enviarLogo = async (f) => { if (!f) return; try { setLogo(await lerImagem(f, 700)); toast.success(tl("Logo carregado.")); } catch { toast.error(tl("Não foi possível ler o logo.")); } };
  const importar = (txt) => {
    const { itens: novos, ignoradas } = csvParaCartazes(txt);
    if (!novos.length) { toast.error(tl("Não encontrei produtos. Use uma linha por produto, com o nome na primeira coluna.")); return; }
    const lista = substituir ? novos : [...itens, ...novos];
    set({ itens: lista }); setSelId(novos[0].id);
    const base = substituir ? {} : fotos;
    const comb = pool.length ? combinar(pool, novos, () => false) : {};
    setFotos({ ...base, ...Object.fromEntries(Object.entries(comb).map(([it, fid]) => [it, pool.find((p) => p.id === fid).src])) });
    toast.success(tl("{0} cartaz(es) importado(s).", { 0: novos.length }) + (ignoradas ? " " + tl("{0} linha(s) ignorada(s).", { 0: ignoradas }) : ""));
    setColar(false); setTexto("");
  };
  const lerCsv = async (f) => { if (!f) return; try { importar(await lerArquivoTexto(f)); } catch { toast.error(tl("Não foi possível ler o arquivo.")); } };
  const baixarModelo = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\uFEFF" + MODELO_CSV()], { type: "text/csv;charset=utf-8" })); a.download = "cartazes-modelo.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  const imprimir = () => { if (!folhas.length) { toast.error(tl("O cartaz não cabe nesse papel.")); return; } window.print(); };
  const escala = Math.min(1, 560 / (fw * MM), 640 / (fh * MM));

  const folha = (fl, i) => (mos ? (
    <div key={i} className="cz-folha" style={{ position: "relative", width: `${Sw}mm`, height: `${Sh}mm`, background: "#fff", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: `${col}mm`, top: `${col}mm`, width: `${aw}mm`, height: `${ah}mm`, overflow: "hidden", outline: cfg.guias && col > 0 ? "0.1mm dashed #999" : "none", outlineOffset: "0" }}>
        <div style={{ position: "absolute", left: `${-fl.c * aw}mm`, top: `${-fl.r * ah}mm` }}>
          <Cartaz cfg={cfg} item={fl.it} foto={fotos[fl.it.id]} logo={logo} w={fw} h={fh} />
        </div>
      </div>
      {col >= 3.5 && cfg.guias && <div style={{ position: "absolute", left: `${col}mm`, top: "0.6mm", fontSize: "2.4mm", lineHeight: 1.2, color: "#777", fontFamily: "Arial, sans-serif" }}>{tl("Folha {0} de {1} · linha {2}, coluna {3} · cole sobrepondo a borda", { 0: fl.n, 1: mc * mr, 2: fl.r + 1, 3: fl.c + 1 })}</div>}
    </div>
  ) : (
    <div key={i} className="cz-folha" style={{ position: "relative", width: `${N.W}mm`, height: `${N.H}mm`, background: "#fff", overflow: "hidden" }}>
      {fl.map((it, k) => N.pos[k] && (
        <div key={k} style={{ position: "absolute", left: `${N.pos[k].x}mm`, top: `${N.pos[k].y}mm`, outline: cfg.guias && !igual ? "0.1mm dashed #888" : "none" }}>
          <Cartaz cfg={cfg} item={it} foto={fotos[it.id]} logo={logo} w={fw} h={fh} />
        </div>))}
    </div>
  ));

  const adaptador = {
    nome: tl("Cartazes"),
    imgs: () => ({ fotos, logo, pool }),
    aplicarImgs: (i) => { setFotos(i?.fotos || {}); setLogo(i?.logo || null); setPool(i?.pool || []); },
    vazio: () => !temImagem(fotos) && !logo && !pool.length,
    ler: () => ({ cfg: cartazCfg.get(), imgs: { fotos, logo, pool }, stk: [] }),
    aplicar: (pr) => { setFotos(pr.imgs?.fotos || {}); setLogo(pr.imgs?.logo || null); setPool(pr.imgs?.pool || []); setSelId(pr.cfg.itens?.[0]?.id); cartazCfg.set(pr.cfg); },
  };

  return (
    <div className="cz-raiz mx-auto max-w-7xl px-4 pt-6 pb-28">
      <style>{`
        .cz-print { display: none; }
        @media print {
          @page { size: ${N.W}mm ${N.H}mm; margin: 0; }
          html, body { width: ${N.W}mm !important; height: auto !important; }
          .cz-raiz { padding: 0 !important; margin: 0 !important; max-width: none !important; }
          .cz-tela, .cz-ph { display: none !important; }
          .cz-print { display: block !important; }
          .cz-print .cz-folha { break-after: page; page-break-after: always; }
          .cz-print .cz-folha:last-child { break-after: auto; page-break-after: auto; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>
      <input ref={fotoInp} type="file" accept="image/*" hidden onChange={(e) => { enviarFoto(e.target.files[0]); e.target.value = ""; }} />
      <input ref={lote} type="file" accept="image/*,.jpg,.jpeg,.png,.webp" multiple hidden onChange={(e) => { enviarLote(e.target.files); e.target.value = ""; }} />
      <input ref={csvInp} type="file" accept=".csv,.txt,text/csv,text/plain" hidden onChange={(e) => { lerCsv(e.target.files[0]); e.target.value = ""; }} />
      <input ref={logoInp} type="file" accept="image/*" hidden onChange={(e) => { enviarLogo(e.target.files[0]); e.target.value = ""; }} />

      <div className="cz-tela grid gap-5 lg:grid-cols-[400px_minmax(0,1fr)]">
        <BarraEditor tipo="cartazes" abas={abas} historico={hist} onImprimir={imprimir} onPdfLeve={comAviso((prog) => baixarPdfLeveFolhas({ raiz: ".cz-print", folhas: ".cz-folha", nome: "cartazes", aoProgresso: prog }))} rotuloImprimir={tl(folhas.length === 1 ? "Imprimir · {0} folha" : "Imprimir · {0} folhas", { 0: folhas.length })} adaptador={adaptador} aoRestaurar={() => {}} />
        <Fluxo cls={`flex flex-col gap-4 min-w-0 ${abas.clsEditar}`}>
          <Painel titulo={tl("🎨 Modelos prontos")}>
            <div className="grid grid-cols-3 gap-2">
              {MODELOS_CZ.map((m) => (
                <button key={m.id} type="button" onClick={() => aplicarModelo(m)} className={`rounded-lg overflow-hidden border-2 text-left bg-white ${cfg.modelo === m.id ? "border-[#8B1D2C]" : "border-[#E8DFC8]"}`}>
                  <div style={{ zoom: 0.26, pointerEvents: "none" }}><Cartaz cfg={{ ...cfg, ...m, camadas: [], livre: false, mostrarLogo: false, mercado: tl("SEU MERCADO") }} item={AMOSTRA} foto={null} logo={null} w={210} h={297} /></div>
                  <div className="px-1.5 py-1 text-[11px] font-semibold text-[#24344D] truncate">{m.nome}</div>
                </button>))}
            </div>
          </Painel>

          <Painel titulo={tl("🛒 Cartazes")}>
            {itens.length > 14 ? (
              <select className={entrada} value={item.id} onChange={(e) => setSelId(e.target.value)} aria-label={tl("Cartaz")}>{itens.map((i, k) => <option key={i.id} value={i.id}>{k + 1}. {i.nome}</option>)}</select>
            ) : (
              <div className="flex flex-wrap gap-1.5">
              {itens.map((i, k) => <button key={i.id} type="button" onClick={() => setSelId(i.id)} className={`px-2.5 py-1 rounded-lg text-xs border ${i.id === item.id ? "bg-[#24344D] text-white border-[#24344D]" : "bg-white border-[#D8CBA8]"}`}>{k + 1}. {i.nome.slice(0, 14)}</button>)}
            </div>
            )}
            <div className="flex gap-2">
              <button type="button" onClick={novo} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#24344D] text-white text-xs font-semibold"><MdAdd size={15} />{" "}{tl("Novo")}</button>
              <button type="button" onClick={duplicar} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D8CBA8] text-xs"><MdContentCopy size={14} />{" "}{tl("Duplicar")}</button>
              <button type="button" onClick={remover} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D8CBA8] text-xs"><MdDeleteOutline size={15} />{" "}{tl("Excluir")}</button>
            </div>
            <div className="rounded-xl border border-dashed border-[#D8CBA8] bg-[#FBF8F1] p-3 flex flex-col gap-2">
              <div className="text-xs font-semibold text-[#24344D]">{tl("📋 Muitos produtos de uma vez (CSV / Excel)")}</div>
              <p className="text-[11px] text-[#6B6458] leading-relaxed">{tl("Monte a lista no Excel ou Google Planilhas, salve como CSV e envie aqui. Colunas: nome, descrição, de, por, unidade, selo, obs, cópias (só o nome é obrigatório). Cada linha vira um cartaz.")}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => csvInp.current?.click()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#24344D] text-white text-xs font-semibold"><MdUploadFile size={15} />{" "}{tl("Enviar CSV")}</button>
                <button type="button" onClick={() => setColar((v) => !v)} className="px-3 py-1.5 rounded-lg border border-[#D8CBA8] bg-white text-xs">{tl("Colar lista")}</button>
                <button type="button" onClick={baixarModelo} className="px-3 py-1.5 rounded-lg border border-[#D8CBA8] bg-white text-xs">{tl("Baixar modelo .csv")}</button>
              </div>
              <label className="flex gap-2 items-center text-xs"><input type="checkbox" checked={substituir} onChange={(e) => setSubstituir(e.target.checked)} />{tl("Substituir os cartazes atuais (desmarque para adicionar ao final)")}</label>
              {colar && (
                <>
                  <textarea className={`${entrada} font-mono`} rows={6} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={"ARROZ 5KG;;29,90;24,99;un\nFEIJÃO 1KG;;;6,99;kg"} />
                  <button type="button" onClick={() => importar(texto)} className="self-start px-3 py-1.5 rounded-lg bg-[#8B1D2C] text-white text-xs font-semibold">{tl("Criar cartazes da lista")}</button>
                </>
              )}
            </div>
            <Campo rotulo={tl("Nome do produto")}><input className={entrada} value={item.nome} onChange={(e) => setItem({ nome: e.target.value })} /></Campo>
            <Campo rotulo={tl("Descrição (opcional)")}><input className={entrada} value={item.desc} onChange={(e) => setItem({ desc: e.target.value })} /></Campo>
            <div className="grid grid-cols-3 gap-3">
              <Campo rotulo={tl("De R$ (opcional)")}><input className={entrada} inputMode="decimal" value={item.de} onChange={(e) => setItem({ de: e.target.value })} /></Campo>
              <Campo rotulo={tl("Por R$")}><input className={entrada} inputMode="decimal" value={item.por} onChange={(e) => setItem({ por: e.target.value })} /></Campo>
              <Campo rotulo={tl("Unidade")}><input className={entrada} list="un-cz" value={item.unid} onChange={(e) => setItem({ unid: e.target.value })} /><datalist id="un-cz">{["kg", "un", "cada", "pacote", "100g", "litro", "dúzia", "bandeja", "caixa"].map((u) => <option key={u} value={u} />)}</datalist></Campo>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo={tl("Selo (vazio = padrão do modelo)")}><input className={entrada} value={item.selo} placeholder={cfg.seloPadrao} onChange={(e) => setItem({ selo: e.target.value })} /></Campo>
              <Campo rotulo={tl("Cópias")}><NumInput min={1} max={500} className={entrada} value={item.copias} onChange={(e) => setItem({ copias: Math.max(1, Number(e.target.value) || 1) })} /></Campo>
            </div>
            <Campo rotulo={tl("Observação (rodapé)")}><input className={entrada} value={item.obs} onChange={(e) => setItem({ obs: e.target.value })} /></Campo>
            <div className="flex flex-wrap gap-2 items-center">
              <button type="button" onClick={() => fotoInp.current?.click()} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#24344D] text-white text-xs font-semibold"><MdUploadFile size={16} />{" "}{tl("Foto do produto")}</button>
              {fotos[item.id] && <button type="button" onClick={() => setFotos((o) => { const n = { ...o }; delete n[item.id]; return n; })} className="px-3 py-2 rounded-xl border border-[#D8CBA8] text-xs">{tl("Remover foto")}</button>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo={tl("Ajuste da foto")}><select className={entrada} value={item.fotoModo} onChange={(e) => setItem({ fotoModo: e.target.value })}><option value="caber">{tl("Caber inteira")}</option><option value="preencher">{tl("Preencher o quadro")}</option></select></Campo>
              <Faixa rotulo={tl("Zoom")} valor={item.fotoZoom} min={0.2} max={2.5} step={0.05} un="×" onChange={(v) => setItem({ fotoZoom: v })} />
              <Faixa rotulo={tl("Foto ↔")} valor={item.fotoX} min={-100} max={100} onChange={(v) => setItem({ fotoX: v })} />
              <Faixa rotulo={tl("Foto ↕")} valor={item.fotoY} min={-100} max={100} onChange={(v) => setItem({ fotoY: v })} />
            </div>
          </Painel>

          <Painel titulo={tl("📷 Fotos dos produtos")}>
            <p className="text-[11px] text-[#6B6458] leading-relaxed">{tl("Envie todas as fotos de uma vez (selecione vários arquivos). Se o nome do arquivo lembrar o produto (arroz.jpg, feijao-1kg.png) ou for o número do cartaz (3.jpg), a foto já entra sozinha. As que sobrarem você encaixa aqui na lista.")}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => lote.current?.click()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#24344D] text-white text-xs font-semibold"><MdUploadFile size={15} />{" "}{tl("Enviar várias fotos")}</button>
              <button type="button" onClick={distribuir} disabled={!pool.length} className="px-3 py-1.5 rounded-lg border border-[#D8CBA8] bg-white text-xs disabled:opacity-40">{tl("Distribuir as sobras na ordem")}</button>
              <button type="button" onClick={removerTodas} disabled={!pool.length && !itens.some((i) => fotos[i.id])} className="px-3 py-1.5 rounded-lg border border-[#E9A7A7] bg-white text-[#8B2E3F] text-xs disabled:opacity-40">{tl("Remover todas as fotos")}</button>
              <button type="button" onClick={aplicarAjusteTodos} className="px-3 py-1.5 rounded-lg border border-[#D8CBA8] bg-white text-xs" title={tl("Copia o ajuste (caber/preencher, zoom e posição) do cartaz selecionado para todos")}>{tl("Aplicar o ajuste do cartaz atual a todos")}</button>
            </div>
            <div className="text-xs text-[#24344D]">{tl("{0} de {1} cartazes com foto", { 0: itens.filter((i) => fotos[i.id]).length, 1: itens.length })}{pool.length ? " · " + tl("{0} foto(s) enviada(s)", { 0: pool.length }) : ""}</div>
            <div className="flex flex-col gap-1 max-h-72 overflow-auto rounded-lg border border-[#E8DFC8] bg-white p-1.5">
              {itens.map((i, k) => (
                <div key={i.id} className={`flex items-center gap-2 rounded-md p-1 ${i.id === item.id ? "ring-1 ring-[#8B1D2C] bg-[#8B1D2C]/15" : ""}`}>
                  <button type="button" onClick={() => setSelId(i.id)} className="w-10 h-10 shrink-0 rounded border border-[#D8CBA8] bg-[#F7F2E4] overflow-hidden flex items-center justify-center text-[10px] text-[#8B6A1F]" aria-label={tl("Selecionar cartaz")}>
                    {fotos[i.id] ? <img src={fotos[i.id]} alt="" className="w-full h-full object-cover" /> : "—"}
                  </button>
                  <button type="button" onClick={() => setSelId(i.id)} className="flex-1 min-w-0 text-left text-xs text-[#24344D] truncate">{k + 1}. {i.nome}</button>
                  {fotos[i.id] && <button type="button" onClick={() => atribuir(i.id, "")} className="shrink-0 w-7 h-7 rounded border border-[#D8CBA8] bg-white text-[#8B2E3F] text-sm leading-none" title={tl("Remover a foto deste cartaz")} aria-label={tl("Remover a foto deste cartaz")}>✕</button>}
                  <select className="w-32 rounded border border-[#D8CBA8] bg-white text-[11px] px-1 py-1" value={idFotoDe(i.id)} onChange={(e) => atribuir(i.id, e.target.value)} aria-label={tl("Foto do cartaz")}>
                    <option value="">{fotos[i.id] && !idFotoDe(i.id) ? tl("(foto individual)") : tl("sem foto")}</option>
                    {pool.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
                  </select>
                </div>))}
            </div>
            {pool.some((p) => !Object.values(fotos).includes(p.src)) && (
              <div className="flex flex-col gap-1">
                <div className="text-xs font-semibold text-[#24344D]">{tl("Fotos sem cartaz")}</div>
                <div className="flex flex-wrap gap-1.5">
                  {pool.filter((p) => !Object.values(fotos).includes(p.src)).map((p) => (
                    <label key={p.id} className="w-20 flex flex-col gap-0.5 text-[10px] text-[#6B6458]">
                      <img src={p.src} alt="" className="w-20 h-16 object-cover rounded border border-[#D8CBA8]" />
                      <span className="truncate" title={p.nome}>{p.nome}</span>
                      <select className="rounded border border-[#D8CBA8] bg-white px-0.5 py-0.5" value="" onChange={(e) => e.target.value && atribuir(e.target.value, p.id)}>
                        <option value="">{tl("colocar em…")}</option>
                        {itens.map((i, k) => <option key={i.id} value={i.id}>{k + 1}. {i.nome}</option>)}
                      </select>
                    </label>))}
                </div>
              </div>
            )}
          </Painel>

          <Painel titulo={tl("🏪 Mercado")}>
            <Campo rotulo={tl("Nome do mercado")}><input className={entrada} value={cfg.mercado} onChange={(e) => set({ mercado: e.target.value })} /></Campo>
            <div className="flex flex-wrap gap-2 items-center">
              <button type="button" onClick={() => logoInp.current?.click()} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#24344D] text-white text-xs font-semibold"><MdUploadFile size={16} />{" "}{tl("Logo do mercado")}</button>
              {logo && <button type="button" onClick={() => setLogo(null)} className="px-3 py-2 rounded-xl border border-[#D8CBA8] text-xs">{tl("Remover")}</button>}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
              <label className="flex gap-2 items-center"><input type="checkbox" checked={cfg.mostrarLogo} onChange={(e) => set({ mostrarLogo: e.target.checked })} />{tl("Mostrar logo")}</label>
              <label className="flex gap-2 items-center"><input type="checkbox" checked={cfg.mostrarSelo} onChange={(e) => set({ mostrarSelo: e.target.checked })} />{tl("Mostrar selo")}</label>
              <label className="flex gap-2 items-center"><input type="checkbox" checked={cfg.borda} onChange={(e) => set({ borda: e.target.checked })} />{tl("Moldura")}</label>
            </div>
          </Painel>

          <Painel titulo={tl("🎛️ Layout e cores")}>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo={tl("Layout")}><select className={entrada} value={cfg.layout} onChange={(e) => set({ layout: e.target.value })}>{Object.entries(LAYOUTS_CZ).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo>
              <Campo rotulo={tl("Fundo")}><select className={entrada} value={cfg.padrao} onChange={(e) => set({ padrao: e.target.value })}>{Object.entries(PADROES_CZ).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo>
              <Campo rotulo={tl("Fonte do nome")}><select className={entrada} value={cfg.fonteNome} onChange={(e) => set({ fonteNome: e.target.value })}><OpcoesFonte lista={FONTES_CZ} /></select></Campo>
              <Campo rotulo={tl("Fonte do preço")}><select className={entrada} value={cfg.fontePreco} onChange={(e) => set({ fontePreco: e.target.value })}><OpcoesFonte lista={FONTES_CZ} /></select></Campo>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Cor rotulo={tl("Fundo")} valor={cfg.fundo} onChange={(v) => set({ fundo: v })} />
              <Cor rotulo={tl("Textos")} valor={cfg.texto} onChange={(v) => set({ texto: v })} />
              <Cor rotulo={tl("Moldura")} valor={cfg.destaque} onChange={(v) => set({ destaque: v })} />
              <Cor rotulo={tl("Caixa do preço")} valor={cfg.precoBg} onChange={(v) => set({ precoBg: v })} />
              <Cor rotulo={tl("Números do preço")} valor={cfg.precoTxt} onChange={(v) => set({ precoTxt: v })} />
              <Cor rotulo={tl("Selo")} valor={cfg.seloBg} onChange={(v) => set({ seloBg: v })} />
              <Cor rotulo={tl("Texto do selo")} valor={cfg.seloTxt} onChange={(v) => set({ seloTxt: v })} />
            </div>
          </Painel>
          <Painel titulo={tl("✏️ Montar do seu jeito")}>
            <div className="flex flex-col gap-2 text-xs text-[#24344D]">
              <label className="flex gap-2 items-start"><input type="radio" name="czmodo" checked={!cfg.livre} onChange={() => set({ livre: false })} /><span><b>{tl("Modelo pronto")}</b> · {tl("e, se quiser, itens extras por cima")}</span></label>
              <label className="flex gap-2 items-start"><input type="radio" name="czmodo" checked={!!cfg.livre} onChange={() => { set({ livre: true }); if (!(cfg.camadas || []).length) set({ camadas: camadasIniciais(fw, fh, cfg) }); }} /><span><b>{tl("Cartaz em branco")}</b> · {tl("eu monto tudo: textos, foto, preço, formas e imagens")}</span></label>
              {cfg.livre && <button type="button" className="self-start px-3 py-1.5 rounded-lg border border-[#D8CBA8] bg-white text-xs" onClick={() => { if (!(cfg.camadas || []).length || window.confirm(tl("Substituir os itens atuais pelo layout inicial?"))) set({ camadas: camadasIniciais(fw, fh, cfg) }); }}>{tl("Inserir layout inicial (nome, foto e preço)")}</button>}
            </div>
            <EditorCamadas slot={slot} zoom={escala} onMontado={setEditando} camadas={cfg.camadas || []} onChange={(l) => set({ camadas: l })} w={fw} h={fh} campos={CAMPOS_CZ()} temFoto fonteIni={cfg.fonteNome} corIni={cfg.texto}
              ajuda={tl("Os itens valem para todos os cartazes da lista: os campos entre chaves, como {0} e {1}, mudam de produto para produto.", { 0: "{nome}", 1: "{por}" })}
              render={(ed) => <Cartaz cfg={cfg} item={item} foto={fotos[item.id]} logo={logo} w={fw} h={fh} ed={ed} />} />
          </Painel>
        </Fluxo>

        <div className={`pre-fixa flex flex-col gap-4 min-w-0 ${abas.clsVer}`}>
          <Painel titulo={tl("📄 Papel e impressão")}>
            <BotaoPadrao onClick={() => { cartazCfg.resetar(["formato", "orient", "papel", "margem", "espaco", "guias"]); setItem({ fotoModo: "caber", fotoZoom: 1, fotoX: 0, fotoY: 0 }); toast.success(tl("Medidas padrão restauradas")); }} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Campo rotulo={tl("Dividir o cartaz em")}><select className={entrada} value={cfg.mosaico || "1x1"} onChange={(e) => set({ mosaico: e.target.value })}>{Object.entries(MOSAICOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Campo>
              {!mos && <Campo rotulo={tl("Tamanho do cartaz")}><select className={entrada} value={cfg.formato} onChange={(e) => set({ formato: e.target.value })}>{Object.entries(FORMATOS_CZ).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}</select></Campo>}
              <Campo rotulo={mos ? tl("Posição das folhas") : tl("Posição")}><select className={entrada} value={cfg.orient} onChange={(e) => set({ orient: e.target.value })}><option value="retrato">{tl("Em pé")}</option><option value="paisagem">{tl("Deitado")}</option></select></Campo>
              <Campo rotulo={tl("Papel da impressora")}><select className={entrada} value={cfg.papel} onChange={(e) => set({ papel: e.target.value })}>{Object.entries(PAPEIS).map(([k, v]) => <option key={k} value={k}>{v.nome}</option>)}</select></Campo>
              {mos && <Campo rotulo={tl("Margem da folha (mm)")}><NumInput min={0} max={30} className={entrada} value={cfg.colagem} onChange={(e) => set({ colagem: Math.max(0, Math.min(30, Number(e.target.value) || 0)) })} /></Campo>}
              {!igual && !mos && <Campo rotulo={tl("Margem (mm)")}><NumInput min={0} className={entrada} value={cfg.margem} onChange={(e) => set({ margem: Math.max(0, Number(e.target.value) || 0) })} /></Campo>}
              {!igual && !mos && <Campo rotulo={tl("Espaço (mm)")}><NumInput min={0} className={entrada} value={cfg.espaco} onChange={(e) => set({ espaco: Math.max(0, Number(e.target.value) || 0) })} /></Campo>}
              {(!igual || mos) && <label className="flex gap-2 items-center text-xs mt-5"><input type="checkbox" checked={cfg.guias} onChange={(e) => set({ guias: e.target.checked })} />{tl("Guias de corte")}</label>}
            </div>
            {mos && <div className="text-xs text-[#24344D] bg-[#FBF4E0] border border-[#DEC98B] rounded-lg px-3 py-2 leading-relaxed">{tl("Cartaz final: {0} × {1} mm, impresso em {2} folhas {3}. Imprima, recorte a margem branca de um lado de cada folha e cole com durex sobrepondo as bordas, seguindo a numeração.", { 0: Math.round(fw), 1: Math.round(fh), 2: mc * mr, 3: P.nome })}</div>}
            <div className="text-xs text-[#24344D]">{N.porFolha ? <><b>{todos.length}</b> {todos.length === 1 ? tl("cartaz") : tl("cartazes")} · {mos ? <b>{tl("{0} folhas por cartaz", { 0: mc * mr })}</b> : <b>{tl("{0} por folha", { 0: N.porFolha })}</b>} → <b>{folhas.length}</b> {folhas.length === 1 ? tl("folha") : tl("folhas")}.{semMargem > N.porFolha ? tl(" Dica: com margem e espaço 0, cabem {0} por folha.", { 0: semMargem }) : ""}</> : <span className="text-red-700">{tl("Esse cartaz não cabe nesse papel.")}</span>}</div>
          </Painel>
          <Painel titulo={tl("👀 Pré-visualização")} cls="pre-fixa">
            <div className="overflow-auto rounded-lg bg-[#ddd] p-3 flex justify-center"><div ref={setSlot} style={{ display: editando ? "block" : "none" }} /><div style={{ zoom: escala, width: "fit-content", boxShadow: "0 4px 16px #0004", display: editando ? "none" : "block" }}><div style={{ position: "relative" }}><Cartaz cfg={cfg} item={item} foto={fotos[item.id]} logo={logo} w={fw} h={fh} />{mos && Array.from({ length: mc * mr }, (_, t) => (<div key={t} style={{ position: "absolute", left: `${(t % mc) * aw}mm`, top: `${Math.floor(t / mc) * ah}mm`, width: `${aw}mm`, height: `${ah}mm`, outline: "0.4mm dashed rgba(0,0,0,.55)", outlineOffset: "-0.2mm", pointerEvents: "none", display: "flex", alignItems: "flex-start", justifyContent: "flex-start" }}><span style={{ background: "rgba(0,0,0,.6)", color: "#fff", fontSize: "5mm", padding: "0.5mm 2mm", fontFamily: "Arial" }}>{t + 1}</span></div>))}</div></div></div>
          </Painel>
        </div>
      </div>
      <div className="cz-print">{folhas.map((f, i) => folha(f, i))}</div>
    </div>
  );
}
