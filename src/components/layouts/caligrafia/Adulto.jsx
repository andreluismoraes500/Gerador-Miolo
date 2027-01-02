// src/components/layouts/caligrafia/Adulto.jsx
//
// Caligrafia para adultos: visual sóbrio (sem cores infantis), foco em postura,
// ritmo, ligações entre letras, palavras, frases, meses/dias (para agendas),
// assinatura e pautas livres. Reaproveita a pauta/glifos da caligrafia cursiva.

import EditableField from "../../EditableField";
import { useAgendaData } from "../../../context/AgendaDataContext";
import { PageShell, useVisual, LARGURA } from "./base";
import ADV_ALLURA from "./adv_allura.json";
import { tl } from "../../../i18n";

const INK = "#1f2937";
const SUAVE = "#64748b";
const LINHA = "#cbd5e1";
const BASE = "#94a3b8";
const SERIF = "Georgia, 'Times New Roman', serif";
// Allura: caligrafia copperplate elegante (Google Fonts, já carregada em fontes.css).
export const FONTE_AD = "'Allura', 'Great Vibes', 'Dancing Script', cursive";
const MET = { topo: 0.62, meio: 0.30, desc: 0.37 }; // medidas da Allura em em
const larguraTexto = (t, fs) => { let em = 0; for (const c of t) em += ADV_ALLURA[c] ?? 0.45; return em * fs; };
const ADV = ADV_ALLURA;
// altura de uma linha de pauta para o corpo `fs` (mm)
const altura = (fs) => 1.5 + (MET.topo + MET.desc) * fs + 1.5;

// Pauta elegante: modelo em cinza para cobrir com a caneta (guia), bem claro (leve) ou sólido.
const TONS = { solido: INK, pontos: "#b9c1cd", guia: "#b9c1cd", tracejado: "#dde2ea", leve: "#dde2ea" };
function Pauta({ itens = [], h = 20, fs = 14, cor, largura = LARGURA }) {
  const base = 1.5 + MET.topo * fs;
  const yTopo = base - MET.topo * fs, yMeio = base - MET.meio * fs;
  return (
    <svg viewBox={`0 0 ${largura} ${h}`} style={{ width: "100%", display: "block", flexShrink: 0 }}>
      <line x1="0" x2={largura} y1={yTopo} y2={yTopo} stroke={LINHA} strokeWidth="0.2" />
      <line x1="0" x2={largura} y1={yMeio} y2={yMeio} stroke={LINHA} strokeWidth="0.2" strokeDasharray="1.2 1" />
      <line x1="0" x2={largura} y1={base} y2={base} stroke={BASE} strokeWidth="0.3" />
      {itens.map((it, i) => (
        <text key={i} x={it.x} y={base} textAnchor="middle" fontFamily={FONTE_AD} fontSize={it.fs ?? fs} fill={TONS[it.modo] || cor || INK}>{it.t}</text>
      ))}
    </svg>
  );
}

// ---------- peças ----------
function Cab({ titulo, sub, logo, primaryColor, dados = true }) {
  return (
    <div className="shrink-0 mb-3">
      <div className="flex items-end justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {logo ? <img src={logo} alt="" className="h-8 w-auto object-contain" /> : null}
          <div className="min-w-0">
            <div style={{ fontFamily: FONTE_AD, fontSize: "13mm", lineHeight: 1.1, color: INK }}>{titulo}</div>
            {sub && <div style={{ fontSize: "3.2mm", color: SUAVE, letterSpacing: "0.5mm", textTransform: "uppercase", marginTop: "1mm" }}>{sub}</div>}
          </div>
        </div>
        {dados && (
          <div className="flex items-end gap-2 shrink-0" style={{ fontSize: "3.4mm", color: SUAVE }}>
            <span>{tl("Data")}</span>
            <span style={{ display: "inline-block", width: "28mm", borderBottom: `0.3mm solid ${BASE}`, height: "4mm" }} />
          </div>
        )}
      </div>
      <div style={{ height: "0.6mm", background: primaryColor, marginTop: "3mm", opacity: 0.85 }} />
    </div>
  );
}

