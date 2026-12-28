// Bíblia: estudo e leitura — todas as páginas (capa, dados, método, livros, capítulos, plano, estudo, versículos,
// oração, promessas, fichas de livro, personagens, sermões, anotações). Proporção A4 = A5 (imprima em A5).
import Footer from "../Footer";
import Watermark from "../Watermark";
import Background from "../Background";
import { bibliaCfg, PALETAS_BIB } from "../../lib/configBiblia";
const CAP_POR_LINHA = 20;
import { MESES, diasDoMes, feriadosDoAno } from "../../lib/configDevocional";
import { GRUPOS_BIBLIA, livrosBiblia, planoLeitura } from "../../lib/biblia";
import { iniciaisDias, tl } from "../../i18n";

/* ---------- ornamentos ---------- */
function Cruz({ cor, tam = "14mm", espessura = 1 }) {
  return (
    <svg viewBox="0 0 24 24" width={tam} height={tam} aria-hidden="true"><path d="M10 2h4v7h7v4h-7v9h-4v-9H3V9h7z" fill={cor} opacity={espessura} /></svg>
  );
}
function LivroAberto({ p, tam = "60mm" }) {
  return (
    <svg viewBox="0 0 120 90" width={tam} aria-hidden="true">
      <path d="M60 20 C 45 8, 20 8, 6 14 L6 76 C 20 70, 45 70, 60 82 C 75 70, 100 70, 114 76 L114 14 C 100 8, 75 8, 60 20 Z" fill={p.banda} stroke={p.destaque} strokeWidth="2" strokeLinejoin="round" />
      <path d="M60 20 L60 82" stroke={p.destaque} strokeWidth="2" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M14 ${26 + i * 10} C 28 ${22 + i * 10}, 44 ${24 + i * 10}, 54 ${30 + i * 10}`} stroke={p.destaque} strokeWidth="1" opacity="0.5" fill="none" />)}
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M106 ${26 + i * 10} C 92 ${22 + i * 10}, 76 ${24 + i * 10}, 66 ${30 + i * 10}`} stroke={p.destaque} strokeWidth="1" opacity="0.5" fill="none" />)}
      <path d="M57 -2h6v14h14v6H63v18h-6V18H43v-6h14z" fill={p.destaque} transform="translate(0 -2) scale(1)" opacity="0.95" />
    </svg>
  );
}

