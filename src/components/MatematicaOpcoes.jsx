// Painel "Matemática por níveis": escolha a operação, o intervalo de níveis e quantas folhas por nível.
import { matCfg, OPERACOES, ORDEM_OPERACOES, ORDEM_NIVEIS, montarFolhas } from "../lib/configMatematica";

const sel = "border border-[#D8CBA8] rounded-lg px-2 py-1.5 bg-white text-xs";

export default function MatematicaOpcoes() {
  const c = matCfg.useStore();
  const O = OPERACOES[c.operacao], niveis = O.niveis;
  const total = montarFolhas(c).length;
  const escolher = (id) => matCfg.set({ operacao: id, de: 1, ate: Math.min(3, OPERACOES[id].niveis.length) });
  const chk = (k, t, d) => (
    <label className="flex items-start gap-2 cursor-pointer"><input type="checkbox" checked={c[k]} onChange={(e) => matCfg.set({ [k]: e.target.checked })} className="mt-0.5" /><span><b>{t}</b><span className="block text-[10.5px] text-[#6B6458] font-normal">{d}</span></span></label>
  );
  return (
    <div className="bg-[#FBF8F1] border border-[#D8CBA8] rounded-2xl p-4 flex flex-col gap-3 print:hidden text-xs text-[#24344D]">
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold">🧮 Matemática por níveis</h3>
          <p className="text-[11px] text-[#8B6A1F]">Cada tópico tem uma folha de explicação e várias folhas de treino. As contas são sorteadas na hora — gere quantas quiser.</p>
        </div>
        <div className="shrink-0 text-center rounded-xl bg-[#24344D] text-white px-3 py-1.5"><div className="text-lg font-bold leading-none">{total}</div><div className="text-[10px] opacity-80">páginas</div></div>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="font-semibold text-[12.5px]">1 · Escolha a trilha por nível (1 a 15)</span>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {ORDEM_NIVEIS.map((id) => {
            const o = OPERACOES[id], ativo = c.operacao === id;
            return (
              <button key={id} type="button" onClick={() => escolher(id)} title={o.desc} className={`rounded-xl border-2 px-2 py-2 text-left transition ${ativo ? "bg-white shadow-md" : "bg-white/70 hover:bg-white"}`} style={{ borderColor: ativo ? o.cor : "#E3D8BA" }}>
                <span className="flex items-center gap-1.5"><span className="flex items-center justify-center rounded-lg text-white font-bold shrink-0" style={{ background: o.cor, width: 28, height: 28, fontSize: 14 }}>{o.sim}</span><span className="font-bold text-[10.5px] leading-tight" style={{ color: ativo ? o.cor : undefined }}>{o.nome.split(" · ")[1]}</span></span>
              </button>
            );
          })}
        </div>
        {OPERACOES[c.operacao].desc && <p className="text-[11px] text-[#6B6458] rounded-lg bg-white border border-[#E8DFC8] px-3 py-2">{OPERACOES[c.operacao].desc}</p>}
        <span className="font-semibold text-[12px] mt-1">ou treine uma operação específica</span>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {ORDEM_OPERACOES.map((id) => {
            const o = OPERACOES[id], ativo = c.operacao === id;
            return (
              <button key={id} type="button" onClick={() => escolher(id)} className={`rounded-xl border-2 px-2 py-2 text-center transition ${ativo ? "bg-white shadow-md" : "bg-white/70 hover:bg-white"}`} style={{ borderColor: ativo ? o.cor : "#E3D8BA" }}>
                <span className="mx-auto flex items-center justify-center rounded-xl text-white font-bold" style={{ background: o.cor, width: 34, height: 34, fontSize: o.sim.length > 2 ? 12 : 18 }}>{o.sim}</span>
                <span className="block font-bold text-[11.5px] mt-1" style={{ color: ativo ? o.cor : undefined }}>{o.nome}</span>
                <span className="block text-[10px] text-[#6B6458]">{o.niveis.length} etapas</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="font-semibold text-[12.5px]">2 · Quais tópicos?</span>
        <div className="flex flex-wrap items-end gap-3 rounded-xl border border-[#E8DFC8] bg-white p-3">
          <label className="flex flex-col gap-1">Do tópico
            <select className={sel} value={c.de} onChange={(e) => { const v = Number(e.target.value); matCfg.set({ de: v, ate: Math.max(v, c.ate) }); }}>
              {niveis.map((n, i) => <option key={i} value={i + 1}>{i + 1} · {n.nome}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1">Até o tópico
            <select className={sel} value={c.ate} onChange={(e) => { const v = Number(e.target.value); matCfg.set({ ate: v, de: Math.min(v, c.de) }); }}>
              {niveis.map((n, i) => <option key={i} value={i + 1}>{i + 1} · {n.nome}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1">Folhas de treino por tópico
            <input type="number" min={1} max={20} value={c.folhas} onChange={(e) => matCfg.set({ folhas: Math.min(20, Math.max(1, Number(e.target.value) || 1)) })} className={`${sel} w-24`} />
          </label>
          <button type="button" onClick={() => matCfg.set({ seed: c.seed + 1 })} className="rounded-lg bg-[#24344D] text-white font-semibold px-3 py-2">🎲 Sortear novas contas</button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {niveis.map((n, i) => { const dentro = i + 1 >= c.de && i + 1 <= c.ate; return <span key={i} className="rounded-full px-2 py-0.5 text-[10.5px] font-semibold" style={{ background: dentro ? O.cor : "#fff", color: dentro ? "#fff" : "#8a8272", border: `1px solid ${dentro ? O.cor : "#E3D8BA"}` }}>{i + 1} · {n.nome}</span>; })}
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="font-semibold text-[12.5px]">3 · O que incluir</span>
        <div className="grid sm:grid-cols-3 gap-3 rounded-xl border border-[#E8DFC8] bg-white p-3">
          {chk("explicar", "Folha de explicação", "Passo a passo com exemplo antes de cada tópico")}
          {chk("capa", "Capa", "Com a trilha de tópicos")}
          {chk("gabarito", "Gabarito", "Respostas de todas as folhas no final")}
        </div>
      </div>
    </div>
  );
}
