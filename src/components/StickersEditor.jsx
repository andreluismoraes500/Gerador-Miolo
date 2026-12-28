import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-hot-toast";
import { EMOJIS, WASHI, adicionar, atualizar, limitar, limparTudo, escopoDe, remover, repetirEmTodas, copiarParaVerso, paginaPar, trazerParaFrente, enviarParaTras, stickersDados, stickersUi } from "../lib/stickers";
import { tl } from "../i18n";

function Visual({ s }) {
  if (s.tipo === "washi")
    return (
      <div
        style={{
          width: `${s.tam * 3}mm`,
          height: `${s.tam * 0.6}mm`,
          background: `repeating-linear-gradient(45deg, ${s.v}, ${s.v} 2mm, ${s.v}cc 2mm, ${s.v}cc 4mm)`,
          opacity: 0.88,
          boxShadow: "0 0.3mm 0.8mm rgba(0,0,0,.18)",
        }}
      />
    );
  if (s.tipo === "img") return <img src={s.v} alt="" draggable={false} style={{ width: `${s.tam}mm`, maxWidth: "none", flexShrink: 0, display: "block" }} />;
  return (
    <span style={{ fontSize: `${s.tam}mm`, lineHeight: 1, display: "block", fontFamily: "'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji',sans-serif" }}>
      {s.v}
    </span>
  );
}

// Campo numérico que aceita digitar livremente (inclusive "-" e valores parciais) e só aplica números válidos.
function NumCampo({ valor, onChange, min, max, largura = "w-20" }) {
  const [txt, setTxt] = useState(String(valor));
  const ref = useRef(null);
  useEffect(() => { if (document.activeElement !== ref.current) setTxt(String(Math.round(valor * 10) / 10)); }, [valor]);
  return (
    <input
      ref={ref}
      type="text"
      inputMode="decimal"
      value={txt}
      className={`${largura} rounded-lg border border-[#D8CBA8] bg-white px-2 py-1 text-sm text-center`}
      onChange={(e) => { setTxt(e.target.value); const n = Number(e.target.value.replace(",", ".")); if (e.target.value.trim() !== "" && Number.isFinite(n)) onChange(Math.min(max, Math.max(min, n))); }}
      onBlur={() => setTxt(String(Math.round(valor * 10) / 10))}
      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); e.stopPropagation(); }}
    />
  );
}

// Prévia do sticker selecionado dentro do próprio painel: gira na hora, sem precisar olhar a página.
function PreviaSticker({ s }) {
  const larg = s.tipo === "washi" ? s.tam * 3 : s.tam, alt = s.tipo === "washi" ? s.tam * 0.6 : s.tam;
  const k = Math.min(1, 92 / (Math.max(larg, alt) * 3.78));
  return (
    <div className="relative shrink-0 grid place-items-center rounded-xl border border-[#D8CBA8] overflow-hidden" style={{ width: 120, height: 120, background: "repeating-conic-gradient(#f3efe4 0% 25%, #fff 0% 50%) 50% / 14px 14px" }} aria-label={tl("Prévia do sticker")}>
      <div style={{ transform: `rotate(${s.rot}deg) scale(${k})`, transformOrigin: "center", transition: "transform .12s" }}><Visual s={s} /></div>
      <span className="absolute top-0.5 left-1/2 -translate-x-1/2 text-[9px] text-[#8B6A1F]">{tl("▲ topo")}</span>
    </div>
  );
}

