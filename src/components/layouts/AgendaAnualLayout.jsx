// Agenda Anual Completa — Clássica, Pop Color e Planner. Todas as datas,
// dias da semana, semanas e feriados vêm do ano escolhido.
import Footer from "../Footer";
import Logo from "../Logo";
import { agendaAnualCfg } from "../../lib/configAgendaAnual";
import { capaCfg } from "../../lib/capaCfg";
import Watermark from "../Watermark";
import Background from "../Background";
import { mensagemDaPagina } from "../../lib/mensagensBiblicas";
import {
  DIAS_PT as DIAS_PT0, DIAS_EN as DIAS_EN0, DIAS_ES as DIAS_ES0, MESES_PT as MESES_PT0, MESES_EN as MESES_EN0, MESES_ES as MESES_ES0, dois as dois0, mix,
  semanaDoAno as semanaDoAno0, celulasMes as celulasMes0, cabecalhoSemana, mapaFeriados as mapaFeriados0, anoPorExtenso as anoPorExtenso0, INICIAIS, estacaoDoAno as estacaoDoAno0, diasRestantesAno as diasRestantesAno0,
} from "../../lib/configAgendaAnual";
import { SUF_FEIRA as SUF_FEIRA0, diasCurtos, iniciaisDias, tl } from "../../i18n";

/* ---------- Versão SEM DATA ----------
   Com cfg.semData todas as datas saem em branco (dia, dia da semana, mês, ano, semana, feriados,
   números dos calendários) para a pessoa preencher à mão e reaproveitar a agenda em qualquer ano. */
let SDATA = false;
const SD = () => SDATA;
const blankArr = (arr, txt) => new Proxy(arr, { get: (t, k) => (typeof k === "string" && /^\d+$/.test(k) && SDATA ? txt : t[k]) });
const DIAS_PT = blankArr(DIAS_PT0, "__________");
const MESES_PT = blankArr(MESES_PT0, "__________");
const DIAS_EN = blankArr(DIAS_EN0, "");
const DIAS_ES = blankArr(DIAS_ES0, "");
const MESES_EN = blankArr(MESES_EN0, "");
const MESES_ES = blankArr(MESES_ES0, "");
const SUF = () => (SDATA ? "" : SUF_FEIRA0);
const sep = (a, b) => (SDATA ? "" : `${a} · ${b}`);
const dois = (n) => (typeof n === "number" && Number.isNaN(n) ? "__" : dois0(n));
const dn = (n) => (typeof n === "number" && Number.isNaN(n) ? "__" : n);
const gd = (d) => (SDATA ? NaN : d.getDate());
const gm = (d) => (SDATA ? NaN : d.getMonth() + 1);
const nd = (d) => (SDATA ? "\u00A0" : d || "");
const semanaDoAno = (d, i) => (SDATA ? NaN : semanaDoAno0(d, i));
const estacaoDoAno = (d) => (SDATA ? "" : estacaoDoAno0(d));
const diasRestantesAno = (d) => (SDATA ? NaN : diasRestantesAno0(d));
const mapaFeriados = (a) => (SDATA ? {} : mapaFeriados0(a));
const anoPorExtenso = (a) => (SDATA ? "" : anoPorExtenso0(a));
const celulasMes = (a, m, i) => (SDATA ? Array.from({ length: 42 }, (_, k) => k + 1) : celulasMes0(a, m, i));
// ano de exibição: "20____" no modo sem data (continua valendo como número nas contas)
const anoSD = (n) => { const o = new Number(n); o.toString = () => "20____"; return o; };

const TXT = "#3a3a46";
// Escala do texto (configurável): multiplica os tamanhos de fonte em mm de todas as páginas.
const fs = (v) => {
  const k = Math.max(0.5, (Number(agendaAnualCfg.get().escalaTexto) || 100) / 100);
  return `${+(parseFloat(v) * k).toFixed(2)}mm`;
};

// Mensagem bíblica da página (opcional): só o texto em itálico e a referência.
function MensagemBiblica({ cfg }) {
  const m = mensagemDaPagina(cfg, cfg._vers);
  if (!m) return null;
  const len = m.texto.length;
  const tam = len > 150 ? 3.1 : len > 95 ? 3.5 : 4;
  return (
    <div className="shrink-0 text-center" style={{ padding: "1.2mm 12mm", margin: cfg.mbPosicao === "topo" ? "0 10mm 3mm" : "3mm 10mm 2mm" }}>
      <div style={{ fontFamily: cfg.fonteTitulo, fontStyle: "italic", fontSize: fs(`${tam}mm`), lineHeight: 1.35, color: "#4a4a55", margin: "1.2mm 0 0.8mm" }}>“{m.texto}”</div>
      {m.ref && <div style={{ fontSize: fs("2.6mm"), letterSpacing: "0.35mm", textTransform: "uppercase", color: cfg.cor, fontWeight: 700 }}>{m.ref}</div>}
    </div>
  );
}

function Shell({ children, cfg, props, pad = "10mm", fundo }) {
  const { fontFamily, watermarkSrc, watermarkOpacity, backgroundSrc, backgroundOpacity, footerName, footerType, colorTheme, customColors = {}, footerHidden } = props;
  return (
    <div className="printable-page relative overflow-hidden flex flex-col box-border select-none border-0 shadow-none rounded-none"
      style={{ backgroundColor: fundo || customColors.background || "#fff", fontFamily, color: TXT }}>
      {backgroundSrc && <Background src={backgroundSrc} opacity={backgroundOpacity} />}
      {watermarkSrc && <Watermark src={watermarkSrc} opacity={watermarkOpacity} />}
      {cfg._vers != null && cfg.mbPosicao === "topo" && <div className="relative z-10 shrink-0" style={{ paddingTop: "6mm" }}><MensagemBiblica cfg={cfg} /></div>}
      <div className="relative z-10 flex flex-col flex-1 min-h-0" style={{ padding: `${cfg._vers != null && cfg.mbPosicao === "topo" ? "4mm" : pad} ${pad} 0` }}>{children}</div>
      {cfg._vers != null && cfg.mbPosicao !== "topo" && <div className="relative z-10 shrink-0"><MensagemBiblica cfg={cfg} /></div>}
      <div className="relative z-10 shrink-0">
        <Footer name={footerName} type={footerType} colorTheme={colorTheme} customColors={customColors} fontFamily={fontFamily} hidden={footerHidden} />
      </div>
    </div>
  );
}

const Titulo = ({ cfg, children, sub, tam = "9mm" }) => (
  <div className="shrink-0 text-center" style={{ marginBottom: "5mm" }}>
    <h2 className="leading-none" style={{ fontFamily: cfg.fonteTitulo, color: cfg.cor, fontSize: tam }}>{children}</h2>
    {sub && <div style={{ fontSize: fs("3mm"), color: "#888", marginTop: "1.5mm", letterSpacing: "0.3mm" }}>{sub}</div>}
    <div style={{ height: "0.6mm", width: "26mm", background: mix(cfg.cor, 0.45), margin: "3mm auto 0", borderRadius: "1mm" }} />
  </div>
);

const Linhas = ({ n = 8, cor = "#d9d9e0", alt = "7mm", flex }) => (
  <div className={flex ? "flex-1 flex flex-col" : "flex flex-col"}>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} style={{ height: alt, borderBottom: `0.25mm solid ${cor}`, flex: flex ? 1 : "none" }} />
    ))}
  </div>
);
const Pontilhado = ({ cor = "#c9c9d3" }) => (
  <div className="flex-1" style={{ backgroundImage: `radial-gradient(${cor} 0.35mm, transparent 0.4mm)`, backgroundSize: "6mm 6mm", backgroundPosition: "3mm 3mm" }} />
);
const Caixa = ({ cfg, titulo, children, flex, style }) => (
  <div className={flex ? "flex flex-col flex-1 min-h-0" : "flex flex-col"} style={{ border: `0.3mm solid ${mix(cfg.cor, 0.35)}`, borderRadius: "2.5mm", overflow: "hidden", ...style }}>
    {titulo && <div style={{ background: mix(cfg.cor, 0.78), color: TXT, fontWeight: 700, fontSize: fs("3.2mm"), padding: "1.4mm 3mm", letterSpacing: "0.2mm" }}>{titulo}</div>}
    <div className="flex flex-col flex-1 min-h-0" style={{ padding: "1.5mm 3mm" }}>{children}</div>
  </div>
);
const Campo = ({ rotulo, cfg, w }) => (
  <div style={{ display: "flex", alignItems: "flex-end", gap: "2mm", height: "8mm", width: w, borderBottom: `0.25mm solid ${mix(cfg.cor, 0.3)}` }}>
    <span style={{ fontSize: fs("3mm"), color: "#666", whiteSpace: "nowrap" }}>{rotulo}</span>
  </div>
);