function Instrucao({ children }) {
  return <div className="shrink-0" style={{ fontSize: "3.4mm", color: SUAVE, margin: "2mm 0 1.5mm", fontStyle: "italic" }}>{children}</div>;
}

const Linha = ({ itens = [], h, fs = 15, cor = INK }) => (
  <Pauta itens={itens} h={h ?? altura(fs)} fs={fs} cor={cor} />
);

// repete uma unidade até preencher a largura
function repetir(unidade, fs, folga = 10) {
  const w = larguraTexto(unidade, fs);
  const n = Math.max(1, Math.floor((LARGURA - folga) / (w + fs * 0.25)));
  return Array(n).fill(unidade).join(" ");
}

// modelo (pontilhado) + linha em branco logo abaixo
function ParLinhas({ texto, fs = 15, h, modo = "pontos" }) {
  return (
    <div className="flex flex-col shrink-0" style={{ gap: "0.5mm", marginBottom: "1.5mm" }}>
      <Linha fs={fs} cor={SUAVE} itens={[{ t: texto, x: LARGURA / 2, modo }]} />
      <Linha fs={fs} />
    </div>
  );
}

// ---------- capa ----------
export function AdCapa(props) {
  const { primaryColor } = useVisual(props.colorTheme, props.customColors, props.fontFamily);
  return (
    <PageShell {...props}>
      <div className="flex flex-col items-center justify-center flex-1 text-center" style={{ gap: "6mm" }}>
        {props.logo ? <img src={props.logo} alt="" className="h-14 w-auto object-contain" /> : null}
        <div style={{ width: "30mm", height: "0.7mm", background: primaryColor }} />
        <div style={{ fontFamily: FONTE_AD, fontSize: "34mm", lineHeight: 1.4, paddingBottom: "6mm", color: INK }}>{tl("Caligrafia")}</div>
        <div style={{ fontFamily: SERIF, fontSize: "6mm", letterSpacing: "1.6mm", textTransform: "uppercase", color: primaryColor }}>{tl("Caderno de prática")}</div>
        <div style={{ fontSize: "4mm", color: SUAVE, maxWidth: "120mm", lineHeight: 1.5 }}>{tl("Um exercício diário de calma, foco e bela escrita à mão.")}</div>
        <div style={{ width: "30mm", height: "0.7mm", background: primaryColor }} />
        <div className="flex items-end gap-2" style={{ marginTop: "14mm", fontSize: "4mm", color: SUAVE }}>
          <span>{tl("Nome")}</span>
          <span style={{ display: "inline-block", width: "80mm", borderBottom: `0.3mm solid ${BASE}`, height: "5mm" }} />
        </div>
        <div className="flex items-end gap-2" style={{ fontSize: "4mm", color: SUAVE }}>
          <span>{tl("Início")}</span>
          <span style={{ display: "inline-block", width: "35mm", borderBottom: `0.3mm solid ${BASE}`, height: "5mm" }} />
          <span style={{ marginLeft: "6mm" }}>{tl("Fim")}</span>
          <span style={{ display: "inline-block", width: "35mm", borderBottom: `0.3mm solid ${BASE}`, height: "5mm" }} />
        </div>
      </div>
    </PageShell>
  );
}

// ---------- guia ----------
function Cartao({ titulo, children, cor }) {
  return (
    <div style={{ border: `0.3mm solid ${LINHA}`, borderRadius: "2mm", padding: "3.5mm 4mm", background: "#fafafa" }}>
      <div style={{ fontFamily: SERIF, fontSize: "4.4mm", color: cor, marginBottom: "1.2mm" }}>{titulo}</div>
      <div style={{ fontSize: "3.3mm", lineHeight: 1.5, color: "#374151" }}>{children}</div>
    </div>
  );
}

