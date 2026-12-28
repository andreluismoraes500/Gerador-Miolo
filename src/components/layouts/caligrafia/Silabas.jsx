// Sílabas e Palavras — folhas de caligrafia cursiva: uma consonante por página
// (sílabas maiúsculas e minúsculas para cobrir, tabela de junção e palavras
// para treinar) + folhas de leitura com lacunas. Ilustrações = emoji.
import {
  PageShell, useVisual, Cabecalho, Secao, TituloColorido,
  FONTE_INFANTIL, FONTE_CURSIVA, PALETA_INFANTIL, METRICAS_CURSIVA,
} from "./base";
import { tl } from "../../../i18n";

const P = PALETA_INFANTIL;
// ordem de cores do material: azul, rosa, verde, laranja, roxo
export const CORES_VOGAL = [P[4].ink, P[0].ink, P[3].ink, P[1].ink, P[5].ink];
const VOGAIS = ["a", "e", "i", "o", "u"];
const AZUL = "#1e3a8a";

const W = (...p) => p.map(([palavra, emoji]) => ({ palavra, emoji }));
export const CONSOANTES = [
  { c: "B", palavras: W(["bala", "🍬"], ["bebê", "👶"], ["bico", "🦜"], ["bola", "⚽"], ["bule", "🫖"]) },
  { c: "C", palavras: W(["casa", "🏠"], ["cela", "🔒"], ["cinto", "🥋"], ["cola", "🧴"], ["cubo", "🧊"]) },
  { c: "D", palavras: W(["dado", "🎲"], ["dedo", "☝️"], ["dino", "🦕"], ["doce", "🍭"], ["duna", "🏜️"]) },
  { c: "F", palavras: W(["fada", "🧚"], ["feira", "🛒"], ["fita", "🎀"], ["foca", "🦭"], ["fumaça", "💨"]) },
  { c: "G", palavras: W(["gato", "🐱"], ["gelo", "🧊"], ["girafa", "🦒"], ["gota", "💧"], ["gude", "🔮"]) },
  { c: "H", palavras: W(["harpa", "🎶"], ["helicóptero", "🚁"], ["hipopótamo", "🦛"], ["hotel", "🏨"], ["humano", "🧍"]) },
  { c: "J", palavras: W(["jaca", "🍈"], ["jegue", "🫏"], ["jipe", "🚙"], ["jogo", "🎮"], ["jujuba", "🍬"]) },
  { c: "K", palavras: W(["karatê", "🥋"], ["ketchup", "🍅"], ["kiwi", "🥝"], ["koala", "🐨"], ["kuati", "🦝"]) },
  { c: "L", palavras: W(["lata", "🥫"], ["leão", "🦁"], ["limão", "🍋"], ["lobo", "🐺"], ["lua", "🌙"]) },
  { c: "M", palavras: W(["mala", "🧳"], ["mesa", "🪑"], ["milho", "🌽"], ["mola", "🌀"], ["muda", "🌱"]) },
  { c: "N", palavras: W(["navio", "🚢"], ["neve", "❄️"], ["ninho", "🪺"], ["nota", "🎵"], ["nuvem", "☁️"]) },
  { c: "P", palavras: W(["pato", "🦆"], ["pera", "🍐"], ["pirata", "🏴‍☠️"], ["pote", "🍯"], ["puma", "🐆"]) },
  { c: "Q", palavras: W(["quadro", "🖼️"], ["queijo", "🧀"], ["quilo", "⚖️"], ["quibe", "🥙"], ["quiabo", "🥒"]) },
  { c: "R", palavras: W(["rato", "🐭"], ["remo", "🚣"], ["rio", "🏞️"], ["roupa", "👕"], ["rua", "🛣️"]) },
  { c: "S", palavras: W(["sapo", "🐸"], ["selo", "📮"], ["sino", "🔔"], ["sopa", "🍲"], ["suco", "🧃"]) },
  { c: "T", palavras: W(["tatu", "🐾"], ["tema", "📖"], ["tigre", "🐯"], ["toca", "🕳️"], ["tulipa", "🌷"]) },
  { c: "V", palavras: W(["vaca", "🐄"], ["vela", "🕯️"], ["violão", "🎸"], ["vaso", "🏺"], ["vulcão", "🌋"]) },
  { c: "W", palavras: W(["wafer", "🧇"], ["web", "🌐"], ["wi-fi", "📶"], ["wok", "🍳"], ["wushu", "🥋"]) },
  { c: "X", palavras: W(["xale", "🧣"], ["xarope", "🧴"], ["xícara", "☕"], ["xodó", "🧸"], ["xadrez", "♟️"]) },
  { c: "Z", palavras: W(["zebra", "🦓"], ["zero", "0️⃣"], ["zíper", "🧥"], ["zoológico", "🦁"], ["zumbi", "🧟"]) },
];