/* ---------- Mini calendário do mês ---------- */
function MiniMes({ ano, mes, cfg, destaque, tam = "2.6mm", feriados }) {
  const cel = celulasMes(ano, mes, cfg.semanaComeca);
  const cab = cabecalhoSemana(cfg.semanaComeca);
  return (
    <div style={{ fontSize: fs(tam), lineHeight: 1.25 }}>
      <div style={{ fontWeight: 700, color: cfg.cor, marginBottom: "0.8mm", fontSize: fs(`${parseFloat(tam) * 1.15}mm`) }}>{MESES_PT[mes]}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", textAlign: "center", gap: "0.2mm" }}>
        {cab.map((c, i) => <span key={`h${i}`} style={{ color: "#999", fontWeight: 700 }}>{c}</span>)}
        {cel.map((d, i) => {
          const col = (i % 7 + cfg.semanaComeca) % 7;
          const fer = d && feriados && feriados[`${mes + 1}-${d}`];
          const hoje = d && destaque === d;
          return (
            <span key={i} style={{
              color: hoje ? "#fff" : fer || col === 0 ? "#d6455d" : TXT,
              background: hoje ? cfg.cor : "transparent", borderRadius: SDATA ? 0 : "50%", fontWeight: fer ? 700 : 400,
              ...(SDATA ? { border: `0.2mm solid ${mix(cfg.cor, 0.4)}`, aspectRatio: "1.25 / 1" } : {}),
            }}>{nd(d)}</span>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Páginas fixas ---------- */
function Capa({ cfg, props }) {
  const cc = capaCfg.useStore();
  const { capaNome, capaFrase, logo } = props;
  const fam = cc.fonte || undefined;
  const alin = cc.alinh === "esq" ? "left" : cc.alinh === "dir" ? "right" : "center";
  const pop = cfg.estilo === "pop";
  const cores = [cfg.cor, mix(cfg.cor, 0.35), mix(cfg.cor, 0.65)];
  return (
    <Shell cfg={cfg} props={props} pad="0mm" fundo={mix(cfg.cor, 0.9)}>
      <div className="flex-1 relative" style={{ overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-30mm", right: "-30mm", width: "110mm", height: "110mm", borderRadius: "50%", background: cores[0], opacity: 0.9 }} />
        <div style={{ position: "absolute", top: "40mm", right: "30mm", width: "60mm", height: "60mm", borderRadius: pop ? "12mm" : "50%", background: cores[1], opacity: 0.8, transform: pop ? "rotate(18deg)" : "none" }} />
        <div style={{ position: "absolute", bottom: "-25mm", left: "-25mm", width: "100mm", height: "100mm", borderRadius: "50%", background: cores[2], opacity: 0.9 }} />
        <div style={{ position: "absolute", bottom: "50mm", left: "25mm", width: "28mm", height: "28mm", borderRadius: pop ? "6mm" : "50%", background: cores[0], opacity: 0.5, transform: pop ? "rotate(-12deg)" : "none" }} />
        <div style={{ position: "absolute", left: "12mm", right: "12mm", top: "98mm", textAlign: alin, transform: `translate(${cc.x}mm, ${cc.y}mm)` }}>
          {logo && <div style={{ display: "flex", justifyContent: alin === "left" ? "flex-start" : alin === "right" ? "flex-end" : "center", marginBottom: "6mm" }}><Logo src={logo} /></div>}
          <div style={{ fontFamily: fam || cfg.fonteTitulo, fontSize: fs("30mm"), lineHeight: 1, color: "#2a2a35", zoom: cc.tamAno / 100 }}>{String(cfg.ano)}</div>
          <div style={{ fontFamily: fam, fontSize: fs("7mm"), letterSpacing: "2.5mm", color: cc.corNome || "#2a2a35", marginTop: "5mm", zoom: cc.tamNome / 100 }}>{(capaNome || (cfg.estilo === "professor" ? tl("AGENDA DO PROFESSOR") : cfg.estilo === "estudante" ? tl("AGENDA DO ESTUDANTE") : cfg.estilo === "bemestar" ? tl("DIÁRIO DE BEM-ESTAR") : cfg.estilo === "negocios" ? tl("PLANNER DE NEGÓCIOS") : cfg.estilo === "planner" ? "PLANNER" : cfg.estilo === "agendamento" ? tl("AGENDAMENTOS") : tl("AGENDA"))).toUpperCase()}</div>
          <div style={{ fontFamily: fam, fontSize: fs("3.4mm"), color: "#555", marginTop: `${3 + cc.espaco}mm`, letterSpacing: "0.6mm", zoom: cc.tamFrase / 100 }}>{capaFrase || (cfg.estilo === "joy" || cfg.estilo === "agendamento" ? anoPorExtenso(cfg.ano) : cfg.estilo === "professor" ? tl("PLANEJAMENTO DO PROFESSOR") : cfg.estilo === "estudante" ? tl("ESTUDE COM FOCO, CONQUISTE COM CALMA") : cfg.estilo === "bemestar" ? tl("HÁBITOS · HUMOR · AUTOCUIDADO") : cfg.estilo === "negocios" ? tl("METAS · CLIENTES · CAIXA · CONTEÚDO") : cfg.estilo === "aurora" ? tl("UM DIA DE CADA VEZ") : cfg.estilo === "executiva" ? "EXECUTIVA · 6H ÀS 22H" : cfg.estilo === "classica" ? tl("COM HORÁRIO") : cfg.estilo === "pop" ? tl("POP COLOR") : "DATADO · SEMANAL E MENSAL")}</div>
        </div>
        <div style={{ position: "absolute", left: "30mm", right: "30mm", bottom: "30mm", textAlign: "center" }}>
          <div style={{ borderBottom: "0.3mm solid #2a2a35", height: "9mm" }} />
          <div style={{ fontSize: fs("3mm"), marginTop: "1.5mm" }}>{tl("Esta agenda pertence a")}</div>
        </div>
      </div>
    </Shell>
  );
}

function Dados({ cfg, props }) {
  const L = (rot) => <Campo rotulo={rot} cfg={cfg} />;
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg}>{tl("Meus dados")}</Titulo>
      <div className="flex flex-col gap-3 flex-1 min-h-0" style={{ fontSize: fs("3.2mm") }}>
        <Caixa cfg={cfg} titulo={tl("Dados pessoais")}>
          {L(tl("Nome:"))}{L(tl("Endereço:"))}
          <div className="grid grid-cols-2 gap-x-4">{L("Cidade/UF:")}{L("CEP:")}{L(tl("Telefone:"))}{L("Celular:")}{L("E-mail:")}{L("Nascimento:")}{L("CPF:")}{L("RG:")}</div>
        </Caixa>
        <Caixa cfg={cfg} titulo={tl("Dados comerciais")}>
          {L("Empresa:")}{L("Cargo:")}
          <div className="grid grid-cols-2 gap-x-4">{L(tl("Telefone:"))}{L("Ramal:")}</div>{L(tl("Endereço:"))}{L("E-mail:")}
        </Caixa>
        <Caixa cfg={cfg} titulo={tl("Saúde e emergência")}>
          <div className="grid grid-cols-2 gap-x-4">{L(tl("Tipo sanguíneo:"))}{L("Alergias:")}{L(tl("Plano de saúde:"))}{L("Nº carteirinha:")}</div>
          {L(tl("Contato de emergência:"))}{L(tl("Telefone:"))}
        </Caixa>
        <Caixa cfg={cfg} titulo={tl("Anotações importantes")} flex><Linhas n={6} flex /></Caixa>
      </div>
    </Shell>
  );
}

function Calendarios({ item, cfg, props }) {
  const fer = mapaFeriados(item.ano);
  const lista = Object.entries(fer).map(([k, nome]) => { const [m, d] = k.split("-").map(Number); return { m, d, nome }; }).sort((a, b) => a.m - b.m || a.d - b.d);
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={tl("Feriados nacionais e datas comemorativas em vermelho")}>{String(item.ano)}</Titulo>
      <div className="grid grid-cols-3 gap-x-5 gap-y-4" style={{ marginBottom: "4mm" }}>
        {Array.from({ length: 12 }).map((_, m) => <MiniMes key={m} ano={item.ano} mes={m} cfg={cfg} tam={`${2.9 * (cfg.escalaCal || 115) / 100}mm`} feriados={fer} />)}
      </div>
      <div className="flex-1 min-h-0" style={{ columns: 3, columnGap: "5mm", fontSize: fs("2.5mm"), lineHeight: 1.45, color: "#555" }}>
        {lista.map((f) => (
          <div key={`${f.m}-${f.d}`} style={{ breakInside: "avoid" }}><b style={{ color: "#d6455d" }}>{dois(f.d)}/{dois(f.m)}</b> {f.nome}</div>
        ))}
      </div>
    </Shell>
  );
}

function PlanAnual({ item, cfg, props, lista }) {
  const meses = lista ? MESES_PT.slice(item.parte * 3, item.parte * 3 + 3) : MESES_PT.slice(item.parte * 6, item.parte * 6 + 6);
  const tit = lista ? tl("Planejamento anual") : tl("Planejamento do ano");
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={String(cfg.ano)}>{tit}</Titulo>
      <div className={lista ? "flex flex-col gap-3 flex-1 min-h-0" : "grid grid-cols-2 gap-3 flex-1 min-h-0"} style={{ gridAutoRows: "1fr" }}>
        {meses.map((m) => (
          <Caixa key={m} cfg={cfg} titulo={m} flex><Linhas n={lista ? 8 : 6} flex /></Caixa>
        ))}
      </div>
    </Shell>
  );
}

function Anotacoes({ item, cfg, props }) {
  const pont = item.estilo === "pontilhado" || cfg.estilo === "planner";
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg}>{tl("Anotações")}</Titulo>
      <div className="flex-1 flex flex-col min-h-0" style={{ marginBottom: "6mm" }}>{pont ? <Pontilhado /> : <Linhas n={30} flex />}</div>
    </Shell>
  );
}

function Contatos({ cfg, props }) {
  const linha = mix(cfg.cor, 0.6);
  if (cfg.contatosModelo === "cartoes") {
    const Campo2 = ({ rotulo, grande }) => (
      <div className="flex flex-col justify-between flex-1" style={{ borderBottom: `0.25mm solid ${linha}`, minWidth: 0, minHeight: 0 }}>
        <span style={{ fontSize: fs("2.2mm"), letterSpacing: "0.3mm", textTransform: "uppercase", color: "#9a9aa5", fontWeight: grande ? 700 : 400 }}>{rotulo}</span>
      </div>
    );
    return (
      <Shell cfg={cfg} props={props}>
        <Titulo cfg={cfg}>{tl("Contatos")}</Titulo>
        <div className="grid grid-cols-2 flex-1 min-h-0" style={{ gridAutoRows: "1fr", gap: "3.5mm", marginBottom: "6mm" }}>
          {Array.from({ length: 12 }).map((_, k) => (
            <div key={k} className="flex min-h-0" style={{ borderRadius: "2.5mm", overflow: "hidden", border: `0.3mm solid ${mix(cfg.cor, 0.5)}`, background: mix(cfg.cor, 0.96) }}>
              <div className="shrink-0" style={{ width: "2.4mm", background: cfg.cor }} />
              <div className="flex-1 min-w-0 flex flex-col" style={{ padding: "1.4mm 3mm 1.6mm", gap: "0.6mm" }}>
                <Campo2 rotulo={tl("Nome")} grande />
                <div className="grid flex-1" style={{ gridTemplateColumns: "1fr 1fr", gap: "3mm" }}><Campo2 rotulo={tl("Telefone")} /><Campo2 rotulo={tl("Aniversário")} /></div>
                <Campo2 rotulo={tl("E-mail")} />
              </div>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  const cols = "31% 24% 28% 17%";
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg}>{tl("Contatos")}</Titulo>
      <div className="flex-1 min-h-0 flex flex-col" style={{ border: `0.35mm solid ${mix(cfg.cor, 0.3)}`, borderRadius: "2.5mm", overflow: "hidden", marginBottom: "6mm" }}>
        <div style={{ display: "grid", gridTemplateColumns: cols, background: cfg.cor, color: "#fff", fontWeight: 700, fontSize: fs("3mm"), letterSpacing: "0.2mm" }}>
          {[tl("Nome"), tl("Telefone"), tl("E-mail"), "Aniv."].map((t) => <div key={t} style={{ padding: "2mm 2mm", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t}</div>)}
        </div>
        {Array.from({ length: 16 }).map((_, k) => (
          <div key={k} className="flex-1" style={{ display: "grid", gridTemplateColumns: cols, borderTop: `0.25mm solid ${linha}`, background: k % 2 ? mix(cfg.cor, 0.95) : "transparent" }}>
            {[0, 1, 2, 3].map((j) => <div key={j} style={{ borderLeft: j ? `0.25mm solid ${mix(cfg.cor, 0.72)}` : "none" }} />)}
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ---------- Dia (clássica / pop) ---------- */
function DiaBloco({ ms, cfg, compacto }) {
  if (ms === null || ms === undefined) return <div className="flex-1" />;
  const d = new Date(ms);
  const dow = d.getDay();
  const fer = mapaFeriados(d.getFullYear())[`${d.getMonth() + 1}-${d.getDate()}`];
  const sem = semanaDoAno(d, cfg.semanaComeca);
  const pop = cfg.estilo === "pop";
  const dom = dow === 0 || fer;
  const horas = [];
  for (let h = cfg.horaIni; h <= cfg.horaFim; h += 1) horas.push(h);
  const cab = pop ? mix(cfg.cor, 0.8) : "transparent";
  return (
    <div className="flex flex-col flex-1 min-h-0" style={{ gap: compacto ? "1.5mm" : "3mm" }}>
      <div className="shrink-0" style={{ display: "flex", alignItems: "center", gap: "3mm", background: cab, borderRadius: pop ? "3mm" : 0, padding: pop ? "1.5mm 3mm" : "0 0 1.5mm", borderBottom: pop ? "none" : `0.5mm solid ${cfg.cor}` }}>
        <div style={{ fontFamily: cfg.fonteTitulo, fontSize: fs(compacto ? "11mm" : "16mm"), lineHeight: 1, color: dom ? "#d6455d" : cfg.cor }}>{dois(gd(d))}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: fs(compacto ? "4.6mm" : "5mm"), color: TXT }}>{DIAS_PT[dow]}{dow > 0 && dow < 6 ? SUF() : ""}</div>
          <div style={{ fontSize: fs("2.5mm"), color: "#888" }}>{sep(DIAS_EN[dow], DIAS_ES[dow])}</div>
          {fer && <div style={{ fontSize: fs("2.8mm"), color: "#d6455d", fontWeight: 700 }}>★ {typeof fer === "string" ? fer : fer.nome}</div>}
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontWeight: 700, fontSize: fs(compacto ? "4mm" : "5mm"), color: cfg.cor, textTransform: "uppercase", letterSpacing: "0.3mm" }}>{MESES_PT[d.getMonth()]}</div>
          <div style={{ fontSize: fs("2.5mm"), color: "#888" }}>{sep(MESES_EN[d.getMonth()], MESES_ES[d.getMonth()])}</div>
          <div style={{ fontSize: fs("2.8mm"), color: "#666" }}>{tl("{0} | Semana {1}", { 0: dn(diaDoAno(d)) === "__" ? "___" : String(diaDoAno(d)).padStart(3, "0"), 1: dois(sem) })}</div>
        </div>
      </div>
      <div className="flex flex-1 min-h-0" style={{ gap: "3mm" }}>
        <div className="flex flex-col" style={{ flex: "1 1 64%", minWidth: 0 }}>
          {horas.map((h) => (
            <div key={h} style={{ flex: 1, display: "flex", alignItems: "flex-end", borderBottom: `0.25mm solid ${mix(cfg.cor, 0.55)}`, minHeight: 0 }}>
              <span style={{ fontSize: fs(compacto ? "3.8mm" : "2.8mm"), color: cfg.cor, fontWeight: 700, width: compacto ? "11mm" : "9mm" }}>{dois(h)}h</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col" style={{ flex: "1 1 36%", gap: "2mm", minWidth: 0 }}>
          <MiniMes ano={d.getFullYear()} mes={d.getMonth()} cfg={cfg} destaque={gd(d)} tam={compacto ? (pop ? "2.4mm" : "2.9mm") : "2.6mm"} feriados={mapaFeriados(d.getFullYear())} />
          {(compacto ? (pop ? ["Notas", tl("Prioridades"), tl("Gratidão")] : [tl("Anotações")]) : [tl("Prioridades"), tl("Tarefas"), tl("Gratidão"), "Notas"]).map((t) => (
            <Caixa key={t} cfg={cfg} titulo={t} flex style={{ borderRadius: pop ? "3mm" : "1mm", ...(compacto && pop ? { flex: t === "Notas" ? "0.8 0 auto" : "1.2 0 auto", minHeight: t === "Notas" ? "17mm" : "21mm" } : {}) }}>
              {compacto && pop && t !== "Notas"
                ? [1, 2, 3].map((n) => <div key={n} style={{ flex: 1, display: "flex", alignItems: "flex-end", gap: "1.5mm", borderBottom: `0.25mm solid #d9d9e0`, fontSize: fs("2.8mm"), color: cfg.cor, fontWeight: 700 }}>{n}</div>)
                : <Linhas n={compacto ? 8 : 4} flex alt={compacto ? "7mm" : "5mm"} />}
            </Caixa>
          ))}
        </div>
      </div>
    </div>
  );
}
function diaDoAno(d) {
  if (SDATA) return NaN;
  return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 1)) / 86400000) + 1;
}

function Dia({ item, cfg, props }) {
  const dois2 = item.dias.length === 2;
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "4mm", paddingBottom: "4mm" }}>
        {item.dias.map((ms, i) => (
          <div key={i} className="flex flex-col flex-1 min-h-0" style={i > 0 ? { borderTop: `0.3mm dashed ${mix(cfg.cor, 0.3)}`, paddingTop: "3mm" } : {}}>
            <DiaBloco ms={ms} cfg={cfg} compacto={dois2} />
          </div>
        ))}
      </div>
    </Shell>
  );
}


/* ---------- Estilo Agendamento (azul) ---------- */
const AG_FRASES = [tl("O que você faz hoje pode melhorar todos os amanhãs."), tl("Pequenos passos todos os dias levam longe."), tl("Organização é o primeiro passo para o sucesso."), tl("Cuide de cada cliente como se fosse único."), tl("Foque no que importa e o resto se ajeita."), tl("Disciplina transforma planos em resultados."), tl("Cada atendimento é uma nova oportunidade."), "Quem planeja, conquista.", tl("Gratidão abre portas."), tl("Faça o seu melhor, sempre."), tl("Constância vence o talento."), tl("Termine o ano com orgulho do caminho.")];
const nomeDia = (dow) => `${DIAS_PT[dow]}${dow > 0 && dow < 6 ? SUF() : ""}`;
function AgFeriados({ item, cfg, props }) {
  const a = item.ano;
  const f = Object.entries(mapaFeriados(a)).map(([k, v]) => { const [m, d] = k.split("-").map(Number); return [m, d, typeof v === "string" ? v : v.nome]; });
  const extras = [[3, 8, tl("Dia Inter. da Mulher")], [6, 12, tl("Dia dos Namorados")]];
  const nth = (m, n) => { const d1 = new Date(a, m - 1, 1).getDay(); return 1 + ((7 - d1) % 7) + (n - 1) * 7; };
  extras.push([5, nth(5, 2), tl("Dia das Mães")], [8, nth(8, 2), tl("Dia dos Pais")]);
  const todos = [...f, ...extras].sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <Titulo cfg={cfg} sub={tl("Feriados nacionais e datas comemorativas")} tam="9mm">{tl("Calendário {0}", { 0: a })}</Titulo>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "4mm", paddingBottom: "4mm" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "3mm 4mm" }}>
          {Array.from({ length: 12 }, (_, m) => <MiniMes key={m} ano={a} mes={m} cfg={cfg} tam="2.4mm" feriados={mapaFeriados(a)} />)}
        </div>
        <Caixa cfg={cfg} titulo={tl("Feriados e datas comemorativas {0}", { 0: a })} flex>
          <div style={{ columnCount: 2, columnGap: "5mm", fontSize: fs("2.8mm"), lineHeight: 1.7 }}>
            {todos.map(([m, d, n], i) => <div key={i} style={{ breakInside: "avoid" }}><b style={{ color: cfg.cor }}>{dois(d)}.{dois(m)}</b> · {n}</div>)}
          </div>
        </Caixa>
      </div>
    </Shell>
  );
}
function AgMes({ item, cfg, props }) {
  const m = item.mes, ano = cfg.ano;
  const cel = celulasMes(ano, m, 1);
  const fer = mapaFeriados(ano);
  const feriadosMes = Object.entries(fer).filter(([k]) => Number(k.split("-")[0]) === m + 1).map(([k, v]) => [Number(k.split("-")[1]), typeof v === "string" ? v : v.nome]).sort((a, b) => a[0] - b[0]);
  return (
    <Shell cfg={cfg} props={props} pad="9mm" fundo={mix(cfg.cor, 0.94)}>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "4mm", paddingBottom: "4mm" }}>
        <div className="shrink-0 text-center" style={{ background: cfg.cor, color: "#fff", borderRadius: "4mm", padding: "7mm 4mm" }}>
          <div style={{ fontFamily: cfg.fonteTitulo, fontSize: fs("17mm"), lineHeight: 1 }}>{MESES_PT[m]}</div>
          <div style={{ fontSize: fs("3.4mm"), letterSpacing: "1mm", marginTop: "2mm" }}>{SDATA ? "20____" : ano}</div>
        </div>
        <div className="shrink-0 text-center" style={{ fontStyle: "italic", fontSize: fs("3.4mm"), color: cfg.cor }}>{AG_FRASES[m]}</div>
        <Caixa cfg={cfg} titulo={tl("Calendário do mês")}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", textAlign: "center", fontSize: fs("3.2mm"), gap: "1mm" }}>
            {diasCurtos(1).map((c) => <b key={c} style={{ color: cfg.cor }}>{c}</b>)}
            {cel.map((d, i) => { const f = d && fer[`${m + 1}-${d}`]; return <span key={i} style={{ padding: "1mm 0", color: f || i % 7 === 6 ? "#d6455d" : TXT, fontWeight: f ? 700 : 400 }}>{nd(d)}</span>; })}
          </div>
          {feriadosMes.map(([d, n]) => <div key={d} style={{ fontSize: fs("2.8mm"), color: "#d6455d", marginTop: "1mm" }}>{dois(d)} · {n}</div>)}
        </Caixa>
        <Caixa cfg={cfg} titulo={tl("Ações / promoções / pacotes")} flex style={{ minHeight: "60mm" }}><Linhas n={8} flex alt={tl("6mm")} /></Caixa>
      </div>
    </Shell>
  );
}
function AgTabela({ cfg, cols, n, flex, minRow = "5.5mm" }) {
  const g = cols.map((c) => c[1]).join(" ");
  const bd = `0.2mm solid ${mix(cfg.cor, 0.5)}`;
  return (
    <div style={{ border: `0.3mm solid ${mix(cfg.cor, 0.35)}`, borderRadius: "2mm", overflow: "hidden", display: "flex", flexDirection: "column", flex: flex ? 1 : "none", minHeight: 0 }}>
      <div style={{ display: "grid", gridTemplateColumns: g, background: cfg.cor, color: "#fff", fontWeight: 700, fontSize: fs("2.8mm") }}>{cols.map((c) => <div key={c[0]} style={{ padding: "1mm 2mm" }}>{c[0]}</div>)}</div>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} style={{ flex: 1, minHeight: minRow, display: "grid", gridTemplateColumns: g, borderTop: bd }}>
          {cols.map((c, j) => <div key={j} style={{ borderLeft: j ? bd : "none" }} />)}
        </div>
      ))}
    </div>
  );
}
function AgFin({ item, cfg, props }) {
  const n = diasNoMes(cfg.ano, item.mes);
  const quad = (t) => <div key={t} style={{ border: `0.3mm solid ${mix(cfg.cor, 0.35)}`, background: mix(cfg.cor, 0.92), borderRadius: "2mm", padding: "1.5mm 2mm", height: "11mm", fontWeight: 700, color: cfg.cor, fontSize: fs("2.8mm") }}>{t}</div>;
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <Titulo cfg={cfg} sub={tl("{0} · {1} — entradas e saídas diárias", { 0: MESES_PT[item.mes], 1: cfg.ano })} tam="8mm">{tl("Financeiro mensal")}</Titulo>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm", paddingBottom: "4mm" }}>
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "3mm" }}>{[tl("Saldo anterior"), tl("Entradas"), tl("Saídas"), tl("Saldo do mês")].map(quad)}</div>
        <AgTabela cfg={cfg} flex n={n} cols={[[tl("Data"), "11%"], [tl("Dinheiro"), "20%"], [tl("Cartão"), "20%"], [tl("Pix"), "20%"], [tl("Saídas"), "20%"], [tl("Total"), "9%"]]} />
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3mm" }}>
          <Caixa cfg={cfg} titulo={tl("Gastos fixos")}><Linhas n={2} alt={tl("5mm")} /></Caixa>
          <Caixa cfg={cfg} titulo={tl("Gastos variáveis")}><Linhas n={2} alt={tl("5mm")} /></Caixa>
        </div>
      </div>
    </Shell>
  );
}
function diasNoMes(a, m) { return new Date(a, m + 1, 0).getDate(); }
function AgDia({ item, cfg, props }) {
  const d = new Date(item.dia), dow = d.getDay();
  const fer = mapaFeriados(d.getFullYear())[`${d.getMonth() + 1}-${d.getDate()}`];
  const dom = dow === 0 || fer;
  const horas = [7, 9, 11, 13, 15, 17, 19, 21];
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm", paddingBottom: "4mm" }}>
        <div className="shrink-0" style={{ display: "flex", alignItems: "center", gap: "3mm", background: cfg.cor, color: "#fff", borderRadius: "3mm", padding: "2.5mm 4mm" }}>
          <div style={{ fontFamily: cfg.fonteTitulo, fontSize: fs("13mm"), lineHeight: 1, color: dom ? "#ffd3da" : "#fff" }}>{dois(gd(d))}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: fs("4.6mm") }}>{nomeDia(dow)}</div>
            {fer && <div style={{ fontSize: fs("2.8mm"), color: "#ffd3da" }}>★ {typeof fer === "string" ? fer : fer.nome}</div>}
          </div>
          <div style={{ fontSize: fs("3.2mm"), letterSpacing: "0.4mm", textAlign: "right" }}>{MESES_PT[d.getMonth()].toUpperCase()}</div>
        </div>
        <div className="flex flex-1 min-h-0" style={{ gap: "3mm" }}>
          <div className="flex flex-col" style={{ flex: "0 0 30%" }}>
            {horas.map((h) => (
              <div key={h} style={{ flex: 1, minHeight: "15mm", borderBottom: `0.25mm solid ${mix(cfg.cor, 0.55)}`, display: "flex", alignItems: "flex-end" }}>
                <span style={{ fontSize: fs("2.8mm"), color: cfg.cor, fontWeight: 700 }}>{dois(h)}:00</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col flex-1 min-w-0" style={{ gap: "3mm" }}>
            <AgTabela cfg={cfg} flex n={8} minRow="12mm" cols={[["Cliente / Contato", "64%"], [tl("Valor"), "36%"]]} />
            <Caixa cfg={cfg} titulo={tl("Financeiro diário")}>
              <div style={{ fontSize: fs("2.8mm"), lineHeight: 2.2 }}>
                {[tl("Total entradas"), tl("Total saídas"), "Total do dia"].map((t) => <div key={t} style={{ borderBottom: `0.25mm solid ${mix(cfg.cor, 0.5)}`, fontWeight: t === "Total do dia" ? 700 : 400 }}>{t}</div>)}
              </div>
            </Caixa>
          </div>
        </div>
      </div>
    </Shell>
  );
}
function AgAnalise({ item, cfg, props }) {
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <Titulo cfg={cfg} sub={tl("{0} · {1} — analise os atendimentos e planeje o próximo mês", { 0: MESES_PT[item.mes], 1: cfg.ano })} tam="8mm">{tl("Análise mensal")}</Titulo>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "4mm", paddingBottom: "4mm" }}>
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "3mm" }}>
          {[tl("Clientes atendidos"), tl("Novos clientes"), tl("Cancelamentos"), tl("Retornos")].map((t) => (
            <div key={t} style={{ border: `0.3mm solid ${mix(cfg.cor, 0.35)}`, background: mix(cfg.cor, 0.92), borderRadius: "2.5mm", padding: "2mm", height: "20mm", textAlign: "center", fontWeight: 700, color: cfg.cor, fontSize: fs("2.8mm") }}>{t}</div>
          ))}
        </div>
        <Caixa cfg={cfg} titulo={tl("Pontos positivos do mês")} flex style={{ minHeight: "60mm" }}><Linhas n={6} flex alt={tl("6mm")} /></Caixa>
        <Caixa cfg={cfg} titulo={tl("Adequações para o próximo mês")} flex style={{ minHeight: "60mm" }}><Linhas n={6} flex alt={tl("6mm")} /></Caixa>
      </div>
    </Shell>
  );
}

/* ---------- Estilo Joy ---------- */
function DiaJoy({ item, cfg, props }) {
  const d = new Date(item.dia);
  const dow = d.getDay();
  const fer = mapaFeriados(d.getFullYear())[`${d.getMonth() + 1}-${d.getDate()}`];
  const dom = dow === 0 || fer;
  const par = d.getDate() % 2 === 0;
  const horas = [];
  for (let h = cfg.horaIni; h <= cfg.horaFim; h += 1) horas.push(h);
  const lateral = (
    <div className="shrink-0" style={{ width: "9mm", background: cfg.cor, borderRadius: "3mm", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "3mm 0" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "1.2mm", fontSize: fs("2.6mm"), fontWeight: 700 }}>
        {Array.from({ length: 7 }, (_, i) => (i + cfg.semanaComeca) % 7).map((w) => (
          <span key={w} style={{ width: "5mm", height: "5mm", borderRadius: "50%", display: "grid", placeItems: "center", background: !SDATA && w === dow ? "#fff" : "transparent", color: !SDATA && w === dow ? cfg.cor : "#fff" }}>{iniciaisDias(0)[w]}</span>
        ))}
      </div>
      <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", letterSpacing: "1mm", fontSize: fs("3.6mm"), fontWeight: 700 }}>{MESES_PT[d.getMonth()].toUpperCase()}</div>
    </div>
  );
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-1 min-h-0" style={{ gap: "3mm", paddingBottom: "4mm", flexDirection: par ? "row-reverse" : "row" }}>
        {lateral}
        <div className="flex flex-col flex-1 min-h-0 min-w-0" style={{ gap: "2.5mm" }}>
          <div className="shrink-0" style={{ display: "flex", alignItems: "center", gap: "3mm", borderBottom: `0.5mm solid ${cfg.cor}`, paddingBottom: "1.5mm" }}>
            <div style={{ fontFamily: cfg.fonteTitulo, fontSize: fs("16mm"), lineHeight: 1, color: dom ? "#d6455d" : cfg.cor }}>{dois(gd(d))}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: fs("5mm") }}>{DIAS_PT[dow]}{dow > 0 && dow < 6 ? SUF() : ""}</div>
              <div style={{ fontSize: fs("2.6mm"), color: "#888" }}>{sep(DIAS_EN[dow], DIAS_ES[dow])}</div>
              {fer && <div style={{ fontSize: fs("2.8mm"), color: "#d6455d", fontWeight: 700 }}>★ {typeof fer === "string" ? fer : fer.nome}</div>}
            </div>
            {!par && <div style={{ fontSize: fs("2.8mm"), fontWeight: 700, color: cfg.cor, border: `0.3mm solid ${cfg.cor}`, borderRadius: "5mm", padding: "0.8mm 3mm", whiteSpace: "nowrap" }}>{tl("☐ importante")}</div>}
          </div>
          <div className="shrink-0" style={{ border: `0.3mm solid ${mix(cfg.cor, 0.35)}`, borderRadius: "2.5mm", padding: "1.2mm 3mm", background: mix(cfg.cor, 0.9) }}>
            <div style={{ fontWeight: 700, fontSize: fs("3mm"), color: cfg.cor }}>{tl("Gratidão de hoje")}</div>
            <Linhas n={2} alt={tl("5.5mm")} />
          </div>
          <div className="flex flex-1 min-h-0" style={{ gap: "3mm" }}>
            <div className="flex flex-col" style={{ flex: "1 1 56%", minWidth: 0 }}>
              {horas.map((h) => (
                <div key={h} style={{ flex: 1, display: "flex", alignItems: "flex-end", borderBottom: `0.25mm solid ${mix(cfg.cor, 0.55)}`, minHeight: 0 }}>
                  <span style={{ fontSize: fs("2.8mm"), color: cfg.cor, fontWeight: 700 }}>{dois(h)}:00</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col" style={{ flex: "1 1 44%", gap: "2mm", minWidth: 0 }}>
              {par && <div className="shrink-0"><MiniMes ano={d.getFullYear()} mes={d.getMonth()} cfg={cfg} destaque={gd(d)} tam="2.3mm" feriados={mapaFeriados(d.getFullYear())} /></div>}
              {[tl("Prioridades"), tl("Tarefas"), "Notas"].map((t) => (
                <Caixa key={t} cfg={cfg} titulo={t} flex style={{ minHeight: "24mm" }}><Linhas n={4} flex alt={tl("5mm")} /></Caixa>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

function MesJoy({ item, cfg, props }) {
  const ano = cfg.ano, m = item.mes;
  const cel = celulasMes(ano, m, cfg.semanaComeca);
  const cab = diasCurtos(0);
  const cabs = Array.from({ length: 7 }, (_, i) => cab[(i + cfg.semanaComeca) % 7]);
  const fer = mapaFeriados(ano);
  const feriadosMes = Object.entries(fer).filter(([k]) => Number(k.split("-")[0]) === m + 1).map(([k, v]) => [Number(k.split("-")[1]), typeof v === "string" ? v : v.nome]).sort((a, b) => a[0] - b[0]);
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "4mm", paddingBottom: "4mm" }}>
        <div className="shrink-0 text-center">
          <div style={{ fontFamily: cfg.fonteTitulo, fontSize: fs("14mm"), color: cfg.cor, lineHeight: 1 }}>{MESES_PT[m]}</div>
          <div style={{ fontSize: fs("3mm"), color: "#888", letterSpacing: "0.5mm" }}>{SDATA ? "20____" : ano}</div>
        </div>
        <Caixa cfg={cfg} titulo={tl("Este mês eu preciso fazer")} flex style={{ minHeight: "48mm" }}><Linhas n={8} flex alt={tl("5mm")} /></Caixa>
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "4mm" }}>
          <Caixa cfg={cfg} titulo={tl("Calendário")}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", textAlign: "center", fontSize: fs("3mm"), gap: "0.6mm" }}>
              {cabs.map((c) => <b key={c} style={{ color: cfg.cor }}>{c}</b>)}
              {cel.map((d, i) => {
                const col = (i % 7 + cfg.semanaComeca) % 7;
                const f = d && fer[`${m + 1}-${d}`];
                return <span key={i} style={{ padding: "0.5mm 0", color: f || col === 0 ? "#d6455d" : TXT, fontWeight: f ? 700 : 400 }}>{nd(d)}</span>;
              })}
            </div>
            {feriadosMes.map(([d, n]) => <div key={d} style={{ fontSize: fs("2.8mm"), color: "#d6455d" }}>{dois(d)} · {n}</div>)}
          </Caixa>
          <Caixa cfg={cfg} titulo={tl("Datas importantes")}><Linhas n={7} flex alt={tl("5mm")} /></Caixa>
        </div>
      </div>
    </Shell>
  );
}

function JoyFin({ item, cfg, props }) {
  const cab = (t) => <div style={{ background: mix(cfg.cor, 0.78), fontWeight: 700, fontSize: fs("2.8mm"), padding: "1mm 2mm" }}>{t}</div>;
  const tabela = (cols, n) => (
    <div style={{ border: `0.3mm solid ${mix(cfg.cor, 0.35)}`, borderRadius: "2mm", overflow: "hidden", display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <div style={{ display: "grid", gridTemplateColumns: cols.map((c) => c[1]).join(" ") }}>{cols.map((c) => <div key={c[0]}>{cab(c[0])}</div>)}</div>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} style={{ flex: 1, display: "grid", gridTemplateColumns: cols.map((c) => c[1]).join(" "), borderTop: `0.2mm solid ${mix(cfg.cor, 0.5)}` }}>
          {cols.map((c, j) => <div key={j} style={{ borderLeft: j ? `0.2mm solid ${mix(cfg.cor, 0.5)}` : "none" }} />)}
        </div>
      ))}
    </div>
  );
  const total = (t) => <div style={{ fontSize: fs("2.8mm"), fontWeight: 700, color: cfg.cor, borderBottom: `0.25mm solid ${mix(cfg.cor, 0.4)}`, padding: "1mm 0" }}>{t}</div>;
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <Titulo cfg={cfg} sub={String(cfg.ano)} tam="8mm">{tl("Controle financeiro — {0}", { 0: MESES_PT[item.mes] })}</Titulo>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm", paddingBottom: "4mm" }}>
        <div className="flex flex-col" style={{ flex: "0 0 29mm" }}>{tabela([[tl("Dia"), "12%"], [tl("Origem"), "62%"], [tl("Valor"), "26%"]], 3)}{total(tl("Total de entradas"))}</div>
        <div className="flex flex-col" style={{ flex: "0 0 29mm" }}>{tabela([[tl("Dia"), "12%"], [tl("Gasto fixo"), "44%"], [tl("Valor"), "22%"], [tl("Pago"), "22%"]], 3)}{total(tl("Total de gastos fixos"))}</div>
        <div className="flex flex-col flex-1" style={{ minHeight: "50mm" }}>{tabela([[tl("Dia"), "9%"], [tl("Descrição"), "31%"], [tl("Valor"), "15%"], [tl("Dinheiro"), "11%"], [tl("Débito"), "11%"], [tl("Crédito"), "11%"], [tl("Parcelas"), "12%"]], 7)}{total(tl("Total de gastos variáveis"))}</div>
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "3mm", fontSize: fs("2.8mm") }}>
          {[tl("Saldo anterior"), tl("Entradas"), tl("Saídas"), tl("Saldo atual")].map((t) => <div key={t} style={{ border: `0.3mm solid ${mix(cfg.cor, 0.35)}`, borderRadius: "2mm", padding: "1.5mm 2mm", height: "11mm", fontWeight: 700, color: cfg.cor }}>{t}</div>)}
        </div>
      </div>
    </Shell>
  );
}

