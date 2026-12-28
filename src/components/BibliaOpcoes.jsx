// Painel de opções do miolo "Bíblia: estudo e leitura" (versão simplificada ou completa).
import NumInput from "./ui/NumInput";
import OpcoesFonte from "./ui/OpcoesFonte";
import { aplicarVersao, bibliaCfg, FONTES_BIB, montarPaginasBiblia, PALETAS_BIB } from "../lib/configBiblia";
import { tl } from "../i18n";

export default function BibliaOpcoes() {
  const c = bibliaCfg.useStore();
  const set = (p) => bibliaCfg.set(p);
  const total = montarPaginasBiblia(c).length;
  const num = (k, rotulo) => (
    <label className="flex flex-col gap-1">{rotulo}
      <NumInput min={0} max={200} value={c[k]} onChange={(e) => set({ [k]: Math.max(0, Math.min(200, Number(e.target.value) || 0)) })} className="w-20 border rounded px-2 py-1 text-xs bg-white" />
    </label>
  );
  const chk = (k, rotulo) => <label className="flex items-center gap-1"><input type="checkbox" checked={c[k]} onChange={(e) => set({ [k]: e.target.checked })} />{rotulo}</label>;
  const comp = c.versao === "completa";
  return (
    <div className="bg-[#FBF8F1] border border-[#D8CBA8] rounded-xl p-4 flex flex-col gap-3 print:hidden text-xs text-[#24344D]">
      <div>
        <h3 className="text-sm font-bold">{tl("📖 Bíblia: estudo e leitura")}</h3>
        <p className="text-[11px] text-[#8B6A1F]">{tl("{0} páginas{1}. Para imprimir em A5, escolha o formato A5 (ou 2 por folha) acima.", { 0: total, 1: total % 4 === 0 ? ` = ${total / 4} folhas A4 (frente e verso) em A5, 2 por lado` : "" })}</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {[["simplificada", "Simplificada", tl("Plano de 52 semanas, livros lidos, estudo em 3 passos, versículos e oração.")], ["completa", "Completa", tl("Plano de 365 dias, capítulos lidos, estudo SOAP, fichas de livro, personagens, culto, promessas e oração ACTS.")]].map(([k, n, d]) => (
          <button key={k} type="button" onClick={() => aplicarVersao(k)} className={`text-left rounded-xl border p-3 ${c.versao === k ? "border-[#24344D] bg-white ring-1 ring-[#24344D]" : "border-[#D8CBA8] bg-white/60"}`}>
            <b className="text-[13px]">{n}</b><p className="text-[11px] text-[#6B6458] mt-0.5">{d}</p>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1">{tl("Ano do calendário")}<NumInput min={2000} max={2100} value={c.ano} onChange={(e) => set({ ano: Math.max(2000, Math.min(2100, Number(e.target.value) || 2000)) })} className="w-24 border rounded px-2 py-1 text-xs bg-white" />
        </label>
        <label className="flex flex-col gap-1">{tl("Calendários")}<select value={c.anosCalendario} onChange={(e) => set({ anosCalendario: Number(e.target.value) })} className="border rounded px-2 py-1 bg-white"><option value={0}>{tl("Nenhum")}</option><option value={1}>{tl("Só o ano")}</option><option value={2}>{tl("Ano e o seguinte")}</option></select>
        </label>
        <label className="flex flex-col gap-1">{tl("Cores")}<select value={c.paleta} onChange={(e) => set({ paleta: e.target.value })} className="border rounded px-2 py-1 bg-white">{Object.entries(PALETAS_BIB).map(([k, v]) => <option key={k} value={k}>{v.nome}</option>)}</select>
        </label>
        <label className="flex flex-col gap-1">{tl("Fonte dos títulos")}<select value={c.fonteTitulo} onChange={(e) => set({ fonteTitulo: e.target.value })} className="border rounded px-2 py-1 bg-white"><OpcoesFonte lista={FONTES_BIB.map((f) => [f.v, f.n])} /></select>
        </label>
        <label className="flex flex-col gap-1">{tl("Bíblia")}<select value={c.tradicao} onChange={(e) => set({ tradicao: e.target.value })} className="border rounded px-2 py-1 bg-white"><option value="protestante">{tl("Protestante (66 livros)")}</option><option value="catolica">{tl("Católica (73 livros)")}</option></select>
        </label>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        {num("estudos", comp ? tl("Estudos bíblicos") : tl("Estudos da Palavra"))}
        {num("versiculos", tl("Versículos"))}
        {num("oracao", tl("Pedidos de oração"))}
        {comp && num("oracaoACTS", tl("Tempo de oração"))}
        {comp && num("promessas", "Promessas")}
        {comp && num("fichasLivro", tl("Fichas de livro"))}
        {comp && num("personagens", "Personagens")}
        {comp && num("sermoes", tl("Anotações de culto"))}
        {num("anotacoes", tl("Anotações"))}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {chk("dados", tl("Página de dados"))}
        {chk("metodo", "Como estudar")}
        {chk("livros", comp ? tl("Livros e capítulos lidos") : "Livros lidos")}
        {chk("plano", comp ? tl("Plano de 365 dias") : tl("Plano de 52 semanas"))}
        {chk("completar4", tl("Completar com anotações (múltiplo de 4 = caderno)"))}
      </div>
      <div className="flex flex-wrap gap-3">
        <label className="flex flex-col gap-1 flex-1 min-w-40">{tl("Título")}<input value={c.titulo} onChange={(e) => set({ titulo: e.target.value })} className="border rounded px-2 py-1 bg-white" /></label>
        <label className="flex flex-col gap-1 flex-1 min-w-40">{tl("Subtítulo")}<input value={c.subtitulo} onChange={(e) => set({ subtitulo: e.target.value })} className="border rounded px-2 py-1 bg-white" /></label>
        <label className="flex flex-col gap-1 w-full">{tl("Frase da capa")}<input value={c.frase} onChange={(e) => set({ frase: e.target.value })} className="border rounded px-2 py-1 bg-white" /></label>
      </div>
    </div>
  );
}