export function AdGuia(props) {
  const { primaryColor } = useVisual(props.colorTheme, props.customColors, props.fontFamily);
  const niveis = [
    [0, tl("Ascendente"), "h"],
    [1, tl("Altura do corpo da letra"), "x"],
    [2, tl("Linha de base"), "n"],
    [3, tl("Descendente"), "p"],
  ];
  return (
    <PageShell {...props}>
      <Cab titulo={tl("Antes de começar")} sub={tl("Postura, pegada e ritmo")} logo={props.logo} primaryColor={primaryColor} dados={false} />
      <div className="grid grid-cols-2 shrink-0" style={{ gap: "4mm" }}>
        <Cartao titulo={tl("Postura")} cor={primaryColor}>{tl("Sente-se com as costas apoiadas e os pés no chão. Apoie o antebraço na mesa e incline o papel cerca de 30° — para a direita se você é destro, para a esquerda se é canhoto.")}</Cartao>
        <Cartao titulo={tl("Pegada")} cor={primaryColor}>{tl("Segure a caneta a 2 cm da ponta, sem apertar. Se os dedos ficarem brancos, você está com muita força. A mão desliza leve, o movimento vem do antebraço.")}</Cartao>
        <Cartao titulo={tl("Ritmo")} cor={primaryColor}>{tl("Escreva devagar e respire. É melhor uma linha bonita do que uma página apressada. A regularidade vem antes da velocidade.")}</Cartao>
        <Cartao titulo={tl("Inclinação")} cor={primaryColor}>{tl("Mantenha todas as letras com a mesma inclinação. Use as pautas inclinadas deste caderno como guia até a mão aprender sozinha.")}</Cartao>
      </div>
      <div style={{ fontFamily: SERIF, fontSize: "5mm", color: INK, margin: "7mm 0 2mm" }}>{tl("Os quatro níveis da letra")}</div>
      <div className="flex flex-col shrink-0" style={{ gap: "0.5mm" }}>
        {niveis.map(([i, nome, letra]) => (
          <div key={i} className="flex items-center" style={{ gap: "4mm" }}>
            <div style={{ width: "54mm", fontSize: "3.3mm", color: SUAVE }}>{i + 1}. {nome}</div>
            <div style={{ flex: 1 }}><Linha fs={13} cor={SUAVE} itens={[{ t: letra, x: 30, modo: "solido" }, { t: letra, x: 60, modo: "pontos" }, { t: letra, x: 90, modo: "pontos" }]} /></div>
          </div>
        ))}
      </div>
      <div style={{ fontFamily: SERIF, fontSize: "5mm", color: INK, margin: "7mm 0 2mm" }}>{tl("Rotina de 15 minutos")}</div>
      <ol style={{ fontSize: "3.4mm", color: "#374151", lineHeight: 1.7, paddingLeft: "5mm", listStyle: "decimal" }}>
        <li>{tl("Aqueça a mão com 3 minutos de traços e ligações.")}</li>
        <li>{tl("Pratique 5 minutos de letras ou palavras do caderno.")}</li>
        <li>{tl("Copie uma frase com calma, por 5 minutos.")}</li>
        <li>{tl("Escreva a data e uma linha livre. Compare com o dia anterior.")}</li>
      </ol>
    </PageShell>
  );
}

// ---------- aquecimento ----------
const AQUEC = [
  ["l", "e", "le", "o", "u", "ou"],
  ["n", "m", "nm", "a", "c", "ac"],
];
export function AdAquecimento({ parte = 0, ...props }) {
  const { primaryColor } = useVisual(props.colorTheme, props.customColors, props.fontFamily);
  const fs = 14;
  return (
    <PageShell {...props}>
      <Cab titulo={tl("Aquecimento")} sub={`${tl("Traços e ligações")} · ${parte + 1}/${AQUEC.length}`} logo={props.logo} primaryColor={primaryColor} />
      <Instrucao>{tl("Siga o pontilhado com calma e depois repita na linha livre, mantendo a mesma altura e o mesmo espaço.")}</Instrucao>
      {AQUEC[parte].map((u) => <ParLinhas key={u} texto={repetir(u, fs)} fs={fs} />)}
    </PageShell>
  );
}