// Camada de stickers de UMA página (fica dentro do .page-break).
// - A posição é guardada em % da página, então vale igual na tela, na impressão e no PDF.
// - Ao arrastar, o sticker acompanha o ponto onde você o pegou (não "pula" para o cursor) e fica sempre
//   dentro da página. A posição só é gravada ao soltar, o que deixa o arraste leve mesmo com centenas de páginas.
// - `relativo` (talonário): o tamanho acompanha a largura da camada em relação à de quando o sticker foi
//   colocado, para ele manter a proporção quando o talão aparece menor/maior (celular, prévia, impressão).
export function StickerLayer({ pagina, relativo = false, fundoPassa = false }) {
  const { itens } = stickersDados.useStore();
  const { editando, armado, sel } = stickersUi.useStore();
  const ref = useRef(null);
  const [arrasto, setArrasto] = useState(null); // posição provisória enquanto arrasta: { id, x, y }
  const [larg, setLarg] = useState(0);
  const meus = itens.filter((i) => i.pagina === pagina);

  useEffect(() => {
    if (!relativo || !ref.current) return undefined;
    const el = ref.current;
    const medir = () => setLarg(el.offsetWidth); // offsetWidth ignora transform (A5/A6/2 por folha escalam a página inteira)
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [relativo]);

  const pct = (e) => {
    const r = ref.current.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };

  const clicarFundo = (e) => {
    if (!editando || e.target !== ref.current) return;
    if (armado) {
      const id = adicionar({ ...armado, pagina, ...pct(e), ref: ref.current.offsetWidth });
      stickersUi.set({ sel: id });
    } else stickersUi.set({ sel: null });
  };

  const arrastar = (item) => (e) => {
    if (!editando || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.stopPropagation();
    e.preventDefault();
    stickersUi.set({ sel: item.id, armado: null });
    const alvo = e.currentTarget;
    const id = e.pointerId;
    try { alvo.setPointerCapture(id); } catch { /* ignora */ }
    const p0 = pct(e);
    const dx = item.x - p0.x, dy = item.y - p0.y; // onde você pegou, em relação ao centro
    let ultimo = { x: item.x, y: item.y }, quadro = 0, fim = false;
    const mover = (ev) => {
      const p = pct(ev);
      ultimo = { x: limitar(p.x + dx), y: limitar(p.y + dy) };
      if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; setArrasto({ id: item.id, ...ultimo }); });
    };
    const soltar = () => {
      if (fim) return;
      fim = true;
      cancelAnimationFrame(quadro);
      alvo.removeEventListener("pointermove", mover);
      alvo.removeEventListener("pointerup", soltar);
      alvo.removeEventListener("pointercancel", soltar);
      alvo.removeEventListener("lostpointercapture", soltar);
      if (ultimo.x !== item.x || ultimo.y !== item.y) atualizar(item.id, ultimo);
      setArrasto(null);
    };
    alvo.addEventListener("pointermove", mover);
    alvo.addEventListener("pointerup", soltar);
    alvo.addEventListener("pointercancel", soltar);
    alvo.addEventListener("lostpointercapture", soltar);
  };

  return (
    <div
      ref={ref}
      onPointerDown={clicarFundo}
      style={{ position: "absolute", inset: 0, pointerEvents: editando && (armado || !fundoPassa) ? "auto" : "none", cursor: editando && armado ? "crosshair" : "default" }}
    >
      {meus.map((s) => {
        const pos = arrasto && arrasto.id === s.id ? arrasto : s;
        const k = relativo && s.ref && larg ? Math.min(3, Math.max(0.2, larg / s.ref)) : 1;
        return (
          <div
            key={s.id}
            onPointerDown={arrastar(s)}
            style={{
              position: "absolute",
              width: "max-content",
              maxWidth: "none",
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              transform: `translate(-50%,-50%) rotate(${s.rot}deg)${k !== 1 ? ` scale(${k})` : ""}`,
              pointerEvents: editando ? "auto" : "none",
              cursor: editando ? "move" : "default",
              touchAction: "none",
              userSelect: "none",
              outline: editando && sel === s.id ? "0.4mm dashed #b8933d" : "none",
              outlineOffset: "1mm",
            }}
          >
            <Visual s={s} />
          </div>
        );
      })}
    </div>
  );
}

