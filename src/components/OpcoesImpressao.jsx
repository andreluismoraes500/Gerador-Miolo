import NumInput from "./ui/NumInput";
import { TEMAS_MB, listaMensagens } from "../lib/mensagensBiblicas";
import { agendaAnualCfg, montarPaginasAnual, ESTILOS, EXTRAS, extraAtivo, MODELOS_PRONTOS } from "../lib/configAgendaAnual";
import { devocionalCfg, montarPaginas, PALETAS, FONTES_TITULO } from "../lib/configDevocional";
import { horarioCfg } from "../lib/configHorario";
import { FORMATOS, LADOS, LADOS_WIRE, DICAS_LADOS, impressao } from "../lib/configImpressao";
import { TIPOS_PAUTA, partiturasCfg, alturaSistema } from "../lib/configPartituras";
import OpcoesFonte from "./ui/OpcoesFonte";
import Faixa from "./ui/Faixa";
import { pautadoCfg, pautadoImg, ESTILOS_PAUTA, CORES_PAUTA } from "../lib/configPautado";
import { lerImagem } from "../lib/lerImagem";
import { tl } from "../i18n";

// Escolha de quais lados imprimir (para quem não tem impressora frente e verso).
export function LadosImpressao({ compacto = false }) {
  const { lados, formato, compensar, wire, wireMm, wireLado, wireEspelhar, repetir } = impressao.useStore();
  const f = FORMATOS.find((x) => x.id === formato) || FORMATOS[0];
  const sel = "border border-[#D8CBA8] rounded-lg px-2.5 py-2 text-xs bg-[#FBF8F1] font-medium text-[#24344D] focus:outline-none focus:ring-2 focus:ring-[#B8933D]/40";
  return (
    <div className={compacto ? "flex gap-2" : "flex flex-col gap-1"}>
      <div className={compacto ? "contents" : "flex flex-wrap gap-2"}>
      <select value={formato} onChange={(e) => impressao.set({ formato: e.target.value })} aria-label={tl("Formato do papel")} title={f.dica || tl("Tamanho do papel e páginas por folha")} className={sel}>
        {FORMATOS.map((x) => (
          <option key={x.id} value={x.id}>{x.nome}</option>
        ))}
      </select>
      <select
        value={lados}
        onChange={(e) => impressao.set({ lados: e.target.value })}
        aria-label={tl("Lados da folha")}
        title={DICAS_LADOS[lados]}
        className={sel}
      >
        {LADOS.map((l) => (
          <option key={l.id} value={l.id}>{l.nome}</option>
        ))}
      </select>
      </div>
      {!compacto && f.id !== "a4" && (
        <label className="flex items-center gap-2 text-[11px] text-[#24344D]">
          <input type="checkbox" checked={compensar} onChange={(e) => impressao.set({ compensar: e.target.checked })} />{tl("Aumentar as letras ao reduzir a página (recomendado para leitura)")}</label>
      )}
      {!f.livro && (
        <div className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 ${compacto ? "" : "rounded-lg border border-[#D8CBA8] bg-[#FBF8F1] px-3 py-2"}`}>
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#24344D]">
            <input type="checkbox" checked={!!wire} onChange={(e) => impressao.set({ wire: e.target.checked })} />{tl("Margem para wire-o (espiral)")}</label>
          {wire && (
            <>
              <label className="flex items-center gap-1 text-[11px] text-[#24344D]">
                <NumInput min={4} max={40} step={1} value={wireMm} onChange={(e) => impressao.set({ wireMm: Math.min(40, Math.max(0, Number(e.target.value) || 0)) })} aria-label={tl("Largura da margem do wire-o em mm")} className="w-14 rounded-md border border-[#D8CBA8] bg-white px-1.5 py-0.5 text-right text-xs font-semibold" />{" "}{tl("mm")}</label>
              <select value={wireLado} onChange={(e) => impressao.set({ wireLado: e.target.value })} aria-label={tl("Lado do wire-o")} className={sel}>
                {LADOS_WIRE.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}
              </select>
              {wireLado !== "topo" && (
                <label className="flex items-center gap-1.5 text-[11px] text-[#24344D]">
                  <input type="checkbox" checked={wireEspelhar !== false} onChange={(e) => impressao.set({ wireEspelhar: e.target.checked })} />{tl("Inverter o lado no verso (frente e verso)")}</label>
              )}
            </>
          )}
        </div>
      )}
      {!f.livro && (
        <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${compacto ? "" : "rounded-lg border border-[#D8CBA8] bg-[#FBF8F1] px-3 py-2"}`}>
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#24344D]">{tl("Repetir cada página")}<select value={repetir || 1} onChange={(e) => impressao.set({ repetir: Number(e.target.value) })} aria-label={tl("Repetir cada página")} className={sel}>
              {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n === 1 ? tl("Não repetir") : `${n} vezes seguidas`}</option>)}
            </select>
          </label>
          {(repetir || 1) > 1 && <span className="text-[11px] text-[#8B6A1F]">{tl("Ordem: {0}… (vale no PDF leve, na visualização e na impressão do navegador)", { 0: Array.from({ length: 3 }, (_, i) => Array(repetir).fill(i + 1).join(", ")).join(", ") })}</span>}
        </div>
      )}
      {!compacto && wire && !f.livro && <p className="text-[11px] text-[#8B6A1F] max-w-md">{tl("Wire-o: a página é reduzida um pouco para deixar a faixa de {0} mm livre para os furos. {1}", { 0: wireMm, 1: wireLado === "topo" ? "Em cima: vire a folha pela borda de cima (como calendário)." : "Com “inverter o lado no verso”, a faixa fica no mesmo lado físico da folha nos dois lados (use virar pela borda LONGA)." })}</p>}
      {!compacto && <p className="text-[11px] text-[#8B6A1F] max-w-md">{[f.dica, DICAS_LADOS[lados]].filter(Boolean).join(" ")}</p>}
    </div>
  );
}