// Pauta de uma coluna (largura 35) com um item centralizado.
// Pauta de uma coluna: texto cursivo sólido ou só o contorno tracejado (para cobrir).
const Coluna = ({ t, modo, cor = "#111827", fs, h = 22 }) => {
  const m = METRICAS_CURSIVA;
  const base = 1.5 + m.topo * fs, topo = 1.5, meio = base - m.meio * fs;
  return (
    <svg viewBox={`0 0 35 ${h}`} style={{ width: "100%", display: "block", flexShrink: 0 }}>
      <line x1="0" x2="35" y1={topo} y2={topo} stroke="#93c5fd" strokeWidth="0.25" />
      <line x1="0" x2="35" y1={meio} y2={meio} stroke="#93c5fd" strokeWidth="0.25" strokeDasharray="1.2 1" />
      <line x1="0" x2="35" y1={base} y2={base} stroke="#3b82f6" strokeWidth="0.3" />
      {t && (modo === "solido"
        ? <text x="17.5" y={base} textAnchor="middle" fontFamily={FONTE_CURSIVA} fontSize={fs} fill="#111827">{t}</text>
        : <text x="17.5" y={base} textAnchor="middle" fontFamily={FONTE_CURSIVA} fontSize={fs} fill="#fff" stroke={cor} strokeWidth="0.32" strokeDasharray="0.7 0.8" strokeLinecap="round" paintOrder="stroke">{t}</text>)}
    </svg>
  );
};

function Chip({ children, cor }) {
  return (
    <div className="text-center font-bold rounded-lg mx-auto" style={{
      fontFamily: FONTE_INFANTIL, fontSize: "5.2mm", color: cor, background: cor + "14",
      border: `0.4mm solid ${cor}88`, padding: "0.4mm 4mm", lineHeight: 1.25, width: "min-content", minWidth: "17mm",
    }}>{children}</div>
  );
}