// Injeta uma camada de stickers em cada página do .print-container.
export function StickerPortais({ ativo }) {
  const [hosts, setHosts] = useState([]);
  useEffect(() => {
    if (!ativo) return undefined;
    const varre = () => {
      const cont = document.querySelector(".print-container");
      if (!cont) {
        setHosts((h) => (h.length ? [] : h));
        return;
      }
      if (cont.querySelector(":scope > .folha")) return; // impressão em andamento: páginas reorganizadas
      const pgs = [...cont.children].filter((el) => el.classList.contains("page-break"));
      const hs = pgs.map((pg, i) => {
        let h = [...pg.children].find((c) => c.classList?.contains("sticker-host"));
        if (!h) {
          h = document.createElement("div");
          h.className = "sticker-host";
          pg.appendChild(h);
        }
        h.dataset.pagina = String(i + 1);
        return h;
      });
      setHosts((prev) => (prev.length === hs.length && prev.every((x, i) => x === hs[i]) ? prev : hs));
    };
    varre();
    // Reage só a mudanças de páginas (não às que os próprios stickers causam) e no máximo uma vez por quadro:
    // com 300+ páginas, varrer a cada alteração do DOM deixava tudo lento.
    let quadro = 0;
    const meu = (n) => n.nodeType === 1 && (n.classList?.contains("sticker-host") || n.closest?.(".sticker-host"));
    const mo = new MutationObserver((recs) => {
      if (recs.every((r) => meu(r.target) || ([...r.addedNodes, ...r.removedNodes].length > 0 && [...r.addedNodes, ...r.removedNodes].every(meu)))) return;
      if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; varre(); });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); cancelAnimationFrame(quadro); };
  }, [ativo]);

  useEffect(() => {
    document.body.classList.toggle("sticker-editando", !!ativo && stickersUi.get().editando);
    return () => document.body.classList.remove("sticker-editando");
  });

  return hosts.map((h, i) => createPortal(<StickerLayer pagina={h.parentElement?.dataset.stkey ?? i} />, h, `st-${i}`));
}

// Talonário: cada .doc-card (prévia e vias impressas) recebe a camada de
// stickers da aba ativa — o mesmo desenho se repete em todas as vias.
export function StickerPortaisTal({ ativo, tab }) {
  const [hosts, setHosts] = useState([]);
  useEffect(() => {
    if (!ativo) return undefined;
    const varre = () => {
      const hs = [...document.querySelectorAll(".doc-card")].map((card) => {
        let h = [...card.children].find((c) => c.classList?.contains("sticker-host"));
        if (!h) {
          h = document.createElement("div");
          h.className = "sticker-host";
          card.appendChild(h);
        }
        return h;
      });
      setHosts((prev) => (prev.length === hs.length && prev.every((x, i) => x === hs[i]) ? prev : hs));
    };
    varre();
    let quadro = 0;
    const meu = (n) => n.nodeType === 1 && (n.classList?.contains("sticker-host") || n.closest?.(".sticker-host"));
    const mo = new MutationObserver((recs) => {
      if (recs.every((r) => meu(r.target) || ([...r.addedNodes, ...r.removedNodes].length > 0 && [...r.addedNodes, ...r.removedNodes].every(meu)))) return;
      if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; varre(); });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); cancelAnimationFrame(quadro); };
  }, [ativo]);
  return hosts.map((h, i) => createPortal(<StickerLayer pagina={`tal-${tab}`} relativo />, h, `st-${i}`));
}