/* ---------- Dia com linhas (modelo A5: cabeçalho com filetes, linhas, 2 mini calendários e caixa de anotações) ---------- */
const Filete = ({ cfg }) => <div style={{ flex: 1, height: "1.3mm", borderTop: `0.5mm solid ${cfg.cor}`, borderBottom: `0.25mm solid ${cfg.cor}` }} />;
function BlocoLinhas({ ms, cfg, n }) {
  const d = new Date(ms);
  const dow = d.getDay();
  const fer = mapaFeriados(d.getFullYear())[`${d.getMonth() + 1}-${d.getDate()}`];
  const vermelho = dow === 0 || fer;
  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="shrink-0" style={{ marginBottom: "1mm" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "3mm" }}>
          <Filete cfg={cfg} />
          <span style={{ fontSize: fs("4.2mm"), letterSpacing: "0.3mm", fontWeight: 700, color: vermelho ? "#d6455d" : cfg.cor, whiteSpace: "nowrap", textTransform: "uppercase" }}>{tl("{0} de {1}", { 0: dois(gd(d)), 1: MESES_PT[d.getMonth()] })}</span>
          <Filete cfg={cfg} />
        </div>
        <div style={{ textAlign: "center", fontSize: fs("3mm"), color: fer ? "#d6455d" : "#888", marginTop: "0.8mm" }}>
          {DIAS_PT[dow]}{dow > 0 && dow < 6 ? SUF() : ""}{fer ? ` · ★ ${typeof fer === "string" ? fer : fer.nome}` : ""}
        </div>
      </div>
      <Linhas n={n} flex cor={mix(cfg.cor, 0.45)} />
    </div>
  );
}
function DiaLinhas({ item, cfg, props }) {
  const ref = new Date(item.dias[0]);
  const feriados = mapaFeriados(ref.getFullYear());
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "4mm", paddingBottom: "3mm" }}>
        {item.dias.map((ms, i) => <BlocoLinhas key={i} ms={ms} cfg={cfg} n={item.dias.length === 2 ? 9 : 20} />)}
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "1fr 2.3fr", gap: "4mm", height: item.dias.length === 2 ? "30mm" : "36mm", alignItems: "stretch" }}>
          <MiniMes ano={ref.getFullYear()} mes={ref.getMonth()} cfg={cfg} destaque={item.dias.length === 1 ? gd(ref) : 0} tam="2.8mm" feriados={feriados} />
          <div style={{ border: `0.4mm solid ${cfg.cor}`, borderRadius: "1.5mm", padding: "1.5mm 2.5mm", fontSize: fs("3mm"), color: cfg.cor, fontWeight: 700 }}>{tl("Anotações")}</div>
        </div>
      </div>
    </Shell>
  );
}
function MesGrade({ item, cfg, props }) {
  const ano = agendaAnualCfg.get().ano;
  const n = new Date(ano, item.mes + 1, 0).getDate();
  const feriados = mapaFeriados(ano);
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="shrink-0" style={{ display: "flex", alignItems: "center", gap: "3mm", marginBottom: "4mm" }}>
        <Filete cfg={cfg} />
        <span style={{ fontSize: fs("4.4mm"), fontWeight: 700, letterSpacing: "0.3mm", textTransform: "uppercase", whiteSpace: "nowrap" }}>{tl("Planejamento {0}", { 0: MESES_PT[item.mes] })}</span>
        <Filete cfg={cfg} />
      </div>
      <div className="flex-1 min-h-0" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gridTemplateRows: "repeat(8, 1fr)", gap: "0", border: `0.3mm solid ${mix(cfg.cor, 0.2)}` }}>
        {Array.from({ length: 32 }).map((_, i) => {
          const d = i < n ? i + 1 : 0;
          const dt = d ? new Date(ano, item.mes, d) : null;
          const verm = dt && (dt.getDay() === 0 || feriados[`${item.mes + 1}-${d}`]);
          return (
            <div key={i} style={{ border: `0.2mm solid ${mix(cfg.cor, 0.2)}`, padding: "1mm 1.6mm", fontSize: fs("2.8mm"), fontWeight: 700, color: verm ? "#d6455d" : TXT }}>
              {d ? <>{dois(d)} <span style={{ fontWeight: 400, color: "#999", fontSize: fs("2.3mm") }}>{DIAS_PT[dt.getDay()].slice(0, 3)}</span></> : ""}
            </div>
          );
        })}
      </div>
      <div className="shrink-0" style={{ display: "flex", gap: "6mm", justifyContent: "center", padding: "4mm 0", fontSize: fs("2.8mm"), color: "#777" }}>
        {["○", "○", "○", "○"].map((c, i) => <span key={i} style={{ display: "inline-flex", alignItems: "flex-end", gap: "1.5mm" }}>{c}<span style={{ display: "inline-block", width: "22mm", borderBottom: `0.25mm solid ${mix(cfg.cor, 0.5)}` }} /></span>)}
      </div>
    </Shell>
  );
}

/* ---------- Planner ---------- */
// Roda da vida completa: 12 áreas em 4 grupos coloridos, 10 anéis numerados (0–10), rótulos em caixinhas e faixa com o nome do grupo.
const RODA_GRUPOS = [
  { nome: tl("PESSOAL"), cor: "#d6247f", fundo: "#fbd3e3", areas: [tl("Saúde\ne disposição"), "Desenvolvimento\nintelectual", tl("Equilíbrio\nemocional")] },
  { nome: tl("PROFISSIONAL"), cor: "#1f9d55", fundo: "#d3e8d0", areas: [tl("Realização\ne propósito"), "Recursos\nfinanceiros", tl("Contribuição\nsocial")] },
  { nome: tl("RELACIONAMENTOS"), cor: "#e8662b", fundo: "#fcd9c4", areas: [tl("Família"), "Relacionamento\namoroso", "Vida\nsocial"] },
  { nome: tl("QUALIDADE DE VIDA"), cor: "#1f5f99", fundo: "#d5d9ee", areas: [tl("Hobbies\ne diversão"), "Plenitude\ne felicidade", tl("Espiritualidade")] },
];
function Roda({ cfg, props }) {
  const c = 110, r0 = 9, rAnel = 62, rCx = 80, rBanda1 = 83, rBanda2 = 101;
  const pt = (r, a) => [c + r * Math.sin((a * Math.PI) / 180), c - r * Math.cos((a * Math.PI) / 180)];
  const arco = (r, a1, a2) => { const [x1, y1] = pt(r, a1), [x2, y2] = pt(r, a2); return `A ${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2} ${y2}`; };
  const setor = (ra, rb, a1, a2) => { const [x1, y1] = pt(rb, a1), [x2, y2] = pt(ra, a2); return `M ${x1} ${y1} ${arco(rb, a1, a2)} L ${x2} ${y2} ${arco(ra, a2, a1).replace(" 1 ", " 0 ")} Z`; };
  const passo = (rAnel - r0) / 10;
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={tl("Pinte de 0 a 10 cada área e veja onde equilibrar")}>{tl("Roda da vida")}</Titulo>
      <svg viewBox="0 0 220 220" style={{ width: "136mm", height: "136mm", margin: "0 auto", maxWidth: "100%" }}>
        {RODA_GRUPOS.map((g, gi) => {
          const a0 = gi * 90, topo = gi === 0 || gi === 3; // grupos de cima: texto sai da esquerda p/ direita no sentido horário
          const rBase = topo ? rBanda1 + 4.2 : rBanda2 - 4.2;
          const d = topo ? tl("M {0} {1}", { 0: pt(rBase, a0 + 2).join(" "), 1: arco(rBase, a0 + 2, a0 + 88) }) : tl("M {0} {1}", { 0: pt(rBase, a0 + 88).join(" "), 1: arco(rBase, a0 + 88, a0 + 2).replace(" 1 ", " 0 ") });
          return (
            <g key={g.nome}>
              <path d={setor(rBanda1, rBanda2, a0 + 0.8, a0 + 89.2)} fill={g.fundo} />
              <path id={`rv-${gi}`} d={d} fill="none" />
              <text fontSize="5.6" fontWeight="800" letterSpacing="0.5" fill={g.cor} fontFamily="inherit"><textPath href={`#rv-${gi}`} startOffset="50%" textAnchor="middle">{g.nome}</textPath></text>
              {g.areas.map((t, si) => {
                const a1 = a0 + si * 30, a2 = a1 + 30, am = a1 + 15, [tx, ty] = pt((rAnel + rCx) / 2 + 3, am);
                const gira = am > 90 && am < 270, rot = gira ? am + 90 : am - 90 + 0; // texto tangente, sempre "em pé"
                const rotT = gira ? am - 180 : am;
                const linhas = t.split("\n");
                return (
                  <g key={t}>
                    <path d={setor(rAnel, rCx, a1 + 0.2, a2 - 0.2)} fill="#fff" stroke={g.cor} strokeWidth="0.55" />
                    <text transform={`translate(${tx} ${ty}) rotate(${rotT})`} fontSize="3.15" fontWeight="700" fill={g.cor} textAnchor="middle" fontFamily="inherit">
                      {linhas.map((l, li) => <tspan key={li} x="0" y={(li - (linhas.length - 1) / 2) * 3.5 + 1.1}>{l}</tspan>)}
                    </text>
                    {Array.from({ length: 10 }, (_, k) => {
                      const [nx, ny] = pt(r0 + passo * (k + 0.5), am);
                      const rr = gira ? am - 90 + 180 : am - 90;
                      return <text key={k} transform={`translate(${nx} ${ny}) rotate(${rr - 90 + 90})`} fontSize="3.6" fontWeight="800" fill={g.cor} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{k + 1}</text>;
                    })}
                  </g>
                );
              })}
            </g>
          );
        })}
        {Array.from({ length: 11 }, (_, k) => <circle key={k} cx={c} cy={c} r={r0 + passo * k} fill="none" stroke="#b9b9b9" strokeWidth={k === 10 ? 0.5 : 0.3} />)}
        {Array.from({ length: 12 }, (_, k) => { const [x1, y1] = pt(r0, k * 30), [x2, y2] = pt(rAnel, k * 30); return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#b9b9b9" strokeWidth={k % 3 === 0 ? 0.5 : 0.3} />; })}
        <circle cx={c} cy={c} r={r0} fill="#fff" stroke="#b9b9b9" strokeWidth="0.4" />
      </svg>
      <div className="flex-1" />
      <Caixa cfg={cfg} titulo={tl("O que posso fazer para equilibrar?")} style={{ marginBottom: "6mm" }}><Linhas n={4} /></Caixa>
    </Shell>
  );
}

function ListaGrade({ cfg, props, titulo, sub, colunas, linhas = 14 }) {
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={sub}>{titulo}</Titulo>
      <div className="flex-1 min-h-0 flex flex-col" style={{ border: `0.3mm solid ${mix(cfg.cor, 0.35)}`, borderRadius: "2.5mm", overflow: "hidden", marginBottom: "6mm" }}>
        <div style={{ display: "grid", gridTemplateColumns: colunas.map((c) => c[1]).join(" "), background: mix(cfg.cor, 0.78), fontWeight: 700, fontSize: fs("3mm") }}>
          {colunas.map((c) => <div key={c[0]} style={{ padding: "1.6mm 2mm" }}>{c[0]}</div>)}
        </div>
        {Array.from({ length: linhas }).map((_, i) => (
          <div key={i} className="flex-1" style={{ display: "grid", gridTemplateColumns: colunas.map((c) => c[1]).join(" "), borderTop: `0.25mm solid ${mix(cfg.cor, 0.6)}` }}>
            {colunas.map((c, j) => <div key={j} style={{ borderLeft: j ? `0.25mm solid ${mix(cfg.cor, 0.6)}` : "none" }} />)}
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Desejos({ cfg, props }) {
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={tl("Lista de desejos")}>{tl("Meus desejos")}</Titulo>
      <div className="flex-1 flex flex-col" style={{ marginBottom: "6mm" }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} className="flex-1 flex items-end" style={{ borderBottom: `0.25mm solid ${mix(cfg.cor, 0.5)}`, gap: "2mm" }}>
            <span style={{ width: "4mm", height: "4mm", border: `0.3mm solid ${cfg.cor}`, borderRadius: "1mm", marginBottom: "1mm" }} />
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Registros({ cfg, props }) {
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={tl("Memórias do ano")}>{tl("Registros especiais")}</Titulo>
      <div className="grid grid-cols-2 gap-3 flex-1 min-h-0" style={{ gridAutoRows: "1fr", marginBottom: "6mm" }}>
        {[tl("Conquistas"), tl("Lições aprendidas"), tl("Momentos felizes"), tl("Gratidão do ano")].map((t) => <Caixa key={t} cfg={cfg} titulo={t} flex><Linhas n={9} flex /></Caixa>)}
      </div>
    </Shell>
  );
}

function Aniversarios({ cfg, props }) {
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={tl("Nunca mais esqueça uma data")}>{tl("Aniversários")}</Titulo>
      <div className="grid grid-cols-3 gap-2 flex-1 min-h-0" style={{ gridAutoRows: "1fr", marginBottom: "6mm" }}>
        {MESES_PT.map((m) => (
          <div key={m} className="flex flex-col min-h-0" style={{ border: `0.3mm solid ${mix(cfg.cor, 0.35)}`, borderRadius: "2mm", overflow: "hidden" }}>
            <div style={{ background: mix(cfg.cor, 0.78), fontWeight: 700, fontSize: fs("3mm"), padding: "1mm 2mm", textAlign: "center" }}>{m}</div>
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="flex-1" style={{ borderTop: i ? `0.25mm solid ${mix(cfg.cor, 0.6)}` : "none" }} />)}
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Habitos({ cfg, props }) {
  const dias = Array.from({ length: 31 }, (_, i) => i + 1);
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={tl("Marque a cada dia do mês")}>{tl("Rastreador de hábitos")}</Titulo>
      <div className="flex-1 min-h-0 flex flex-col" style={{ border: `0.3mm solid ${mix(cfg.cor, 0.35)}`, borderRadius: "2.5mm", overflow: "hidden", marginBottom: "6mm" }}>
        <div style={{ display: "grid", gridTemplateColumns: "26mm repeat(31, 1fr)", background: mix(cfg.cor, 0.78), fontWeight: 700, fontSize: fs("2.2mm") }}>
          <div style={{ padding: "1.4mm 2mm", fontSize: fs("3mm") }}>{tl("Hábito")}</div>
          {dias.map((d) => <div key={d} style={{ textAlign: "center", padding: "1.6mm 0" }}>{d}</div>)}
        </div>
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} className="flex-1" style={{ display: "grid", gridTemplateColumns: "26mm repeat(31, 1fr)", borderTop: `0.25mm solid ${mix(cfg.cor, 0.6)}` }}>
            <div />
            {dias.map((d) => <div key={d} style={{ borderLeft: `0.25mm solid ${mix(cfg.cor, 0.6)}` }} />)}
          </div>
        ))}
      </div>
    </Shell>
  );
}

function MesObjetivos({ item, cfg, props }) {
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={`${MESES_PT[item.mes]} ${cfg.ano}`} tam="11mm">{MESES_PT[item.mes]}</Titulo>
      <div className="flex flex-col gap-3 flex-1 min-h-0" style={{ marginBottom: "6mm" }}>
        <Caixa cfg={cfg} titulo={tl("Objetivos do mês")} flex><Linhas n={6} flex /></Caixa>
        <Caixa cfg={cfg} titulo={tl("Metas e prioridades")} flex><Linhas n={6} flex /></Caixa>
        <Caixa cfg={cfg} titulo={tl("Datas importantes")} flex><Linhas n={6} flex /></Caixa>
        <Caixa cfg={cfg} titulo={tl("Hábitos para criar")} flex><Linhas n={5} flex /></Caixa>
      </div>
    </Shell>
  );
}

function MesPlanejamento({ item, cfg, props }) {
  const cel = celulasMes(cfg.ano, item.mes, 1);
  const cab = diasCurtos(1);
  const fer = mapaFeriados(cfg.ano);
  const linhas = cel.length / 7;
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={String(cfg.ano)} tam="11mm">{MESES_PT[item.mes]}</Titulo>
      <div className="flex-1 min-h-0 flex flex-col" style={{ border: `0.3mm solid ${mix(cfg.cor, 0.35)}`, borderRadius: "2.5mm", overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", background: mix(cfg.cor, 0.78), textAlign: "center", fontWeight: 700, fontSize: fs("3mm"), padding: "1.5mm 0" }}>
          {cab.map((c) => <span key={c}>{c}</span>)}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gridTemplateRows: `repeat(${linhas},1fr)`, flex: 1 }}>
          {cel.map((d, i) => (
            <div key={i} style={{ borderTop: `0.25mm solid ${mix(cfg.cor, 0.6)}`, borderLeft: i % 7 ? `0.25mm solid ${mix(cfg.cor, 0.6)}` : "none", padding: "1mm 1.5mm", fontSize: fs("3mm"), background: d ? "transparent" : mix(cfg.cor, 0.95) }}>
              {d && <b style={{ color: i % 7 === 6 || fer[`${item.mes + 1}-${d}`] ? "#d6455d" : TXT }}>{nd(d)}</b>}
              {d && fer[`${item.mes + 1}-${d}`] && <div style={{ fontSize: fs("1.9mm"), color: "#d6455d", lineHeight: 1.1 }}>{fer[`${item.mes + 1}-${d}`]}</div>}
            </div>
          ))}
        </div>
      </div>
      <Caixa cfg={cfg} titulo={tl("Notas")} style={{ margin: "4mm 0 6mm" }}><Linhas n={3} /></Caixa>
    </Shell>
  );
}

function MesFinanceiro({ item, cfg, props }) {
  return (
    <ListaGrade cfg={cfg} props={props} titulo={tl("Controle financeiro")} sub={`${MESES_PT[item.mes]} ${cfg.ano}`}
      colunas={[[tl("Data"), "16%"], [tl("Descrição"), "44%"], [tl("Categoria"), "20%"], [tl("Valor"), "20%"]]} linhas={18} />
  );
}

function MesBalanco({ item, cfg, props }) {
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={`${MESES_PT[item.mes]} ${cfg.ano}`}>{tl("Balanço mensal")}</Titulo>
      <div className="grid grid-cols-2 gap-3 flex-1 min-h-0" style={{ gridAutoRows: "1fr", marginBottom: "6mm" }}>
        {[tl("Entradas"), tl("Saídas fixas"), tl("Saídas variáveis"), tl("Metas de economia"), tl("Dívidas"), tl("Resultado do mês")].map((t) => <Caixa key={t} cfg={cfg} titulo={t} flex><Linhas n={6} flex /></Caixa>)}
      </div>
    </Shell>
  );
}

function intervaloSemana(seg) {
  const fim = new Date(seg); fim.setDate(fim.getDate() + 6);
  const a = `${dois(gd(seg))}/${dois(gm(seg))}`;
  return `${a} a ${dois(gd(fim))}/${dois(gm(fim))}`;
}