function BlocoSilabas({ consoante, maiuscula }) {
  const c = maiuscula ? consoante : consoante.toLowerCase();
  const silabas = VOGAIS.map((v) => c + v);
  const sil = silabas.map((s) => (maiuscula ? s[0].toUpperCase() + s.slice(1) : s));
  return (
    <div className="shrink-0">
      <div className="grid grid-cols-5 gap-1.5 mb-0.5">{sil.map((s, i) => <Chip key={s} cor={CORES_VOGAL[i]}>{s}</Chip>)}</div>
      <div className="grid grid-cols-5 gap-1.5">
        {sil.map((s, i) => (
          <div key={s} className="flex flex-col gap-0.5">
            <Coluna t={s} modo="tracejado" cor={CORES_VOGAL[i]} fs={10.5} h={20} />
            <Coluna h={11} fs={5} /><Coluna h={11} fs={5} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Tabela({ consoante }) {
  const cel = { border: "0.4mm solid #93c5fd", borderRadius: "1.6mm", background: "#fff" };
  const cursiva = (t, tam) => <span style={{ fontFamily: FONTE_CURSIVA, fontSize: tam, color: "#111827" }}>{t}</span>;
  return (
    <div className="shrink-0 grid" style={{ gridTemplateColumns: "17mm repeat(5, 1fr)", gap: "1.2mm", margin: "0 8mm" }}>
      <div />
      {VOGAIS.map((v) => <div key={v} className="text-center" style={{ ...cel, background: "#eff6ff", lineHeight: 1.5 }}>{cursiva(v, "6mm")}</div>)}
      {[consoante, consoante.toLowerCase()].map((l, r) => (
        <div key={r} style={{ display: "contents" }}>
          <div className="flex items-center justify-center" style={{ ...cel, background: "#eff6ff", height: "13.5mm" }}>{cursiva(l, "9mm")}</div>
          {VOGAIS.map((v) => <div key={v} style={{ ...cel, height: "13.5mm", boxShadow: "inset 0 0 0 0.3mm #dbeafe" }} />)}
        </div>
      ))}
    </div>
  );
}

function Palavras({ lista }) {
  return (
    <div className="grid grid-cols-5 gap-1.5 shrink-0">
      {lista.map(({ palavra, emoji }, i) => {
        const fs = palavra.length > 7 ? 5.2 : palavra.length > 5 ? 6.5 : 8;
        return (
          <div key={palavra} className="flex flex-col items-center" style={{ borderRight: i < 4 ? "0.3mm dashed #bfdbfe" : "none", paddingRight: "1mm" }}>
            <div style={{ fontSize: "13mm", lineHeight: 1.1, height: "14mm" }}>{emoji}</div>
            <Coluna t={palavra} modo="solido" cor="#111827" fs={fs} h={16} />
            <Coluna t={palavra} modo="tracejado" cor="#334155" fs={fs} h={16} />
            <Coluna h={13} fs={5} />
          </div>
        );
      })}
    </div>
  );
}

export function SilabaPage({ item, ...rest }) {
  const { primaryColor } = useVisual(rest.colorTheme, rest.customColors, rest.fontFamily);
  const c = item.c;
  return (
    <PageShell {...rest}>
      <Cabecalho titulo={tl("Sílabas e Palavras")} logo={rest.logo} primaryColor={primaryColor} />
      <Secao n={1}>{tl("Sílabas com {0} maiúsculo.", { 0: c })}</Secao>
      <BlocoSilabas consoante={c} maiuscula />
      <Secao n={2}>{tl("Sílabas com {0} minúsculo.", { 0: c.toLowerCase() })}</Secao>
      <BlocoSilabas consoante={c} maiuscula={false} />
      <Secao n={3}>{tl("Junte a consoante com as vogais.")}</Secao>
      <Tabela consoante={c} />
      <Secao n={4}>{tl("Palavras para treinar.")}</Secao>
      <Palavras lista={item.palavras} />
    </PageShell>
  );
}

// ───── Leitura com lacunas ─────
export const LEITURAS = [
  { titulo: tl("Um dia na escola"), emoji: "🏫", banco: ["ca+der+no", tl("lá+pis"), "pro+fes+so+ra", "mo+chi+la", "ja+ne+la"],
    linhas: [tl("Léo guardou o ____ na ____."), tl("A ____ escreveu na lousa."), tl("Pela ____ entrava um vento gostoso."), tl("Na hora do recreio, todos comeram ____.")],
    palavras: ["janela", "livro", "escola", "mochila"] },
  { titulo: tl("No jardim"), emoji: "🌼", banco: ["flor", "bor+bo+le+ta", "ja+ti+lho", "go+ta", "ár+vo+re"],
    linhas: [tl("Uma ____ amarela pousou na ____."), tl("A ____ de chuva caiu na folha."), tl("Mamãe regou o ____ ao lado da ____.")],
    palavras: ["jardim", "cenoura", "coelho", "flores"] },
  { titulo: tl("Passeio no mar"), emoji: "🌊", banco: ["ba+lei+a", "bar+co", "pei+xe", "o+ce+a+no", "a+rei+a"],
    linhas: [tl("O ____ navegava pelo ____ azul."), tl("Uma ____ saltou nas ondas."), tl("Na ____, as crianças fizeram um castelo."), tl("Um ____ colorido nadou perto.")],
    palavras: ["baleia", "barco", "peixe", "oceano"] },
  { titulo: tl("A festa surpresa"), emoji: "🎉", banco: ["bo+lo", "ba+lão", "pre+sen+te", "fes+ta", tl("cha+péu")],
    linhas: [tl("Hoje é dia de ____ na casa da vovó."), tl("Na mesa há um ____ grande de chocolate."), tl("Cada criança ganhou um ____ colorido."), tl("No fim, abriram o ____ com uma fita.")],
    palavras: ["fada", "bolo", "balão", "festa"] },
  { titulo: tl("Na fazenda"), emoji: "🐮", banco: ["va+ca", "ca+va+lo", "ga+li+nha", "ce+lei+ro", "por+co"],
    linhas: ["A ____ deu leite fresquinho.", tl("O ____ correu pelo campo."), tl("A ____ botou um ovo na palha."), "O ____ guardou o milho."],
    palavras: ["cavalo", "bota", "gato", "cabana"] },
  { titulo: tl("Dia de inverno"), emoji: "⛄", banco: ["ca+sa+co", "co+ber+tor", "lu+vas", "so+pa", "ne+ve"],
    linhas: [tl("Hoje o tempo está muito ____."), tl("Mamãe fez ____ quentinha."), "Vesti o ____ e as ____.", tl("Depois, todos pegaram um ____ para se aquecer.")],
    palavras: ["cachorro", "porta", "sopa", "cobertor"] },
];

export function LeituraPage({ item, ...rest }) {
  const { primaryColor } = useVisual(rest.colorTheme, rest.customColors, rest.fontFamily);
  return (
    <PageShell {...rest}>
      <Cabecalho titulo={tl("Sílabas e Palavras")} logo={rest.logo} primaryColor={primaryColor} />
      <Secao n={1}>{tl("Use as sílabas corretas e complete o texto.")}</Secao>
      <div className="shrink-0 rounded-2xl text-center" style={{ border: "0.4mm solid #93c5fd", background: "#eff6ff", padding: "2mm 3mm", fontFamily: FONTE_CURSIVA, fontSize: "4.4mm", lineHeight: 1.7, color: AZUL }}>
        {item.banco.map((b, i) => <span key={b}>{i > 0 && <span style={{ color: "#93c5fd", margin: "0 2.5mm" }}>|</span>}{b.replaceAll("+", " + ")}</span>)}
      </div>
      <div className="flex items-center justify-center gap-3 my-2.5 shrink-0">
        <span style={{ fontSize: "11mm" }}>{item.emoji}</span>
        <span className="rounded-full px-6 py-1" style={{ background: "#fef9c3", border: "0.4mm dashed #f59e0b", fontFamily: FONTE_CURSIVA, fontSize: "7mm", color: P[1].ink }}>{item.titulo}</span>
        <span style={{ fontSize: "11mm" }}>{item.emoji}</span>
      </div>
      <div className="flex flex-col shrink-0 rounded-2xl" style={{ border: "0.4mm solid #bfdbfe", padding: "3mm 5mm" }}>
        {item.linhas.map((l, i) => (
          <div key={i} style={{ fontFamily: FONTE_CURSIVA, fontSize: "5mm", lineHeight: "12mm", borderBottom: "0.25mm solid #dbeafe", color: "#111827", whiteSpace: "pre-wrap" }}>
            {l.split("____").map((t, k, a) => <span key={k}>{t}{k < a.length - 1 && <span style={{ display: "inline-block", width: "26mm", borderBottom: "0.3mm solid #64748b", margin: "0 1mm" }} />}</span>)}
          </div>
        ))}
      </div>
      <Secao n={2}>{tl("Leia as palavras e separe corretamente as sílabas.")}</Secao>
      <div className="grid grid-cols-2 gap-x-6 gap-y-1 shrink-0">
        {item.palavras.map((p, i) => (
          <div key={p} className="flex items-end gap-2" style={{ borderBottom: "0.3mm solid #93c5fd" }}>
            <span style={{ color: CORES_VOGAL[i % 5], fontSize: "5mm" }}>★</span>
            <span style={{ fontFamily: FONTE_CURSIVA, fontSize: "5.4mm", lineHeight: "11mm" }}>{p}</span>
          </div>
        ))}
      </div>
    </PageShell>
  );
}

// ───── Capa (genérica para os dois cadernos) ─────
export function CapaMundo({ chip, linha1, linha2, destaque, emojis, ...rest }) {
  const { primaryColor } = useVisual(rest.colorTheme, rest.customColors, rest.fontFamily);
  return (
    <PageShell {...rest}>
      <div className="flex-1 flex flex-col items-center relative overflow-hidden text-center" style={{ background: "#fffbf1", padding: "12mm 10mm 8mm", fontFamily: FONTE_INFANTIL }}>
        {["⭐:6%:8%:14", "💖:84%:7%:12", "⭐:88%:60%:9", "✨:7%:46%:9"].map((s) => {
          const [e, l, t, z] = s.split(":");
          return <span key={s} style={{ position: "absolute", left: l, top: t, fontSize: `${z}mm` }}>{e}</span>;
        })}
        <span className="rounded-full font-bold" style={{ background: "#e0ecff", color: AZUL, fontSize: "6mm", padding: "1.5mm 9mm", marginTop: "6mm" }}>{chip}</span>
        <div style={{ marginTop: "10mm" }}><TituloColorido texto={linha1} tamanho="24mm" /></div>
        <div style={{ margin: "3mm 0" }}><span className="rounded-full inline-block font-bold" style={{ background: "#fde68a", color: "#7c3aed", width: "13mm", height: "13mm", lineHeight: "13mm", fontSize: "9mm" }}>e</span></div>
        <div className="font-bold leading-none" style={{ color: AZUL, fontSize: "27mm", textShadow: "0 0 0 #fff, 1.2mm 1.2mm 0 #dbeafe" }}>{linha2}</div>
        <div className="flex items-end justify-center gap-4" style={{ marginTop: "16mm", marginBottom: "12mm", fontSize: destaque ? "34mm" : "24mm", lineHeight: 1 }}>
          {emojis.map((e, i) => <span key={i} style={{ transform: `rotate(${(i - 1) * 6}deg)` }}>{e}</span>)}
        </div>
        <div className="mt-auto flex flex-col items-center w-full gap-1" style={{ maxWidth: "110mm" }}>
          <div className="rounded-full font-bold" style={{ background: primaryColor, color: "#fff", fontSize: "5mm", padding: "1.5mm 9mm" }}>{tl("Caderno de Caligrafia")}</div>
          <div className="flex items-end gap-2 w-full mt-3"><span className="font-bold" style={{ color: AZUL, fontSize: "5mm" }}>{tl("Nome:")}</span><span className="flex-1" style={{ borderBottom: "0.4mm solid #64748b", height: "7mm" }} /></div>
        </div>
      </div>
    </PageShell>
  );
}