// ---------- alfabeto ----------
const MIN = "abcdefghijklmnopqrstuvwxyz";
const MAI = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function linhaLetra(l, fs) {
  const w = (ADV[l] ?? 0.8) * fs + 7;
  const n = Math.max(3, Math.floor((LARGURA - 20) / w));
  const passo = (LARGURA - 20) / n;
  const itens = [{ t: l, x: 9, modo: "solido" }];
  for (let i = 0; i < n - 2; i += 1) itens.push({ t: l, x: 20 + passo * (i + 0.5), modo: i < 2 ? "pontos" : "tracejado" });
  return itens;
}
export function AdAlfabeto({ maiusculas = false, parte = 0, ...props }) {
  const { primaryColor } = useVisual(props.colorTheme, props.customColors, props.fontFamily);
  const letras = [...(maiusculas ? MAI : MIN)].slice(parte * 9, parte * 9 + 9);
  const fs = maiusculas ? 15 : 16;
  return (
    <PageShell {...props}>
      <Cab titulo={maiusculas ? tl("Alfabeto maiúsculo") : tl("Alfabeto minúsculo")} sub={`${tl("Cursiva")} · ${parte + 1}/3`} logo={props.logo} primaryColor={primaryColor} />
      <Instrucao>{tl("Cubra o modelo, passe ao tracejado e termine livremente no fim da linha.")}</Instrucao>
      <div className="flex flex-col shrink-0" style={{ gap: "0.8mm" }}>
        {letras.map((l) => <Linha key={l} fs={fs} cor={INK} itens={linhaLetra(l, fs)} />)}
      </div>
    </PageShell>
  );
}

// ---------- palavras ----------
export const PALAVRAS_ADULTO = [
  { titulo: "Calma", palavras: ["serenidade", "equilíbrio", "paciência", "leveza", "presença"] },
  { titulo: "Coragem", palavras: ["propósito", "disciplina", "coragem", "constância", "recomeço"] },
  { titulo: "Relações", palavras: ["amizade", "carinho", "respeito", "acolhimento", "confiança"] },
  { titulo: "Gratidão", palavras: ["gratidão", "esperança", "harmonia", "liberdade", "alegria"] },
];
export function AdPalavras({ grupo, ...props }) {
  const { primaryColor } = useVisual(props.colorTheme, props.customColors, props.fontFamily);
  return (
    <PageShell {...props}>
      <Cab titulo={tl("Palavras")} sub={tl(grupo.titulo)} logo={props.logo} primaryColor={primaryColor} />
      <Instrucao>{tl("Conecte as letras sem levantar a caneta. Observe o espaço entre as palavras.")}</Instrucao>
      {grupo.palavras.map((p) => {
        const t = tl(p);
        const fs = Math.min(16, (LARGURA * 0.42) / larguraTexto(t, 1));
        return (
          <div key={p} className="flex flex-col shrink-0" style={{ gap: "0.5mm", marginBottom: "1.5mm" }}>
            <Linha fs={fs} cor={SUAVE} itens={[{ t, x: LARGURA * 0.24, modo: "pontos" }, { t, x: LARGURA * 0.74, modo: "tracejado" }]} />
            <Linha fs={fs} />
          </div>
        );
      })}
    </PageShell>
  );
}