function SemanaA({ item, cfg, props }) {
  const seg = new Date(item.seg);
  const fer = mapaFeriados(seg.getFullYear());
  const dias = Array.from({ length: 4 }).map((_, i) => { const d = new Date(seg); d.setDate(d.getDate() + i); return d; });
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={`Semana ${dois(semanaDoAno(seg, 1))} · ${intervaloSemana(seg)}`} tam="8mm">{MESES_PT[item.mes]}</Titulo>
      <div className="flex flex-col gap-2 flex-1 min-h-0" style={{ marginBottom: "6mm" }}>
        {dias.map((d, i) => {
          const f = fer[`${d.getMonth() + 1}-${d.getDate()}`];
          return (
            <Caixa key={i} cfg={cfg} flex titulo={`${DIAS_PT[d.getDay()]} ${dois(gd(d))}/${dois(gm(d))}${f ? ` — ${f}` : ""}`}>
              <Linhas n={5} flex alt={tl("5mm")} />
            </Caixa>
          );
        })}
      </div>
    </Shell>
  );
}

function SemanaB({ item, cfg, props }) {
  const seg = new Date(item.seg);
  const fer = mapaFeriados(seg.getFullYear());
  const dias = Array.from({ length: 3 }).map((_, i) => { const d = new Date(seg); d.setDate(d.getDate() + 4 + i); return d; });
  const hab = [tl("Beber água"), tl("Exercício"), tl("Leitura"), tl("Oração/meditação"), tl("Dormir bem")];
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={`Semana ${dois(semanaDoAno(seg, 1))} · ${intervaloSemana(seg)}`} tam="8mm">{MESES_PT[item.mes]}</Titulo>
      <div className="flex flex-col gap-2 flex-1 min-h-0" style={{ marginBottom: "6mm" }}>
        {dias.map((d, i) => {
          const f = fer[`${d.getMonth() + 1}-${d.getDate()}`];
          return (
            <Caixa key={i} cfg={cfg} flex titulo={`${DIAS_PT[d.getDay()]} ${dois(gd(d))}/${dois(gm(d))}${f ? ` — ${f}` : ""}`}>
              <Linhas n={3} flex alt={tl("5mm")} />
            </Caixa>
          );
        })}
        <Caixa cfg={cfg} titulo={tl("Controle de hábitos")} flex>
          <div style={{ display: "grid", gridTemplateColumns: "1fr repeat(7, 6mm)", fontSize: fs("2.6mm"), alignItems: "center", rowGap: "1.2mm" }}>
            <span />{iniciaisDias(1).map((c, i) => <span key={i} style={{ textAlign: "center", color: "#888" }}>{c}</span>)}
            {hab.map((h) => (
              <>
                <span key={h}>{h}</span>
                {Array.from({ length: 7 }).map((_, i) => <span key={`${h}${i}`} style={{ width: "3.6mm", height: "3.6mm", border: `0.3mm solid ${cfg.cor}`, borderRadius: "50%", margin: "0 auto" }} />)}
              </>
            ))}
          </div>
        </Caixa>
        <Caixa cfg={cfg} titulo={tl("Check-list da semana")} flex><Linhas n={4} flex alt={tl("5mm")} /></Caixa>
      </div>
    </Shell>
  );
}

function MesReflexao({ item, cfg, props }) {
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={`${MESES_PT[item.mes]} ${cfg.ano}`}>{tl("Reflexão do mês")}</Titulo>
      <div className="flex flex-col gap-3 flex-1 min-h-0" style={{ marginBottom: "6mm" }}>
        {[tl("O que deu certo?"), tl("O que posso melhorar?"), tl("Aprendizados"), tl("Gratidão"), tl("Nota para o próximo mês")].map((t) => <Caixa key={t} cfg={cfg} titulo={t} flex><Linhas n={4} flex /></Caixa>)}
      </div>
    </Shell>
  );
}

/* ---------- Planner Datado (modelo wire-o) ---------- */
function DadosRef({ cfg, props }) {
  const L = (rot) => <Campo rotulo={rot} cfg={cfg} />;
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg}>{tl("Meus dados")}</Titulo>
      <div className="flex flex-col gap-3 flex-1 min-h-0" style={{ fontSize: fs("3.2mm") }}>
        <Caixa cfg={cfg} titulo={tl("Dados pessoais")}>
          {L(tl("Nome:"))}{L(tl("Endereço:"))}
          <div className="grid grid-cols-2 gap-x-4">{L(tl("Cidade:"))}{L("Estado:")}{L(tl("Telefone:"))}{L("E-mail:")}</div>
        </Caixa>
        <Caixa cfg={cfg} titulo={tl("Redes sociais")}>
          <div className="grid grid-cols-2 gap-x-4">{L("Instagram:")}{L("LinkedIn:")}{L("TikTok:")}{L("Facebook:")}{L("Twitter:")}</div>
        </Caixa>
        <Caixa cfg={cfg} titulo={tl("Em caso de emergência, avisar")}>
          <div className="grid grid-cols-2 gap-x-4">{L(tl("Nome:"))}{L(tl("Telefone:"))}{L(tl("Nome:"))}{L(tl("Telefone:"))}</div>
        </Caixa>
        <Caixa cfg={cfg} titulo={tl("Telefones úteis")}>
          <p style={{ fontSize: fs("3mm"), lineHeight: 1.7 }}>{tl("181 – Disque-denúncia · 190 – Polícia Militar · 192 – SAMU")}<br />{tl("193 – Bombeiros · 199 – Defesa Civil · 100 – Direitos Humanos")}</p>
        </Caixa>
        <Caixa cfg={cfg} titulo={tl("Anotações")} flex><Linhas n={6} flex /></Caixa>
      </div>
    </Shell>
  );
}

function MesObjetivosRef({ item, cfg, props }) {
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={tl("Objetivos")} tam="11mm">{tl("Meu {0}", { 0: MESES_PT[item.mes].toLowerCase() })}</Titulo>
      <p style={{ fontSize: fs("3.4mm"), color: mix(cfg.cor, 0.1), fontWeight: 700, marginBottom: "2mm" }}>{tl("Este mês eu vou…")}</p>
      <div className="grid grid-cols-2 gap-3 flex-1 min-h-0" style={{ marginBottom: "6mm" }}>
        {[tl("Começar"), tl("Parar"), tl("Continuar"), tl("Melhorar"), tl("Finalizar")].map((t, i) => (
          <div key={t} className={i === 2 ? "col-span-2 flex flex-col" : "flex flex-col"} style={{ minHeight: 0 }}>
            <Caixa cfg={cfg} titulo={t} flex><Linhas n={i === 2 ? 4 : 7} flex /></Caixa>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function MesReflexaoRef({ item, cfg, props }) {
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={`${MESES_PT[item.mes]} ${cfg.ano}`} tam="11mm">{`${MESES_PT[item.mes]} foi…`}</Titulo>
      <div className="grid grid-cols-2 gap-3" style={{ marginBottom: "3mm" }}>
        <Caixa cfg={cfg} titulo={tl("Errei")}><Linhas n={5} /></Caixa>
        <Caixa cfg={cfg} titulo={tl("Acertei")}><Linhas n={5} /></Caixa>
      </div>
      <div className="flex flex-col gap-3 flex-1 min-h-0" style={{ marginBottom: "6mm" }}>
        <Caixa cfg={cfg} titulo={tl("Realizações")} flex><Linhas n={4} flex /></Caixa>
        <Caixa cfg={cfg} titulo={tl("Top 3 do mês")} flex><Linhas n={3} flex /></Caixa>
        <Caixa cfg={cfg} titulo={tl("Agradecer")} flex><Linhas n={4} flex /></Caixa>
      </div>
    </Shell>
  );
}

/* ---------- Despachante ---------- */
/* ---------- Estilo Executiva (azul, 6h–22h) ---------- */
const EX_FUNDO = "#e4eef8";
function IconeEstacao({ nome, cor, tam = "4.2mm" }) {
  const p = { width: tam, height: tam, viewBox: "0 0 24 24", fill: "none", stroke: cor, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", style: { display: "block" } };
  if (nome === "Inverno") return (<svg {...p}><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5" /></svg>);
  if (nome === "Verão") return (<svg {...p}><circle cx="12" cy="12" r="4.2" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" /></svg>);
  if (nome === "Outono") return (<svg {...p}><path d="M5 19C4 11 9 5 20 4c0 11-5 16-13 15zM5 19l8-8" /></svg>);
  return (<svg {...p}><circle cx="12" cy="12" r="2.2" /><path d="M12 9.8C10 7 10.5 3.5 12 3c1.5.5 2 4 0 6.8zM14.2 12c2.800-2 6.300-1.500 6.800 0-.5 1.500-4 2-6.800 0zM12 14.200c2 2.800 1.500 6.300 0 6.800-1.500-.5-2-4 0-6.800zM9.800 12C7 14 3.500 13.500 3 12c.5-1.500 4-2 6.800 0z" /></svg>);
}
function MiniExec({ ano, mes, cfg, destaque, tam = "2.1mm", larg = "36mm" }) {
  const cel = celulasMes(ano, mes, cfg.semanaComeca);
  const cab = cabecalhoSemana(cfg.semanaComeca);
  const fer = mapaFeriados(ano);
  const cols = "repeat(7, 1fr)";
  return (
    <div style={{ width: larg, fontSize: fs(tam), lineHeight: 1.1, flexShrink: 0 }}>
      <div style={{ display: "grid", gridTemplateColumns: cols, gap: "0.25mm", background: "#fff" }}>
        {cab.map((c, i) => <span key={`h${i}`} style={{ background: cfg.cor, color: "#fff", fontWeight: 700, textAlign: "center", padding: "0.45mm 0" }}>{c}</span>)}
        {cel.map((d, i) => {
          const dow = (i % 7 + cfg.semanaComeca) % 7;
          const hoje = d && destaque === d;
          const vermelho = d && (fer[`${mes + 1}-${d}`] || dow === 0);
          return (
            <span key={i} style={{ textAlign: "center", padding: "0.6mm 0", background: hoje ? cfg.cor : d ? EX_FUNDO : "transparent", color: hoje ? "#fff" : vermelho ? "#c53a52" : cfg.cor, fontWeight: hoje || vermelho ? 700 : 500 }}>{nd(d)}</span>
          );
        })}
      </div>
    </div>
  );
}
function CabecalhoExec({ ms, cfg, info, mini, grande, compacto }) {
  const d = new Date(ms);
  const dow = d.getDay();
  const ano = d.getFullYear();
  const fer = mapaFeriados(ano)[`${d.getMonth() + 1}-${d.getDate()}`];
  const est = estacaoDoAno(d);
  const doAno = diaDoAno(d);
  const resta = diasRestantesAno(d);
  const sem = semanaDoAno(d, cfg.semanaComeca);
  const nomeDiaSemana = `${DIAS_PT[dow]}${dow > 0 && dow < 6 ? SUF() : ""}`;
  return (
    <div className="shrink-0" style={{ display: "flex", alignItems: "flex-start", gap: compacto ? "2mm" : "3mm", paddingBottom: "2.2mm", minHeight: compacto ? "26mm" : "27mm" }}>
      {info && (
        <>
          <div style={{ background: cfg.cor, color: "#fff", width: "5.6mm", borderRadius: "0.6mm", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-around", alignSelf: "stretch", fontWeight: 700, fontSize: fs("3.7mm"), lineHeight: 1.05, padding: "0.8mm 0" }}>
            {String(ano).split("").map((c, i) => <span key={i}>{c}</span>)}
          </div>
          <div style={{ minWidth: 0, color: cfg.cor }}>
            <div style={{ fontFamily: cfg.fonteTitulo, fontWeight: 700, fontSize: fs(compacto ? "5.6mm" : "6.4mm"), lineHeight: 1.05 }}>{MESES_PT[d.getMonth()]}</div>
            <div style={{ display: "flex", alignItems: "center", gap: "1.2mm", fontSize: fs("2.9mm"), color: TXT, marginTop: "0.8mm" }}>{est}<IconeEstacao nome={est} cor={cfg.cor} /></div>
            <div style={{ fontSize: fs("2.2mm"), color: "#555", marginTop: "0.9mm", lineHeight: 1.25 }}>{tl("{0}ª Semana", { 0: dn(sem) })}<br />{dn(doAno)} | {dn(resta)}</div>
          </div>
        </>
      )}
      <div style={{ flex: 1, textAlign: "center", minWidth: 0, color: cfg.cor }}>
        <div style={{ fontFamily: cfg.fonteTitulo, fontWeight: 700, fontSize: fs(grande ? "13.5mm" : "12mm"), lineHeight: 1 }}>{dn(gd(d))}</div>
        <div style={{ fontSize: fs(compacto ? "3.7mm" : "4.4mm"), color: TXT, marginTop: "0.6mm", fontWeight: 500 }}>{nomeDiaSemana}</div>
        {!info && <div style={{ fontSize: fs("2.2mm"), color: "#555", lineHeight: 1.25, marginTop: "0.5mm" }}>{tl("{0}ª Semana", { 0: dn(sem) })}<br />{dn(doAno)} | {dn(resta)}</div>}
        {fer && <div style={{ fontSize: fs("2.4mm"), color: "#c53a52", fontWeight: 700, marginTop: "0.6mm" }}>★ {typeof fer === "string" ? fer : fer.nome}</div>}
      </div>
      {mini && <MiniExec ano={ano} mes={d.getMonth()} cfg={cfg} destaque={gd(d)} larg={compacto ? "27mm" : "38mm"} tam={compacto ? "1.8mm" : "2.1mm"} />}
    </div>
  );
}
function HorasExec({ cfg, compacto }) {
  const horas = [];
  for (let h = cfg.horaIni; h <= cfg.horaFim; h += 1) horas.push(h);
  return (
    <div className="flex flex-col flex-1 min-h-0" style={{ borderTop: `0.6mm solid ${cfg.cor}` }}>
      {horas.map((h) => (
        <div key={h} style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "flex-end", gap: "1.5mm" }}>
          <span style={{ fontSize: fs(compacto ? "2.5mm" : "2.9mm"), color: "#4b5563", minWidth: compacto ? "9mm" : "10.5mm", flexShrink: 0, lineHeight: 1, paddingBottom: "0.5mm" }}>{h}:00h</span>
          <div style={{ flex: 1, borderBottom: `0.25mm solid ${mix(cfg.cor, 0.62)}`, height: 0 }} />
        </div>
      ))}
    </div>
  );
}
function CaixaExec({ titulo, cfg, linhas = 6 }) {
  return (
    <div style={{ display: "flex", flex: 1, minWidth: 0, height: "100%", gap: "1.5mm" }}>
      <div style={{ background: cfg.cor, color: "#fff", width: "5mm", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: fs("2.9mm"), fontWeight: 700, letterSpacing: "0.2mm" }}>
        <span style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>{titulo}</span>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {Array.from({ length: linhas }).map((_, i) => <div key={i} style={{ flex: 1, borderBottom: `0.3mm dotted ${mix(cfg.cor, 0.45)}` }} />)}
      </div>
      <div style={{ width: "2.6mm", flexShrink: 0, background: "#e5e7eb" }} />
    </div>
  );
}
function DiaExec({ item, cfg, props }) {
  const dois2 = item.dias.length === 2;
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-col flex-1 min-h-0" style={{ paddingBottom: "3mm", gap: "2.5mm" }}>
        <div className="flex flex-1 min-h-0" style={{ gap: "3mm" }}>
          {item.dias.map((ms, i) => (
            <div key={i} className="flex flex-col flex-1 min-h-0 min-w-0" style={i > 0 ? { borderLeft: `0.3mm solid ${mix(cfg.cor, 0.55)}`, paddingLeft: "3mm" } : {}}>
              <CabecalhoExec ms={ms} cfg={cfg} info={!dois2 || i === 0} mini={!dois2 || i === 1} grande={!dois2} compacto={dois2} />
              <HorasExec cfg={cfg} compacto={dois2} />
            </div>
          ))}
        </div>
        <div className="shrink-0" style={{ display: "flex", gap: "3mm", height: "31mm", borderTop: `0.3mm solid ${mix(cfg.cor, 0.7)}`, paddingTop: "2mm" }}>
          <CaixaExec titulo={tl("Notas")} cfg={cfg} />
          <CaixaExec titulo={tl("Importante")} cfg={cfg} />
        </div>
      </div>
    </Shell>
  );
}
function MesExec({ item, cfg, props }) {
  const m = item.mes, ano = cfg.ano;
  const cel = celulasMes(ano, m, cfg.semanaComeca);
  const fer = mapaFeriados(ano);
  const dt = new Date(ano, m, 1);
  const est = estacaoDoAno(dt);
  const feriadosMes = Object.entries(fer).filter(([k]) => Number(k.split("-")[0]) === m + 1).map(([k, v]) => [Number(k.split("-")[1]), typeof v === "string" ? v : v.nome]).sort((a, b) => a[0] - b[0]);
  const cab = Array.from({ length: 7 }, (_, i) => DIAS_PT[(i + cfg.semanaComeca) % 7]);
  const linhasCal = cel.length / 7;
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3.5mm", paddingBottom: "3mm" }}>
        <div className="shrink-0" style={{ display: "flex", alignItems: "stretch", gap: "3mm" }}>
          <div style={{ background: cfg.cor, color: "#fff", width: "7.5mm", borderRadius: "0.8mm", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-around", fontWeight: 700, fontSize: fs("5mm"), lineHeight: 1.1, padding: "1.2mm 0" }}>
            {String(ano).split("").map((c, i) => <span key={i}>{c}</span>)}
          </div>
          <div style={{ flex: 1, color: cfg.cor }}>
            <div style={{ fontFamily: cfg.fonteTitulo, fontWeight: 700, fontSize: fs("17mm"), lineHeight: 1 }}>{MESES_PT[m]}</div>
            <div style={{ display: "flex", alignItems: "center", gap: "1.5mm", fontSize: fs("3.2mm"), color: TXT, marginTop: "1.5mm" }}>{est}<IconeEstacao nome={est} cor={cfg.cor} tam="4.6mm" /></div>
          </div>
        </div>
        <div style={{ height: "0.6mm", background: cfg.cor, flexShrink: 0 }} />
        <div className="flex-1 min-h-0 flex flex-col" style={{ border: `0.3mm solid ${mix(cfg.cor, 0.45)}` }}>
          <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", background: cfg.cor, color: "#fff", textAlign: "center", fontSize: fs("2.7mm"), fontWeight: 700 }}>
            {cab.map((c) => <div key={c} style={{ padding: "1.2mm 0" }}>{c.slice(0, 3)}</div>)}
          </div>
          <div className="flex-1 min-h-0" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gridTemplateRows: `repeat(${linhasCal}, 1fr)` }}>
            {cel.map((d, i) => {
              const dow = (i % 7 + cfg.semanaComeca) % 7;
              const f = d && fer[`${m + 1}-${d}`];
              const verm = d && (f || dow === 0);
              return (
                <div key={i} style={{ borderRight: i % 7 < 6 ? `0.2mm solid ${mix(cfg.cor, 0.6)}` : "none", borderTop: i >= 7 ? `0.2mm solid ${mix(cfg.cor, 0.6)}` : "none", padding: "1mm 1.4mm", background: d ? "transparent" : EX_FUNDO, fontSize: fs("3.2mm"), fontWeight: 700, color: verm ? "#c53a52" : cfg.cor, overflow: "hidden" }}>
                  {nd(d)}
                  {f && <div style={{ fontSize: fs("1.8mm"), fontWeight: 400, lineHeight: 1.15, marginTop: "0.5mm" }}>{typeof f === "string" ? f : f.nome}</div>}
                </div>
              );
            })}
          </div>
        </div>
        <div className="shrink-0" style={{ display: "flex", gap: "3mm", height: "46mm" }}>
          <CaixaExec titulo={tl("Metas do mês")} cfg={cfg} linhas={7} />
          <CaixaExec titulo={tl("Importante")} cfg={cfg} linhas={7} />
        </div>
      </div>
    </Shell>
  );
}

/* ---------- Estilo Aurora (blocos do dia, sálvia + terracota) ---------- */
const AU_ACENTO = "#d98467";
function AuGota({ cor, tam = "4mm" }) {
  return (<svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth="1.6" strokeLinejoin="round" style={{ display: "block" }}><path d="M12 3C9 8 6 11 6 15a6 6 0 0 0 12 0c0-4-3-7-6-12z" /></svg>);
}
function AuCara({ n, cor, tam = "4.6mm" }) {
  const boca = ["M8 16c1.5-2 6.500-2 8 0", "M8.500 15.500c2-1 5-1 7 0", "M8.500 15h7", "M8.500 14.500c2 1.200 5 1.200 7 0", "M8 14c1.500 2.500 6.500 2.500 8 0"][n];
  return (<svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth="1.5" strokeLinecap="round" style={{ display: "block" }}><circle cx="12" cy="12" r="9.500" /><circle cx="9" cy="10" r=".6" fill={cor} /><circle cx="15" cy="10" r=".6" fill={cor} /><path d={boca} /></svg>);
}
function AuRotulo({ children, cor }) {
  return <div style={{ fontSize: fs("2.4mm"), letterSpacing: "0.55mm", textTransform: "uppercase", fontWeight: 700, color: cor, marginBottom: "1mm" }}>{children}</div>;
}
function DiaAuroraUm({ item, cfg, props }) {
  const d = new Date(item.dia);
  const dow = d.getDay(), ano = d.getFullYear();
  const fer = mapaFeriados(ano)[`${d.getMonth() + 1}-${d.getDate()}`];
  const est = estacaoDoAno(d);
  const doAno = diaDoAno(d);
  const total = ano % 4 === 0 && (ano % 100 !== 0 || ano % 400 === 0) ? 366 : 365;
  const sem = semanaDoAno(d, cfg.semanaComeca);
  const fundo = mix(cfg.cor, 0.88), suave = mix(cfg.cor, 0.94), linha = mix(cfg.cor, 0.6);
  const ini = new Date(d); ini.setDate(d.getDate() - ((dow - cfg.semanaComeca + 7) % 7));
  const semana = Array.from({ length: 7 }, (_, i) => { const x = new Date(ini); x.setDate(ini.getDate() + i); return x; });
  const bloco = (titulo, n, cor) => (
    <div className="flex flex-col flex-1 min-h-0" style={{ minHeight: 0 }}>
      <div className="shrink-0" style={{ display: "flex", alignItems: "center", gap: "1.8mm", marginBottom: "0.4mm" }}>
        <span style={{ width: "2.2mm", height: "2.2mm", borderRadius: "50%", background: cor }} />
        <span style={{ fontFamily: cfg.fonteTitulo, fontStyle: "italic", fontSize: fs("3.8mm"), color: cfg.cor }}>{titulo}</span>
        <span style={{ flex: 1, height: 0, borderBottom: `0.25mm dotted ${linha}` }} />
      </div>
      {Array.from({ length: n }).map((_, i) => <div key={i} style={{ flex: 1, minHeight: "5.2mm", borderBottom: `0.25mm solid ${mix(cfg.cor, 0.78)}` }} />)}
    </div>
  );
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm", paddingBottom: "3mm" }}>
        {/* cabeçalho */}
        <div className="shrink-0" style={{ background: fundo, borderRadius: "5mm 5mm 5mm 1.5mm", padding: "3.5mm 5mm 3mm", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: "-9mm", top: "-11mm", width: "34mm", height: "34mm", borderRadius: "50%", background: mix(cfg.cor, 0.7), opacity: 0.55 }} />
          <div style={{ position: "absolute", right: "14mm", top: "13mm", width: "9mm", height: "9mm", borderRadius: "50%", background: AU_ACENTO, opacity: 0.85 }} />
          <div style={{ position: "relative", display: "flex", alignItems: "center", gap: "4mm" }}>
            <div style={{ fontFamily: cfg.fonteTitulo, fontSize: fs("21mm"), lineHeight: 0.95, color: cfg.cor }}>{dois(gd(d))}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: fs("3.1mm"), letterSpacing: "0.9mm", textTransform: "uppercase", fontWeight: 700, color: TXT }}>{nomeDia(dow)}</div>
              <div style={{ fontFamily: cfg.fonteTitulo, fontStyle: "italic", fontSize: fs("6.2mm"), lineHeight: 1.1, color: cfg.cor }}>{MESES_PT[d.getMonth()]} <span style={{ fontStyle: "normal", fontSize: fs("3.4mm"), color: "#6b7280" }}>{SDATA ? "20____" : ano}</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: "1.2mm", fontSize: fs("2.6mm"), color: "#5b6270", marginTop: "0.8mm" }}><IconeEstacao nome={est} cor={AU_ACENTO} tam="3.6mm" />{tl("{0} · semana {1}", { 0: est, 1: dn(sem) })}</div>
              {fer && <div style={{ fontSize: fs("2.6mm"), color: "#c53a52", fontWeight: 700, marginTop: "0.6mm" }}>★ {typeof fer === "string" ? fer : fer.nome}</div>}
            </div>
          </div>
          <div style={{ position: "relative", marginTop: "2.6mm", display: "flex", alignItems: "center", gap: "2mm", fontSize: fs("2mm"), color: "#6b7280" }}>
            <span>{tl("dia {0}", { 0: dn(doAno) })}</span>
            <div style={{ flex: 1, height: "0.9mm", background: "#fff", borderRadius: "1mm", position: "relative" }}>
              <div style={{ width: `${(doAno / total) * 100}%`, height: "100%", background: cfg.cor, borderRadius: "1mm" }} />
              <div style={{ position: "absolute", left: `${(doAno / total) * 100}%`, top: "50%", width: "2.4mm", height: "2.4mm", borderRadius: "50%", background: AU_ACENTO, transform: "translate(-50%,-50%)", border: "0.4mm solid #fff" }} />
            </div>
            <span>{tl("{0} restantes", { 0: dn(total - doAno) })}</span>
          </div>
        </div>
        {/* tira da semana */}
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "1mm", textAlign: "center" }}>
          {semana.map((x, i) => {
            const hoje = x.getTime() === d.getTime();
            const fim = x.getDay() === 0 || x.getDay() === 6;
            return (
              <div key={i} style={{ padding: "1mm 0", borderRadius: "5mm", background: hoje ? cfg.cor : "transparent", color: hoje ? "#fff" : fim ? AU_ACENTO : "#6b7280" }}>
                <div style={{ fontSize: fs("1.9mm"), letterSpacing: "0.3mm", textTransform: "uppercase" }}>{DIAS_PT[x.getDay()].slice(0, 3)}</div>
                <div style={{ fontSize: fs("3mm"), fontWeight: 700 }}>{dn(gd(x))}</div>
              </div>
            );
          })}
        </div>
        {/* foco */}
        <div className="shrink-0" style={{ background: suave, border: `0.3mm solid ${mix(cfg.cor, 0.6)}`, borderRadius: "3mm", padding: "2.2mm 4mm 1.4mm" }}>
          <AuRotulo cor={AU_ACENTO}>{tl("Foco do dia")}</AuRotulo>
          {[1, 2, 3].map((n) => (
            <div key={n} style={{ display: "flex", alignItems: "flex-end", gap: "2.4mm", height: "6.6mm", borderBottom: n < 3 ? `0.25mm solid ${mix(cfg.cor, 0.7)}` : "none" }}>
              <span style={{ width: "3.4mm", height: "3.4mm", borderRadius: "50%", border: `0.35mm solid ${cfg.cor}`, marginBottom: "1.2mm", flexShrink: 0 }} />
            </div>
          ))}
        </div>
        {/* blocos do dia */}
        <div className="flex flex-col flex-1 min-h-0" style={{ gap: "1.8mm" }}>
          {bloco(tl("Manhã"), 4, "#f2c14e")}
          {bloco(tl("Tarde"), 4, AU_ACENTO)}
          {bloco(tl("Noite"), 3, cfg.cor)}
        </div>
        {/* rodapé de bem-estar */}
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3mm" }}>
          <div style={{ background: suave, borderRadius: "3mm", padding: "1.8mm 3.5mm" }}>
            <AuRotulo cor={cfg.cor}>{tl("Água")}</AuRotulo>
            <div style={{ display: "flex", gap: "0.8mm" }}>{Array.from({ length: 8 }).map((_, i) => <AuGota key={i} cor={cfg.cor} tam="4.1mm" />)}</div>
          </div>
          <div style={{ background: suave, borderRadius: "3mm", padding: "1.8mm 3.5mm" }}>
            <AuRotulo cor={cfg.cor}>{tl("Humor")}</AuRotulo>
            <div style={{ display: "flex", gap: "2.2mm" }}>{[0, 1, 2, 3, 4].map((i) => <AuCara key={i} n={i} cor={cfg.cor} />)}</div>
          </div>
        </div>
        <div className="shrink-0" style={{ borderTop: `0.3mm solid ${mix(cfg.cor, 0.55)}`, paddingTop: "1.6mm" }}>
          <AuRotulo cor={AU_ACENTO}>{tl("Gratidão")}</AuRotulo>
          <div style={{ height: "5.6mm", borderBottom: `0.25mm dotted ${linha}` }} />
        </div>
      </div>
    </Shell>
  );
}
function MesAurora({ item, cfg, props }) {
  const m = item.mes, ano = cfg.ano;
  const cel = celulasMes(ano, m, cfg.semanaComeca);
  const fer = mapaFeriados(ano);
  const est = estacaoDoAno(new Date(ano, m, 15));
  const fundo = mix(cfg.cor, 0.88), suave = mix(cfg.cor, 0.94);
  const cab = Array.from({ length: 7 }, (_, i) => DIAS_PT[(i + cfg.semanaComeca) % 7].slice(0, 3));
  const feriadosMes = Object.entries(fer).filter(([k]) => Number(k.split("-")[0]) === m + 1).map(([k, v]) => [Number(k.split("-")[1]), typeof v === "string" ? v : v.nome]).sort((a, b) => a[0] - b[0]);
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3.5mm", paddingBottom: "3mm" }}>
        <div className="shrink-0" style={{ background: fundo, borderRadius: "6mm 6mm 6mm 1.5mm", padding: "7mm 7mm 6mm", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: "-12mm", top: "-16mm", width: "50mm", height: "50mm", borderRadius: "50%", background: mix(cfg.cor, 0.7), opacity: 0.55 }} />
          <div style={{ position: "absolute", right: "22mm", top: "20mm", width: "13mm", height: "13mm", borderRadius: "50%", background: AU_ACENTO, opacity: 0.85 }} />
          <div style={{ position: "absolute", right: "6mm", top: "30mm", width: "6mm", height: "6mm", borderRadius: "50%", background: "#f2c14e" }} />
          <div style={{ position: "relative" }}>
            <div style={{ fontSize: fs("3.2mm"), letterSpacing: "1.2mm", fontWeight: 700, color: TXT }}>{SDATA ? "20____" : ano}</div>
            <div style={{ fontFamily: cfg.fonteTitulo, fontStyle: "italic", fontSize: fs("20mm"), lineHeight: 1, color: cfg.cor }}>{MESES_PT[m]}</div>
            <div style={{ display: "flex", alignItems: "center", gap: "1.5mm", fontSize: fs("3.1mm"), color: "#5b6270", marginTop: "1.5mm" }}><IconeEstacao nome={est} cor={AU_ACENTO} tam="4.4mm" />{est}</div>
          </div>
        </div>
        <div className="flex-1 min-h-0 flex flex-col" style={{ gap: "1mm" }}>
          <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "1mm", textAlign: "center", fontSize: fs("2.4mm"), letterSpacing: "0.4mm", textTransform: "uppercase", fontWeight: 700, color: cfg.cor }}>{cab.map((c) => <div key={c}>{c}</div>)}</div>
          <div className="flex-1 min-h-0" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gridTemplateRows: `repeat(${cel.length / 7}, 1fr)`, gap: "1mm" }}>
            {cel.map((d, i) => {
              const dow = (i % 7 + cfg.semanaComeca) % 7;
              const f = d && fer[`${m + 1}-${d}`];
              return (
                <div key={i} style={{ borderRadius: "2.2mm", background: d ? (f ? mix(AU_ACENTO, 0.8) : suave) : "transparent", border: d ? `0.25mm solid ${mix(cfg.cor, 0.7)}` : "none", padding: "1mm 1.5mm", fontSize: fs("3.2mm"), fontWeight: 700, color: f || dow === 0 ? AU_ACENTO : cfg.cor, overflow: "hidden" }}>
                  {nd(d)}
                  {f && <div style={{ fontSize: fs("1.7mm"), fontWeight: 400, color: TXT, lineHeight: 1.15 }}>{typeof f === "string" ? f : f.nome}</div>}
                </div>
              );
            })}
          </div>
        </div>
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3mm", height: "40mm" }}>
          {[[tl("Intenção do mês"), cfg.cor], [tl("Para celebrar"), AU_ACENTO]].map(([t, c]) => (
            <div key={t} style={{ background: suave, border: `0.3mm solid ${mix(cfg.cor, 0.6)}`, borderRadius: "3mm", padding: "2.2mm 3.5mm", display: "flex", flexDirection: "column" }}>
              <AuRotulo cor={c}>{t}</AuRotulo>
              {Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ flex: 1, borderBottom: `0.25mm dotted ${mix(cfg.cor, 0.45)}` }} />)}
            </div>
          ))}
        </div>
        {feriadosMes.length > 0 && <div className="shrink-0" style={{ fontSize: fs("2.4mm"), color: "#6b7280", textAlign: "center" }}>{feriadosMes.map(([d, n]) => `${dois(d)} ${n}`).join("  ·  ")}</div>}
      </div>
    </Shell>
  );
}