// Caderno Pautado: espaçamento, estilo e cor das linhas.
export function PautadoOpcoes() {
  const c = pautadoCfg.useStore();
  const set = (o) => pautadoCfg.set(o);
  const img = pautadoImg.useStore().src;
  const enviar = async (f) => { if (f) { try { pautadoImg.set({ src: await lerImagem(f, 1800) }); } catch { /* ignora */ } } };
  const sel = "border border-[#D8CBA8] rounded-lg px-2.5 py-2 text-xs bg-[#FBF8F1] font-medium text-[#24344D]";
  const chk = "flex items-center gap-2 text-xs text-[#24344D]";
  return (
    <div className="bg-[#FBF8F1] border border-[#D8CBA8] rounded-xl p-4 flex flex-col gap-3 print:hidden max-w-2xl">
      <div>
        <h3 className="text-sm font-bold text-[#24344D]">{tl("📏 Caderno pautado — só linhas")}</h3>
        <p className="text-[11px] text-[#8B6A1F]">{tl("Folhas com apenas as linhas de pauta. Ajuste o espaço entre elas, o estilo e a cor.")}</p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {[[6, "Estreita 6 mm"], [7, "Caligrafia 7 mm"], [8, "Escolar 8 mm"], [10, "Larga 10 mm"], [12, "Extra larga 12 mm"]].map(([v, n]) => (
          <button key={v} type="button" onClick={() => set({ espac: v })} className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold ${c.espac === v ? "bg-[#24344D] text-white border-[#24344D]" : "bg-white border-[#D8CBA8] text-[#24344D]"}`}>{n}</button>
        ))}
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <Faixa rotulo={tl("Espaço entre as linhas")} valor={c.espac} min={4} max={16} step={0.5} un="mm" onChange={(v) => set({ espac: v })} />
        <Faixa rotulo={tl("Espessura da linha")} valor={c.espessura} min={0.1} max={0.8} step={0.05} un="mm" onChange={(v) => set({ espessura: v })} />
        <Faixa rotulo={tl("Folga antes da 1ª linha")} valor={c.inicio} min={0} max={60} un="mm" onChange={(v) => set({ inicio: v })} />
        <Faixa rotulo={tl("Número de folhas")} valor={c.paginas} min={2} max={200} onChange={(v) => set({ paginas: Math.max(2, Math.min(200, Math.round(v))) })} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <select value={c.estilo} onChange={(e) => set({ estilo: e.target.value })} aria-label={tl("Estilo da linha")} className={sel}>
          {ESTILOS_PAUTA.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}
        </select>
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label={tl("Cor da linha")}>
          {CORES_PAUTA.map((cor) => (
            <button key={cor} type="button" role="radio" aria-checked={c.cor === cor} aria-label={cor} onClick={() => set({ cor })} className={`w-6 h-6 rounded-full border ${c.cor === cor ? "ring-2 ring-[#8B1D2C]" : "border-[#D8CBA8]"}`} style={{ background: cor }} />
          ))}
          <input type="color" value={c.cor} onChange={(e) => set({ cor: e.target.value })} aria-label={tl("Outra cor")} className="w-7 h-7 p-0 border border-[#D8CBA8] rounded cursor-pointer bg-white" />
        </div>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1.5">
        <label className={chk}><input type="checkbox" checked={c.margemLinha} onChange={(e) => set({ margemLinha: e.target.checked })} />{tl("Linha de margem vertical")}</label>
        <label className={chk}><input type="checkbox" checked={c.cabecalho} onChange={(e) => set({ cabecalho: e.target.checked })} />{tl("Linhas de nome e data no topo")}</label>
        <label className={chk}><input type="checkbox" checked={c.numerar} onChange={(e) => set({ numerar: e.target.checked })} />{tl("Numerar as folhas")}</label>
      </div>
      <div className="border-t border-[#D8CBA8] pt-3 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#24344D]">{tl("🖼️ Imagem de fundo (efeito moldura)")}</span>
          <label className="px-3 py-1.5 rounded-full border border-[#D8CBA8] bg-white text-[11px] font-semibold text-[#24344D] cursor-pointer">
            {img ? "Trocar imagem" : "Escolher imagem"}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => { enviar(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {img && <button type="button" onClick={() => pautadoImg.set({ src: "" })} className="px-3 py-1.5 rounded-full border border-[#D8CBA8] bg-white text-[11px] font-semibold text-[#8B1D2C]">{tl("Remover")}</button>}
        </div>
        {img && (
          <>
            <div className="grid sm:grid-cols-2 gap-3">
              <Faixa rotulo={tl("Opacidade da imagem")} valor={Math.round(c.imgOpac * 100)} min={5} max={100} un="%" onChange={(v) => set({ imgOpac: v / 100 })} />
              <Faixa rotulo={tl("Opacidade do painel de escrita")} valor={Math.round(c.painelOpac * 100)} min={0} max={100} un="%" onChange={(v) => set({ painelOpac: v / 100 })} />
              <Faixa rotulo={tl("Largura da moldura (borda da imagem)")} valor={c.moldura} min={0} max={50} un="mm" onChange={(v) => set({ moldura: v })} />
              <Faixa rotulo={tl("Arredondamento do painel")} valor={c.painelRaio} min={0} max={15} un="mm" onChange={(v) => set({ painelRaio: v })} />
            </div>
            <label className={chk}><input type="checkbox" checked={c.painel} onChange={(e) => set({ painel: e.target.checked })} />{tl("Painel claro sob as linhas (a imagem aparece só ao redor)")}</label>
            <p className="text-[11px] text-[#8B6A1F]">{tl("A imagem fica salva só enquanto a página estiver aberta. O enquadramento segue o ajuste de “imagem de fundo” da configuração.")}</p>
          </>
        )}
      </div>
      {c.margemLinha && <Faixa rotulo={tl("Posição da margem (da borda esquerda)")} valor={c.margemX} min={8} max={60} un="mm" onChange={(v) => set({ margemX: v })} />}
    </div>
  );
}

// Tipos de pauta do Caderno de Partituras: um só ou vários misturados.
export function PartiturasOpcoes() {
  const cfg = partiturasCfg.useStore();
  const alternar = (id) => {
    const tem = cfg.tipos.includes(id);
    const tipos = tem ? cfg.tipos.filter((t) => t !== id) : [...cfg.tipos, id];
    partiturasCfg.set({ tipos: tipos.length ? tipos : [id] });
  };
  return (
    <div className="bg-[#FBF8F1] border border-[#D8CBA8] rounded-xl p-4 flex flex-col gap-3 print:hidden">
      <div>
        <h3 className="text-sm font-bold text-[#24344D]">{tl("🎼 Caderno de Partituras — tipos de pauta")}</h3>
        <p className="text-[11px] text-[#8B6A1F]">{tl("Marque um para um caderno só daquela pauta, ou vários para misturar.")}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {TIPOS_PAUTA.map((t) => {
          const on = cfg.tipos.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => alternar(t.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${on ? "bg-[#24344D] text-[#F6F1E7] border-[#24344D]" : "bg-white text-[#6B6458] border-[#D8CBA8] hover:border-[#B8933D]"}`}
            >
              {on ? "✓ " : ""}{t.nome}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#24344D]">
        {cfg.tipos.length > 1 && (
          <label className="flex items-center gap-2">{tl("Mistura:")}<select
              value={cfg.modo}
              onChange={(e) => partiturasCfg.set({ modo: e.target.value })}
              className="border border-[#D8CBA8] rounded-lg px-2 py-1 bg-white"
            >
              <option value="alternar">{tl("Alternar página a página")}</option>
              <option value="blocos">{tl("Em blocos (um tipo, depois outro)")}</option>
            </select>
          </label>
        )}
        <label className="flex items-center gap-2">{tl("Páginas de pauta:")}<NumInput
            min="2"
            max="80"
            step="2"
            value={cfg.paginas}
            onChange={(e) => partiturasCfg.set({ paginas: Math.max(2, Math.min(80, Number(e.target.value) || 16)) })}
            className="w-16 border border-[#D8CBA8] rounded-lg px-2 py-1 bg-white text-center"
          />
        </label>
      </div>
      <div className="flex flex-col gap-1">
        <Faixa rotulo={cfg.altSist > 0 ? tl("Altura de cada pauta (com o espaço entre elas)") : tl("Altura de cada pauta (automática)")} valor={cfg.altSist > 0 ? cfg.altSist : alturaSistema(TIPOS_PAUTA.find((t) => t.id === (cfg.tipos[0] || "sol")) || TIPOS_PAUTA[0], 0)} min={14} max={50} un="mm" onChange={(v) => partiturasCfg.set({ altSist: v })} />
        <div className="flex flex-wrap gap-1.5 items-center text-[11px] text-[#6B6458]">
          <span>{tl("Menor = mais pautas na folha.")}</span>
          <button type="button" className="underline" onClick={() => partiturasCfg.set({ altSist: 0 })}>{tl("Voltar ao automático")}</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#24344D]">
        <label className="flex items-center gap-2"><input type="checkbox" checked={cfg.soLinhas} onChange={(e) => partiturasCfg.set({ soLinhas: e.target.checked })} />{tl("Só as linhas (sem claves, barras e notas)")}</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={cfg.semCabecalho} onChange={(e) => partiturasCfg.set({ semCabecalho: e.target.checked })} />{tl("Sem cabeçalho")}</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={cfg.notasDeco} onChange={(e) => partiturasCfg.set({ notasDeco: e.target.checked })} />{tl("Notas musicais decorativas")}</label>
      </div>
    </div>
  );
}

export function HorarioOpcoes() {
  const c = horarioCfg.useStore();
  const num = (k, min, max) => (
    <NumInput min={min} max={max} value={c[k]} onChange={(e) => horarioCfg.set({ [k]: Math.max(min, Math.min(max, +e.target.value || min)) })} className="w-16 border rounded px-2 py-1 text-xs" />
  );
  return (
    <div className="bg-[#FBF8F1] border border-[#D8CBA8] rounded-xl p-4 flex flex-wrap items-end gap-4 print:hidden text-xs text-[#24344D]">
      <b className="w-full text-sm">{tl("🕗 Diário Hora a Hora — ajustes")}</b>
      <label className="flex flex-col gap-1">{tl("Início (h){0}", { 0: num("inicio", 0, 23) })}</label>
      <label className="flex flex-col gap-1">{tl("Fim (h){0}", { 0: num("fim", 0, 23) })}</label>
      <label className="flex flex-col gap-1">{tl("Linhas por horário{0}", { 0: num("linhas", 1, 4) })}</label>
      <label className="flex items-center gap-1"><input type="checkbox" checked={c.meiaHora} onChange={(e) => horarioCfg.set({ meiaHora: e.target.checked })} />{tl("Incluir meia hora")}</label>
      <label className="flex flex-col gap-1">{tl("Calendário")}<select value={c.calendario} onChange={(e) => horarioCfg.set({ calendario: e.target.value })} className="border rounded px-2 py-1">
          <option value="grande">{tl("Grande")}</option><option value="pequeno">{tl("Pequeno")}</option><option value="nenhum">{tl("Sem calendário")}</option>
        </select>
      </label>
    </div>
  );
}

export function DevocionalOpcoes() {
  const c = devocionalCfg.useStore();
  const total = montarPaginas(c).length;
  const num = (k, min, max, rotulo) => (
    <label className="flex flex-col gap-1">{rotulo}
      <NumInput min={min} max={max} value={c[k]} onChange={(e) => devocionalCfg.set({ [k]: Math.max(min, Math.min(max, Number(e.target.value) || 0)) })} className="w-20 border rounded px-2 py-1 text-xs bg-white" />
    </label>
  );
  const chk = (k, rotulo) => (
    <label className="flex items-center gap-1"><input type="checkbox" checked={c[k]} onChange={(e) => devocionalCfg.set({ [k]: e.target.checked })} />{rotulo}</label>
  );
  return (
    <div className="bg-[#FBF8F1] border border-[#D8CBA8] rounded-xl p-4 flex flex-col gap-3 print:hidden text-xs text-[#24344D]">
      <div>
        <h3 className="text-sm font-bold">{tl("🙏 Diário Devocional — monte o seu")}</h3>
        <p className="text-[11px] text-[#8B6A1F]">{tl("{0} páginas no total{1}. Para imprimir em A5, escolha o formato A5 (ou 2 por folha) acima.", { 0: total, 1: total % 4 === 0 ? ` = ${total / 4} folhas A4 (frente e verso) em A5, 2 por lado` : "" })}</p>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        {num("ano", 2000, 2100, tl("Ano do calendário"))}
        <label className="flex flex-col gap-1">{tl("Calendários")}<select value={c.anosCalendario} onChange={(e) => devocionalCfg.set({ anosCalendario: Number(e.target.value) })} className="border rounded px-2 py-1 bg-white">
            <option value={0}>{tl("Nenhum")}</option><option value={1}>{tl("Só o ano")}</option><option value={2}>{tl("Ano e o seguinte")}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">{tl("Cores")}<select value={c.paleta} onChange={(e) => devocionalCfg.set({ paleta: e.target.value })} className="border rounded px-2 py-1 bg-white">
            {Object.entries(PALETAS).map(([k, v]) => <option key={k} value={k}>{v.nome}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1">{tl("Fonte dos títulos")}<select value={c.fonteTitulo} onChange={(e) => devocionalCfg.set({ fonteTitulo: e.target.value })} className="border rounded px-2 py-1 bg-white">
            <OpcoesFonte lista={FONTES_TITULO.map((f) => [f.v, f.n])} />
          </select>
        </label>
        <label className="flex flex-col gap-1">{tl("Bíblia")}<select value={c.tradicao} onChange={(e) => devocionalCfg.set({ tradicao: e.target.value })} className="border rounded px-2 py-1 bg-white">
            <option value="catolica">{tl("Católica (73 livros)")}</option><option value="protestante">{tl("Protestante (66 livros)")}</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        {num("devocional", 0, 200, tl("Devocional diário"))}
        {num("versiculos", 0, 60, tl("Versículos"))}
        {num("gratidao", 0, 60, tl("Gratidão"))}
        {num("jejum", 0, 60, tl("Jejum"))}
        {num("oracao", 0, 60, tl("Pedidos de oração"))}
        {num("anotacoesIni", 0, 20, tl("Anotações (início)"))}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {chk("dadosPessoais", tl("Página de dados pessoais"))}
        {chk("leitura", tl("Controle de leitura da Bíblia"))}
        {chk("completar4", tl("Completar com anotações (múltiplo de 4 = caderno)"))}
      </div>
      <div className="flex flex-wrap gap-3">
        <label className="flex flex-col gap-1 flex-1 min-w-48">{tl("Frase da capa")}<input value={c.frase} onChange={(e) => devocionalCfg.set({ frase: e.target.value })} className="border rounded px-2 py-1 bg-white" />
        </label>
      </div>
    </div>
  );
}

function Sec({ icone, titulo, dica, children, aberto }) {
return (
  <details open={aberto} className="group rounded-xl border border-[#E8DFC8] bg-white">
    <summary className="cursor-pointer select-none list-none flex items-center gap-2 px-3 py-2.5 font-bold text-[12.5px]">
      <span className="text-base">{icone}</span><span>{titulo}</span>
      {dica && <span className="font-normal text-[11px] text-[#8B6A1F] truncate">{dica}</span>}
      <span className="ml-auto text-[#8B6A1F] transition-transform group-open:rotate-180">▾</span>
    </summary>
    <div className="px-3 pb-3 pt-1 flex flex-col gap-3 border-t border-[#F0E8D2]">{children}</div>
  </details>
);
}

export function AgendaAnualOpcoes({ fixo = false }) {
  const base = agendaAnualCfg.useStore();
  const c = fixo ? { ...base, estilo: "planner", ref: true, cor: base.corRef || ESTILOS.planner.cor } : base;
  const total = montarPaginasAnual(c).length;
  const sel = "border rounded px-2 py-1 bg-white";
  const num = (k, min, max, rotulo) => (
    <label className="flex flex-col gap-1">{rotulo}
      <NumInput min={min} max={max} value={c[k]} onChange={(e) => agendaAnualCfg.set({ [k]: Math.max(min, Math.min(max, Number(e.target.value) || 0)) })} className="w-20 border rounded px-2 py-1 text-xs bg-white" />
    </label>
  );
  const chk = (k, rotulo) => (
    <label className="flex items-center gap-1"><input type="checkbox" checked={c[k]} onChange={(e) => agendaAnualCfg.set({ [k]: e.target.checked })} />{rotulo}</label>
  );
  const dia = c.estilo === "classica" || c.estilo === "pop";
  const joy = c.estilo === "joy";
  const linhas = c.estilo === "linhas";
  const doisDpp = ["aurora", "professor", "estudante", "bemestar", "negocios"].includes(c.estilo);
  const modeloAtual = MODELOS_PRONTOS.find((m) => m.id === c.modelo);
  return (
    <div className="bg-[#FBF8F1] border border-[#D8CBA8] rounded-2xl p-4 flex flex-col gap-3 print:hidden text-xs text-[#24344D]">
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold">📅 {fixo ? "Planner Datado" : tl("Agenda Anual Completa")}</h3>
          <p className="text-[11px] text-[#8B6A1F]">{tl("Escolha o modelo, o ano e a cor. O resto já vem pronto — as datas e feriados se ajustam sozinhos.")}</p>
        </div>
        <div className="shrink-0 text-center rounded-xl bg-[#24344D] text-white px-3 py-1.5"><div className="text-lg font-bold leading-none">{total}</div><div className="text-[10px] opacity-80">{tl("páginas")}</div></div>
      </div>
      {!fixo && (
        <div className="flex flex-col gap-1.5">
          <span className="font-semibold text-[12.5px]">{tl("1 · Escolha um modelo")}</span>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
            {MODELOS_PRONTOS.map((m) => {
              const ativo = c.modelo === m.id;
              return (
                <button key={m.id} type="button" onClick={() => agendaAnualCfg.set({ ...m.cfg, modelo: m.id })} className={`relative text-left rounded-xl border-2 px-2.5 py-2 transition ${ativo ? "border-[#24344D] bg-white shadow-md" : "border-[#E3D8BA] bg-white hover:border-[#B9A972]"}`}>
                  <span className="block h-1.5 rounded-full mb-1.5" style={{ background: m.cfg.cor }} />
                  <span className="block font-bold text-[12px]">{m.nome}</span>
                  <span className="block text-[10.5px] leading-snug text-[#6B6458] mt-0.5">{m.desc}</span>
                  {ativo && <span className="absolute top-1.5 right-2 text-[#24344D] font-bold">✓</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <span className="font-semibold text-[12.5px]">{fixo ? "Ajustes" : "2 · Ajustes principais"}</span>
        <div className="flex flex-wrap items-end gap-3 rounded-xl border border-[#E8DFC8] bg-white p-3">
          {num("ano", 2000, 2100, c.semData ? tl("Ano dos calendários") : tl("Ano"))}
          <label className="flex items-center gap-1.5 font-semibold self-end pb-1 w-fit"><input type="checkbox" checked={!!c.semData} onChange={(e) => agendaAnualCfg.set({ semData: e.target.checked })} />{tl("Versão sem data")}{" "}<span className="font-normal text-[#8B6A1F]">{tl("(o miolo sai sem datas; só os calendários levam as datas)")}</span></label>
          <label className="flex flex-col gap-1">{tl("Cor principal")}<input type="color" value={c.cor} onChange={(e) => agendaAnualCfg.set(fixo ? { corRef: e.target.value } : { cor: e.target.value })} className="h-7 w-12 border rounded" />
          </label>
          {(dia || linhas || doisDpp) && (
            <label className="flex flex-col gap-1">{tl("Dias por página")}<select value={c.diasPorPagina} onChange={(e) => { const v = Number(e.target.value); agendaAnualCfg.set({ diasPorPagina: v, ...(c.estilo === "classica" ? { horaFim: v === 2 ? 12 : 19 } : {}) }); }} className={sel}>
                <option value={1}>{tl("1 dia")}</option><option value={2}>{tl("2 dias")}</option>
              </select>
            </label>
          )}
          <label className="flex flex-col gap-1">{tl("A semana começa na")}<select value={c.semanaComeca} onChange={(e) => agendaAnualCfg.set({ semanaComeca: Number(e.target.value) })} className={sel}>
              <option value={0}>{tl("Domingo")}</option><option value={1}>{tl("Segunda")}</option>
            </select>
          </label>
          {(c.estilo === "professor" || c.estilo === "negocios") && <div className="pb-1.5">{chk("incluirSabado", tl("Incluir sábados"))}</div>}
          {c.estilo === "professor" && num("presencaPorMes", 0, 4, tl("Presenças por mês"))}
          {c.estilo === "professor" && num("notasPorBim", 0, 4, tl("Notas por bimestre"))}
          {(dia || joy) && num("horaIni", 0, 12, tl("Começa às (h)"))}
          {(dia || joy) && num("horaFim", 12, 23, tl("Termina às (h)"))}
          {modeloAtual && <span className="text-[11px] text-[#8B6A1F] pb-1.5">{tl("Modelo:")}{" "}<b>{modeloAtual.nome}</b></span>}
        </div>
      </div>
      <Sec icone="📄" titulo={tl("Páginas que entram")} dica={tl("dados, calendários, anotações, extras, contatos")}>
        <div className="flex flex-wrap items-center gap-4">
          {dia && chk("mesesContinuos", tl("Meses contínuos"))}
          {(dia || linhas) && chk("anotacoesMes", tl("Anotações a cada mês"))}
          {joy && chk("financeiro", tl("Controle financeiro do mês"))}
          {chk("dados", tl("Página de dados"))}
          {chk("planejamentoAnual", "Planejamento anual")}
          {chk("extrasPlanner", tl("Páginas extras (roda da vida, logins…)"))}
          {linhas && chk("fimSemanaJunto", tl("Sábado e domingo juntos"))}
          {(linhas || doisDpp || c.estilo === "executiva") && chk("gradeMensal", tl("Planejamento do mês"))}
        </div>
      {c.extrasPlanner && (
        <div className="rounded-lg border border-[#E8DFC8] bg-white p-2.5">
          <div className="font-semibold mb-1.5">{tl("Quais páginas extras entram?")}{" "}<span className="font-normal text-[#8B6A1F]">{tl("(ficam antes dos meses)")}</span></div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {EXTRAS.map((x) => (
              <label key={x.id} className="flex items-center gap-1">
                <input type="checkbox" checked={extraAtivo(c, x.id)} onChange={(e) => agendaAnualCfg.set({ extrasSel: { ...(base.extrasSel || {}), [x.id]: e.target.checked } })} />{x.nome}
                <span className="text-[#8B6A1F]">({x.tipos.length})</span>
              </label>
            ))}
          </div>
        </div>
      )}
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1">{tl("Calendários do ano")}<select value={c.calendarios} onChange={(e) => agendaAnualCfg.set({ calendarios: Number(e.target.value) })} className={sel}>
              <option value={0}>{tl("Nenhum")}</option><option value={1}>{tl("Só o ano")}</option><option value={2}>{tl("Ano e seguinte")}</option>
            </select>
          </label>
          {num("anotacoesIni", 0, 10, tl("Anotações no início"))}
          {num("anotacoesFim", 0, 10, tl("Anotações no fim"))}
          {num("contatosPag", 0, 26, tl("Páginas de contatos"))}
          {c.contatosPag > 0 && <label className="flex flex-col gap-1">{tl("Modelo dos contatos")}<select value={c.contatosModelo} onChange={(e) => agendaAnualCfg.set({ contatosModelo: e.target.value })} className={sel}>
              <option value="lista">{tl("Lista (tabela)")}</option><option value="cartoes">{tl("Cartões")}</option>
            </select></label>}
          {c.contatosPag > 0 && <label className="flex flex-col gap-1">{tl("Contatos ficam")}<select value={c.contatosPos} onChange={(e) => agendaAnualCfg.set({ contatosPos: e.target.value })} className={sel}>
              <option value="fim">{tl("No final")}</option><option value="inicio">{tl("No início")}</option>
            </select></label>}
        </div>
      </Sec>
      <Sec icone="🎨" titulo={tl("Letras e aparência")} dica={tl("fonte, tamanhos")}>
        <div className="flex flex-wrap items-end gap-6">
          <label className="flex flex-col gap-1">{tl("Fonte dos títulos")}<select value={c.fonteTitulo} onChange={(e) => agendaAnualCfg.set({ fonteTitulo: e.target.value })} className={sel}>
              <OpcoesFonte lista={FONTES_TITULO.map((f) => [f.v, f.n])} />
            </select>
          </label>
          <label className="flex flex-col gap-1 min-w-48">
            <span className="flex justify-between"><span>{tl("Tamanho das letras")}</span><b>{c.escalaTexto}%</b></span>
            <input type="range" min={70} max={160} step={5} value={c.escalaTexto} onChange={(e) => agendaAnualCfg.set({ escalaTexto: Number(e.target.value) })} />
          </label>
          <label className="flex flex-col gap-1 min-w-48">
            <span className="flex justify-between"><span>{tl("Tamanho dos calendários")}</span><b>{c.escalaCal}%</b></span>
            <input type="range" min={80} max={130} step={5} value={c.escalaCal} onChange={(e) => agendaAnualCfg.set({ escalaCal: Number(e.target.value) })} />
          </label>
          <button type="button" onClick={() => agendaAnualCfg.set({ escalaTexto: 100, escalaCal: 115 })} className="text-xs text-[#8B6A1F] underline pb-1">{tl("↺ Restaurar")}</button>
        </div>
        {!fixo && <label className="flex flex-col gap-1 w-fit">{tl("Tipo de agenda")}{" "}<span className="font-normal text-[#8B6A1F]">{tl("(avançado — trocar limpa o modelo escolhido)")}</span>
          <select value={c.estilo} className={sel} onChange={(e) => { const k = e.target.value; agendaAnualCfg.set({ estilo: k, cor: ESTILOS[k].cor, semanaComeca: ESTILOS[k].semana, modelo: "", ...(k === "joy" || k === "agendamento" ? { diasPorPagina: 1 } : {}) }); }}>
            {Object.entries(ESTILOS).map(([k, v]) => <option key={k} value={k}>{v.nome}</option>)}
          </select>
        </label>}
      </Sec>
      <Sec icone="✝" titulo={tl("Mensagem bíblica")} dica={c.mensagensBiblicas ? "ativada" : "desativada"}>
      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-1.5 font-semibold">
          <input type="checkbox" checked={!!c.mensagensBiblicas} onChange={(e) => agendaAnualCfg.set({ mensagensBiblicas: e.target.checked })} />{tl("✝ Mensagem bíblica em cada página")}{" "}<span className="font-normal text-[#8B6A1F]">{tl("(uma por página, sem repetir em sequência)")}</span>
        </label>
        {c.mensagensBiblicas && (
          <>
            <div className="flex flex-wrap gap-3 items-end">
              <label className="flex flex-col gap-1">{tl("Em quais páginas")}<select value={c.mbEscopo} onChange={(e) => agendaAnualCfg.set({ mbEscopo: e.target.value })} className={sel}>
                  <option value="dias">{tl("Só nos dias / semanas")}</option><option value="todas">{tl("Em todas as páginas")}</option>
                </select></label>
              <label className="flex flex-col gap-1">{tl("Posição")}<select value={c.mbPosicao} onChange={(e) => agendaAnualCfg.set({ mbPosicao: e.target.value })} className={sel}>
                  <option value="rodape">{tl("Embaixo da página")}</option><option value="topo">{tl("No topo da página")}</option>
                </select></label>
              <label className="flex flex-col gap-1">{tl("Ordem")}<select value={c.mbOrdem} onChange={(e) => agendaAnualCfg.set({ mbOrdem: e.target.value })} className={sel}>
                  <option value="embaralhar">{tl("Variada (sorteio fixo)")}</option><option value="sequencia">{tl("Em sequência por tema")}</option>
                </select></label>
            </div>
            <div>
              <div className="font-semibold mb-1">{tl("Temas")}{" "}<span className="font-normal text-[#8B6A1F]">{tl("(desmarque os que não quiser)")}</span></div>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                {TEMAS_MB.map((t) => (
                  <label key={t.id} className="flex items-center gap-1">
                    <input type="checkbox" disabled={c.mbSoMeus} checked={(c.mbTemas || {})[t.id] !== false} onChange={(e) => agendaAnualCfg.set({ mbTemas: { ...(base.mbTemas || {}), [t.id]: e.target.checked } })} />{t.nome}
                  </label>
                ))}
              </div>
            </div>
            <label className="flex flex-col gap-1">{tl("Meus versículos")}{" "}<span className="font-normal text-[#8B6A1F]">{tl("(opcional · um por linha, no formato: texto (Livro 1:1) — use a tradução que preferir)")}</span>
              <textarea rows={3} value={c.mbMeus} onChange={(e) => agendaAnualCfg.set({ mbMeus: e.target.value })} className="border rounded px-2 py-1 bg-white text-xs" placeholder={tl("O Senhor é o meu pastor; nada me faltará. (Salmos 23:1)")} />
            </label>
            <label className="flex items-center gap-1"><input type="checkbox" checked={!!c.mbSoMeus} onChange={(e) => agendaAnualCfg.set({ mbSoMeus: e.target.checked })} />{" "}{tl("Usar só os meus versículos")}</label>
            <p className="text-[11px] text-[#8B6A1F]">{tl("{0} mensagens disponíveis · {1} páginas com mensagem{2}.", { 0: listaMensagens(c).length, 1: montarPaginasAnual(c).filter((x) => x.vers != null).length, 2: listaMensagens(c).length && montarPaginasAnual(c).filter((x) => x.vers != null).length > listaMensagens(c).length ? " (as mensagens se repetem depois de acabar a lista)" : "" })}</p>
          </>
        )}
      </div>
      </Sec>
    </div>
  );
}
