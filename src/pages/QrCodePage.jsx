// Gerador de QR Code: escolha o tipo → preencha → personalize → baixe (PNG ou SVG).
import { useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { MdLink, MdTextFields, MdPhone, MdEmail, MdSms, MdBadge, MdWifi, MdPlace, MdDownload, MdUploadFile, MdWarningAmber, MdCheckCircle, MdDeleteOutline } from "react-icons/md";
import { FaWhatsapp, FaInstagram, FaPix } from "react-icons/fa6";
import Faixa from "../components/ui/Faixa";
import { lerImagem } from "../lib/lerImagem";
import { CAMPOS_QR, DADOS_PADRAO, TIPOS_QR, cnpjValido, mascaraCnpj, mascaraTel, montarConteudo } from "../lib/qrConteudo";
import { contraste, gerarQr, maisClaro, svgParaPng, svgParaUri } from "../lib/qrSvg";
import { tl } from "../i18n";

const ICONES = { url: MdLink, whatsapp: FaWhatsapp, contato: MdBadge, pix: FaPix, instagram: FaInstagram, telefone: MdPhone, email: MdEmail, sms: MdSms, wifi: MdWifi, local: MdPlace, texto: MdTextFields };
const entrada = "w-full rounded-lg border border-[#D8CBA8] bg-white px-2.5 py-2 text-sm text-[#24344D] placeholder:text-[#a79f8c]";

const ESTILO_BASE = { cor1: "#1f2937", cor2: "#ffffff", cor3: "#1f2937", gradiente: false, angulo: 45, transparente: false, modulo: "quadrado", olho: "quadrado", olhoProprio: false, corOlho: "#1f2937", margem: 2, correcao: "M", logoTam: 22, moldura: false, corMoldura: "#24344D", corTextoMold: "#ffffff", rotulo: "" };
const TEMAS = [
  { nome: tl("Clássico"), e: { cor1: "#111111", gradiente: false } },
  { nome: tl("Elegante"), e: { cor1: "#2b2118", cor3: "#a47c3e", gradiente: true, modulo: "arredondado", olho: "arredondado", cor2: "#fbf7f0" } },
  { nome: tl("Floral"), e: { cor1: "#9b3d5a", cor3: "#d98aa3", gradiente: true, modulo: "pontos", olho: "circulo", cor2: "#fff8f6" } },
  { nome: tl("Oceano"), e: { cor1: "#0b3d91", cor3: "#14b8c4", gradiente: true, modulo: "arredondado", olho: "arredondado", cor2: "#ffffff" } },
  { nome: tl("Natureza"), e: { cor1: "#14532d", cor3: "#4d7c0f", gradiente: true, modulo: "pontos", olho: "arredondado", cor2: "#f7fbf3" } },
  { nome: tl("Noite"), e: { cor1: "#ffffff", cor3: "#c7d2fe", gradiente: true, modulo: "pontos", olho: "circulo", cor2: "#111827" } },
];

const Bloco = ({ n, titulo, children }) => (
  <section className="rounded-xl border border-[#E8DFC8] bg-white p-3.5 flex flex-col gap-3">
    <h3 className="text-sm font-bold text-[#24344D] flex items-center gap-2"><span className="w-6 h-6 rounded-full bg-[#24344D] text-white text-xs grid place-items-center">{n}</span>{titulo}</h3>
    {children}
  </section>
);
const Rotulo = ({ children, dica }) => <label className="flex flex-col gap-1 text-xs font-semibold text-[#24344D]">{children}{dica}</label>;
const Opcoes = ({ valor, onChange, itens }) => (
  <div className="grid grid-flow-col auto-cols-fr rounded-lg border border-[#D8CBA8] overflow-hidden">
    {itens.map(([v, n]) => <button key={v} type="button" onClick={() => onChange(v)} className={`py-1.5 text-xs font-semibold ${valor === v ? "bg-[#24344D] text-white" : "bg-white text-[#24344D] hover:bg-[#f6f1e3]"}`}>{n}</button>)}
  </div>
);
const Cor = ({ rotulo, valor, onChange }) => (
  <label className="flex items-center gap-2 text-xs font-semibold text-[#24344D]">
    <input type="color" value={valor} onChange={(e) => onChange(e.target.value)} className="w-9 h-9 rounded-lg border border-[#D8CBA8] bg-white p-0.5" />{rotulo}
  </label>
);

export default function QrCodePage() {
  const [tipo, setTipo] = useState("url");
  const [dados, setDados] = useState({ ...DADOS_PADRAO, url: "www.seusite.com.br" });
  const [e, setE] = useState(ESTILO_BASE);
  const [logo, setLogo] = useState(null);
  const [lado, setLado] = useState(1200);
  const arq = useRef(null);
  const setD = (k, v) => setDados((d) => ({ ...d, [k]: v }));
  const setEst = (p) => setE((x) => ({ ...x, ...p }));

  const conteudo = useMemo(() => montarConteudo(tipo, dados), [tipo, dados]);
  const resultado = useMemo(() => {
    if (!conteudo) return { vazio: true };
    try { return gerarQr({ ...e, rotulo: e.rotulo.trim() }, conteudo, logo); } catch { return { erro: true }; }
  }, [conteudo, e, logo]);

  const fgs = e.gradiente ? [e.cor1, e.cor3] : [e.cor1];
  const bgRef = e.transparente ? "#ffffff" : e.cor2;
  const cMin = Math.min(...fgs.map((c) => contraste(c, bgRef)));
  const invertido = !e.transparente && maisClaro(e.cor1, e.cor2);
  const cnpjOk = cnpjValido(dados.cnpj);

  const enviarLogo = async (f) => { if (!f) return; try { setLogo(await lerImagem(f, 400)); } catch { toast.error(tl("Não foi possível ler a imagem.")); } };
  const baixar = (blob, nome) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const baixarPng = async () => { try { baixar(await svgParaPng(resultado.svg, resultado.w, resultado.h, lado), `qrcode-${tipo}.png`); toast.success(tl("PNG baixado.")); } catch { toast.error(tl("Não foi possível gerar o PNG.")); } };
  const baixarSvg = () => { baixar(new Blob([resultado.svg], { type: "image/svg+xml" }), `qrcode-${tipo}.svg`); toast.success(tl("SVG baixado.")); };

  const campo = (c) => {
    const v = dados[c.k] ?? "";
    if (c.tipo === "area") return <textarea rows={3} className={entrada} value={v} placeholder={c.ph} onChange={(x) => setD(c.k, x.target.value)} />;
    if (c.tipo === "sel") return <select className={entrada} value={v} onChange={(x) => setD(c.k, x.target.value)}>{c.ops.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>;
    const aoMudar = (x) => setD(c.k, c.tipo === "cnpj" ? mascaraCnpj(x.target.value) : c.tipo === "tel" ? mascaraTel(x.target.value) : x.target.value);
    return <input className={entrada} value={v} placeholder={c.ph} onChange={aoMudar} inputMode={c.tipo === "tel" || c.tipo === "cnpj" ? "numeric" : undefined} />;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-24 grid gap-4 lg:grid-cols-[430px_1fr] items-start">
      <div className="flex flex-col gap-3 order-2 lg:order-1">
        <Bloco n="1" titulo={tl("O que o QR Code vai fazer?")}>
          <div className="grid grid-cols-3 gap-2">
            {TIPOS_QR.map((t) => { const I = ICONES[t.id]; const ativo = t.id === tipo; return (
              <button key={t.id} type="button" onClick={() => setTipo(t.id)} title={t.dica} className={`rounded-xl border-2 px-1.5 py-2.5 flex flex-col items-center gap-1 text-[11px] font-bold leading-tight text-center transition ${ativo ? "border-[#24344D] bg-[#24344D] text-white shadow" : "border-[#E8DFC8] bg-white text-[#24344D] hover:border-[#24344D]/50"}`}>
                <I size={22} />{t.nome}
              </button>); })}
          </div>
          <p className="text-xs text-[#6B6458]">{TIPOS_QR.find((t) => t.id === tipo)?.dica}.</p>
        </Bloco>

        <Bloco n="2" titulo={tl("Preencha os dados")}>
          <div className="grid grid-cols-2 gap-2.5">
            {CAMPOS_QR[tipo].map((c) => {
              const largo = !c.curto && !["uf", "cep", "valor"].includes(c.k);
              const dica = c.tipo === "cnpj" && soNumeros14(dados.cnpj) ? (cnpjOk ? <span className="text-emerald-700 inline-flex items-center gap-1 font-medium"><MdCheckCircle />{" "}{tl("CNPJ válido")}</span> : <span className="text-amber-700 inline-flex items-center gap-1 font-medium"><MdWarningAmber />{" "}{tl("Confira o CNPJ (o QR é gerado mesmo assim)")}</span>) : null;
              return <div key={c.k} className={largo && !["cargo", "cnpj", "telefone", "pixCidade", "valor", "nome", "empresa", "email", "site"].includes(c.k) ? "col-span-2" : (["uf", "cep"].includes(c.k) ? "" : "col-span-2 sm:col-span-1")}><Rotulo dica={dica}>{c.rotulo}{campo(c)}</Rotulo></div>;
            })}
          </div>
          {tipo === "contato" && <p className="text-xs text-[#6B6458]">{tl("Ao escanear, o celular oferece")}{" "}<b>{tl("salvar o contato")}</b>{" "}{tl("com nome, empresa, CNPJ, telefone, e-mail, site e endereço.")}</p>}
          {tipo === "pix" && <p className="text-xs text-[#6B6458]">{tl("Gera o Pix estático (copia e cola) no padrão do Banco Central. Teste no app do seu banco antes de imprimir.")}</p>}
        </Bloco>

        <Bloco n="3" titulo={tl("Deixe com a sua cara")}>
          <div>
            <div className="text-xs font-semibold text-[#24344D] mb-1.5">{tl("Temas prontos")}</div>
            <div className="grid grid-cols-3 gap-2">
              {TEMAS.map((t) => (
                <button key={t.nome} type="button" onClick={() => setE((x) => ({ ...ESTILO_BASE, ...t.e, corOlho: t.e.cor1, olhoProprio: false, margem: x.margem, correcao: x.correcao, logoTam: x.logoTam, moldura: x.moldura, corMoldura: x.corMoldura, corTextoMold: x.corTextoMold, rotulo: x.rotulo }))} className="rounded-lg border border-[#E8DFC8] overflow-hidden text-[11px] font-semibold text-[#24344D] hover:border-[#24344D]">
                  <div className="h-6" style={{ background: t.e.gradiente ? `linear-gradient(90deg, ${t.e.cor1}, ${t.e.cor3})` : t.e.cor1 }} /><div className="py-1" style={{ background: t.e.cor2 || "#fff" }}><span style={{ color: t.e.cor2 === "#111827" ? "#fff" : undefined }}>{t.nome}</span></div>
                </button>))}
            </div>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 items-center">
            <Cor rotulo={e.gradiente ? "Cor inicial" : tl("Cor do QR")} valor={e.cor1} onChange={(v) => setEst({ cor1: v, corOlho: e.olhoProprio ? e.corOlho : v })} />
            {e.gradiente && <Cor rotulo={tl("Cor final")} valor={e.cor3} onChange={(v) => setEst({ cor3: v })} />}
            {!e.transparente && <Cor rotulo={tl("Fundo")} valor={e.cor2} onChange={(v) => setEst({ cor2: v })} />}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold text-[#24344D]">
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={e.gradiente} onChange={(x) => setEst({ gradiente: x.target.checked })} />{" "}{tl("Degradê")}</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={e.transparente} onChange={(x) => setEst({ transparente: x.target.checked })} />{" "}{tl("Fundo transparente (PNG/SVG)")}</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={e.olhoProprio} onChange={(x) => setEst({ olhoProprio: x.target.checked })} />{" "}{tl("Cor própria nos cantos")}</label>
          </div>
          {e.gradiente && <Faixa rotulo={tl("Direção do degradê")} valor={e.angulo} min={0} max={360} step={5} un="°" onChange={(v) => setEst({ angulo: v })} />}
          {e.olhoProprio && <Cor rotulo={tl("Cor dos cantos")} valor={e.corOlho} onChange={(v) => setEst({ corOlho: v })} />}
          <div><div className="text-xs font-semibold text-[#24344D] mb-1.5">{tl("Formato dos quadradinhos")}</div>
            <Opcoes valor={e.modulo} onChange={(v) => setEst({ modulo: v })} itens={[["quadrado", tl("Quadrado")], ["arredondado", "Suave"], ["pontos", "Pontos"], ["losango", tl("Losango")]]} /></div>
          <div><div className="text-xs font-semibold text-[#24344D] mb-1.5">{tl("Formato dos cantos")}</div>
            <Opcoes valor={e.olho} onChange={(v) => setEst({ olho: v })} itens={[["quadrado", tl("Quadrado")], ["arredondado", "Arredondado"], ["circulo", tl("Redondo")]]} />
            {(e.olho === "circulo" || e.modulo === "pontos" || e.modulo === "losango") && <p className="text-[11px] text-amber-800 mt-1.5">{tl("Formatos mais ousados são bonitos, mas alguns leitores têm mais dificuldade. Teste com o celular antes de imprimir.")}</p>}</div>
          <Faixa rotulo={tl("Margem branca ao redor")} valor={e.margem} min={0} max={6} step={1} onChange={(v) => setEst({ margem: v })} />
        </Bloco>

        <Bloco n="4" titulo={tl("Logo e moldura (opcional)")}>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => arq.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#24344D] text-white text-sm font-semibold"><MdUploadFile size={17} /> {logo ? "Trocar logo" : tl("Colocar logo no centro")}</button>
            {logo && <button type="button" onClick={() => setLogo(null)} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#D8CBA8] text-sm"><MdDeleteOutline size={17} />{" "}{tl("Remover")}</button>}
            <input ref={arq} type="file" accept="image/*" hidden onChange={(x) => { enviarLogo(x.target.files[0]); x.target.value = ""; }} />
          </div>
          {logo && <Faixa rotulo={tl("Tamanho do logo")} valor={e.logoTam} min={10} max={30} step={1} un="%" onChange={(v) => setEst({ logoTam: v })} />}
          {logo && <p className="text-xs text-[#6B6458]">{tl("Com logo, a correção de erros sobe para o máximo (H) para o QR continuar legível.")}</p>}
          {!logo && <div><div className="text-xs font-semibold text-[#24344D] mb-1.5">{tl("Correção de erros")}</div><Opcoes valor={e.correcao} onChange={(v) => setEst({ correcao: v })} itens={[["L", "Baixa"], ["M", "Média"], ["Q", "Alta"], ["H", tl("Máxima")]]} /></div>}
          <Rotulo>{tl("Texto embaixo (ex.: ESCANEIE-ME)")}<input className={entrada} maxLength={28} value={e.rotulo} placeholder={tl("ESCANEIE-ME")} onChange={(x) => setEst({ rotulo: x.target.value })} /></Rotulo>
          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#24344D]"><input type="checkbox" checked={e.moldura} onChange={(x) => setEst({ moldura: x.target.checked })} />{" "}{tl("Moldura colorida")}</label>
          {e.moldura && <div className="flex gap-4"><Cor rotulo={tl("Cor da moldura")} valor={e.corMoldura} onChange={(v) => setEst({ corMoldura: v })} /><Cor rotulo={tl("Cor do texto")} valor={e.corTextoMold} onChange={(v) => setEst({ corTextoMold: v })} /></div>}
        </Bloco>
      </div>

      <div className="order-1 lg:order-2 lg:sticky lg:top-[calc(var(--cab-h,70px)+12px)] flex flex-col gap-3">
        <div className="rounded-2xl border border-[#E8DFC8] p-5 shadow-sm grid place-items-center min-h-[340px]" style={{ background: "repeating-conic-gradient(#f4efe2 0% 25%, #fbf8f0 0% 50%) 0 0/20px 20px" }}>
          {resultado.svg ? <img src={svgParaUri(resultado.svg)} alt={tl("Pré-visualização do QR Code")} className="w-full max-w-[420px] drop-shadow-lg" style={{ borderRadius: 8 }} />
            : <div className="text-center text-sm text-[#6B6458] max-w-xs">{resultado.erro ? tl("Conteúdo grande demais para um QR Code. Encurte o texto ou reduza a correção de erros.") : tl("Preencha os dados ao lado e o QR Code aparece aqui.")}</div>}
        </div>
        {resultado.svg && (
          <>
            {(cMin < 3 || invertido) && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs p-2.5 flex gap-2"><MdWarningAmber size={18} className="shrink-0" />
                <span>{cMin < 3 ? tl("Pouco contraste entre o QR e o fundo: pode não ler. Escureça o QR ou clareie o fundo.") : tl("QR claro em fundo escuro: a maioria dos celulares lê, mas alguns leitores antigos não. Teste antes de imprimir.")}</span></div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={baixarPng} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#8f1d2c] text-white font-semibold"><MdDownload size={18} />{" "}{tl("Baixar PNG")}</button>
              <button type="button" onClick={baixarSvg} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-[#24344D] text-[#24344D] font-semibold"><MdDownload size={18} />{" "}{tl("Baixar SVG (vetor)")}</button>
              <select value={lado} onChange={(x) => setLado(Number(x.target.value))} className="rounded-lg border border-[#D8CBA8] bg-white px-2 py-2 text-sm" aria-label={tl("Tamanho do PNG")}>
                {[512, 1024, 1200, 2048, 3000].map((n) => <option key={n} value={n}>{tl("{0} px", { 0: n })}</option>)}
              </select>
            </div>
            <details className="text-xs text-[#6B6458]"><summary className="cursor-pointer font-semibold">{tl("Ver o que está dentro do QR Code")}</summary><pre className="mt-1.5 whitespace-pre-wrap break-all rounded-lg bg-white border border-[#E8DFC8] p-2">{conteudo}</pre></details>
          </>
        )}
      </div>
    </div>
  );
}
const soNumeros14 = (v) => String(v ?? "").replace(/\D/g, "").length === 14;