/* ---------- Aurora 2 dias por página ---------- */
function AuBlocoLinhas({ titulo, n, cor, cfg }) {
  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="shrink-0" style={{ display: "flex", alignItems: "center", gap: "1.6mm", marginBottom: "0.2mm" }}>
        <span style={{ width: "2mm", height: "2mm", borderRadius: "50%", background: cor }} />
        <span style={{ fontFamily: cfg.fonteTitulo, fontStyle: "italic", fontSize: fs("3.4mm"), color: cfg.cor }}>{titulo}</span>
        <span style={{ flex: 1, borderBottom: `0.25mm dotted ${mix(cfg.cor, 0.6)}` }} />
      </div>
      {Array.from({ length: n }).map((_, i) => <div key={i} style={{ flex: 1, minHeight: "3.6mm", borderBottom: `0.25mm solid ${mix(cfg.cor, 0.78)}` }} />)}
    </div>
  );
}
function AuroraCompacto({ ms, cfg }) {
  const d = new Date(ms), dow = d.getDay(), ano = d.getFullYear();
  const fer = mapaFeriados(ano)[`${d.getMonth() + 1}-${d.getDate()}`];
  const total = ano % 4 === 0 && (ano % 100 !== 0 || ano % 400 === 0) ? 366 : 365;
  const doAno = diaDoAno(d), sem = semanaDoAno(d, cfg.semanaComeca);
  const fundo = mix(cfg.cor, 0.88), suave = mix(cfg.cor, 0.94);
  const fimSem = dow === 0 || dow === 6;
  return (
    <div className="flex flex-col flex-1 min-h-0" style={{ gap: "2mm" }}>
      <div className="shrink-0" style={{ background: fundo, borderRadius: "4.5mm 4.5mm 4.5mm 1mm", padding: "1.8mm 4.5mm", position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: "3.5mm" }}>
        <div style={{ position: "absolute", right: "-7mm", top: "-10mm", width: "28mm", height: "28mm", borderRadius: "50%", background: mix(cfg.cor, 0.7), opacity: 0.55 }} />
        <div style={{ position: "absolute", right: "2.5mm", bottom: "2mm", width: "5mm", height: "5mm", borderRadius: "50%", background: AU_ACENTO, opacity: 0.85 }} />
        <div style={{ position: "relative", fontFamily: cfg.fonteTitulo, fontSize: fs("13.5mm"), lineHeight: 1, color: cfg.cor }}>{dois(gd(d))}</div>
        <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: fs("2.8mm"), letterSpacing: "0.8mm", textTransform: "uppercase", fontWeight: 700, color: fimSem ? AU_ACENTO : TXT }}>{nomeDia(dow)}</div>
          <div style={{ fontFamily: cfg.fonteTitulo, fontStyle: "italic", fontSize: fs("5mm"), lineHeight: 1.1, color: cfg.cor }}>{MESES_PT[d.getMonth()]} <span style={{ fontStyle: "normal", fontSize: fs("2.8mm"), color: "#6b7280" }}>{SDATA ? "20____" : ano}</span></div>
          {fer && <div style={{ fontSize: fs("2.3mm"), color: "#c53a52", fontWeight: 700 }}>★ {typeof fer === "string" ? fer : fer.nome}</div>}
        </div>
        <div style={{ position: "relative", textAlign: "right", fontSize: fs("2.1mm"), color: "#5b6270", lineHeight: 1.35, paddingRight: "5mm", marginBottom: "4mm" }}>{tl("semana {0}", { 0: dn(sem) })}<br />{tl("dia {0} · {1} restam", { 0: dn(doAno), 1: dn(total - doAno) })}</div>
      </div>
      <div className="flex flex-1 min-h-0" style={{ gap: "3mm" }}>
        <div className="flex flex-col min-h-0" style={{ flex: "1 1 60%", minWidth: 0, gap: "1.2mm" }}>
          <AuBlocoLinhas titulo={tl("Manhã")} n={3} cor="#f2c14e" cfg={cfg} />
          <AuBlocoLinhas titulo={tl("Tarde")} n={3} cor={AU_ACENTO} cfg={cfg} />
          <AuBlocoLinhas titulo={tl("Noite")} n={2} cor={cfg.cor} cfg={cfg} />
        </div>
        <div className="flex flex-col min-h-0" style={{ flex: "1 1 40%", minWidth: 0, gap: "1.8mm" }}>
          <div className="flex flex-col flex-1 min-h-0" style={{ background: suave, border: `0.3mm solid ${mix(cfg.cor, 0.6)}`, borderRadius: "2.5mm", padding: "1.4mm 3mm 0.6mm" }}>
            <AuRotulo cor={AU_ACENTO}>{tl("Foco do dia")}</AuRotulo>
            {[1, 2, 3].map((n) => (
              <div key={n} style={{ flex: 1, minHeight: "4.2mm", display: "flex", alignItems: "flex-end", gap: "2mm", borderBottom: n < 3 ? `0.25mm solid ${mix(cfg.cor, 0.7)}` : "none" }}>
                <span style={{ width: "3mm", height: "3mm", borderRadius: "50%", border: `0.35mm solid ${cfg.cor}`, marginBottom: "0.8mm", flexShrink: 0 }} />
              </div>
            ))}
          </div>
          <div className="shrink-0" style={{ background: suave, borderRadius: "2.5mm", padding: "1.2mm 3mm" }}>
            <AuRotulo cor={cfg.cor}>{tl("Água")}</AuRotulo>
            <div style={{ display: "flex", gap: "0.5mm" }}>{Array.from({ length: 8 }).map((_, i) => <AuGota key={i} cor={cfg.cor} tam="3.6mm" />)}</div>
          </div>
          <div className="shrink-0" style={{ background: suave, borderRadius: "2.5mm", padding: "1.2mm 3mm" }}>
            <AuRotulo cor={cfg.cor}>{tl("Humor")}</AuRotulo>
            <div style={{ display: "flex", gap: "2mm" }}>{[0, 1, 2, 3, 4].map((i) => <AuCara key={i} n={i} cor={cfg.cor} tam="4mm" />)}</div>
          </div>
          <div className="flex flex-col shrink-0" style={{ height: "11mm" }}>
            <AuRotulo cor={AU_ACENTO}>{tl("Gratidão")}</AuRotulo>
            <div style={{ flex: 1, borderBottom: `0.25mm dotted ${mix(cfg.cor, 0.6)}` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
function DiaAurora({ item, cfg, props }) {
  const dias = item.dias || [item.dia];
  if (dias.length === 1) return <DiaAuroraUm item={{ dia: dias[0] }} cfg={cfg} props={props} />;
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm", paddingBottom: "3mm" }}>
        {dias.map((ms, i) => (
          <div key={i} className="flex flex-col flex-1 min-h-0" style={i > 0 ? { borderTop: `0.3mm dashed ${mix(cfg.cor, 0.45)}`, paddingTop: "3mm" } : {}}>
            <AuroraCompacto ms={ms} cfg={cfg} />
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ---------- Professor (maçã + lápis): aulas, lembretes e correções ---------- */
const PR_VERDE = "#5f9a4a", PR_AMARELO = "#f2b632", PR_NOTA = "#fff4cf";
function Lapis({ cor, w = "15mm" }) {
  return (
    <svg width={w} height="3.4mm" viewBox="0 0 60 14" style={{ display: "block", flexShrink: 0 }}>
      <rect x="0" y="1" width="7" height="12" rx="2" fill="#f4a5ab" /><rect x="7" y="1" width="4" height="12" fill="#c9ced6" />
      <rect x="11" y="1" width="34" height="12" fill={PR_AMARELO} /><rect x="11" y="4.5" width="34" height="1.3" fill="#fff" opacity=".55" />
      <path d="M45 1L58 7L45 13z" fill="#ecc89a" /><path d="M55 5.4L60 7L55 8.6z" fill={cor} />
    </svg>
  );
}
function BlocoProf({ ms, cfg, compacto }) {
  const d = new Date(ms), dow = d.getDay(), ano = d.getFullYear();
  const fer = mapaFeriados(ano)[`${d.getMonth() + 1}-${d.getDate()}`];
  const sem = semanaDoAno(d, cfg.semanaComeca);
  const suave = mix(cfg.cor, 0.95), linha = mix(cfg.cor, 0.62);
  const cols = "11% 15% 50% 16% 8%";
  const n = compacto ? 6 : 9;
  const caixa = (titulo, cor, fundo, linhas, check) => (
    <div className="flex flex-col" style={{ flex: 1, minWidth: 0, background: fundo, borderRadius: "1.5mm 1.5mm 3mm 1.5mm", borderTop: `1.1mm solid ${cor}`, padding: "1.2mm 3mm 0.8mm" }}>
      <AuRotulo cor={cor === PR_AMARELO ? "#a77a06" : cor}>{titulo}</AuRotulo>
      {Array.from({ length: linhas }).map((_, i) => (
        <div key={i} style={{ flex: 1, minHeight: compacto ? "3.6mm" : "5.6mm", display: "flex", alignItems: "flex-end", gap: "1.8mm", borderBottom: `0.25mm dotted ${mix(cor, 0.35)}` }}>
          {check && <span style={{ width: "2.6mm", height: "2.6mm", borderRadius: "50%", border: `0.35mm solid ${cor}`, marginBottom: "0.7mm", flexShrink: 0 }} />}
        </div>
      ))}
    </div>
  );
  return (
    <div className="flex flex-col flex-1 min-h-0" style={{ gap: compacto ? "1.6mm" : "3mm" }}>
      <div className="shrink-0" style={{ display: "flex", alignItems: "center", gap: "3.5mm" }}>
        <div style={{ width: compacto ? "14mm" : "19mm", height: compacto ? "14mm" : "19mm", flexShrink: 0, background: cfg.cor, color: "#fff", borderRadius: "3.6mm 3.6mm 3.6mm 0.8mm", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: cfg.fonteTitulo, fontSize: fs(compacto ? "8.4mm" : "11.5mm"), lineHeight: 1, position: "relative" }}>
          {dois(gd(d))}
          <span style={{ position: "absolute", top: "-1.1mm", right: "1.4mm", width: "3mm", height: "2mm", borderRadius: "0 100% 0 100%", background: PR_VERDE, transform: "rotate(-15deg)" }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: fs(compacto ? "3.1mm" : "3.6mm"), letterSpacing: "0.9mm", textTransform: "uppercase", fontWeight: 700, color: TXT }}>{nomeDia(dow)}</div>
          <div style={{ fontFamily: cfg.fonteTitulo, fontStyle: "italic", fontSize: fs(compacto ? "5mm" : "6.2mm"), lineHeight: 1.1, color: cfg.cor }}>{MESES_PT[d.getMonth()]} <span style={{ fontStyle: "normal", fontSize: fs("2.9mm"), color: "#6b7280" }}>{SDATA ? "20____" : ano}</span></div>
          {fer && <div style={{ fontSize: fs("2.5mm"), color: "#c53a52", fontWeight: 700 }}>★ {typeof fer === "string" ? fer : fer.nome}</div>}
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{ display: "inline-block", background: mix(PR_VERDE, 0.82), color: "#3f6b2f", borderRadius: "5mm", padding: "0.6mm 3mm", fontSize: fs("2.5mm"), fontWeight: 700 }}>{tl("Semana {0}", { 0: dn(sem) })}</div>
          <div style={{ fontSize: fs("2.3mm"), color: "#6b7280", marginTop: "0.8mm" }}>{tl("Dia letivo ☐   Aulas: ____")}</div>
        </div>
      </div>
      <div className="shrink-0" style={{ display: "flex", alignItems: "center", gap: "1mm" }}>
        <div style={{ flex: 1, borderBottom: `0.5mm solid ${cfg.cor}` }} />
        <Lapis cor={cfg.cor} w={compacto ? "13mm" : "17mm"} />
      </div>
      <div className="flex flex-col flex-1 min-h-0" style={{ border: `0.3mm solid ${mix(cfg.cor, 0.4)}`, borderRadius: "2.5mm", overflow: "hidden" }}>
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: cols, background: cfg.cor, color: "#fff", fontSize: fs("2.5mm"), fontWeight: 700, letterSpacing: "0.2mm" }}>
          {[tl("Aula"), tl("Turma"), tl("Conteúdo / atividade"), tl("Recursos"), "✓"].map((t, i) => <div key={t} style={{ padding: "1mm 2mm", textAlign: i === 4 ? "center" : "left" }}>{t}</div>)}
        </div>
        {Array.from({ length: n }).map((_, i) => (
          <div key={i} className="flex-1" style={{ minHeight: compacto ? "4.4mm" : "6mm", display: "grid", gridTemplateColumns: cols, borderTop: `0.25mm solid ${linha}`, background: i % 2 ? suave : "transparent" }}>
            <div style={{ padding: "0 2mm", display: "flex", alignItems: "center", fontSize: fs("2.6mm"), fontWeight: 700, color: cfg.cor }}>{i + 1}ª</div>
            {[1, 2, 3].map((j) => <div key={j} style={{ borderLeft: `0.25mm solid ${linha}` }} />)}
            <div style={{ borderLeft: `0.25mm solid ${linha}`, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ width: "2.6mm", height: "2.6mm", borderRadius: "0.7mm", border: `0.3mm solid ${cfg.cor}` }} /></div>
          </div>
        ))}
      </div>
      <div className="shrink-0" style={{ display: "flex", gap: "3mm", height: compacto ? "20mm" : "34mm" }}>
        {caixa(tl("Lembretes"), PR_AMARELO, PR_NOTA, compacto ? 3 : 5, false)}
        {caixa("Corrigir / entregar", PR_VERDE, mix(PR_VERDE, 0.93), compacto ? 3 : 5, true)}
      </div>
    </div>
  );
}
function DiaProf({ item, cfg, props }) {
  const dois2 = item.dias.length === 2;
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm", paddingBottom: "3mm" }}>
        {item.dias.map((ms, i) => (
          <div key={i} className="flex flex-col flex-1 min-h-0" style={i > 0 ? { borderTop: `0.3mm dashed ${mix(cfg.cor, 0.45)}`, paddingTop: "3mm" } : {}}>
            <BlocoProf ms={ms} cfg={cfg} compacto={dois2} />
          </div>
        ))}
      </div>
    </Shell>
  );
}
function MesProf({ item, cfg, props }) {
  const m = item.mes, ano = cfg.ano;
  const cel = celulasMes(ano, m, cfg.semanaComeca);
  const fer = mapaFeriados(ano);
  const n = new Date(ano, m + 1, 0).getDate();
  let letivos = 0;
  for (let d = 1; d <= n; d += 1) { const w = new Date(ano, m, d).getDay(); if (w !== 0 && (w !== 6 || cfg.incluirSabado) && !fer[`${m + 1}-${d}`]) letivos += 1; }
  const fundo = mix(cfg.cor, 0.9), suave = mix(cfg.cor, 0.95);
  const cab = Array.from({ length: 7 }, (_, i) => DIAS_PT[(i + cfg.semanaComeca) % 7].slice(0, 3));
  const feriadosMes = Object.entries(fer).filter(([k]) => Number(k.split("-")[0]) === m + 1).map(([k, v]) => [Number(k.split("-")[1]), typeof v === "string" ? v : v.nome]).sort((a, b) => a[0] - b[0]);
  const caixa = (t, cor, fundoC, linhas, h) => (
    <div style={{ background: fundoC, borderTop: `1.1mm solid ${cor}`, borderRadius: "1.5mm 1.5mm 3mm 1.5mm", padding: "1.4mm 3.5mm", display: "flex", flexDirection: "column", height: h }}>
      <AuRotulo cor={cor === PR_AMARELO ? "#a77a06" : cor}>{t}</AuRotulo>
      {Array.from({ length: linhas }).map((_, i) => <div key={i} style={{ flex: 1, borderBottom: `0.25mm dotted ${mix(cor, 0.35)}` }} />)}
    </div>
  );
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3.2mm", paddingBottom: "3mm" }}>
        <div className="shrink-0" style={{ background: fundo, borderRadius: "6mm 6mm 6mm 1.5mm", padding: "6mm 7mm 5mm", position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: "5mm" }}>
          <div style={{ position: "absolute", right: "-10mm", top: "-14mm", width: "44mm", height: "44mm", borderRadius: "50%", background: mix(cfg.cor, 0.72), opacity: 0.5 }} />
          <div style={{ position: "relative", flex: 1 }}>
            <div style={{ fontSize: fs("3.1mm"), letterSpacing: "1.2mm", fontWeight: 700, color: TXT }}>{tl("{0} · PLANEJAMENTO", { 0: ano })}</div>
            <div style={{ fontFamily: cfg.fonteTitulo, fontStyle: "italic", fontSize: fs("18mm"), lineHeight: 1, color: cfg.cor }}>{MESES_PT[m]}</div>
            <div style={{ marginTop: "2mm" }}><Lapis cor={cfg.cor} w="26mm" /></div>
          </div>
          <div style={{ position: "relative", width: "28mm", height: "28mm", flexShrink: 0, borderRadius: "50%", background: PR_VERDE, color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "1mm solid #fff", boxShadow: `0 0 0 0.5mm ${PR_VERDE}`, zIndex: 2 }}>
            <div style={{ fontFamily: cfg.fonteTitulo, fontSize: fs("10.5mm"), lineHeight: 0.95 }}>{letivos}</div>
            <div style={{ fontSize: fs("2mm"), letterSpacing: "0.25mm", textTransform: "uppercase", fontWeight: 700, lineHeight: 1.15, textAlign: "center", marginTop: "0.6mm", whiteSpace: "nowrap" }}>{tl("dias")}<br />{tl("letivos")}</div>
          </div>
        </div>
        <div className="flex-1 min-h-0 flex flex-col" style={{ gap: "1mm" }}>
          <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "1mm", textAlign: "center", fontSize: fs("2.4mm"), letterSpacing: "0.4mm", textTransform: "uppercase", fontWeight: 700, color: cfg.cor }}>{cab.map((c) => <div key={c}>{c}</div>)}</div>
          <div className="flex-1 min-h-0" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gridTemplateRows: `repeat(${cel.length / 7}, 1fr)`, gap: "1mm" }}>
            {cel.map((d, i) => {
              const dow = (i % 7 + cfg.semanaComeca) % 7;
              const f = d && fer[`${m + 1}-${d}`];
              const fim = dow === 0 || dow === 6;
              return (
                <div key={i} style={{ borderRadius: "2mm", background: !d ? "transparent" : f ? mix(PR_AMARELO, 0.65) : fim ? mix(cfg.cor, 0.85) : suave, border: d ? `0.25mm solid ${mix(cfg.cor, 0.65)}` : "none", padding: "1mm 1.5mm", fontSize: fs("3.1mm"), fontWeight: 700, color: f || dow === 0 ? "#c53a52" : cfg.cor, overflow: "hidden" }}>
                  {nd(d)}
                  {f && <div style={{ fontSize: fs("1.7mm"), fontWeight: 400, color: TXT, lineHeight: 1.15 }}>{typeof f === "string" ? f : f.nome}</div>}
                </div>
              );
            })}
          </div>
        </div>
        <div className="shrink-0" style={{ display: "flex", gap: "5mm", justifyContent: "center", fontSize: fs("2.3mm"), color: "#6b7280" }}>
          {[[cfg.cor, tl("Prova / avaliação")], [PR_VERDE, tl("Reunião / evento")], [PR_AMARELO, "Feriado / recesso"]].map(([c, t]) => <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: "1.4mm" }}><i style={{ width: "2.4mm", height: "2.4mm", borderRadius: "50%", background: c, display: "inline-block" }} />{t}</span>)}
        </div>
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3mm" }}>
          {caixa(tl("Provas e trabalhos"), cfg.cor, suave, 4, "27mm")}
          {caixa(tl("Reuniões e eventos"), PR_VERDE, mix(PR_VERDE, 0.93), 4, "27mm")}
        </div>
        {feriadosMes.length > 0 && <div className="shrink-0" style={{ fontSize: fs("2.3mm"), color: "#6b7280", textAlign: "center" }}>{feriadosMes.map(([d, nm]) => `${dois(d)} ${nm}`).join("  ·  ")}</div>}
      </div>
    </Shell>
  );
}
function ProfCabPag({ cfg, titulo, sub }) {
  const campo = (t, w) => (<span style={{ display: "inline-flex", alignItems: "flex-end", gap: "1.2mm", flex: w || "none" }}>{t}<i style={{ flex: 1, minWidth: "14mm", borderBottom: `0.25mm solid ${mix(cfg.cor, 0.4)}`, height: "3.6mm" }} /></span>);
  return (
    <div className="shrink-0" style={{ marginBottom: "3mm" }}>
      <div style={{ background: mix(cfg.cor, 0.9), borderRadius: "5mm 5mm 5mm 1.2mm", padding: "3.5mm 6mm", position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: "4mm" }}>
        <div style={{ position: "absolute", right: "-8mm", top: "-12mm", width: "34mm", height: "34mm", borderRadius: "50%", background: mix(cfg.cor, 0.72), opacity: 0.5 }} />
        <div style={{ position: "relative", flex: 1 }}>
          <div style={{ fontSize: fs("2.6mm"), letterSpacing: "1mm", fontWeight: 700, color: TXT, textTransform: "uppercase" }}>{sub}</div>
          <div style={{ fontFamily: cfg.fonteTitulo, fontStyle: "italic", fontSize: fs("10mm"), lineHeight: 1.05, color: cfg.cor }}>{titulo}</div>
        </div>
        <div style={{ position: "relative" }}><Lapis cor={cfg.cor} w="22mm" /></div>
      </div>
      <div style={{ display: "flex", gap: "4mm", fontSize: fs("2.8mm"), color: "#555", marginTop: "2.4mm" }}>
        {campo("Turma:", 1)}{campo("Disciplina:", 1.4)}{campo("Professor(a):", 1.4)}
      </div>
    </div>
  );
}
function ProfPresenca({ item, cfg, props }) {
  const m = item.mes, ano = cfg.ano, fer = mapaFeriados(ano);
  const dias = [];
  for (let d = 1; d <= new Date(ano, m + 1, 0).getDate(); d += 1) { const w = new Date(ano, m, d).getDay(); if (w !== 0 && (w !== 6 || cfg.incluirSabado) && !fer[`${m + 1}-${d}`]) dias.push([d, w]); }
  const g = `5mm 31% repeat(${dias.length}, minmax(0, 1fr)) 7mm`;
  const linha = mix(cfg.cor, 0.65);
  const N = 30;
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <ProfCabPag cfg={cfg} titulo={tl("Presença · {0}", { 0: MESES_PT[m] })} sub={tl("{0} · Lista de frequência", { 0: ano })} />
      <div className="flex-1 min-h-0 flex flex-col" style={{ border: `0.3mm solid ${mix(cfg.cor, 0.45)}`, borderRadius: "2.5mm", overflow: "hidden", marginBottom: "2mm" }}>
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: g, background: cfg.cor, color: "#fff", fontWeight: 700, fontSize: fs("2.2mm"), alignItems: "center" }}>
          <div style={{ padding: "1.2mm 0", textAlign: "center" }}>Nº</div>
          <div style={{ padding: "1.2mm 2mm" }}>{tl("Nome do aluno")}</div>
          {dias.map(([d, w]) => <div key={d} style={{ textAlign: "center", lineHeight: 1.05, overflow: "hidden", padding: "0.6mm 0" }}>{SDATA ? "" : d}<div style={{ fontWeight: 400, fontSize: fs("1.6mm"), opacity: 0.85 }}>{SDATA ? "" : INICIAIS[w]}</div></div>)}
          <div style={{ textAlign: "center" }}>F</div>
        </div>
        {Array.from({ length: N }).map((_, i) => (
          <div key={i} className="flex-1" style={{ minHeight: "3.6mm", display: "grid", gridTemplateColumns: g, borderTop: `0.2mm solid ${linha}`, background: i % 2 ? mix(cfg.cor, 0.96) : "transparent" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: fs("2mm"), color: cfg.cor, fontWeight: 700 }}>{i + 1}</div>
            <div style={{ borderLeft: `0.2mm solid ${linha}` }} />
            {dias.map(([d]) => <div key={d} style={{ borderLeft: `0.2mm solid ${mix(cfg.cor, 0.75)}` }} />)}
            <div style={{ borderLeft: `0.2mm solid ${linha}` }} />
          </div>
        ))}
      </div>
      <div className="shrink-0" style={{ display: "flex", gap: "6mm", justifyContent: "center", fontSize: fs("2.2mm"), color: "#6b7280", paddingBottom: "1mm" }}>
        <span><b style={{ color: cfg.cor }}>•</b>{" "}{tl("presente")}</span><span><b style={{ color: cfg.cor }}>F</b>{" "}{tl("falta")}</span><span><b style={{ color: cfg.cor }}>J</b>{" "}{tl("falta justificada")}</span><span><b style={{ color: cfg.cor }}>F</b>{" "}{tl("(última coluna) total de faltas")}</span>
      </div>
    </Shell>
  );
}
function ProfNotas({ item, cfg, props }) {
  const cab = ["Prova 1", "Prova 2", tl("Trabalho"), "Ativ.", "Média", "Rec.", tl("Faltas")];
  const g = `5mm 29% repeat(${cab.length}, minmax(0, 1fr))`;
  const linha = mix(cfg.cor, 0.65);
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <ProfCabPag cfg={cfg} titulo={`Notas · ${item.bim + 1}º Bimestre`} sub={tl("{0} · Registro de avaliações", { 0: cfg.ano })} />
      <div className="flex-1 min-h-0 flex flex-col" style={{ border: `0.3mm solid ${mix(cfg.cor, 0.45)}`, borderRadius: "2.5mm", overflow: "hidden", marginBottom: "3mm" }}>
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: g, background: cfg.cor, color: "#fff", fontWeight: 700, fontSize: fs("2.5mm"), alignItems: "center" }}>
          <div style={{ padding: "1.4mm 0", textAlign: "center" }}>Nº</div>
          <div style={{ padding: "1.4mm 2mm" }}>{tl("Nome do aluno")}</div>
          {cab.map((c, i) => <div key={c} style={{ textAlign: "center", background: c === "Média" ? PR_VERDE : "transparent", alignSelf: "stretch", display: "flex", alignItems: "center", justifyContent: "center" }}>{c}</div>)}
        </div>
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} className="flex-1" style={{ minHeight: "3.8mm", display: "grid", gridTemplateColumns: g, borderTop: `0.2mm solid ${linha}`, background: i % 2 ? mix(cfg.cor, 0.96) : "transparent" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: fs("2.2mm"), color: cfg.cor, fontWeight: 700 }}>{i + 1}</div>
            <div style={{ borderLeft: `0.2mm solid ${linha}` }} />
            {cab.map((c) => <div key={c} style={{ borderLeft: `0.2mm solid ${linha}`, background: c === "Média" ? mix(PR_VERDE, 0.9) : "transparent" }} />)}
          </div>
        ))}
      </div>
      <div className="shrink-0" style={{ background: PR_NOTA, borderTop: `1.1mm solid ${PR_AMARELO}`, borderRadius: "1.5mm 1.5mm 3mm 1.5mm", padding: "1.4mm 3.5mm", height: "19mm", display: "flex", flexDirection: "column", marginBottom: "2mm" }}>
        <AuRotulo cor="#a77a06">{tl("Observações / peso das avaliações")}</AuRotulo>
        {[0, 1, 2].map((i) => <div key={i} style={{ flex: 1, borderBottom: `0.25mm dotted ${mix(PR_AMARELO, 0.2)}` }} />)}
      </div>
    </Shell>
  );
}
function ProfHorario({ cfg, props }) {
  const dias = cfg.incluirSabado ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5];
  const g = `15% repeat(${dias.length}, 1fr)`;
  const linha = mix(cfg.cor, 0.62);
  return (
    <Shell cfg={cfg} props={props}>
      <Titulo cfg={cfg} sub={tl("Anote turma e disciplina em cada aula")}>{tl("Horário semanal")}</Titulo>
      <div className="flex-1 min-h-0 flex flex-col" style={{ border: `0.35mm solid ${mix(cfg.cor, 0.35)}`, borderRadius: "2.5mm", overflow: "hidden", marginBottom: "6mm" }}>
        <div style={{ display: "grid", gridTemplateColumns: g, background: cfg.cor, color: "#fff", fontWeight: 700, fontSize: fs("3mm") }}>
          <div style={{ padding: "2mm" }}>{tl("Aula")}</div>{dias.map((d) => <div key={d} style={{ padding: "2mm", textAlign: "center" }}>{DIAS_PT[d].slice(0, 3)}</div>)}
        </div>
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="flex-1" style={{ display: "grid", gridTemplateColumns: g, borderTop: `0.25mm solid ${linha}`, background: i % 2 ? mix(cfg.cor, 0.96) : "transparent" }}>
            <div style={{ padding: "1mm 2mm", fontWeight: 700, color: cfg.cor, fontSize: fs("3.2mm"), lineHeight: 1.1 }}>{i + 1}ª<div style={{ fontWeight: 400, fontSize: fs("2mm"), color: "#9aa0aa" }}>__:__ – __:__</div></div>
            {dias.map((d) => <div key={d} style={{ borderLeft: `0.25mm solid ${linha}` }} />)}
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ====================== Estudante · Bem-estar · Negócios ====================== */
const EST_AMBAR = "#f2a93b", EST_MENTA = "#3fb68b", BEM_PECHE = "#f4a07a", BEM_VERDE = "#7fb59a", NEG_CORAL = "#ff7a59", NEG_OURO = "#e8b04a";
const nomeFer = (f) => (typeof f === "string" ? f : f?.nome);

function CabDia({ ms, cfg, compacto, selo, extra }) {
  const d = new Date(ms), fer = mapaFeriados(d.getFullYear())[`${d.getMonth() + 1}-${d.getDate()}`];
  const t = compacto ? "14mm" : "19mm";
  return (
    <div className="shrink-0" style={{ display: "flex", alignItems: "center", gap: "3.5mm" }}>
      <div style={{ width: t, height: t, flexShrink: 0, background: cfg.cor, color: "#fff", borderRadius: "3.6mm 3.6mm 3.6mm 0.8mm", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: cfg.fonteTitulo, fontSize: fs(compacto ? "8mm" : "11mm") }}>{dois(gd(d))}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: fs(compacto ? "3.1mm" : "3.6mm"), letterSpacing: "0.9mm", textTransform: "uppercase", fontWeight: 700 }}>{nomeDia(d.getDay())}</div>
        <div style={{ fontFamily: cfg.fonteTitulo, fontStyle: "italic", fontSize: fs(compacto ? "5mm" : "6.2mm"), lineHeight: 1.1, color: cfg.cor }}>{MESES_PT[d.getMonth()]} <span style={{ fontStyle: "normal", fontSize: fs("2.9mm"), color: "#6b7280" }}>{SDATA ? "20____" : d.getFullYear()}</span></div>
        {fer && <div style={{ fontSize: fs("2.5mm"), color: "#c53a52", fontWeight: 700 }}>★ {nomeFer(fer)}</div>}
      </div>
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ display: "inline-block", background: mix(cfg.cor, 0.85), color: cfg.cor, borderRadius: "5mm", padding: "0.6mm 3mm", fontSize: fs("2.5mm"), fontWeight: 700 }}>{selo || tl("Semana {0}", { 0: dn(semanaDoAno(d, cfg.semanaComeca)) })}</div>
        {extra && <div style={{ fontSize: fs("2.3mm"), color: "#6b7280", marginTop: "0.8mm" }}>{extra}</div>}
      </div>
    </div>
  );
}
const Fio = ({ cfg }) => <div className="shrink-0" style={{ borderBottom: `0.5mm solid ${cfg.cor}` }} />;
const Quad = ({ cor, r = "0.7mm", t = "2.6mm" }) => <span style={{ width: t, height: t, borderRadius: r, border: `0.3mm solid ${cor}`, display: "inline-block", flexShrink: 0 }} />;
// Caixinha com título colorido e linhas pontilhadas (check = bolinha no início da linha)
function Caixinha({ titulo, cor, fundo, linhas, check, h, flex = true, cfg }) {
  return (
    <div className="flex flex-col" style={{ flex: flex ? 1 : "none", minWidth: 0, height: h, background: fundo || mix(cor, 0.93), borderRadius: "1.5mm 1.5mm 3mm 1.5mm", borderTop: `1.1mm solid ${cor}`, padding: "1.2mm 3mm 0.8mm" }}>
      <AuRotulo cor={cor}>{titulo}</AuRotulo>
      {Array.from({ length: linhas }).map((_, i) => (
        <div key={i} style={{ flex: 1, minHeight: "3.6mm", display: "flex", alignItems: "flex-end", gap: "1.8mm", borderBottom: `0.25mm dotted ${mix(cor, 0.35)}` }}>
          {check && <span style={{ width: "2.6mm", height: "2.6mm", borderRadius: check === "q" ? "0.7mm" : "50%", border: `0.35mm solid ${cor}`, marginBottom: "0.7mm", flexShrink: 0 }} />}
        </div>
      ))}
    </div>
  );
}
// Tabela de preenchimento: cols = [[título, largura%]]; marca = índice da coluna com caixinha de ✓
function Tabela({ cfg, cols, linhas, marca = -1, min = "5mm", zebra = true, cab, rodape, primeiraNum }) {
  const g = cols.map((c) => c[1]).join(" "), linha = mix(cfg.cor, 0.62);
  return (
    <div className="flex flex-col flex-1 min-h-0" style={{ border: `0.3mm solid ${mix(cfg.cor, 0.4)}`, borderRadius: "2.5mm", overflow: "hidden" }}>
      <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: g, background: cab || cfg.cor, color: "#fff", fontSize: fs("2.5mm"), fontWeight: 700 }}>
        {cols.map(([t], i) => <div key={t + i} style={{ padding: "1mm 1.6mm", textAlign: i === marca ? "center" : "left" }}>{t}</div>)}
      </div>
      {Array.from({ length: linhas }).map((_, i) => (
        <div key={i} className="flex-1" style={{ minHeight: min, display: "grid", gridTemplateColumns: g, borderTop: `0.25mm solid ${linha}`, background: zebra && i % 2 ? mix(cfg.cor, 0.95) : "transparent" }}>
          {cols.map((c, j) => (
            <div key={j} style={{ borderLeft: j ? `0.25mm solid ${linha}` : "none", display: "flex", alignItems: "center", justifyContent: j === marca ? "center" : "flex-start", padding: j === 0 && primeiraNum ? "0 1.6mm" : 0, fontSize: fs("2.5mm"), fontWeight: 700, color: cfg.cor }}>
              {j === marca ? <Quad cor={cfg.cor} /> : j === 0 && primeiraNum ? (typeof primeiraNum === "function" ? primeiraNum(i) : `${i + 1}ª`) : null}
            </div>
          ))}
        </div>
      ))}
      {rodape}
    </div>
  );
}
// Mês genérico: faixa com nome do mês + calendário que ocupa o espaço + área de baixo (rodape)
function MesNovo({ item, cfg, props, sup, direita, rodape, cor2 }) {
  const m = item.mes, ano = cfg.ano, cel = celulasMes(ano, m, cfg.semanaComeca), fer = mapaFeriados(ano);
  const fundo = mix(cfg.cor, 0.9), suave = mix(cfg.cor, 0.95);
  const cab = Array.from({ length: 7 }, (_, i) => DIAS_PT[(i + cfg.semanaComeca) % 7].slice(0, 3));
  const feriadosMes = Object.entries(fer).filter(([k]) => Number(k.split("-")[0]) === m + 1).map(([k, v]) => [Number(k.split("-")[1]), nomeFer(v)]).sort((a, b) => a[0] - b[0]);
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm", paddingBottom: "3mm" }}>
        <div className="shrink-0" style={{ background: fundo, borderRadius: "6mm 6mm 6mm 1.5mm", padding: "5mm 7mm 4.5mm", position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: "5mm" }}>
          <div style={{ position: "absolute", right: "-10mm", top: "-14mm", width: "44mm", height: "44mm", borderRadius: "50%", background: mix(cfg.cor, 0.72), opacity: 0.5 }} />
          <div style={{ position: "relative", flex: 1 }}>
            <div style={{ fontSize: fs("3mm"), letterSpacing: "1.2mm", fontWeight: 700 }}>{SDATA ? "20____" : ano} · {sup}</div>
            <div style={{ fontFamily: cfg.fonteTitulo, fontStyle: "italic", fontSize: fs("17mm"), lineHeight: 1, color: cfg.cor }}>{MESES_PT[m]}</div>
          </div>
          {direita && <div style={{ position: "relative", flexShrink: 0 }}>{direita}</div>}
        </div>
        <div className="flex-1 min-h-0 flex flex-col" style={{ gap: "1mm" }}>
          <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "1mm", textAlign: "center", fontSize: fs("2.4mm"), letterSpacing: "0.4mm", textTransform: "uppercase", fontWeight: 700, color: cfg.cor }}>{cab.map((c, i) => <span key={i}>{c}</span>)}</div>
          <div className="flex-1 min-h-0" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gridTemplateRows: `repeat(${cel.length / 7}, 1fr)`, gap: "1mm" }}>
            {cel.map((d, i) => {
              const dow = (i % 7 + cfg.semanaComeca) % 7, f = d && fer[`${m + 1}-${d}`];
              return (
                <div key={i} style={{ borderRadius: "2mm", background: !d ? "transparent" : f ? mix(cor2, 0.7) : dow === 0 || dow === 6 ? mix(cfg.cor, 0.85) : suave, border: d ? `0.25mm solid ${mix(cfg.cor, 0.65)}` : "none", padding: "1mm 1.5mm", fontSize: fs("3.2mm"), fontWeight: 700, color: cfg.cor, overflow: "hidden" }}>
                  {nd(d)}{f && <div style={{ fontSize: fs("1.7mm"), fontWeight: 400, color: TXT, lineHeight: 1.15 }}>{nomeFer(f)}</div>}
                </div>
              );
            })}
          </div>
        </div>
        {rodape}
        {feriadosMes.length > 0 && <div className="shrink-0" style={{ fontSize: fs("2.3mm"), color: "#6b7280", textAlign: "center" }}>{feriadosMes.map(([d, nm]) => `${dois(d)} ${nm}`).join("  ·  ")}</div>}
      </div>
    </Shell>
  );
}
function CabPagina({ cfg, titulo, sub, cor2 }) {
  return (
    <div className="shrink-0" style={{ marginBottom: "3mm", background: mix(cfg.cor, 0.9), borderRadius: "5mm 5mm 5mm 1.2mm", padding: "3.5mm 6mm", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", right: "-8mm", top: "-12mm", width: "34mm", height: "34mm", borderRadius: "50%", background: mix(cor2 || cfg.cor, 0.7), opacity: 0.55 }} />
      <div style={{ position: "relative" }}>
        <div style={{ fontSize: fs("2.6mm"), letterSpacing: "1mm", fontWeight: 700, textTransform: "uppercase" }}>{sub}</div>
        <div style={{ fontFamily: cfg.fonteTitulo, fontStyle: "italic", fontSize: fs("10mm"), lineHeight: 1.05, color: cfg.cor }}>{titulo}</div>
      </div>
    </div>
  );
}
function PaginaDias({ item, cfg, props, Bloco }) {
  const dois2 = item.dias.length === 2;
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm", paddingBottom: "3mm" }}>
        {item.dias.map((ms, i) => (
          <div key={i} className="flex flex-col flex-1 min-h-0" style={i > 0 ? { borderTop: `0.3mm dashed ${mix(cfg.cor, 0.45)}`, paddingTop: "3mm" } : {}}>
            <Bloco ms={ms} cfg={cfg} compacto={dois2} />
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ---------- Estudante ---------- */
function BlocoEst({ ms, cfg, compacto }) {
  return (
    <div className="flex flex-col flex-1 min-h-0" style={{ gap: compacto ? "1.6mm" : "3mm" }}>
      <CabDia ms={ms} cfg={cfg} compacto={compacto} extra={tl("Meta de estudo: ____ h")} />
      <Fio cfg={cfg} />
      <div className="shrink-0" style={{ display: "flex", alignItems: "flex-end", gap: "2mm", borderBottom: `0.3mm solid ${mix(cfg.cor, 0.4)}`, height: compacto ? "5mm" : "7mm", fontSize: fs("2.8mm"), fontWeight: 700, color: cfg.cor }}>{tl("★ Meta do dia:")}</div>
      <Tabela cfg={cfg} cols={[[tl("Matéria"), "26%"], [tl("Conteúdo / tarefa"), "44%"], [tl("Tempo"), "15%"], ["✓", "15%"]]} marca={3} linhas={compacto ? 5 : 8} min={compacto ? "4.2mm" : "5.6mm"} />
      <div className="shrink-0" style={{ display: "flex", alignItems: "center", gap: "2mm", fontSize: fs("2.5mm"), fontWeight: 700, color: cfg.cor }}>{tl("Pomodoros")}{" "}{Array.from({ length: 8 }).map((_, i) => <span key={i} style={{ width: compacto ? "3.6mm" : "4.6mm", height: compacto ? "3.6mm" : "4.6mm", borderRadius: "50%", border: `0.35mm solid ${EST_AMBAR}` }} />)}
        <span style={{ flex: 1 }} />
        {!compacto && <><span style={{ fontWeight: 400, color: "#6b7280" }}>{tl("Foco")}</span>{[0, 2, 4].map((n) => <AuCara key={n} n={n} cor={cfg.cor} tam="4.4mm" />)}</>}
      </div>
      <div className="shrink-0" style={{ display: "flex", gap: "3mm", height: compacto ? "17mm" : "30mm" }}>
        <Caixinha titulo={tl("Revisar amanhã")} cor={EST_AMBAR} linhas={compacto ? 2 : 4} cfg={cfg} />
        <Caixinha titulo={tl("Dúvidas para perguntar")} cor={EST_MENTA} linhas={compacto ? 2 : 4} check="q" cfg={cfg} />
      </div>
    </div>
  );
}
function MesEst({ item, cfg, props }) {
  const meta = (
    <div style={{ width: "34mm", background: "#fff", borderRadius: "3mm", padding: "2mm 3mm", fontSize: fs("2.3mm"), color: TXT, lineHeight: 1.7 }}>
      <b style={{ color: cfg.cor, letterSpacing: "0.3mm", textTransform: "uppercase", fontSize: fs("2.2mm") }}>{tl("Horas de estudo")}</b><br />{tl("Meta: ______ h")}<br />{tl("Feitas: ______ h")}</div>
  );
  const rodape = (
    <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3mm", height: "30mm" }}>
      <Caixinha titulo={tl("Provas e entregas")} cor={cfg.cor} linhas={4} cfg={cfg} />
      <Caixinha titulo={tl("Metas do mês")} cor={EST_MENTA} linhas={4} check="q" cfg={cfg} />
    </div>
  );
  return <MesNovo item={item} cfg={cfg} props={props} sup={tl("ESTUDOS")} direita={meta} rodape={rodape} cor2={EST_AMBAR} />;
}
function EstRevisao({ item, cfg, props }) {
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <CabPagina cfg={cfg} cor2={EST_AMBAR} titulo={tl("Revisão · {0}", { 0: MESES_PT[item.mes] })} sub={tl("{0} · Revisão espaçada (1 · 7 · 30 dias)", { 0: cfg.ano })} />
      <div className="flex-1 min-h-0 flex flex-col" style={{ marginBottom: "3mm" }}>
        <Tabela cfg={cfg} cols={[[tl("Conteúdo estudado"), "38%"], [tl("Matéria"), "20%"], [tl("Data"), "10%"], [tl("1 dia"), "10.5%"], [tl("7 dias"), "10.5%"], [tl("30 dias"), "11%"]]} marca={-1} linhas={24} min="4.4mm"
          rodape={null} />
      </div>
      <div className="shrink-0" style={{ fontSize: fs("2.3mm"), color: "#6b7280", textAlign: "center", paddingBottom: "2mm" }}>{tl("Marque a data em que cada revisão foi feita · conteúdos revisados 3 vezes ficam na memória por mais tempo")}</div>
    </Shell>
  );
}
function EstSimulados({ item, cfg, props }) {
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <CabPagina cfg={cfg} cor2={EST_AMBAR} titulo={tl("Simulados e notas")} sub={tl("{0} · Acompanhe sua evolução", { 0: cfg.ano })} />
      <div className="flex-1 min-h-0 flex flex-col" style={{ marginBottom: "3mm" }}>
        <Tabela cfg={cfg} cols={[[tl("Data"), "11%"], ["Simulado / prova", "25%"], ["Port.", "9%"], ["Mat.", "9%"], ["Hum.", "9%"], ["Nat.", "9%"], [tl("Total"), "12%"], ["%", "8%"], ["Obs.", "8%"]]} linhas={18} min="6mm" />
      </div>
      <div className="shrink-0" style={{ display: "flex", gap: "3mm", height: "30mm", marginBottom: "2mm" }}>
        <Caixinha titulo={tl("Onde mais errei")} cor={EST_AMBAR} linhas={4} cfg={cfg} />
        <Caixinha titulo={tl("Plano para melhorar")} cor={EST_MENTA} linhas={4} check="q" cfg={cfg} />
      </div>
    </Shell>
  );
}
function EstMetas({ cfg, props }) {
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <CabPagina cfg={cfg} cor2={EST_AMBAR} titulo={tl("Minhas metas do ano")} sub={`${cfg.ano} · Onde quero chegar`} />
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm", paddingBottom: "3mm" }}>
        <div className="shrink-0" style={{ display: "flex", gap: "3mm", height: "36mm" }}>
          <Caixinha titulo={tl("Meu grande objetivo")} cor={cfg.cor} linhas={4} cfg={cfg} />
          <Caixinha titulo={tl("Prova / data-alvo")} cor={EST_AMBAR} linhas={4} cfg={cfg} />
        </div>
        <Caixinha titulo={tl("Por que eu quero isso?")} cor={EST_MENTA} linhas={3} flex={false} h="27mm" cfg={cfg} />
        <div className="flex-1 min-h-0" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: "3mm" }}>
          {["1º trimestre", "2º trimestre", "3º trimestre", "4º trimestre"].map((t, i) => <Caixinha key={t} titulo={`Metas · ${t}`} cor={[cfg.cor, EST_AMBAR, EST_MENTA, cfg.cor][i]} linhas={4} check="q" cfg={cfg} />)}
        </div>
        <Caixinha titulo={tl("Minha rotina ideal de estudos")} cor={cfg.cor} linhas={2} flex={false} h="20mm" cfg={cfg} />
      </div>
    </Shell>
  );
}

/* ---------- Bem-estar ---------- */
function MiniRoda({ cor, t = "26mm" }) {
  const n = 8, r0 = 3, R = 22;
  const pt = (r, a) => [25 + r * Math.sin((a * Math.PI) / 180), 25 - r * Math.cos((a * Math.PI) / 180)];
  return (
    <svg viewBox="0 0 50 50" width={t} height={t} style={{ display: "block" }}>
      {Array.from({ length: 5 }).map((_, k) => <circle key={k} cx="25" cy="25" r={r0 + ((R - r0) * (k + 1)) / 5} fill="none" stroke={mix(cor, 0.35)} strokeWidth="0.35" />)}
      {Array.from({ length: n }).map((_, k) => { const [x, y] = pt(R, (k * 360) / n); return <line key={k} x1="25" y1="25" x2={x} y2={y} stroke={mix(cor, 0.35)} strokeWidth="0.35" />; })}
    </svg>
  );
}
function BlocoBem({ ms, cfg, compacto }) {
  const cor = cfg.cor;
  const lin = (t, n, c, check) => <Caixinha titulo={t} cor={c} linhas={n} check={check} cfg={cfg} />;
  return (
    <div className="flex flex-col flex-1 min-h-0" style={{ gap: compacto ? "1.6mm" : "3mm" }}>
      <CabDia ms={ms} cfg={cfg} compacto={compacto} extra="Energia ☐☐☐☐☐" />
      <Fio cfg={cfg} />
      <div className="shrink-0" style={{ display: "flex", alignItems: "flex-end", gap: "2mm", borderBottom: `0.3mm solid ${mix(cor, 0.4)}`, height: compacto ? "5mm" : "7mm", fontSize: fs("2.8mm"), fontWeight: 700, color: cor }}>{tl("✦ Minha intenção de hoje:")}</div>
      <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "1.2fr 1.2fr 1fr", gap: "2.5mm" }}>
        {[[tl("Humor"), <div key="h" style={{ display: "flex", gap: "1.4mm" }}>{[0, 1, 2, 3, 4].map((n) => <AuCara key={n} n={n} cor={cor} tam={compacto ? "4.2mm" : "5mm"} />)}</div>],
          [tl("Água"), <div key="a" style={{ display: "flex", gap: "0.8mm" }}>{Array.from({ length: 8 }).map((_, i) => <AuGota key={i} cor={BEM_VERDE} tam={compacto ? "3.2mm" : "3.8mm"} />)}</div>],
          [tl("Sono"), <div key="s" style={{ fontSize: fs("2.6mm"), color: "#6b7280" }}>____ h &nbsp;☆☆☆☆☆</div>]].map(([t, c]) => (
          <div key={t} style={{ background: mix(cor, 0.93), borderRadius: "2mm", padding: "1.2mm 2.5mm" }}><AuRotulo cor={cor}>{t}</AuRotulo>{c}</div>
        ))}
      </div>
      <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.5mm" }}>
        <div style={{ background: mix(BEM_PECHE, 0.88), borderRadius: "2mm", padding: "1.2mm 2.5mm", fontSize: fs("2.6mm"), color: "#6b7280" }}><AuRotulo cor="#c8744b">{tl("Movimento")}</AuRotulo>{tl("____ min · tipo: __________")}</div>
        <div style={{ background: mix(BEM_VERDE, 0.88), borderRadius: "2mm", padding: "1.2mm 2.5mm", fontSize: fs("2.6mm"), color: "#6b7280" }}><AuRotulo cor="#4a8a70">{tl("Alimentação")}</AuRotulo>{tl("☐ café  ☐ almoço  ☐ jantar  ☐ lanches")}</div>
      </div>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: compacto ? "1.6mm" : "3mm" }}>
        <div style={{ display: "flex", gap: "3mm", flex: 1.2, minHeight: 0 }}>{lin(tl("Hábitos de hoje"), compacto ? 3 : 6, cor, "c")}{lin(tl("Gratidão"), compacto ? 3 : 6, BEM_PECHE)}</div>
        {!compacto && <div style={{ display: "flex", gap: "3mm", flex: 0.8, minHeight: 0 }}>{lin(tl("Um gesto de autocuidado"), 3, BEM_VERDE)}{lin(tl("Para soltar / deixar ir"), 3, mix(cor, 0.2))}</div>}
      </div>
    </div>
  );
}
function MesBem({ item, cfg, props }) {
  const rodape = (
    <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: "3mm", height: "32mm", alignItems: "stretch" }}>
      <Caixinha titulo={tl("Intenção do mês")} cor={cfg.cor} linhas={4} cfg={cfg} />
      <div style={{ textAlign: "center" }}><MiniRoda cor={cfg.cor} t="29mm" /><div style={{ fontSize: fs("2mm"), color: "#6b7280" }}>{tl("pinte como se sentiu")}</div></div>
      <Caixinha titulo={tl("3 vitórias do mês")} cor={BEM_PECHE} linhas={4} check="c" cfg={cfg} />
    </div>
  );
  return <MesNovo item={item} cfg={cfg} props={props} sup="BEM-ESTAR" rodape={rodape} cor2={BEM_PECHE} />;
}
function BemHabitos({ item, cfg, props }) {
  const m = item.mes, n = new Date(cfg.ano, m + 1, 0).getDate(), linha = mix(cfg.cor, 0.7);
  const g = `22% repeat(${n}, minmax(0, 1fr))`;
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <CabPagina cfg={cfg} cor2={BEM_PECHE} titulo={tl("Hábitos · {0}", { 0: MESES_PT[m] })} sub={tl("{0} · Marque cada dia cumprido", { 0: cfg.ano })} />
      <div className="flex-1 min-h-0 flex flex-col" style={{ border: `0.3mm solid ${mix(cfg.cor, 0.4)}`, borderRadius: "2.5mm", overflow: "hidden", marginBottom: "3mm" }}>
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: g, background: cfg.cor, color: "#fff", fontSize: fs("2.2mm"), fontWeight: 700, alignItems: "center" }}>
          <div style={{ padding: "1.2mm 2mm" }}>{tl("Hábito")}</div>
          {Array.from({ length: n }).map((_, i) => <div key={i} style={{ textAlign: "center", lineHeight: 1.05, padding: "0.6mm 0", fontSize: fs("1.8mm"), overflow: "hidden" }}>{i + 1}<div style={{ fontWeight: 400, fontSize: fs("1.5mm"), opacity: 0.85 }}>{SDATA ? "" : INICIAIS[new Date(cfg.ano, m, i + 1).getDay()]}</div></div>)}
        </div>
        {Array.from({ length: 14 }).map((_, i) => (
          <div key={i} className="flex-1" style={{ minHeight: "5mm", display: "grid", gridTemplateColumns: g, borderTop: `0.2mm solid ${linha}`, background: i % 2 ? mix(cfg.cor, 0.95) : "transparent" }}>
            <div style={{ padding: "0 2mm", display: "flex", alignItems: "center", fontSize: fs("2.2mm"), color: cfg.cor, fontWeight: 700 }}>{i + 1}.</div>
            {Array.from({ length: n }).map((_, j) => <div key={j} style={{ borderLeft: `0.2mm solid ${mix(cfg.cor, 0.78)}`, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ width: "2.4mm", height: "2.4mm", borderRadius: "50%", border: `0.25mm solid ${mix(cfg.cor, 0.3)}` }} /></div>)}
          </div>
        ))}
      </div>
      <div className="shrink-0" style={{ display: "flex", gap: "3mm", height: "21mm", marginBottom: "2mm" }}>
        <Caixinha titulo={tl("O que funcionou")} cor={BEM_VERDE} linhas={3} cfg={cfg} />
        <Caixinha titulo={tl("O que ajustar no próximo mês")} cor={BEM_PECHE} linhas={3} cfg={cfg} />
      </div>
    </Shell>
  );
}
function BemPixels({ cfg, props }) {
  const cores = ["#e8697d", "#f4a07a", "#f2d27a", "#9fcfb3", "#7aa8d8"];
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <CabPagina cfg={cfg} cor2={BEM_PECHE} titulo={tl("Meu humor no ano")} sub={tl("{0} · Pinte um quadradinho por dia", { 0: cfg.ano })} />
      <div className="flex-1 min-h-0 flex flex-col" style={{ marginBottom: "3mm" }}>
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "6mm repeat(12, 1fr)", gap: "0.8mm", fontSize: fs("2.2mm"), fontWeight: 700, color: cfg.cor, textAlign: "center", marginBottom: "1mm" }}>
          <span />{MESES_PT.map((mm, i) => <span key={i}>{mm.slice(0, 3)}</span>)}
        </div>
        <div className="flex-1 min-h-0" style={{ display: "grid", gridTemplateColumns: "6mm repeat(12, 1fr)", gridTemplateRows: "repeat(31, 1fr)", gap: "0.8mm" }}>
          {Array.from({ length: 31 }).map((_, d) => (
            <div key={d} style={{ display: "contents" }}>
              <span style={{ fontSize: fs("1.9mm"), color: "#6b7280", display: "flex", alignItems: "center", justifyContent: "center" }}>{d + 1}</span>
              {Array.from({ length: 12 }).map((__, m) => <span key={m} style={{ borderRadius: "0.8mm", border: d + 1 <= new Date(cfg.ano, m + 1, 0).getDate() ? `0.25mm solid ${mix(cfg.cor, 0.55)}` : "none", background: d + 1 <= new Date(cfg.ano, m + 1, 0).getDate() ? "transparent" : mix(cfg.cor, 0.9) }} />)}
            </div>
          ))}
        </div>
      </div>
      <div className="shrink-0" style={{ display: "flex", justifyContent: "center", gap: "5mm", fontSize: fs("2.3mm"), color: "#6b7280", paddingBottom: "2mm" }}>
        {[tl("Muito mal"), tl("Mal"), tl("Neutro"), tl("Bem"), tl("Muito bem")].map((t, i) => <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: "1.4mm" }}><i style={{ width: "3mm", height: "3mm", borderRadius: "0.8mm", background: cores[i] }} />{t}</span>)}
      </div>
    </Shell>
  );
}
function BemIntencao({ cfg, props }) {
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <CabPagina cfg={cfg} cor2={BEM_PECHE} titulo={tl("Minhas intenções")} sub={tl("{0} · Cuidar de mim, um dia de cada vez", { 0: cfg.ano })} />
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm", paddingBottom: "3mm" }}>
        <div className="shrink-0" style={{ display: "flex", gap: "4mm", alignItems: "center" }}>
          <div style={{ width: "42mm", height: "42mm", flexShrink: 0, borderRadius: "50%", background: mix(cfg.cor, 0.88), border: `0.5mm dashed ${cfg.cor}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: fs("2.6mm"), color: cfg.cor, fontWeight: 700, letterSpacing: "0.4mm", textTransform: "uppercase" }}>{tl("Minha palavra")}<br />{tl("do ano")}<div style={{ width: "26mm", borderBottom: `0.3mm solid ${cfg.cor}`, height: "8mm" }} /></div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", height: "42mm" }}><Caixinha titulo={tl("Meu porquê")} cor={BEM_PECHE} linhas={5} cfg={cfg} /></div>
        </div>
        <div className="flex-1 min-h-0" style={{ display: "flex", gap: "3mm" }}>
          <Caixinha titulo={tl("Quero cultivar")} cor={BEM_VERDE} linhas={7} check="c" cfg={cfg} />
          <Caixinha titulo={tl("Quero soltar")} cor={BEM_PECHE} linhas={7} cfg={cfg} />
        </div>
        <Caixinha titulo={tl("Meus hábitos essenciais (até 6)")} cor={cfg.cor} linhas={3} check="c" flex={false} h="26mm" cfg={cfg} />
      </div>
    </Shell>
  );
}

/* ---------- Negócios ---------- */
function BlocoNeg({ ms, cfg, compacto }) {
  const d = new Date(ms), tri = Math.floor(d.getMonth() / 3) + 1;
  return (
    <div className="flex flex-col flex-1 min-h-0" style={{ gap: compacto ? "1.6mm" : "3mm" }}>
      <CabDia ms={ms} cfg={cfg} compacto={compacto} selo={`${tri}º tri · semana ${dn(semanaDoAno(d, cfg.semanaComeca))}`} extra="Entrou R$ ______ · Saiu R$ ______" />
      <Fio cfg={cfg} />
      <div className="shrink-0" style={{ background: mix(NEG_CORAL, 0.9), borderRadius: "2.5mm", borderLeft: `1.4mm solid ${NEG_CORAL}`, padding: "1.4mm 3mm" }}>
        <AuRotulo cor="#d0553a">{tl("3 prioridades do dia")}</AuRotulo>
        {[1, 2, 3].map((n) => <div key={n} style={{ display: "flex", alignItems: "flex-end", gap: "2mm", height: compacto ? "4.6mm" : "6.4mm", borderBottom: `0.25mm dotted ${mix(NEG_CORAL, 0.4)}` }}><Quad cor={NEG_CORAL} t="3mm" r="50%" /><b style={{ fontSize: fs("2.4mm"), color: "#d0553a" }}>{n}</b></div>)}
      </div>
      <Tabela cfg={cfg} cols={[[tl("Hora"), "13%"], ["Cliente / contato", "29%"], [tl("Assunto / serviço"), "42%"], ["✓", "16%"]]} marca={3} linhas={compacto ? 4 : 7} min={compacto ? "4.4mm" : "5.8mm"} />
      <div className="shrink-0" style={{ display: "flex", gap: "3mm", height: compacto ? "17mm" : "29mm" }}>
        <Caixinha titulo={tl("Ligar / responder")} cor={cfg.cor} linhas={compacto ? 2 : 4} check="q" cfg={cfg} />
        <Caixinha titulo={tl("Ideias e observações")} cor={NEG_OURO} linhas={compacto ? 2 : 4} cfg={cfg} />
      </div>
    </div>
  );
}
function MesNeg({ item, cfg, props }) {
  const meta = (
    <div style={{ width: "40mm", background: "#fff", borderRadius: "3mm", padding: "2mm 3mm", fontSize: fs("2.3mm"), color: TXT, lineHeight: 1.7 }}>
      <b style={{ color: cfg.cor, letterSpacing: "0.3mm", textTransform: "uppercase", fontSize: fs("2.2mm") }}>{tl("Faturamento")}</b><br />{tl("Meta: R$ __________")}<br />{tl("Real: R$ __________")}</div>
  );
  const rodape = (
    <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3mm", height: "30mm" }}>
      <Caixinha titulo={tl("Foco do mês")} cor={cfg.cor} linhas={4} cfg={cfg} />
      <Caixinha titulo={tl("Metas e ações")} cor={NEG_CORAL} linhas={4} check="q" cfg={cfg} />
    </div>
  );
  return <MesNovo item={item} cfg={cfg} props={props} sup={tl("NEGÓCIOS")} direita={meta} rodape={rodape} cor2={NEG_OURO} />;
}
function NegFluxo({ item, cfg, props }) {
  const rodape = (
    <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: "62% 12.5% 12.5% 13%", background: mix(cfg.cor, 0.85), borderTop: `0.4mm solid ${cfg.cor}`, fontSize: fs("2.6mm"), fontWeight: 700, color: cfg.cor }}>
      <div style={{ padding: "1.6mm 2mm", textAlign: "right" }}>{tl("TOTAIS")}</div><div style={{ borderLeft: `0.25mm solid ${mix(cfg.cor, 0.5)}` }} /><div style={{ borderLeft: `0.25mm solid ${mix(cfg.cor, 0.5)}` }} /><div style={{ borderLeft: `0.25mm solid ${mix(cfg.cor, 0.5)}` }} />
    </div>
  );
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <CabPagina cfg={cfg} cor2={NEG_CORAL} titulo={tl("Fluxo de caixa · {0}", { 0: MESES_PT[item.mes] })} sub={tl("{0} · Entradas, saídas e saldo", { 0: cfg.ano })} />
      <div className="flex-1 min-h-0 flex flex-col" style={{ marginBottom: "3mm" }}>
        <Tabela cfg={cfg} cols={[[tl("Dia"), "9%"], [tl("Descrição"), "37%"], [tl("Categoria"), "16%"], [tl("Entrada"), "12.5%"], [tl("Saída"), "12.5%"], [tl("Saldo"), "13%"]]} linhas={24} min="4.6mm" rodape={rodape} />
      </div>
      <div className="shrink-0" style={{ display: "flex", gap: "3mm", height: "21mm", marginBottom: "2mm" }}>
        <Caixinha titulo={tl("Contas a pagar nesta semana")} cor={NEG_CORAL} linhas={3} check="q" cfg={cfg} />
        <Caixinha titulo={tl("A receber")} cor={NEG_OURO} linhas={3} check="q" cfg={cfg} />
      </div>
    </Shell>
  );
}
function NegConteudo({ item, cfg, props }) {
  const m = item.mes, n = new Date(cfg.ano, m + 1, 0).getDate(), g = "9% 16% 41% 17% 17%", linha = mix(cfg.cor, 0.62);
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <CabPagina cfg={cfg} cor2={NEG_CORAL} titulo={tl("Conteúdo · {0}", { 0: MESES_PT[m] })} sub={tl("{0} · Calendário de postagens", { 0: cfg.ano })} />
      <div className="flex-1 min-h-0 flex flex-col" style={{ border: `0.3mm solid ${mix(cfg.cor, 0.4)}`, borderRadius: "2.5mm", overflow: "hidden", marginBottom: "3mm" }}>
        <div className="shrink-0" style={{ display: "grid", gridTemplateColumns: g, background: cfg.cor, color: "#fff", fontSize: fs("2.4mm"), fontWeight: 700 }}>
          {[tl("Dia"), tl("Canal"), "Tema / pauta", tl("Formato"), tl("Status")].map((t) => <div key={t} style={{ padding: "1mm 1.6mm" }}>{t}</div>)}
        </div>
        {Array.from({ length: n }).map((_, i) => {
          const w = new Date(cfg.ano, m, i + 1).getDay();
          return (
            <div key={i} className="flex-1" style={{ minHeight: "3.4mm", display: "grid", gridTemplateColumns: g, borderTop: `0.2mm solid ${linha}`, background: !SDATA && (w === 0 || w === 6) ? mix(cfg.cor, 0.93) : "transparent" }}>
              <div style={{ padding: "0 1.6mm", display: "flex", alignItems: "center", gap: "1mm", fontSize: fs("2.2mm"), fontWeight: 700, color: cfg.cor }}>{dois(i + 1)}<span style={{ fontWeight: 400, color: "#9aa0aa", fontSize: fs("1.7mm") }}>{SDATA ? "" : INICIAIS[w]}</span></div>
              {[1, 2, 3, 4].map((j) => <div key={j} style={{ borderLeft: `0.2mm solid ${linha}`, display: "flex", alignItems: "center", justifyContent: j === 4 ? "center" : "flex-start", gap: "1.2mm", padding: j === 4 ? 0 : "0 1mm", fontSize: fs("1.8mm"), color: "#9aa0aa" }}>{j === 4 && <>☐ <span>{tl("post")}</span> ☐ <span>{tl("feito")}</span></>}</div>)}
            </div>
          );
        })}
      </div>
    </Shell>
  );
}
function NegOKR({ item, cfg, props }) {
  const tri = item.tri;
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <CabPagina cfg={cfg} cor2={NEG_CORAL} titulo={`Metas · ${tri + 1}º trimestre`} sub={`${cfg.ano} · ${MESES_PT[tri * 3]} a ${MESES_PT[tri * 3 + 2]}`} />
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm", paddingBottom: "3mm" }}>
        <Caixinha titulo={tl("Objetivo do trimestre")} cor={cfg.cor} linhas={2} flex={false} h="19mm" cfg={cfg} />
        <div className="shrink-0" style={{ border: `0.3mm solid ${mix(cfg.cor, 0.4)}`, borderRadius: "2.5mm", overflow: "hidden" }}>
          <div style={{ background: cfg.cor, color: "#fff", fontSize: fs("2.5mm"), fontWeight: 700, padding: "1.2mm 2mm" }}>{tl("Resultados-chave (como vou medir)")}</div>
          {[1, 2, 3].map((n) => (
            <div key={n} style={{ borderTop: `0.25mm solid ${mix(cfg.cor, 0.6)}`, padding: "1.6mm 2mm", display: "flex", alignItems: "center", gap: "2mm" }}>
              <b style={{ color: NEG_CORAL, fontSize: fs("3.4mm") }}>{n}</b><span style={{ flex: 1, borderBottom: `0.25mm dotted ${mix(cfg.cor, 0.4)}`, height: "6mm" }} />
              <span style={{ display: "flex", gap: "0.6mm" }}>{Array.from({ length: 10 }).map((_, i) => <i key={i} style={{ width: "3mm", height: "3mm", border: `0.25mm solid ${cfg.cor}`, borderRadius: "0.5mm" }} />)}</span><span style={{ fontSize: fs("2mm"), color: "#6b7280" }}>%</span>
            </div>
          ))}
        </div>
        <div className="flex-1 min-h-0" style={{ display: "flex", gap: "3mm" }}>
          <Caixinha titulo={tl("Iniciativas / projetos")} cor={NEG_CORAL} linhas={7} check="q" cfg={cfg} />
          <Caixinha titulo={tl("Riscos e aprendizados")} cor={NEG_OURO} linhas={7} cfg={cfg} />
        </div>
        <div className="shrink-0" style={{ height: "40mm", display: "flex", flexDirection: "column" }}>
          <Tabela cfg={cfg} cols={[[tl("Indicador"), "34%"], [MESES_PT[tri * 3], "22%"], [MESES_PT[tri * 3 + 1], "22%"], [MESES_PT[tri * 3 + 2], "22%"]]} linhas={4} min="5mm" />
        </div>
      </div>
    </Shell>
  );
}
function NegVisao({ cfg, props }) {
  return (
    <Shell cfg={cfg} props={props} pad="9mm">
      <CabPagina cfg={cfg} cor2={NEG_CORAL} titulo={tl("Visão do negócio")} sub={tl("{0} · Para onde estou levando minha empresa", { 0: cfg.ano })} />
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm", paddingBottom: "3mm" }}>
        <div className="shrink-0" style={{ display: "flex", gap: "3mm", height: "34mm" }}>
          <Caixinha titulo={tl("Propósito (por que existo)")} cor={cfg.cor} linhas={3} cfg={cfg} />
          <Caixinha titulo={tl("Cliente ideal")} cor={NEG_CORAL} linhas={3} cfg={cfg} />
        </div>
        <div className="shrink-0" style={{ display: "flex", gap: "3mm", height: "34mm" }}>
          <Caixinha titulo={tl("Proposta de valor")} cor={NEG_OURO} linhas={3} cfg={cfg} />
          <Caixinha titulo={tl("Diferenciais")} cor={cfg.cor} linhas={3} check="q" cfg={cfg} />
        </div>
        <div className="flex-1 min-h-0" style={{ display: "flex", gap: "3mm" }}>
          <Caixinha titulo={tl("Metas do ano")} cor={NEG_CORAL} linhas={6} check="q" cfg={cfg} />
          <Caixinha titulo={tl("3 indicadores que vou acompanhar")} cor={cfg.cor} linhas={6} cfg={cfg} />
        </div>
        <Caixinha titulo={tl("Meu faturamento ideal no ano: R$")} cor={NEG_OURO} linhas={1} flex={false} h="15mm" cfg={cfg} />
      </div>
    </Shell>
  );
}

export function PaginaAnual({ item, cfg: cfg0, ...props }) {
  SDATA = !!cfg0.semData && item.tipo !== "calendarios"; // calendários sempre com datas
  const cfg = { ...cfg0, ...(item.vers != null ? { _vers: item.vers } : {}), ...(SDATA ? { ano: anoSD(2024) } : {}) };
  const c = { cfg, props };
  switch (item.tipo) {
    case "capa": return <Capa {...c} />;
    case "dados": return <Dados {...c} />;
    case "calendarios": return <Calendarios item={item} {...c} />;
    case "planAnual": return <PlanAnual item={item} {...c} />;
    case "planAnualLista": return <PlanAnual item={item} lista {...c} />;
    case "anotacoes": return <Anotacoes item={item} {...c} />;
    case "contatos": return <Contatos {...c} />;
    case "dia": return <Dia item={item} {...c} />;
    case "diaExec": return <DiaExec item={item} {...c} />;
    case "diaAurora": return <DiaAurora item={item} {...c} />;
    case "mesAurora": return <MesAurora item={item} {...c} />;
    case "diaProf": return <DiaProf item={item} {...c} />;
    case "mesProf": return <MesProf item={item} {...c} />;
    case "profPresenca": return <ProfPresenca item={item} {...c} />;
    case "profNotas": return <ProfNotas item={item} {...c} />;
    case "profHorario": return <ProfHorario {...c} />;
    case "diaEst": return <PaginaDias item={item} {...c} Bloco={BlocoEst} />;
    case "mesEst": return <MesEst item={item} {...c} />;
    case "estRevisao": return <EstRevisao item={item} {...c} />;
    case "estSimulados": return <EstSimulados item={item} {...c} />;
    case "estMetas": return <EstMetas {...c} />;
    case "estMaterias": return <ListaGrade {...c} titulo={tl("Matérias e conteúdos")} sub={tl("O que preciso estudar e como")} colunas={[[tl("Matéria"), "24%"], [tl("Prioridade"), "14%"], ["Horas/sem.", "14%"], [tl("Material"), "28%"], [tl("Status"), "20%"]]} linhas={16} />;
    case "estProvas": return <ListaGrade {...c} titulo={tl("Calendário de provas")} sub={tl("Datas importantes e notas")} colunas={[[tl("Data"), "14%"], ["Prova / simulado", "34%"], [tl("Matéria"), "22%"], [tl("Local"), "14%"], [tl("Nota"), "16%"]]} linhas={16} />;
    case "diaBem": return <PaginaDias item={item} {...c} Bloco={BlocoBem} />;
    case "mesBem": return <MesBem item={item} {...c} />;
    case "bemHabitos": return <BemHabitos item={item} {...c} />;
    case "bemPixels": return <BemPixels {...c} />;
    case "bemIntencao": return <BemIntencao {...c} />;
    case "diaNeg": return <PaginaDias item={item} {...c} Bloco={BlocoNeg} />;
    case "mesNeg": return <MesNeg item={item} {...c} />;
    case "negFluxo": return <NegFluxo item={item} {...c} />;
    case "negConteudo": return <NegConteudo item={item} {...c} />;
    case "negOKR": return <NegOKR item={item} {...c} />;
    case "negVisao": return <NegVisao {...c} />;
    case "profTurmas": return <ListaGrade {...c} titulo={tl("Minhas turmas")} sub={tl("Disciplinas, salas e observações")} colunas={[[tl("Turma"), "16%"], [tl("Disciplina"), "28%"], [tl("Sala"), "12%"], [tl("Alunos"), "12%"], [tl("Observações"), "32%"]]} linhas={14} />;
    case "exMes": return <MesExec item={item} {...c} />;
    case "agFeriados": return <AgFeriados item={item} {...c} />;
    case "agMes": return <AgMes item={item} {...c} />;
    case "agFin": return <AgFin item={item} {...c} />;
    case "agDia": return <AgDia item={item} {...c} />;
    case "agAnalise": return <AgAnalise item={item} {...c} />;
    case "diaJoy": return <DiaJoy item={item} {...c} />;
    case "mesJoy": return <MesJoy item={item} {...c} />;
    case "joyFin": return <JoyFin item={item} {...c} />;
    case "diaLinhas": return <DiaLinhas item={item} {...c} />;
    case "mesGrade": return <MesGrade item={item} {...c} />;
    case "roda": return <Roda {...c} />;
    case "desejos": return <Desejos {...c} />;
    case "objetivos1": case "objetivos2": case "objetivos3":
      return <ListaGrade {...c} titulo={tl("Objetivos e metas")} sub={tl("Etapa {0}", { 0: item.tipo.slice(-1) })} colunas={[[tl("Objetivo"), "38%"], [tl("Meta"), "26%"], [tl("Prazo"), "16%"], [tl("Feito"), "20%"]]} />;
    case "logins1": case "logins2":
      return <ListaGrade {...c} titulo={tl("Logins e senhas")} sub={tl("Guarde em local seguro")} colunas={[["Site/App", "30%"], [tl("Usuário"), "35%"], [tl("Senha"), "35%"]]} linhas={16} />;
    case "livros": return <ListaGrade {...c} titulo={tl("Livros e cursos")} colunas={[[tl("Título"), "46%"], [tl("Autor/Instituição"), "28%"], [tl("Início"), "13%"], [tl("Fim"), "13%"]]} />;
    case "filmes": return <ListaGrade {...c} titulo={tl("Filmes e séries")} colunas={[[tl("Título"), "46%"], [tl("Onde assistir"), "26%"], [tl("Data"), "13%"], [tl("Nota"), "15%"]]} />;
    case "viagens1": case "viagens2":
      return <ListaGrade {...c} titulo={tl("Viagens")} sub={tl("Planejamento")} colunas={[[tl("Destino"), "30%"], [tl("Data"), "20%"], [tl("Orçamento"), "20%"], ["Notas", "30%"]]} linhas={12} />;
    case "consultas": return <ListaGrade {...c} titulo={tl("Consultas e exames")} colunas={[[tl("Data"), "16%"], ["Profissional/Exame", "34%"], [tl("Local"), "26%"], [tl("Resultado"), "24%"]]} />;
    case "registros": return <Registros {...c} />;
    case "aniversarios": return <Aniversarios {...c} />;
    case "habitos": return <Habitos {...c} />;
    case "mesObjetivos": return <MesObjetivos item={item} {...c} />;
    case "mesPlanejamento": return <MesPlanejamento item={item} {...c} />;
    case "mesFinanceiro": return <MesFinanceiro item={item} {...c} />;
    case "mesBalanco": return <MesBalanco item={item} {...c} />;
    case "semanaA": return <SemanaA item={item} {...c} />;
    case "semanaB": return <SemanaB item={item} {...c} />;
    case "mesReflexao": return <MesReflexao item={item} {...c} />;
    case "dadosRef": return <DadosRef {...c} />;
    case "mesObjetivosRef": return <MesObjetivosRef item={item} {...c} />;
    case "mesReflexaoRef": return <MesReflexaoRef item={item} {...c} />;
    default: return null;
  }
}