/* ---------- peças ---------- */
function Shell({ children, p, titulo, fonteTitulo, props, semTitulo, sub }) {
  const { fontFamily, watermarkSrc, watermarkOpacity, backgroundSrc, backgroundOpacity, footerName, footerType, colorTheme, customColors = {}, footerHidden } = props;
  return (
    <div className="printable-page relative overflow-hidden flex flex-col justify-between box-border select-none border-0 shadow-none rounded-none" style={{ backgroundColor: customColors.background || "#fff", fontFamily }}>
      {backgroundSrc && <Background src={backgroundSrc} opacity={backgroundOpacity} />}
      {watermarkSrc && <Watermark src={watermarkSrc} opacity={watermarkOpacity} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "5mm", background: p.destaque, opacity: 0.9 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: "5mm", height: "0.6mm", background: p.banda }} />
      <div className="relative z-10 flex flex-col flex-1 min-h-0" style={{ paddingTop: "9mm", paddingBottom: "20mm" }}>
        {!semTitulo && (
          <div className="text-center shrink-0" style={{ marginBottom: "4mm" }}>
            <h2 className="leading-none" style={{ fontFamily: fonteTitulo, color: p.titulo, fontSize: "11mm" }}>{titulo}</h2>
            {sub && <p style={{ fontSize: "3.6mm", color: p.linha, opacity: 0.75, marginTop: "1.2mm" }}>{sub}</p>}
            <div className="flex items-center justify-center gap-2" style={{ marginTop: "2mm" }}>
              <span style={{ height: "0.3mm", width: "22mm", background: p.destaque, opacity: 0.5 }} /><Cruz cor={p.destaque} tam="4mm" /><span style={{ height: "0.3mm", width: "22mm", background: p.destaque, opacity: 0.5 }} />
            </div>
          </div>
        )}
        {children}
      </div>
      <div className="relative z-10">
        <Footer name={footerName} type={footerType} colorTheme={colorTheme} customColors={customColors} fontFamily={fontFamily} hidden={footerHidden} />
      </div>
    </div>
  );
}
const Banda = ({ p, children, style }) => <div className="shrink-0" style={{ background: p.banda, color: p.titulo, fontWeight: 700, fontSize: "4.5mm", padding: "0.8mm 2mm", borderLeft: `1.2mm solid ${p.destaque}`, borderRadius: "0.6mm", ...style }}>{children}</div>;
// Linhas de escrita que preenchem todo o espaço disponível
const Linhas = ({ p, flex = 1, passo = 7, tracejado, minH }) => (
  <div style={{ flex, minHeight: minH || "9mm", backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${passo - 0.2}mm, ${p.linha}${tracejado ? "55" : "88"} ${passo - 0.2}mm, ${p.linha}${tracejado ? "55" : "88"} ${passo}mm)` }} />
);
const Pontos = ({ p }) => <div style={{ flex: 1, backgroundImage: `radial-gradient(${p.linha}88 0.25mm, transparent 0.3mm)`, backgroundSize: "5mm 5mm" }} />;
function Caixa({ p, titulo, flex = 1, children, linhas = true, style, dica }) {
  return (
    <div className="flex flex-col min-h-0" style={{ flex, border: `0.3mm solid ${p.destaque}88`, borderRadius: "1.6mm", overflow: "hidden", ...style }}>
      {titulo && <div className="shrink-0" style={{ background: p.banda, color: p.titulo, fontWeight: 700, fontSize: "4.5mm", padding: "0.9mm 2.4mm" }}>{titulo}{dica && <span style={{ fontWeight: 400, opacity: 0.7, fontSize: "3.1mm" }}>  {dica}</span>}</div>}
      <div className="flex flex-col flex-1 min-h-0" style={{ padding: "0 2mm" }}>{children || (linhas && <Linhas p={p} />)}</div>
    </div>
  );
}
const Campo = ({ p, rotulo, flex = 1, valor }) => (
  <div className="flex items-end" style={{ flex, borderBottom: `0.3mm solid ${p.linha}88`, minHeight: "10.5mm", fontSize: "4.3mm", color: p.linha, gap: "1.5mm" }}>
    <b style={{ color: p.destaque, whiteSpace: "nowrap" }}>{rotulo}</b><span style={{ flex: 1, paddingBottom: "0.6mm" }}>{valor}</span>
  </div>
);
const Quad = ({ p, tam = "3.4mm" }) => <span className="inline-block shrink-0" style={{ width: tam, height: tam, border: `0.3mm solid ${p.linha}`, borderRadius: "0.6mm" }} />;
const Data = ({ p }) => <Campo p={p} rotulo={tl("Data:")} flex={0.5} />;

/* ---------- páginas ---------- */
function Capa({ cfg, p, ...props }) {
  return (
    <Shell p={p} props={props} semTitulo>
      <div className="flex flex-col flex-1 items-center justify-center text-center" style={{ gap: "6mm" }}>
        <div style={{ width: "112mm", height: "112mm", borderRadius: "50%", background: p.suave, border: `0.5mm solid ${p.banda}`, display: "grid", placeItems: "center" }}><LivroAberto p={p} tam="82mm" /></div>
        <div>
          <h1 style={{ fontFamily: cfg.fonteTitulo, color: p.titulo, fontSize: "22.1mm", lineHeight: 1.05 }}>{cfg.titulo}</h1>
          <p style={{ color: p.destaque, fontSize: "6.0mm", letterSpacing: "0.5mm", textTransform: "uppercase", marginTop: "3mm", fontWeight: 700 }}>{cfg.subtitulo}</p>
        </div>
        <div className="flex items-center gap-2"><span style={{ height: "0.4mm", width: "34mm", background: p.destaque, opacity: 0.5 }} /><Cruz cor={p.destaque} tam="6mm" /><span style={{ height: "0.4mm", width: "34mm", background: p.destaque, opacity: 0.5 }} /></div>
        <p style={{ color: p.linha, fontSize: "4.4mm", fontStyle: "italic", maxWidth: "140mm", lineHeight: 1.45 }}>{cfg.frase}</p>
        <div style={{ width: "115mm", borderBottom: `0.3mm solid ${p.linha}`, marginTop: "4mm", textAlign: "left", fontSize: "3.9mm", color: p.destaque, fontWeight: 700 }}>{tl("Nome:")}</div>
      </div>
    </Shell>
  );
}
function Dados({ cfg, p, ...props }) {
  return (
    <Shell p={p} props={props} titulo={tl("Este estudo pertence a")} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex flex-col" style={{ gap: "2mm" }}>
        {[tl("Nome"), "Igreja / comunidade", tl("Versão da Bíblia"), tl("Data de início"), tl("Meu versículo do ano"), tl("Minha meta de leitura")].map((r) => <Campo key={r} p={p} rotulo={`${r}:`} />)}
      </div>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm", marginTop: "5mm" }}>
        <Caixa p={p} titulo={tl("Meu compromisso com a Palavra")} flex={1} />
        <Caixa p={p} titulo={cfg.versao === "completa" ? tl("Pelo que quero orar neste ano") : tl("Pelo que quero orar")} flex={1} />
      </div>
    </Shell>
  );
}
function MesCal({ ano, mes, p, fer }) {
  const cel = diasDoMes(ano, mes).slice(0, 42);
  const set = new Set(fer.filter((f) => f.mes === mes).map((f) => f.dia));
  const linhas = cel.slice(35).some(Boolean) ? 6 : cel.slice(28).some(Boolean) ? 5 : 4;
  return (
    <div className="flex flex-col">
      <div style={{ background: p.destaque, color: "#fff", fontWeight: 700, fontSize: "4.2mm", padding: "0.6mm 2.5mm", borderRadius: "1mm", textAlign: "center" }}>{MESES[mes]}</div>
      <div className="grid grid-cols-7 text-center" style={{ fontSize: "3.4mm", fontWeight: 700, marginTop: "1mm" }}>
        {iniciaisDias(0).map((d, i) => <span key={i} style={{ color: i === 0 ? p.destaque : p.linha }}>{d}</span>)}
      </div>
      <div className="grid grid-cols-7 text-center" style={{ gridTemplateRows: `repeat(${linhas}, 5.2mm)` }}>
        {cel.slice(0, linhas * 7).map((d, i) => (
          <span key={i} style={{ lineHeight: "5.2mm", fontSize: "3.8mm", color: d && (i % 7 === 0 || set.has(d)) ? p.destaque : p.linha, fontWeight: d && set.has(d) ? 700 : 400, background: d && set.has(d) ? p.banda : "transparent", borderRadius: "1mm" }}>{d || ""}</span>
        ))}
      </div>
    </div>
  );
}
function Calendario({ cfg, p, ano, ...props }) {
  const fer = feriadosDoAno(ano);
  return (
    <Shell p={p} props={props} titulo={tl("Calendário {0}", { 0: ano })} fonteTitulo={cfg.fonteTitulo}>
      <div className="grid grid-cols-3 shrink-0" style={{ gap: "3mm 6mm" }}>{MESES.map((_, m) => <MesCal key={m} ano={ano} mes={m} p={p} fer={fer} />)}</div>
      <div className="shrink-0" style={{ marginTop: "3mm", borderTop: `0.4mm solid ${p.banda}`, paddingTop: "2mm", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", columnGap: "5mm", rowGap: "0.6mm", alignContent: "start", fontSize: "3.1mm", color: p.linha }}>
        {fer.map((f, i) => <p key={i} style={{ lineHeight: 1.25, margin: 0 }}><b style={{ color: p.destaque }}>{String(f.dia).padStart(2, "0")}/{String(f.mes + 1).padStart(2, "0")}</b> {f.nome}</p>)}
      </div>
    </Shell>
  );
}
function Metodo({ cfg, p, ...props }) {
  const passos = [["1", tl("Orar"), tl("Peça a Deus que abra seu coração e seus olhos antes de ler.")], ["2", tl("Ler e observar"), tl("Leia com calma. O que o texto diz? Quem fala? Para quem? Anote o que chamou atenção.")], ["3", tl("Refletir"), tl("O que isso significa? O que o texto revela sobre Deus e sobre mim?")], ["4", tl("Aplicar"), tl("O que vou fazer com o que aprendi? Escolha uma atitude para hoje.")]];
  const comp = cfg.versao === "completa";
  return (
    <Shell p={p} props={props} titulo={tl("Como estudar a Palavra")} sub={comp ? tl("Método em 4 passos (Escritura, Observação, Aplicação, Oração)") : tl("Um jeito simples em 4 passos")} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "3mm" }}>
        {passos.map(([n, t, d]) => (
          <div key={n} className="flex items-center" style={{ gap: "4mm", background: p.suave, border: `0.3mm solid ${p.banda}`, borderRadius: "2mm", padding: "4mm 5mm", flex: 1 }}>
            <div className="shrink-0 grid place-items-center" style={{ width: "17mm", height: "17mm", borderRadius: "50%", background: p.destaque, color: "#fff", fontSize: "8.5mm", fontWeight: 700 }}>{n}</div>
            <div><b style={{ color: p.titulo, fontSize: "5.5mm" }}>{t}</b><p style={{ color: p.linha, fontSize: "3.9mm", lineHeight: 1.4, marginTop: "0.6mm" }}>{d}</p></div>
          </div>
        ))}
        {comp && (
          <div className="shrink-0" style={{ border: `0.3mm solid ${p.destaque}88`, borderRadius: "2mm", padding: "3mm 4mm" }}>
            <b style={{ color: p.titulo, fontSize: "4.4mm" }}>{tl("Perguntas para qualquer texto")}</b>
            <div className="grid grid-cols-3" style={{ gap: "1.5mm 4mm", marginTop: "1.5mm", fontSize: "3.8mm", color: p.linha }}>
              {[tl("Quem fala? Com quem?"), tl("O que acontece?"), "Onde e quando?", tl("Por que isso foi escrito?"), tl("O que revela sobre Deus?"), tl("O que mudo em mim?")].map((q) => <span key={q}>• {q}</span>)}
            </div>
          </div>
        )}
      </div>
    </Shell>
  );
}
function Livros({ cfg, p, ...props }) {
  const lv = livrosBiblia(cfg.tradicao === "catolica" ? "catolica" : "protestante");
  const comp = cfg.versao === "completa";
  return (
    <Shell p={p} props={props} titulo={tl("Livros da Bíblia lidos")} sub={tl("{0} livros. Marque cada um ao terminar.", { 0: lv.length })} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex-1 min-h-0" style={{ columnCount: 3, columnGap: "5mm", fontSize: "4.5mm", color: p.linha }}>
        {["AT", "NT"].map((t) => (
          <div key={t}>
            <div style={{ background: p.destaque, color: "#fff", fontWeight: 700, fontSize: "3.9mm", padding: "0.8mm 2mm", borderRadius: "0.8mm", margin: "1mm 0", breakInside: "avoid" }}>{t === "AT" ? tl("ANTIGO TESTAMENTO") : tl("NOVO TESTAMENTO")}</div>
            {GRUPOS_BIBLIA.filter((g) => g.t === t).map((g) => (
              <div key={g.id} style={{ breakInside: "avoid", marginBottom: "1.6mm" }}>
                <Banda p={p} style={{ fontSize: "4.1mm", padding: "0.6mm 1.8mm" }}>{g.nome}</Banda>
                {lv.filter((l) => l.grupo === g.id).map((l) => (
                  <div key={l.nome} className="flex items-center" style={{ gap: "2mm", height: "6.6mm" }}><Quad p={p} tam="4mm" /><span>{l.nome}</span>{comp && <span style={{ marginLeft: "auto", opacity: 0.55, fontSize: "3.0mm" }}>{l.cap}</span>}</div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </Shell>
  );
}
function Capitulos({ cfg, p, pagina, parte, partes, ...props }) {
  return (
    <Shell p={p} props={props} titulo={tl("Capítulos lidos")} sub={tl("Pinte cada capítulo ao terminar a leitura")} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "1mm" }}>
        {pagina.itens.map((it, i) => it.secao ? (
          <div key={i} className="shrink-0" style={{ background: p.destaque, color: "#fff", fontWeight: 700, fontSize: "4.2mm", padding: "0.8mm 2mm", borderRadius: "0.8mm", marginTop: i ? "1.5mm" : 0 }}>{it.secao.toUpperCase()}</div>
        ) : (
          <div key={i} className="shrink-0">
            <Banda p={p} style={{ fontSize: "3.9mm", padding: "0.2mm 1.5mm" }}>{it.livro.nome}</Banda>
            <div className="grid" style={{ gridTemplateColumns: `repeat(${CAP_POR_LINHA}, 1fr)` }}>
              {Array.from({ length: it.livro.cap }).map((_, c) => <span key={c} className="text-center" style={{ border: `0.25mm solid ${p.linha}99`, height: "8mm", lineHeight: "8mm", fontSize: "3.8mm", color: p.linha, marginRight: "-0.25mm", marginTop: "-0.25mm" }}>{c + 1}</span>)}
            </div>
          </div>
        ))}
      </div>
      <p className="text-center shrink-0" style={{ fontSize: "3.4mm", color: p.linha, opacity: 0.6 }}>{parte}/{partes}</p>
    </Shell>
  );
}
function Plano52({ cfg, p, ...props }) {
  const pl = planoLeitura(cfg.tradicao === "catolica" ? "catolica" : "protestante", 52);
  return (
    <Shell p={p} props={props} titulo={tl("Plano de leitura em 1 ano")} sub={tl("A Bíblia inteira em 52 semanas. Leia um pouco a cada dia.")} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex-1 min-h-0 grid grid-cols-2" style={{ columnGap: "6mm", gridAutoFlow: "column", gridTemplateRows: "repeat(26, 1fr)", fontSize: "5mm", color: p.linha }}>
        {pl.map((r, i) => (
          <div key={i} className="flex items-center" style={{ gap: "2mm", borderBottom: `0.2mm solid ${p.banda}` }}>
            <b style={{ width: "23mm", color: p.destaque }}>{tl("Sem. {0}", { 0: i + 1 })}</b><span style={{ flex: 1 }}>{r}</span><Quad p={p} tam="4mm" />
          </div>
        ))}
      </div>
    </Shell>
  );
}
function Plano365({ cfg, p, parte, partes, ...props }) {
  const pl = planoLeitura(cfg.tradicao === "catolica" ? "catolica" : "protestante", 365);
  const por = Math.ceil(365 / partes), ini = parte * por, fim = Math.min(365, ini + por);
  return (
    <Shell p={p} props={props} titulo={tl("Plano de leitura: 365 dias")} sub={tl("Dias {0} a {1} ({2}/{3})", { 0: ini + 1, 1: fim, 2: parte + 1, 3: partes })} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex-1 min-h-0 grid grid-cols-3" style={{ columnGap: "4mm", gridAutoFlow: "column", gridTemplateRows: `repeat(${Math.ceil((fim - ini) / 3)}, 1fr)`, fontSize: "4.3mm", color: p.linha }}>
        {pl.slice(ini, fim).map((r, i) => (
          <div key={i} className="flex items-center" style={{ gap: "1.5mm", borderBottom: `0.2mm solid ${p.banda}`, whiteSpace: "nowrap" }}>
            <b style={{ width: "11mm", color: p.destaque }}>{ini + i + 1}</b><span style={{ flex: 1, overflow: "hidden" }}>{r}</span><Quad p={p} tam="2.8mm" />
          </div>
        ))}
      </div>
    </Shell>
  );
}
function Estudo({ cfg, p, ...props }) {
  return (
    <Shell p={p} props={props} titulo={tl("Estudo da Palavra")} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "2.5mm" }}>
        <div className="flex shrink-0" style={{ gap: "4mm" }}><Data p={p} /><Campo p={p} rotulo={tl("Passagem:")} flex={1} /></div>
        <Caixa p={p} titulo={tl("Versículo que mais me marcou")} flex={0.7} />
        <Caixa p={p} titulo={tl("O que o texto diz?")} dica={tl("(observe)")} flex={1.3} />
        <Caixa p={p} titulo={tl("O que Deus quer me ensinar?")} dica={tl("(reflita)")} flex={1.3} />
        <Caixa p={p} titulo={tl("Como vou aplicar hoje?")} dica={tl("(aja)")} flex={1} />
        <Caixa p={p} titulo={tl("Minha oração")} flex={0.9} />
      </div>
    </Shell>
  );
}
function EstudoCompleto({ cfg, p, ...props }) {
  return (
    <Shell p={p} props={props} titulo={tl("Estudo bíblico")} sub={tl("Escritura, Observação, Aplicação e Oração")} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "2mm" }}>
        <div className="flex shrink-0" style={{ gap: "4mm" }}><Data p={p} /><Campo p={p} rotulo={tl("Passagem:")} flex={1} /></div>
        <div className="flex shrink-0" style={{ gap: "4mm" }}><Campo p={p} rotulo={tl("Tema:")} flex={1} /><Campo p={p} rotulo={tl("Autor / época:")} flex={1} /></div>
        <Caixa p={p} titulo={tl("Escritura")} dica={tl("copie o versículo-chave")} flex={0.9} />
        <div className="flex" style={{ gap: "2mm", flex: 2.4 }}>
          <Caixa p={p} titulo={tl("Observação")} dica={tl("o que o texto diz?")} flex={1} />
          <Caixa p={p} titulo={tl("Interpretação")} dica={tl("o que significa?")} flex={1} />
        </div>
        <Caixa p={p} titulo={tl("Aplicação")} dica={tl("o que vou fazer?")} flex={1.2} />
        <div className="flex" style={{ gap: "2mm", flex: 1.1 }}>
          <Caixa p={p} titulo={tl("Palavras-chave")} flex={1} />
          <Caixa p={p} titulo={tl("Referências cruzadas")} flex={1} />
        </div>
        <Caixa p={p} titulo={tl("Oração")} flex={0.9} />
      </div>
    </Shell>
  );
}
function Versiculos({ cfg, p, ...props }) {
  return (
    <Shell p={p} props={props} titulo={tl("Versículos para memorizar")} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "2mm" }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-1 min-h-0" style={{ border: `0.3mm solid ${p.destaque}77`, borderRadius: "1.6mm", overflow: "hidden" }}>
            <div className="shrink-0 flex flex-col justify-between" style={{ width: "44mm", background: p.banda, padding: "1.5mm 2mm", fontSize: "3.4mm", color: p.titulo }}>
              <b>{tl("Referência:")}</b><span style={{ borderBottom: `0.25mm solid ${p.linha}66`, flex: 1 }} />
              <span className="flex items-center" style={{ gap: "1.5mm" }}><Quad p={p} tam="3mm" />{" "}{tl("Memorizado")}</span>
            </div>
            <div className="flex flex-col flex-1" style={{ padding: "0 2mm" }}><Linhas p={p} passo={6} /></div>
          </div>
        ))}
      </div>
    </Shell>
  );
}
function Oracao({ cfg, p, ...props }) {
  return (
    <Shell p={p} props={props} titulo={tl("Pedidos de oração")} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex flex-col flex-1 min-h-0" style={{ border: `0.3mm solid ${p.destaque}88`, borderRadius: "1.6mm", overflow: "hidden" }}>
        <div className="grid shrink-0" style={{ gridTemplateColumns: "24mm 1fr 34mm 11mm", background: p.destaque, color: "#fff", fontSize: "3.6mm", fontWeight: 700 }}>
          {[tl("Data"), tl("Pedido"), tl("Respondido em"), "✓"].map((t) => <div key={t} style={{ padding: "1.2mm 2mm" }}>{t}</div>)}
        </div>
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="grid flex-1" style={{ gridTemplateColumns: "24mm 1fr 34mm 11mm", borderTop: `0.2mm solid ${p.linha}55`, background: i % 2 ? p.suave : "transparent" }}>
            <span /><span style={{ borderLeft: `0.2mm solid ${p.linha}44` }} /><span style={{ borderLeft: `0.2mm solid ${p.linha}44` }} /><span className="grid place-items-center" style={{ borderLeft: `0.2mm solid ${p.linha}44` }}><Quad p={p} tam="3mm" /></span>
          </div>
        ))}
      </div>
    </Shell>
  );
}
function OracaoACTS({ cfg, p, ...props }) {
  const q = [["A", tl("Adoração"), tl("Quem Deus é para mim")], ["C", tl("Confissão"), tl("O que preciso entregar")], ["T", tl("Gratidão"), tl("Pelo que sou grato")], ["S", tl("Súplica"), tl("Pelo que peço (e por quem)")]];
  return (
    <Shell p={p} props={props} titulo={tl("Tempo de oração")} sub={tl("Adoração, Confissão, Gratidão e Súplica")} fonteTitulo={cfg.fonteTitulo}>
      <div className="shrink-0"><Data p={p} /></div>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "2.5mm", marginTop: "2mm" }}>
        {q.map(([l, t, d]) => (
          <div key={l} className="flex flex-1 min-h-0" style={{ gap: "2mm" }}>
            <div className="shrink-0 grid place-items-center" style={{ width: "16mm", borderRadius: "1.6mm", background: p.destaque, color: "#fff", fontSize: "10.4mm", fontWeight: 700, fontFamily: cfg.fonteTitulo }}>{l}</div>
            <Caixa p={p} titulo={t} dica={d} flex={1} />
          </div>
        ))}
      </div>
    </Shell>
  );
}
function Promessas({ cfg, p, ...props }) {
  return (
    <Shell p={p} props={props} titulo={tl("Promessas de Deus")} sub={tl("Anote as promessas que encontrou e marque quando as viu cumpridas")} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex flex-col flex-1 min-h-0" style={{ border: `0.3mm solid ${p.destaque}88`, borderRadius: "1.6mm", overflow: "hidden" }}>
        <div className="grid shrink-0" style={{ gridTemplateColumns: "1fr 36mm 24mm 11mm", background: p.destaque, color: "#fff", fontSize: "3.6mm", fontWeight: 700 }}>
          {[tl("Promessa"), tl("Referência"), tl("Data"), "✓"].map((t) => <div key={t} style={{ padding: "1.2mm 2mm" }}>{t}</div>)}
        </div>
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} className="grid flex-1" style={{ gridTemplateColumns: "1fr 36mm 24mm 11mm", borderTop: `0.2mm solid ${p.linha}55`, background: i % 2 ? p.suave : "transparent" }}>
            <span /><span style={{ borderLeft: `0.2mm solid ${p.linha}44` }} /><span style={{ borderLeft: `0.2mm solid ${p.linha}44` }} /><span className="grid place-items-center" style={{ borderLeft: `0.2mm solid ${p.linha}44` }}><Quad p={p} tam="3mm" /></span>
          </div>
        ))}
      </div>
    </Shell>
  );
}
function FichaLivro({ cfg, p, ...props }) {
  return (
    <Shell p={p} props={props} titulo={tl("Ficha do livro")} sub={tl("Conheça o contexto antes de mergulhar")} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "2mm" }}>
        <div className="flex shrink-0" style={{ gap: "4mm" }}><Campo p={p} rotulo={tl("Livro:")} flex={1.3} /><Campo p={p} rotulo={tl("Início da leitura:")} flex={1} /></div>
        <div className="flex shrink-0" style={{ gap: "4mm" }}><Campo p={p} rotulo={tl("Autor:")} flex={1} /><Campo p={p} rotulo={tl("Data:")} flex={1} /></div>
        <div className="flex shrink-0" style={{ gap: "4mm" }}><Campo p={p} rotulo={tl("Para quem foi escrito:")} flex={1} /><Campo p={p} rotulo={tl("Gênero:")} flex={0.8} /></div>
        <Caixa p={p} titulo={tl("Tema central")} flex={0.7} />
        <Caixa p={p} titulo={tl("Versículo-chave")} flex={0.7} />
        <Caixa p={p} titulo={tl("Estrutura do livro")} dica={tl("divisões principais")} flex={1.4} />
        <div className="flex" style={{ gap: "2mm", flex: 1.1 }}><Caixa p={p} titulo={tl("Cristo neste livro")} flex={1} /><Caixa p={p} titulo={tl("O que aprendi sobre Deus")} flex={1} /></div>
        <Caixa p={p} titulo={tl("Aplicação para minha vida")} flex={0.9} />
      </div>
    </Shell>
  );
}
function Personagem({ cfg, p, ...props }) {
  return (
    <Shell p={p} props={props} titulo={tl("Personagem bíblico")} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "2mm" }}>
        <div className="flex shrink-0" style={{ gap: "4mm" }}><Campo p={p} rotulo={tl("Nome:")} flex={1} /><Campo p={p} rotulo={tl("Onde aparece:")} flex={1} /></div>
        <Caixa p={p} titulo={tl("Quem foi?")} flex={1.1} />
        <div className="flex" style={{ gap: "2mm", flex: 1.5 }}><Caixa p={p} titulo={tl("Qualidades")} flex={1} /><Caixa p={p} titulo={tl("Falhas e lutas")} flex={1} /></div>
        <Caixa p={p} titulo={tl("Como Deus agiu na vida dele(a)?")} flex={1.2} />
        <Caixa p={p} titulo={tl("O que aprendo com essa história")} flex={1.2} />
        <Caixa p={p} titulo={tl("Versículo favorito")} flex={0.7} />
      </div>
    </Shell>
  );
}
function Sermao({ cfg, p, ...props }) {
  return (
    <Shell p={p} props={props} titulo={tl("Anotações do culto")} sub={tl("Mensagem, pontos principais e aplicação")} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex flex-col flex-1 min-h-0" style={{ gap: "2mm" }}>
        <div className="flex shrink-0" style={{ gap: "4mm" }}><Data p={p} /><Campo p={p} rotulo={tl("Pregador:")} flex={1} /></div>
        <div className="flex shrink-0" style={{ gap: "4mm" }}><Campo p={p} rotulo={tl("Texto base:")} flex={1} /><Campo p={p} rotulo={tl("Tema:")} flex={1.2} /></div>
        {[1, 2, 3].map((n) => <Caixa key={n} p={p} titulo={tl("Ponto {0}", { 0: n })} flex={1.2} />)}
        <Caixa p={p} titulo={tl("Versículo que mais marcou")} flex={0.7} />
        <Caixa p={p} titulo={tl("O que Deus falou comigo")} flex={1} />
        <Caixa p={p} titulo={tl("Meu compromisso esta semana")} flex={0.9} />
      </div>
    </Shell>
  );
}
function Anotacoes({ cfg, p, estilo, ...props }) {
  return (
    <Shell p={p} props={props} titulo={tl("Anotações")} fonteTitulo={cfg.fonteTitulo}>
      <div className="flex flex-col flex-1 min-h-0">{estilo === "pontilhado" ? <Pontos p={p} /> : <Linhas p={p} />}</div>
    </Shell>
  );
}

export function PaginaBiblia({ item, idx, ...props }) {
  const cfg = bibliaCfg.get();
  const p = PALETAS_BIB[cfg.paleta] || PALETAS_BIB.indigo;
  const c = { cfg, p, ...props };
  switch (item.tipo) {
    case "capa": return <Capa {...c} />;
    case "dados": return <Dados {...c} />;
    case "calendario": return <Calendario {...c} ano={item.ano} />;
    case "metodo": return <Metodo {...c} />;
    case "livros": return <Livros {...c} />;
    case "capitulos": return <Capitulos {...c} pagina={item.pagina} parte={item.parte} partes={item.partes} />;
    case "plano52": return <Plano52 {...c} />;
    case "plano365": return <Plano365 {...c} parte={item.parte} partes={item.partes} />;
    case "estudo": return <Estudo {...c} />;
    case "estudoCompleto": return <EstudoCompleto {...c} />;
    case "versiculos": return <Versiculos {...c} />;
    case "oracao": return <Oracao {...c} />;
    case "oracaoACTS": return <OracaoACTS {...c} />;
    case "promessas": return <Promessas {...c} />;
    case "fichaLivro": return <FichaLivro {...c} />;
    case "personagem": return <Personagem {...c} />;
    case "sermao": return <Sermao {...c} />;
    case "anotacoes": return <Anotacoes {...c} estilo={item.estilo} />;
    default: return null;
  }
}