export function PainelStickers({ talonario = false, prefixo = "", semRepetir = false, escopo = "miolo" }) {
  const { itens: todosItens } = stickersDados.useStore();
  const itens = todosItens.filter((i) => escopoDe(i.pagina) === (talonario ? "tal" : escopo));
  const { editando, armado, sel } = stickersUi.useStore();
  const arquivo = useRef(null);
  const atual = itens.find((i) => i.id === sel);

  useEffect(() => {
    if (!editando) return undefined;
    const tecla = (e) => {
      const id = stickersUi.get().sel;
      if (!id || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
      if (e.key === "Delete" || e.key === "Backspace") { remover(id); return; }
      // setas: ajuste fino de posição (Shift = passo maior)
      const passo = e.shiftKey ? 2.5 : 0.5;
      const d = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, -passo], ArrowDown: [0, passo] }[e.key];
      const it = stickersDados.get().itens.find((i) => i.id === id);
      if (d && it) { e.preventDefault(); atualizar(id, { x: it.x + d[0], y: it.y + d[1] }); }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [editando]);

  const armar = (a) => stickersUi.set({ armado: a, sel: null });
  const enviar = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const r = new FileReader();
    r.onload = () => armar({ tipo: "img", v: r.result, tam: 30 });
    r.onerror = () => toast.error(tl("Não foi possível ler a imagem."));
    r.readAsDataURL(f);
  };

  if (!editando) {
    return (
      <button
        type="button"
        onClick={() => stickersUi.set({ editando: true })}
        className="self-start bg-[#FBF8F1] border border-[#D8CBA8] hover:border-[#B8933D] text-[#24344D] text-sm font-semibold py-2 px-4 rounded-xl flex items-center gap-2 transition"
      >{tl("🎨 Stickers")}{" "}{itens.length > 0 && <span className="text-[10px] bg-[#EFE4C8] border border-[#DEC98B] rounded-full px-2 py-0.5">{itens.length}</span>}
      </button>
    );
  }

  const total = () => document.querySelectorAll(".print-container > .page-break").length;

  return (
    <div style={{ top: "calc(var(--cab-h, 64px) + 8px)" }} className="bg-[#FBF8F1] border border-[#D8CBA8] rounded-xl p-4 flex flex-col gap-3 sticky z-30 shadow-md max-h-[46vh] overflow-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#24344D]">{tl("🎨 Stickers — escolha um e clique {0}", { 0: talonario ? "no talão" : "na página" })}</h3>
          <p className="text-[11px] text-[#8B6A1F]">{tl("{0}Arraste para mover (setas dão ajuste fino). Selecione para ajustar tamanho e giro (digite os graus ao lado, ex.: 90 ou 180). Delete remove.", { 0: talonario ? "Valem para todas as vias desta aba. " : "" })}</p>
        </div>
        <button type="button" onClick={() => stickersUi.set({ editando: false, armado: null, sel: null })} className="bg-[#24344D] text-[#F6F1E7] text-xs font-semibold py-2 px-4 rounded-lg">{tl("Concluir")}</button>
      </div>

      <div className="flex flex-wrap gap-1 max-h-24 overflow-auto">
        {EMOJIS.map((em) => (
          <button
            key={em}
            type="button"
            onClick={() => armar({ tipo: "emoji", v: em, tam: 14 })}
            className={`w-8 h-8 text-xl rounded-md border ${armado?.v === em ? "border-[#B8933D] bg-[#FBF4E0]" : "border-transparent hover:bg-white"}`}
          >
            {em}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B6A1F]">{tl("Fitas")}</span>
        {WASHI.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={tl("Fita washi")}
            onClick={() => armar({ tipo: "washi", v: c, tam: 12 })}
            className={`w-9 h-4 rounded-sm border ${armado?.v === c ? "border-[#24344D]" : "border-black/10"}`}
            style={{ background: `repeating-linear-gradient(45deg, ${c}, ${c} 4px, ${c}cc 4px, ${c}cc 8px)` }}
          />
        ))}
        <button type="button" onClick={() => arquivo.current?.click()} className="text-xs border border-[#D8CBA8] bg-white rounded-lg px-3 py-1.5 hover:border-[#B8933D]">{tl("🖼️ Enviar imagem")}</button>
        <input ref={arquivo} type="file" accept="image/*" className="hidden" onChange={enviar} />
        {!talonario && itens.length > 0 && (
          <button
            type="button"
            className="text-xs border border-[#D8CBA8] bg-white rounded-lg px-3 py-1.5 hover:border-[#B8933D]"
            title={tl("Copia os stickers da página selecionada (ou da 1ª) para o verso, espelhados")}
            onClick={() => {
              const pg = atual ? atual.pagina : itens[0].pagina;
              const n = copiarParaVerso(itens.filter((i) => i.pagina === pg).map((i) => i.id), true);
              n ? toast.success(tl("{0} sticker(s) copiados no verso (espelhados)", { 0: n })) : toast.error(tl("Nada para copiar"));
            }}
          >{tl("↔ Copiar stickers para o verso")}</button>
        )}
        {armado && (
          <button type="button" onClick={() => stickersUi.set({ armado: null })} className="text-xs text-[#8B2E3F] underline">{tl("parar de colocar")}</button>
        )}
      </div>

      {atual && (
        <div className="flex flex-wrap items-start gap-4 border-t border-[#D8CBA8]/70 pt-3 text-xs text-[#24344D]">
          <PreviaSticker s={atual} />
          <div className="flex flex-col gap-2 min-w-[260px] flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">{tl("Giro")}</span>
              <NumCampo valor={atual.rot} min={-360} max={360} onChange={(n) => atualizar(atual.id, { rot: n })} />
              <span>{tl("graus")}</span>
              {[0, 90, 180, 270, -90].map((g) => (
                <button key={g} type="button" onClick={() => atualizar(atual.id, { rot: g })} className={`rounded-lg border px-2 py-1 ${atual.rot === g ? "border-[#24344D] bg-[#24344D] text-white" : "border-[#D8CBA8] bg-white"}`}>{g}°</button>
              ))}
              <button type="button" onClick={() => atualizar(atual.id, { rot: atual.rot - 15 })} className="rounded-lg border border-[#D8CBA8] bg-white px-2 py-1" title={tl("Girar 15° para a esquerda")}>↺ 15°</button>
              <button type="button" onClick={() => atualizar(atual.id, { rot: atual.rot + 15 })} className="rounded-lg border border-[#D8CBA8] bg-white px-2 py-1" title={tl("Girar 15° para a direita")}>↻ 15°</button>
            </div>
            <input type="range" min="-180" max="180" value={Math.max(-180, Math.min(180, atual.rot))} onChange={(e) => atualizar(atual.id, { rot: Number(e.target.value) })} aria-label={tl("Giro")} />
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">{tl("Tamanho")}</span>
              <NumCampo valor={atual.tam} min={5} max={150} onChange={(n) => atualizar(atual.id, { tam: n })} largura="w-16" />
              <span>{tl("mm")}</span>
              <input type="range" min="5" max="90" value={Math.min(90, atual.tam)} onChange={(e) => atualizar(atual.id, { tam: Number(e.target.value) })} aria-label={tl("Tamanho")} className="flex-1 min-w-[100px]" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="border border-[#D8CBA8] rounded-lg px-2.5 py-1 bg-white" onClick={() => stickersUi.set({ sel: adicionar({ ...atual, id: undefined, x: Math.min(95, atual.x + 4), y: Math.min(95, atual.y + 4) }) })}>{tl("Duplicar")}</button>
              <button type="button" className="border border-[#D8CBA8] rounded-lg px-2.5 py-1 bg-white" title={tl("Coloca este sticker por cima dos outros")} onClick={() => trazerParaFrente(atual.id)}>{tl("Para frente")}</button>
              <button type="button" className="border border-[#D8CBA8] rounded-lg px-2.5 py-1 bg-white" title={tl("Coloca este sticker por baixo dos outros")} onClick={() => enviarParaTras(atual.id)}>{tl("Para trás")}</button>
              {!talonario && paginaPar(atual.pagina) !== null && (
                <>
                  <button type="button" className="border border-[#D8CBA8] rounded-lg px-2.5 py-1 bg-white" title={tl("Copia para a página do outro lado da folha, espelhado: a borda externa e a margem de encadernação continuam do mesmo jeito")} onClick={() => { copiarParaVerso(atual.id, true); toast.success(tl("Copiado no verso (espelhado)")); }}>{tl("Copiar no verso (espelhado)")}</button>
                  <button type="button" className="border border-[#D8CBA8] rounded-lg px-2.5 py-1 bg-white" onClick={() => { copiarParaVerso(atual.id, false); toast.success(tl("Copiado no verso (mesma posição)")); }}>{tl("Copiar no verso (igual)")}</button>
                  <button type="button" className="border border-[#D8CBA8] rounded-lg px-2.5 py-1 bg-white" title={tl("Copia todos os stickers desta página para o verso, espelhados")} onClick={() => { const n = copiarParaVerso(itens.filter((i) => i.pagina === atual.pagina).map((i) => i.id), true); toast.success(tl("{0} sticker(s) copiados no verso", { 0: n })); }}>{tl("Copiar todos desta página no verso")}</button>
                </>
              )}
              {!talonario && !semRepetir && <button type="button" className="border border-[#D8CBA8] rounded-lg px-2.5 py-1 bg-white" onClick={() => { repetirEmTodas(atual.id, prefixo ? [...document.querySelectorAll(".print-container > .page-break")].map((el) => el.dataset.stkey) : total()); toast.success(tl("Repetido em todas as páginas")); }}>{tl("Repetir em todas as páginas")}</button>}
              <button type="button" className="border border-[#8B2E3F]/40 text-[#8B2E3F] rounded-lg px-2.5 py-1 bg-white" onClick={() => remover(atual.id)}>{tl("Excluir")}</button>
            </div>
          </div>
        </div>
      )}

      {itens.length > 0 && (
        <button type="button" onClick={() => { if (window.confirm(tl("Remover todos os stickers?"))) limparTudo(talonario ? "tal" : escopo); }} className="self-start text-[11px] text-[#8B2E3F] underline">{tl("Remover todos os stickers ({0})", { 0: itens.length })}</button>
      )}
    </div>
  );
}