// ---------- frases ----------
export const FRASES_ADULTO = [
  "A calma também é uma forma de coragem.",
  "Escrever devagar é pensar com mais carinho.",
  "Cada dia é uma página em branco.",
  "Pequenos passos constroem grandes caminhos.",
  "Quem cuida do presente cuida do futuro.",
  "A gratidão transforma o pouco em suficiente.",
  "Respire fundo e recomece com gentileza.",
  "O que você pratica com amor, floresce.",
  "Tempo bem vivido não se mede em pressa.",
  "Comece onde você está, com o que você tem.",
  "A constância vale mais que a perfeição.",
  "Leveza também é uma escolha diária.",
];
export function AdFrases({ frases, parte = 0, total = 1, ...props }) {
  const { primaryColor } = useVisual(props.colorTheme, props.customColors, props.fontFamily);
  return (
    <PageShell {...props}>
      <Cab titulo={tl("Frases")} sub={`${tl("Para copiar com calma")} · ${parte + 1}/${total}`} logo={props.logo} primaryColor={primaryColor} />
      {frases.map((f) => {
        const t = tl(f);
        const fs = Math.min(11, (LARGURA - 6) / larguraTexto(t, 1));
        return (
          <div key={f} className="flex flex-col shrink-0" style={{ gap: "0.5mm", marginBottom: "4mm" }}>
            <Linha fs={fs} cor={SUAVE} itens={[{ t, x: LARGURA / 2, modo: "pontos" }]} />
            <Linha fs={fs} />
            <Linha fs={fs} />
          </div>
        );
      })}
    </PageShell>
  );
}

// ---------- meses, dias e números ----------
const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const DIAS = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado", "Domingo"];
function LinhaModeloLivre({ texto, fs = 12 }) {
  const t = tl(texto);
  return <Linha fs={fs} cor={SUAVE} itens={[{ t, x: LARGURA * 0.22, modo: "pontos" }, { t, x: LARGURA * 0.62, modo: "tracejado" }]} />;
}
export function AdMeses(props) {
  const { primaryColor } = useVisual(props.colorTheme, props.customColors, props.fontFamily);
  return (
    <PageShell {...props}>
      <Cab titulo={tl("Meses do ano")} sub={tl("Ótimo para títulos de agenda e planner")} logo={props.logo} primaryColor={primaryColor} />
      <div className="flex flex-col shrink-0" style={{ gap: "0.8mm" }}>
        {MESES.map((m) => <LinhaModeloLivre key={m} texto={m} />)}
      </div>
    </PageShell>
  );
}
export function AdDiasNumeros(props) {
  const { primaryColor } = useVisual(props.colorTheme, props.customColors, props.fontFamily);
  return (
    <PageShell {...props}>
      <Cab titulo={tl("Dias e números")} sub={tl("Semana, datas e numerais")} logo={props.logo} primaryColor={primaryColor} />
      <div className="flex flex-col shrink-0" style={{ gap: "0.8mm" }}>
        {DIAS.map((d) => <LinhaModeloLivre key={d} texto={d} />)}
      </div>
      <Instrucao>{tl("Numerais de 0 a 9 e datas")}</Instrucao>
      <ParLinhas texto="0 1 2 3 4 5 6 7 8 9" fs={13} />
      <ParLinhas texto="12/03/2027  5 de maio  31/12" fs={11} />
    </PageShell>
  );
}

// ---------- nome / assinatura ----------
function encaixar(t, fsMax = 16) {
  if (!t) return { fs: fsMax, reps: 1 };
  const un = larguraTexto(t, 1);
  const fs = Math.min(fsMax, (LARGURA - 6) / un);
  const reps = Math.max(1, Math.min(3, Math.floor(LARGURA / (un * fs + 10))));
  return { fs, reps };
}
export function AdNome(props) {
  const { primaryColor } = useVisual(props.colorTheme, props.customColors, props.fontFamily);
  return (
    <PageShell {...props}>
      <Cab titulo={tl("Meu nome e assinatura")} sub={tl("Escreva uma palavra-modelo e pratique")} logo={props.logo} primaryColor={primaryColor} />
      <NomeCampo primaryColor={primaryColor} />
    </PageShell>
  );
}
function NomeCampo({ primaryColor }) {
  // o texto digitado é lido pelo campo editável; o modelo pontilhado acompanha por getField
  return <NomeConteudo primaryColor={primaryColor} />;
}
function NomeConteudo({ primaryColor }) {
  const { getField } = useAgendaData();
  const palavra = (getField("caligrafia-adulta-nome") || "").trim();
  const { fs, reps } = encaixar(palavra);
  const h = altura(fs);
  const par = (modo) => (palavra ? <Linha fs={fs} cor={SUAVE} itens={Array.from({ length: reps }, (_, i) => ({ t: palavra, x: (LARGURA / reps) * (i + 0.5), modo }))} /> : <Linha fs={fs} />);
  return (
    <>
      <div className="shrink-0 mb-2">
        <span style={{ fontSize: "3mm", letterSpacing: "0.4mm", textTransform: "uppercase", color: SUAVE }}>{tl("Escreva aqui o nome ou a palavra-modelo")}</span>
        <EditableField fieldKey="caligrafia-adulta-nome" className="w-full min-h-8 border-b-2 text-lg py-0.5" style={{ borderColor: primaryColor, fontFamily: FONTE_AD }} placeholder="" />
      </div>
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden" style={{ gap: "1mm" }}>
        {palavra ? <Linha fs={fs} cor={INK} itens={[{ t: palavra, x: LARGURA / 2, modo: "solido" }]} /> : <Linha fs={fs} />}
        {par("pontos")}
        {par("tracejado")}
        {Array.from({ length: 6 }).map((_, i) => <Linha key={i} fs={fs} h={h} />)}
      </div>
    </>
  );
}

// ---------- pautas livres ----------
function Inclinadas() {
  return (
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} aria-hidden="true">
      <defs>
        <pattern id="incl-ad" width="9mm" height="10mm" patternUnits="userSpaceOnUse" patternTransform="skewX(-20)">
          <line x1="0" y1="0" x2="0" y2="10mm" stroke="#cbd5e1" strokeWidth="0.25mm" opacity="0.55" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#incl-ad)" />
    </svg>
  );
}
export function AdPautaLivre({ titulo, sub, inclinada = false, linhas = 13, prompt, ...props }) {
  const { primaryColor } = useVisual(props.colorTheme, props.customColors, props.fontFamily);
  return (
    <PageShell {...props}>
      <Cab titulo={titulo} sub={sub} logo={props.logo} primaryColor={primaryColor} />
      {prompt && <Instrucao>{prompt}</Instrucao>}
      <div className="relative flex flex-col flex-1 min-h-0 overflow-hidden" style={{ gap: "1.2mm" }}>
        {inclinada && <Inclinadas />}
        {Array.from({ length: linhas }).map((_, i) => <Linha key={i} />)}
      </div>
    </PageShell>
  );
}

// ---------- progresso ----------
export function AdProgresso(props) {
  const { primaryColor } = useVisual(props.colorTheme, props.customColors, props.fontFamily);
  return (
    <PageShell {...props}>
      <Cab titulo={tl("Meu progresso")} sub={tl("30 dias de prática")} logo={props.logo} primaryColor={primaryColor} dados={false} />
      <div className="grid shrink-0" style={{ gridTemplateColumns: "repeat(10, 1fr)", gap: "2mm", marginBottom: "6mm" }}>
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} style={{ border: `0.3mm solid ${BASE}`, borderRadius: "1.5mm", height: "13mm", fontSize: "3mm", color: SUAVE, padding: "1mm 1.5mm" }}>{i + 1}</div>
        ))}
      </div>
      <div style={{ fontFamily: SERIF, fontSize: "4.6mm", color: INK, marginBottom: "1mm" }}>{tl("Dia 1 — escreva esta frase:")}</div>
      <Linha fs={12} cor={SUAVE} itens={[{ t: tl("Cada dia é uma página em branco."), x: LARGURA / 2, modo: "pontos" }]} />
      <Linha fs={12} />
      <div style={{ fontFamily: SERIF, fontSize: "4.6mm", color: INK, margin: "5mm 0 1mm" }}>{tl("Dia 30 — escreva a mesma frase e compare:")}</div>
      <Linha fs={12} />
      <Linha fs={12} />
      <div style={{ fontSize: "3.3mm", color: SUAVE, marginTop: "5mm" }}>{tl("O que melhorou na minha letra?")}</div>
      <div style={{ borderBottom: `0.3mm solid ${BASE}`, height: "9mm" }} />
      <div style={{ borderBottom: `0.3mm solid ${BASE}`, height: "9mm" }} />
    </PageShell>
  );
}
