// src/components/talonario/TalonarioCards.jsx
//
// Renderização "de papel" dos três documentos do Talonário. São componentes
// puros — recebem os dados já prontos e não sabem nada sobre o hook de
// estado, então servem tanto para a pré-visualização quanto para o lote
// de impressão.

import { talonarioExtras } from "../../lib/configTalonario";
import { useState } from "react";
import { talCab } from "../../lib/talCabecalho";
import { BINGO_LETTERS } from "../../hooks/useTalonarioBuilder";
import { tl } from "../../i18n";

// Linhas para escrever à mão (e modo "só pautado"), controlados no painel
// "Extras" do talonário — ver lib/configTalonario.js.
function ExtrasTalonario() {
  const { linhasExtras, soPautado, linhasPauta, tituloExtras } = talonarioExtras.useStore();
  const n = soPautado ? linhasPauta : linhasExtras;
  if (!n) return null;
  return (
    <div className="tal-extras mt-3">
      {!soPautado && tituloExtras && (
        <div className="text-[9.5px] font-bold uppercase tracking-wide mb-1" style={{ color: "var(--tal-accent)" }}>
          {tituloExtras}
        </div>
      )}
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} style={{ height: "8mm", borderBottom: "1px solid var(--tal-accent)", opacity: 0.55 }} />
      ))}
    </div>
  );
}

// Logo com tamanho e deslocamento controlados no painel "Cabeçalho".
function LogoImg({ logo, base = 64, className = "", limitH = 180 }) {
  const c = talCab.useStore();
  const [razao, setRazao] = useState(1); // altura / largura da imagem
  if (!logo) return null;
  let w = (base * (Number(c.logoTam) || 100)) / 100;
  if (w * razao > limitH) w = limitH / razao; // respeita a altura máxima sem deixar "caixa" vazia
  return (
    <img src={logo} alt={tl("Logo")} className={`object-contain shrink-0 ${className}`}
      onLoad={(e) => setRazao((e.currentTarget.naturalHeight || 1) / (e.currentTarget.naturalWidth || 1))}
      style={{ width: w, height: "auto", maxWidth: "none", maxHeight: "none", marginLeft: Number(c.logoX) || 0, marginTop: Number(c.logoY) || 0 }} />
  );
}

// Logo + bloco de texto do cabeçalho: logo à esquerda/centro (em cima)/direita e texto alinhado à esquerda/centro/direita.
function LogoTexto({ logo, children, limitH = 180 }) {
  const c = talCab.useStore();
  const col = c.logoPos === "centro";
  return (
    <div className="min-w-0 flex-1" style={{ display: "flex", flexDirection: col ? "column" : c.logoPos === "dir" ? "row-reverse" : "row", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
      <LogoImg logo={logo} limitH={limitH} />
      <div className="min-w-0" style={{ flex: col ? "none" : "1 1 40%", minWidth: col ? undefined : "40%", width: col ? "100%" : undefined, textAlign: c.textoAlin === "centro" ? "center" : c.textoAlin === "dir" ? "right" : "left" }}>
        {children}
      </div>
    </div>
  );
}

function pad(n, digits) {
  let s = String(n);
  while (s.length < digits) s = "0" + s;
  return s;
}

function WatermarkLayer({ style }) {
  if (!style) return null;
  const { bgSrc, bgOpacity, bgFit, ...tile } = style;
  const temTile = !!tile.backgroundImage;
  return (
    <>
      {bgSrc && (
        <div
          className="absolute inset-0 pointer-events-none z-1"
          style={{
            backgroundImage: `url(${bgSrc})`,
            backgroundSize: bgFit === "repeat" ? "180px auto" : bgFit,
            backgroundRepeat: bgFit === "repeat" ? "repeat" : "no-repeat",
            backgroundPosition: "center",
            opacity: bgOpacity,
            mixBlendMode: "multiply",
          }}
        />
      )}
      {temTile && (
        <div
          className="absolute inset-0 pointer-events-none z-1 bg-repeat"
          style={tile}
        />
      )}
    </>
  );
}

// ============================== PEDIDO ==============================

function Campo({ label, flex = 1 }) {
  return (
    <div
      className="py-1.5 px-2.5 pt-1"
      style={{
        flex,
        borderRight: "1.3px solid var(--tal-accent)",
        minHeight: 34,
      }}
    >
      <span
        className="block text-[9.5px] font-bold uppercase tracking-wide"
        style={{ color: "var(--tal-accent-dark)" }}
      >
        {label}
      </span>
    </div>
  );
}

export function PedidoCard({
  empresa,
  slogan,
  logo,
  campos,
  linhas,
  rodape,
  numero,
  digits,
  prefix,
  numerar = true,
  watermarkStyle,
}) {
  const numStr = numerar ? `${prefix || ""}${pad(numero, digits)}` : "";
  const rows = [];

  if (campos.nome) {
    rows.push(
      <div
        key="nome"
        className="flex border-t-[1.3px]"
        style={{ borderColor: "var(--tal-accent)" }}
      >
        <Campo label={tl("Nome / Razão Social")} flex={1} />
      </div>,
    );
  }
  const r2 = [];
  if (campos.endereco) r2.push(<Campo key="end" label={tl("Endereço")} flex={2.4} />);
  if (campos.tel) r2.push(<Campo key="tel" label={tl("Telefone")} flex={1} />);
  if (r2.length)
    rows.push(
      <div
        key="r2"
        className="flex border-t-[1.3px]"
        style={{ borderColor: "var(--tal-accent)" }}
      >
        {r2}
      </div>,
    );

  if (campos.municipio) {
    rows.push(
      <div
        key="r3"
        className="flex border-t-[1.3px]"
        style={{ borderColor: "var(--tal-accent)" }}
      >
        <Campo label={tl("Município")} flex={1.6} />
        <Campo label={tl("UF")} flex={0.6} />
        <Campo label={tl("CEP")} flex={1} />
      </div>,
    );
  }
  const r4 = [];
  if (campos.cnpj) r4.push(<Campo key="cnpj" label={tl("CNPJ / CPF")} flex={1.6} />);
  if (campos.insc)
    r4.push(<Campo key="insc" label={tl("Insc. Estadual")} flex={1} />);
  if (r4.length)
    rows.push(
      <div
        key="r4"
        className="flex border-t-[1.3px]"
        style={{ borderColor: "var(--tal-accent)" }}
      >
        {r4}
      </div>,
    );
  if (campos.email) {
    rows.push(
      <div
        key="email"
        className="flex border-t-[1.3px]"
        style={{ borderColor: "var(--tal-accent)" }}
      >
        <Campo label={tl("E-mail")} flex={1} />
      </div>,
    );
  }

  return (
    <div
      className="doc-card relative w-full max-w-160 rounded-2xl overflow-hidden bg-(--tal-paper) shadow-[0_14px_34px_-12px_rgba(0,0,0,0.19),0_2px_6px_rgba(0,0,0,0.07)]"
      style={{
        border: "2.5px solid var(--tal-accent)",
        outline: "2px solid var(--tal-accent)",
        outlineOffset: 5,
        margin: 5,
      }}
    >
      <WatermarkLayer style={watermarkStyle} />
      <div className="relative z-2 px-7 pt-6 pb-5">
        <div
          className="flex items-start justify-between gap-3.5 pb-3 mb-2.5"
          style={{ borderBottom: "2px solid var(--tal-accent)" }}
        >
          <LogoTexto logo={logo}>
            <div className="min-w-0">
              <h2
                className="text-[19px] leading-tight m-0"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontWeight: 700,
                  color: "var(--tal-accent-dark)",
                }}
              >
                {empresa}
              </h2>
              {slogan && (
                <p className="m-0 mt-0.5 text-[11.5px] text-(--tal-ink-soft)">
                  {slogan}
                </p>
              )}
            </div>
          </LogoTexto>
          <div className="text-right shrink-0">
            <div
              className="text-[11px] uppercase tracking-[1.5px]"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "var(--tal-ink-soft)",
              }}
            >{tl("Pedido de Venda")}</div>
            {numerar && (
              <div
                className="inline-block font-bold text-2xl rounded-lg px-3 py-1 mt-0.5"
                style={{
                  fontFamily: "'Space Mono', monospace",
                  color: "var(--tal-stamp)",
                  border: "2px solid var(--tal-stamp)",
                  transform: "rotate(-2deg)",
                }}
              >
                Nº {numStr}
              </div>
            )}
            <div className="text-[11.5px] text-(--tal-ink-soft) mt-1.5">{tl("Data ____ / ____ / ______")}</div>
          </div>
        </div>

        {rows}

        <table className="w-full border-collapse mt-3.5 text-xs">
          <thead>
            <tr>
              {["Quant.", tl("Descrição"), tl("Unitário"), tl("Total")].map((h) => (
                <th
                  key={h}
                  className="text-white font-semibold text-[11px] uppercase tracking-wide py-1.5 px-1.5"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    background: "var(--tal-accent)",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: linhas }).map((_, i) => (
              <tr key={i}>
                {[0, 1, 2, 3].map((c) => (
                  <td
                    key={c}
                    className="h-5.75 px-1.5"
                    style={{
                      border: "1px solid var(--tal-accent)",
                      width:
                        c === 0
                          ? "11%"
                          : c === 2 || c === 3
                            ? "16%"
                            : undefined,
                      textAlign: c === 0 ? "center" : undefined,
                    }}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <div
          className="flex justify-between items-center"
          style={{ border: "1.3px solid var(--tal-accent)", borderTop: "none" }}
        >
          <div className="flex-1 py-2 px-2.5 text-[11px] text-(--tal-ink-soft)">
            {rodape ? (
              rodape
            ) : (
              <span className="italic text-[#c3cac8]">{tl("assinatura / carimbo")}</span>
            )}
          </div>
          <div
            className="w-32.5 py-2 px-2.5 font-bold text-[13px] text-right"
            style={{
              background: "var(--tal-accent-light)",
              borderLeft: "1.3px solid var(--tal-accent)",
              color: "var(--tal-accent-dark)",
              fontFamily: "'Cormorant Garamond', serif",
            }}
          >{tl("TOTAL")}</div>
        </div>

        <div
          className="text-center mt-3.5 pt-2.5 text-[10.5px] text-[#9aa5a3] tracking-wide"
          style={{ borderTop: "2px dashed #c7cdcb" }}
        >
          ✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
          - - - - - -
        </div>
        <ExtrasTalonario />
      </div>
    </div>
  );
}

// ========================= ORDEM DE SERVIÇO ==========================

export function OrdemServicoCard({
  empresa,
  slogan,
  logo,
  contato,
  linhas = 10,
  garantia,
  rodape,
  numero,
  digits,
  prefix,
  numerar = true,
  watermarkStyle,
}) {
  const numStr = numerar ? `${prefix || ""}${pad(numero, digits)}` : "";
  const bd = "1.5px solid var(--tal-accent)";
  const tint = "color-mix(in srgb, var(--tal-accent) 9%, white)";

  return (
    <div
      className="doc-card relative w-full max-w-160 min-h-230 flex flex-col rounded-2xl overflow-hidden bg-(--tal-paper) shadow-[0_14px_34px_-12px_rgba(0,0,0,0.19),0_2px_6px_rgba(0,0,0,0.07)]"
      style={{
        border: "2.5px solid var(--tal-accent)",
        outline: "2px solid var(--tal-accent)",
        outlineOffset: 5,
        margin: 5,
      }}
    >
      <WatermarkLayer style={watermarkStyle} />
      <div className="relative z-2 px-6 pt-5 pb-4 flex flex-col flex-1" style={{ gap: 8 }}>
        {/* Cabeçalho no estilo do Pedido de Venda, voltado à Ordem de Serviço */}
        <div className="flex items-start justify-between gap-3.5 pb-3" style={{ borderBottom: "2px solid var(--tal-accent)" }}>
          <LogoTexto logo={logo} limitH={230}>
            {empresa && <h2 className="text-[21px] leading-tight m-0" style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, color: "var(--tal-accent-dark)" }}>{empresa}</h2>}
            {slogan && <p className="m-0 mt-0.5 text-[11px] text-(--tal-ink-soft) whitespace-pre-line">{slogan}</p>}
            {contato && <p className="m-0 mt-1 text-[11px] font-semibold whitespace-pre-line" style={{ color: "var(--tal-ink)" }}>{contato}</p>}
          </LogoTexto>
          <div className="text-right shrink-0">
            <div className="text-[11px] uppercase tracking-[1.5px]" style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, color: "var(--tal-ink-soft)" }}>{tl("Ordem de Serviço")}</div>
            {numerar && (
              <div className="inline-block font-bold text-2xl rounded-lg px-3 py-1 mt-0.5" style={{ fontFamily: "'Space Mono', monospace", color: "var(--tal-stamp)", border: "2px solid var(--tal-stamp)", transform: "rotate(-2deg)" }}>Nº {numStr}</div>
            )}
            <div className="text-[11.5px] text-(--tal-ink-soft) mt-1.5">{tl("Data ____ / ____ / ______")}</div>
          </div>
        </div>

        {/* Cliente */}
        <div style={{ border: bd, borderRadius: 12, padding: "4px 12px" }}>
          {[[tl("Cliente:"), tl("Fone:"), 62], [tl("Endereço:"), null, 0], [tl("Cidade:"), "CPF/CNPJ:", 48]].map(([a, b, w], i) => (
            <div key={i} className="flex items-end gap-2 text-[12px] font-bold" style={{ height: 25, color: "var(--tal-accent-dark)" }}>
              <span>{a}</span><span style={{ flex: w || 1, borderBottom: "1.3px solid var(--tal-ink)", height: 14 }} />
              {b && <><span>{b}</span><span style={{ flex: 100 - w, borderBottom: "1.3px solid var(--tal-ink)", height: 14 }} /></>}
            </div>
          ))}
        </div>

        {/* Equipamento / veículo e defeito relatado */}
        <div style={{ border: bd, borderRadius: 12, padding: "4px 12px", background: tint }}>
          <div className="flex items-end gap-2 text-[12px] font-bold" style={{ height: 25, color: "var(--tal-accent-dark)" }}>
            <span>{tl("Equipamento / Veículo:")}</span><span style={{ flex: 50, borderBottom: "1.3px solid var(--tal-ink)", height: 14 }} />
            <span>{tl("Marca / Modelo:")}</span><span style={{ flex: 50, borderBottom: "1.3px solid var(--tal-ink)", height: 14 }} />
          </div>
          <div className="flex items-end gap-2 text-[12px] font-bold" style={{ height: 25, color: "var(--tal-accent-dark)" }}>
            <span>{tl("Série / Placa:")}</span><span style={{ flex: 40, borderBottom: "1.3px solid var(--tal-ink)", height: 14 }} />
            <span>{tl("Previsão de entrega:")}</span><span style={{ flex: 40, borderBottom: "1.3px solid var(--tal-ink)", height: 14 }} />
          </div>
          <div className="text-[12px] font-bold" style={{ color: "var(--tal-accent-dark)", paddingTop: 5 }}>{tl("Defeito relatado / serviço solicitado:")}</div>
          {[0, 1].map((i) => <div key={i} style={{ height: 22, borderBottom: "1.3px solid var(--tal-ink)" }} />)}
        </div>

        {/* Tabela */}
        <div style={{ border: bd, borderRadius: 14, overflow: "hidden" }}>
          <div className="grid text-[11.5px] font-bold uppercase tracking-wide" style={{ gridTemplateColumns: "11% 1fr 18% 18%", background: "var(--tal-accent)", color: "#fff" }}>
            {["Qnt.", tl("Peças / serviços executados"), "Valor unit.", tl("Total")].map((h, i) => (
              <div key={h} style={{ padding: "5px 6px", textAlign: i === 0 || i > 1 ? "center" : "left" }}>{h}</div>
            ))}
          </div>
          {Array.from({ length: Math.max(1, Number(linhas) || 10) }).map((_, r) => (
            <div key={r} className="grid" style={{ gridTemplateColumns: "11% 1fr 18% 18%", height: 27, borderTop: bd, background: r % 2 ? tint : "transparent" }}>
              {[0, 1, 2, 3].map((c) => <div key={c} style={{ borderLeft: c ? bd : "none" }} />)}
            </div>
          ))}
        </div>

        {/* Observações + pagamento e total */}
        <div className="flex gap-2 flex-1" style={{ minHeight: 92 }}>
          <div className="flex-[1.3] flex flex-col" style={{ border: bd, borderRadius: 12, padding: "5px 10px" }}>
            <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color: "var(--tal-accent-dark)" }}>{tl("Observações")}</span>
            {garantia && <span className="text-[10.5px] text-(--tal-ink-soft) mt-0.5">{tl("Garantia: {0}", { 0: garantia })}</span>}
            {rodape && <span className="text-[10px] italic text-(--tal-ink-soft) mt-0.5">{rodape}</span>}
          </div>
          <div className="flex-1 flex flex-col gap-1">
            {[tl("Entrada"), tl("Restante"), tl("À vista")].map((x) => (
              <div key={x} className="flex items-end gap-1.5 text-[11.5px] font-bold" style={{ color: "var(--tal-accent-dark)" }}>
                {x}:<span style={{ flex: 1, borderBottom: "1.3px solid var(--tal-ink)", height: 13 }} />
              </div>
            ))}
            <div className="flex items-center justify-between mt-auto font-bold text-[15px]" style={{ background: "var(--tal-accent)", color: "#fff", borderRadius: 10, padding: "5px 10px", minHeight: 32 }}>{tl("TOTAL")}<span style={{ flex: 1, margin: "0 0 0 10px", borderBottom: "1.5px solid rgba(255,255,255,.85)", height: 14 }} />
            </div>
          </div>
        </div>
        <ExtrasTalonario />
      </div>
    </div>
  );
}

// ============================== RECIBO ================================

export function ReciboCard({
  empresa,
  slogan,
  logo,
  referenteA,
  rodape,
  numero,
  digits,
  prefix,
  numerar = true,
  watermarkStyle,
}) {
  const numStr = numerar ? `${prefix || ""}${pad(numero, digits)}` : "";
  return (
    <div
      className="doc-card relative w-full max-w-160 rounded-2xl overflow-hidden bg-(--tal-paper) shadow-[0_14px_34px_-12px_rgba(0,0,0,0.19),0_2px_6px_rgba(0,0,0,0.07)]"
      style={{
        border: "2.5px solid var(--tal-accent)",
        outline: "2px solid var(--tal-accent)",
        outlineOffset: 5,
        margin: 5,
      }}
    >
      <WatermarkLayer style={watermarkStyle} />
      <div className="relative z-2 px-7 pt-6 pb-5">
        <div
          className="flex items-start justify-between gap-3.5 pb-3 mb-4"
          style={{ borderBottom: "2px solid var(--tal-accent)" }}
        >
          <LogoTexto logo={logo}>
            <div className="min-w-0">
              <h2
                className="text-[19px] leading-tight m-0"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontWeight: 700,
                  color: "var(--tal-accent-dark)",
                }}
              >
                {empresa}
              </h2>
              {slogan && (
                <p className="m-0 mt-0.5 text-[11.5px] text-(--tal-ink-soft)">
                  {slogan}
                </p>
              )}
            </div>
          </LogoTexto>
          <div className="text-right shrink-0">
            <div
              className="text-[11px] uppercase tracking-[1.5px]"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "var(--tal-ink-soft)",
              }}
            >{tl("Recibo")}</div>
            {numerar && (
              <div
                className="inline-block font-bold text-2xl rounded-lg px-3 py-1 mt-0.5"
                style={{
                  fontFamily: "'Space Mono', monospace",
                  color: "var(--tal-stamp)",
                  border: "2px solid var(--tal-stamp)",
                  transform: "rotate(-2deg)",
                }}
              >
                Nº {numStr}
              </div>
            )}
          </div>
        </div>

        <div
          className="flex"
          style={{ borderTop: "1.3px solid var(--tal-accent)" }}
        >
          <Campo label={tl("Valor (R$)")} flex={0.8} />
          <Campo label={tl("Data")} flex={1} />
        </div>
        <div
          className="flex"
          style={{ borderTop: "1.3px solid var(--tal-accent)" }}
        >
          <Campo label={tl("Recebi de")} flex={1} />
        </div>
        <div
          className="flex"
          style={{ borderTop: "1.3px solid var(--tal-accent)" }}
        >
          <Campo label={tl("A quantia de (por extenso)")} flex={1} />
        </div>
        <div
          className="flex border-b-[1.3px]"
          style={{
            borderTop: "1.3px solid var(--tal-accent)",
            borderColor: "var(--tal-accent)",
          }}
        >
          <Campo label={tl("Referente a")} flex={1} />
        </div>

        <div className="flex justify-between items-end mt-8 pt-3">
          <div className="text-[11px] text-(--tal-ink-soft)">
            {referenteA ? tl("Padrão: {0}", { 0: referenteA }) : ""}
          </div>
          <div className="text-center">
            <div className="w-52 border-t border-gray-400 mb-1" />
            <span className="text-[10.5px] text-(--tal-ink-soft)">{tl("assinatura de quem recebeu")}</span>
          </div>
        </div>

        {rodape && (
          <div className="mt-3 text-[11px] text-(--tal-ink-soft)">{rodape}</div>
        )}

        <div
          className="text-center mt-3.5 pt-2.5 text-[10.5px] text-[#9aa5a3] tracking-wide"
          style={{ borderTop: "2px dashed #c7cdcb" }}
        >
          ✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
          - - - - -
        </div>
        <ExtrasTalonario />
      </div>
    </div>
  );
}

// ============================== COMANDA ===============================

export function ComandaCard({
  empresa,
  logo,
  linhas,
  rodape,
  numero,
  digits,
  prefix,
  numerar = true,
  watermarkStyle,
}) {
  const numStr = numerar ? `${prefix || ""}${pad(numero, digits)}` : "";
  return (
    <div
      className="doc-card relative w-full max-w-160 rounded-2xl overflow-hidden bg-(--tal-paper) shadow-[0_14px_34px_-12px_rgba(0,0,0,0.19),0_2px_6px_rgba(0,0,0,0.07)]"
      style={{
        border: "2.5px solid var(--tal-accent)",
        outline: "2px solid var(--tal-accent)",
        outlineOffset: 5,
        margin: 5,
      }}
    >
      <WatermarkLayer style={watermarkStyle} />
      <div className="relative z-2 px-7 pt-6 pb-5">
        <div
          className="flex items-start justify-between gap-3.5 pb-3 mb-2.5"
          style={{ borderBottom: "2px solid var(--tal-accent)" }}
        >
          <LogoTexto logo={logo}>
            <h2
              className="text-[19px] leading-tight m-0"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 700,
                color: "var(--tal-accent-dark)",
              }}
            >
              {empresa}
            </h2>
          </LogoTexto>
          {numerar && (
            <div
              className="inline-block font-bold text-2xl rounded-lg px-3 py-1 shrink-0"
              style={{
                fontFamily: "'Space Mono', monospace",
                color: "var(--tal-stamp)",
                border: "2px solid var(--tal-stamp)",
                transform: "rotate(-2deg)",
              }}
            >
              Nº {numStr}
            </div>
          )}
        </div>

        <div
          className="flex"
          style={{
            borderTop: "1.3px solid var(--tal-accent)",
            borderBottom: "1.3px solid var(--tal-accent)",
          }}
        >
          <Campo label={tl("Mesa / Comanda")} flex={1} />
          <Campo label={tl("Garçom(ete)")} flex={1} />
          <Campo label={tl("Nº de pessoas")} flex={0.8} />
        </div>

        <table className="w-full border-collapse mt-3.5 text-xs">
          <thead>
            <tr>
              {["Qtd.", tl("Item"), tl("Observações")].map((h) => (
                <th
                  key={h}
                  className="text-white font-semibold text-[11px] uppercase tracking-wide py-1.5 px-1.5"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    background: "var(--tal-accent)",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: linhas || 10 }).map((_, i) => (
              <tr key={i}>
                <td
                  className="h-5.75 px-1.5 text-center"
                  style={{
                    border: "1px solid var(--tal-accent)",
                    width: "14%",
                  }}
                />
                <td
                  className="h-5.75 px-1.5"
                  style={{ border: "1px solid var(--tal-accent)" }}
                />
                <td
                  className="h-5.75 px-1.5"
                  style={{ border: "1px solid var(--tal-accent)" }}
                />
              </tr>
            ))}
          </tbody>
        </table>

        {rodape && (
          <div className="mt-3 text-[11px] text-(--tal-ink-soft)">{rodape}</div>
        )}
        <ExtrasTalonario />
      </div>
    </div>
  );
}

// ============================== RESERVA ===============================

export function ReservaCard({
  empresa,
  slogan,
  logo,
  politica,
  rodape,
  numero,
  digits,
  prefix,
  numerar = true,
  watermarkStyle,
}) {
  const numStr = numerar ? `${prefix || ""}${pad(numero, digits)}` : "";
  return (
    <div
      className="doc-card relative w-full max-w-160 rounded-2xl overflow-hidden bg-(--tal-paper) shadow-[0_14px_34px_-12px_rgba(0,0,0,0.19),0_2px_6px_rgba(0,0,0,0.07)]"
      style={{
        border: "2.5px solid var(--tal-accent)",
        outline: "2px solid var(--tal-accent)",
        outlineOffset: 5,
        margin: 5,
      }}
    >
      <WatermarkLayer style={watermarkStyle} />
      <div className="relative z-2 px-7 pt-6 pb-5">
        <div
          className="flex items-start justify-between gap-3.5 pb-3 mb-2.5"
          style={{ borderBottom: "2px solid var(--tal-accent)" }}
        >
          <LogoTexto logo={logo}>
            <div className="min-w-0">
              <h2
                className="text-[19px] leading-tight m-0"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontWeight: 700,
                  color: "var(--tal-accent-dark)",
                }}
              >
                {empresa}
              </h2>
              {slogan && (
                <p className="m-0 mt-0.5 text-[11.5px] text-(--tal-ink-soft)">
                  {slogan}
                </p>
              )}
            </div>
          </LogoTexto>
          {numerar && (
            <div
              className="inline-block font-bold text-2xl rounded-lg px-3 py-1 shrink-0"
              style={{
                fontFamily: "'Space Mono', monospace",
                color: "var(--tal-stamp)",
                border: "2px solid var(--tal-stamp)",
                transform: "rotate(-2deg)",
              }}
            >
              Nº {numStr}
            </div>
          )}
        </div>

        <div
          className="flex"
          style={{ borderTop: "1.3px solid var(--tal-accent)" }}
        >
          <Campo label={tl("Cliente")} flex={2} />
          <Campo label={tl("Telefone")} flex={1} />
        </div>
        <div
          className="flex"
          style={{ borderTop: "1.3px solid var(--tal-accent)" }}
        >
          <Campo label={tl("Serviço / motivo")} flex={1.4} />
          <Campo label={tl("Profissional")} flex={1} />
        </div>
        <div
          className="flex border-b-[1.3px]"
          style={{
            borderTop: "1.3px solid var(--tal-accent)",
            borderColor: "var(--tal-accent)",
          }}
        >
          <Campo label={tl("Data")} flex={1} />
          <Campo label={tl("Horário")} flex={1} />
          <Campo label={tl("Confirmado?")} flex={1} />
        </div>

        <div className="mt-3">
          <span
            className="block text-[9.5px] font-bold uppercase tracking-wide mb-1"
            style={{ color: "var(--tal-accent-dark)" }}
          >{tl("Observações")}</span>
          <div
            className="w-full"
            style={{
              minHeight: 42,
              border: "1.3px solid var(--tal-accent)",
              backgroundImage:
                "repeating-linear-gradient(transparent, transparent 17px, #e4e4e4 18px)",
            }}
          />
        </div>

        {politica && (
          <div className="mt-3 text-[10.5px] text-(--tal-ink-soft)">{tl("Política de cancelamento: {0}", { 0: politica })}</div>
        )}
        {rodape && (
          <div className="mt-1.5 text-[10.5px] text-(--tal-ink-soft)">
            {rodape}
          </div>
        )}
        <ExtrasTalonario />
      </div>
    </div>
  );
}

// ============================ VALE-PRESENTE =============================

export function ValePresenteCard({
  empresa,
  slogan,
  logo,
  validade,
  mensagemPadrao,
  numero,
  digits,
  prefix,
  numerar = true,
  watermarkStyle,
}) {
  const numStr = numerar ? `${prefix || ""}${pad(numero, digits)}` : "";
  return (
    <div
      className="doc-card relative w-full max-w-160 rounded-2xl overflow-hidden bg-(--tal-paper) shadow-[0_14px_34px_-12px_rgba(0,0,0,0.19),0_2px_6px_rgba(0,0,0,0.07)]"
      style={{
        border: "2.5px solid var(--tal-accent)",
        outline: "2px solid var(--tal-accent)",
        outlineOffset: 5,
        margin: 5,
      }}
    >
      <WatermarkLayer style={watermarkStyle} />
      <div className="relative z-2 px-8 pt-7 pb-6 text-center">
        {logo && (
          <div className="flex justify-center mb-2"><LogoImg logo={logo} /></div>
        )}
        <h2
          className="text-[22px] m-0"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontWeight: 700,
            color: "var(--tal-accent-dark)",
          }}
        >
          {empresa}
        </h2>
        {slogan && (
          <p className="m-0 mt-0.5 text-[11.5px] text-(--tal-ink-soft)">
            {slogan}
          </p>
        )}

        {numerar && (
          <div
            className="inline-block font-bold text-xl rounded-lg px-4 py-1.5 mt-4"
            style={{
              fontFamily: "'Space Mono', monospace",
              color: "var(--tal-stamp)",
              border: "2px solid var(--tal-stamp)",
              transform: "rotate(-2deg)",
            }}
          >{tl("Código {0}", { 0: numStr })}</div>
        )}

        <div className="mt-5 flex justify-center gap-6">
          <div className="text-left">
            <span className="block text-[9.5px] uppercase tracking-widest text-(--tal-ink-soft)">{tl("De")}</span>
            <div className="w-40 border-b border-gray-400 h-6" />
          </div>
          <div className="text-left">
            <span className="block text-[9.5px] uppercase tracking-widest text-(--tal-ink-soft)">{tl("Para")}</span>
            <div className="w-40 border-b border-gray-400 h-6" />
          </div>
        </div>

        <div className="mt-4">
          <span className="block text-[9.5px] uppercase tracking-widest text-(--tal-ink-soft) mb-1">{tl("Valor")}</span>
          <div className="w-40 mx-auto border-b border-gray-400 h-7" />
        </div>

        <p className="mt-4 text-[11.5px] text-(--tal-ink-soft) max-w-100 mx-auto min-h-[6mm]">
          {mensagemPadrao}
        </p>

        <p className="mt-4 text-[10.5px] text-(--tal-ink-soft)">{tl("Válido até: {0}", { 0: validade || "____/____/______" })}</p>
        <ExtrasTalonario />
      </div>
    </div>
  );
}

// ============================== RECEITUÁRIO ============================

export function ReceituarioCard({
  clinica,
  profissional,
  registro,
  especialidade,
  endereco,
  telefone,
  email,
  logo,
  linhas,
  numero,
  watermarkStyle,
}) {
  return (
    <div
      className="doc-card relative w-full max-w-160 min-h-205 rounded-2xl overflow-hidden bg-(--tal-paper) flex flex-col shadow-[0_14px_34px_-12px_rgba(0,0,0,0.19),0_2px_6px_rgba(0,0,0,0.07)]"
      style={{
        border: "2.5px solid var(--tal-accent)",
        outline: "2px solid var(--tal-accent)",
        outlineOffset: 5,
        margin: 5,
      }}
    >
      <WatermarkLayer style={watermarkStyle} />
      {numero != null && (
        <div
          className="absolute top-5 right-6 font-bold rounded-lg px-2.5 py-0.5 text-sm z-3"
          style={{
            fontFamily: "'Space Mono', monospace",
            color: "var(--tal-stamp)",
            border: "2px solid var(--tal-stamp)",
            transform: "rotate(-2deg)",
          }}
        >
          Nº {numero}
        </div>
      )}
      <div className="relative z-2 px-7 pt-6 pb-5 flex flex-col flex-1">
        <div
          className="flex justify-between items-start pb-3.5 mb-4"
          style={{ borderBottom: "2px solid var(--tal-accent)" }}
        >
          <LogoTexto logo={logo}>
            <div>
              <h2
                className="text-[19px] m-0 mb-0.5"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontWeight: 700,
                  color: "var(--tal-accent-dark)",
                }}
              >
                {clinica}
              </h2>
              <p className="m-0 text-[11px] text-(--tal-ink-soft)">
                {profissional}
                {registro ? ` · ${registro}` : ""}
                {especialidade ? ` · ${especialidade}` : ""}
              </p>
              <p className="m-0 text-[11px] text-(--tal-ink-soft)">
                {endereco && (
                  <>
                    {endereco}
                    <br />
                  </>
                )}
                {telefone ? `Tel: ${telefone}  ` : ""}
                {email || ""}
              </p>
            </div>
          </LogoTexto>
          <div
            className="text-[44px] leading-none opacity-85 font-bold"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "var(--tal-accent)",
            }}
          ></div>
        </div>

        <div
          className="flex gap-4.5 mb-4 py-2 px-3 text-[11px] rounded-lg"
          style={{ border: "1.3px solid var(--tal-accent)" }}
        >
          {[tl("Paciente"), tl("Idade"), tl("Data")].map((l) => (
            <div key={l} className="flex-1">
              <span
                className="block font-bold text-[9.5px] uppercase tracking-wide"
                style={{ color: "var(--tal-accent-dark)" }}
              >
                {l}
              </span>
              &nbsp;
            </div>
          ))}
        </div>

        <div className="flex-1">
          {Array.from({ length: linhas }).map((_, i) => (
            <div
              key={i}
              className="h-8"
              style={{ borderBottom: "1.3px solid #c9d2d0" }}
            />
          ))}
        </div>

        <div className="mt-auto pt-5 text-center">
          <div
            className="w-65 mx-auto mb-1.5 pt-1.5 text-[11.5px] text-(--tal-ink-soft)"
            style={{ borderTop: "1.3px solid var(--tal-ink)" }}
          >
            {profissional}
            {registro ? ` — ${registro}` : ""}
          </div>
        </div>
        <ExtrasTalonario />
      </div>
    </div>
  );
}

// ============================== RECEITA ==============================
//
// Talão de pauta: nada de cartão ilustrado com foto e listas — só o
// cabeçalho com os dados do prato e linhas em branco para escrever à mão,
// com pequenas marcações (quadradinho para cada ingrediente, número para
// cada passo do preparo) para orientar o preenchimento.

function SectionMark({ children }) {
  return (
    <div className="flex items-center gap-2 mt-1 mb-1.5">
      <span
        className="w-1.5 h-3.5 rounded-sm inline-block"
        style={{ background: "var(--tal-accent)" }}
      />
      <span
        className="text-[11px] font-bold uppercase tracking-wide"
        style={{
          color: "var(--tal-accent-dark)",
          fontFamily: "'Cormorant Garamond', serif",
        }}
      >
        {children}
      </span>
    </div>
  );
}

export function ReceitaCard({
  titulo,
  categoria,
  porcoes,
  tempoPreparo,
  tempoCoccao,
  dificuldade,
  autor,
  logo,
  linhasIngredientes,
  linhasPreparo,
  watermarkStyle,
}) {
  const meta = [];
  if (porcoes) meta.push({ v: porcoes, l: "porções" });
  if (tempoPreparo) meta.push({ v: tempoPreparo, l: "preparo" });
  if (tempoCoccao) meta.push({ v: tempoCoccao, l: "cocção" });
  meta.push({ v: "", l: "" });

  return (
    <div
      className="doc-card relative w-full max-w-160 min-h-205 rounded-2xl overflow-hidden bg-(--tal-paper) flex flex-col shadow-[0_14px_34px_-12px_rgba(0,0,0,0.19),0_2px_6px_rgba(0,0,0,0.07)]"
      style={{
        border: "2.5px solid var(--tal-accent)",
        outline: "2px solid var(--tal-accent)",
        outlineOffset: 5,
        margin: 5,
      }}
    >
      <WatermarkLayer style={watermarkStyle} />

      <div className="relative z-2 px-7 pt-6 pb-5 flex flex-col flex-1">
        {/* cabeçalho */}
        <div
          className="flex justify-between items-start gap-3.5 pb-3.5 mb-4"
          style={{ borderBottom: "2px solid var(--tal-accent)" }}
        >
          <LogoTexto logo={logo}>
            <div className="min-w-0">
              <div
                className="text-[10.5px] uppercase tracking-[1.5px] font-bold"
                style={{ color: "var(--tal-accent-dark)" }}
              >
                {categoria}
              </div>
              <h2
                className="text-[22px] leading-tight m-0"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontWeight: 700,
                  color: "var(--tal-ink)",
                }}
              >
                {titulo || ""}
              </h2>
            </div>
          </LogoTexto>
          <div className="flex gap-3.5 shrink-0 text-right">
            {meta.map((m, i) => (
              <div key={i} className="text-[10px] text-(--tal-ink-soft)">
                <b
                  className="block text-[14px]"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    color: "var(--tal-accent-dark)",
                  }}
                >
                  {m.v}
                </b>
                {m.l}
              </div>
            ))}
          </div>
        </div>

        {/* pauta — ingredientes (marcação: quadradinho de checagem) */}
        <SectionMark>{tl("Ingredientes")}</SectionMark>
        <div className="mb-3.5">
          {Array.from({ length: linhasIngredientes }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-2.5"
              style={{ height: 26, borderBottom: "1.2px solid #d7ddda" }}
            >
              <span
                className="shrink-0"
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 2,
                  border: "1.3px solid var(--tal-accent)",
                }}
              />
            </div>
          ))}
        </div>

        {/* pauta — modo de preparo (marcação: número do passo) */}
        <SectionMark>{tl("Modo de preparo")}</SectionMark>
        <div className="flex-1">
          {Array.from({ length: linhasPreparo }).map((_, i) => (
            <div
              key={i}
              className="flex items-start gap-2.5"
              style={{ height: 27, borderBottom: "1.2px solid #d7ddda" }}
            >
              <span
                className="shrink-0 text-right"
                style={{
                  width: 15,
                  fontSize: 10,
                  fontWeight: 700,
                  fontFamily: "'Space Mono', monospace",
                  color: "var(--tal-accent-dark)",
                  lineHeight: "26px",
                }}
              >
                {i + 1}
              </span>
            </div>
          ))}
        </div>

        {autor && (
          <div
            className="mt-auto pt-4 text-center text-[11px] italic"
            style={{ color: "var(--tal-ink-soft)" }}
          >
            {autor}
          </div>
        )}
        <ExtrasTalonario />
      </div>
    </div>
  );
}

// ============================== BINGO ==============================
//
// Cartela de bingo tradicional (75 bolas): 5 colunas fixas B-I-N-G-O, cada
// uma sorteada dentro de sua própria faixa de números (a lógica do sorteio
// vive no hook, aqui só desenhamos a grade 5×5 já pronta). A coluna N pode
// ter espaço livre no centro.

// Níveis de densidade — quanto mais cartelas por folha, mais fina a borda
// e mais enxuto o espaçamento, pra sobrar o máximo de área pra grade de
// números (que é o que realmente importa numa cartela). `porPagina`
// indefinido (preview grande fora da grade de impressão) usa o nível "xl".
const BINGO_DENSITY = {
  1: {
    tier: "xl",
    radius: 16,
    cardBorder: 2.5,
    outline: 2,
    outlineOffset: 5,
    pad: "px-6 pt-5 pb-6",
    headPad: "pb-3 mb-4",
    headBorder: 2,
    logo: "max-w-11 max-h-11",
    logoPx: 44,
    title: 18,
    sub: 11,
    badgeFont: 13,
    badgePad: "4px 10px",
    badgeBorder: 2,
    tableBorder: 2.5,
    thFont: 26,
    thPad: "8px 0",
    cellBorder: 1.2,
    cellFont: 21,
    freeFont: 11,
  },
  2: {
    tier: "lg",
    radius: 14,
    cardBorder: 2,
    outline: 1.4,
    outlineOffset: 3,
    pad: "px-7 pt-6 pb-7",
    headPad: "pb-4 mb-5",
    headBorder: 2,
    logo: "max-w-12 max-h-12",
    logoPx: 48,
    title: 23,
    sub: 12.5,
    badgeFont: 15,
    badgePad: "5px 12px",
    badgeBorder: 2,
    tableBorder: 2.2,
    thFont: 38,
    thPad: "13px 0",
    cellBorder: 1.4,
    cellFont: 32,
    freeFont: 13,
  },
  4: {
    tier: "md",
    radius: 12,
    cardBorder: 1.6,
    outline: 0,
    outlineOffset: 0,
    pad: "px-4.5 pt-4 pb-4",
    headPad: "pb-2.5 mb-3",
    headBorder: 1.6,
    logo: "max-w-9 max-h-9",
    logoPx: 36,
    title: 16.5,
    sub: 10,
    badgeFont: 12.5,
    badgePad: "3px 9px",
    badgeBorder: 1.6,
    tableBorder: 1.8,
    thFont: 25,
    thPad: "6px 0",
    cellBorder: 1.1,
    cellFont: 21,
    freeFont: 9.5,
  },
  6: {
    tier: "sm",
    radius: 10,
    cardBorder: 1.3,
    outline: 0,
    outlineOffset: 0,
    pad: "px-3 pt-2.5 pb-2.5",
    headPad: "pb-1.5 mb-2",
    headBorder: 1.3,
    logo: "max-w-6 max-h-6",
    logoPx: 24,
    title: 13.5,
    sub: 8.5,
    badgeFont: 10.5,
    badgePad: "2.5px 7px",
    badgeBorder: 1.3,
    tableBorder: 1.4,
    thFont: 17.5,
    thPad: "4px 0",
    cellBorder: 0.9,
    cellFont: 16,
    freeFont: 7.5,
  },
  9: {
    tier: "xs",
    radius: 8,
    cardBorder: 1,
    outline: 0,
    outlineOffset: 0,
    pad: "px-2.5 pt-2 pb-2",
    headPad: "pb-1 mb-1.5",
    headBorder: 1,
    logo: "max-w-5 max-h-5",
    logoPx: 20,
    title: 10.5,
    sub: 7,
    badgeFont: 8.5,
    badgePad: "2px 5px",
    badgeBorder: 1,
    tableBorder: 1.1,
    thFont: 13,
    thPad: "2.5px 0",
    cellBorder: 0.75,
    cellFont: 13.5,
    freeFont: 6.5,
  },
};

export function BingoCard({
  titulo,
  subtitulo,
  numero,
  total,
  logo,
  columns,
  watermarkStyle,
  porPagina,
  compact = false,
  numerar = true,
}) {
  // `porPagina` é a fonte da verdade; `compact` (legado) só serve de
  // fallback pra quem ainda não passa porPagina explicitamente.
  const d =
    BINGO_DENSITY[porPagina] || (compact ? BINGO_DENSITY[4] : BINGO_DENSITY[1]);
  const isCompact = d.tier !== "xl";

  return (
    <div
      className="doc-card relative w-full h-full flex flex-col overflow-hidden bg-(--tal-paper) shadow-[0_14px_34px_-12px_rgba(0,0,0,0.19),0_2px_6px_rgba(0,0,0,0.07)]"
      style={{
        borderRadius: d.radius,
        border: `${d.cardBorder}px solid var(--tal-accent)`,
        outline: d.outline ? `${d.outline}px solid var(--tal-accent)` : "none",
        outlineOffset: d.outlineOffset,
        margin: isCompact ? 0 : 5,
      }}
    >
      <WatermarkLayer style={watermarkStyle} />
      <div className={`relative z-2 flex flex-col flex-1 min-h-0 ${d.pad}`}>
        <div
          className={`flex items-center justify-between gap-2 shrink-0 ${d.headPad}`}
          style={{ borderBottom: `${d.headBorder}px solid var(--tal-accent)` }}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <LogoImg logo={logo} base={d.logoPx} />
            <div className="min-w-0">
              <h2
                className="leading-tight m-0 truncate"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontWeight: 700,
                  fontSize: d.title,
                  color: "var(--tal-accent-dark)",
                }}
              >
                {titulo}
              </h2>
              {subtitulo && (
                <p
                  className="m-0 mt-0.5 text-(--tal-ink-soft) truncate"
                  style={{ fontSize: d.sub }}
                >
                  {subtitulo}
                </p>
              )}
            </div>
          </div>
          {numerar && total > 1 && (
            <div
              className="shrink-0 font-bold rounded-md"
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: d.badgeFont,
                padding: d.badgePad,
                color: "var(--tal-stamp)",
                border: `${d.badgeBorder}px solid var(--tal-stamp)`,
                transform: "rotate(-2deg)",
              }}
            >
              Nº {numero}
            </div>
          )}
        </div>

        {/* a tabela tem altura 100% e o navegador distribui o espaço
            sobrando entre as linhas — assim a cartela sempre preenche a
            célula da grade, seja 1, 2, 4, 6 ou 9 por folha */}
        <div className="flex-1 min-h-0">
          <table
            className="w-full h-full border-collapse table-fixed"
            style={{
              border: `${d.tableBorder}px solid var(--tal-accent)`,
              borderRadius: Math.max(d.radius - 6, 3),
              overflow: "hidden",
            }}
          >
            <thead>
              <tr>
                {BINGO_LETTERS.map((letter) => (
                  <th
                    key={letter}
                    className="text-white text-center"
                    style={{
                      background: "var(--tal-accent)",
                      fontFamily: "'Cormorant Garamond', serif",
                      fontSize: d.thFont,
                      fontWeight: 700,
                      padding: d.thPad,
                      border: `${Math.max(d.cellBorder, 0.6)}px solid var(--tal-accent-dark)`,
                    }}
                  >
                    {letter}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[0, 1, 2, 3, 4].map((row) => (
                <tr key={row}>
                  {BINGO_LETTERS.map((letter) => {
                    const value = columns[letter][row];
                    const isFree = value === null || value === undefined;
                    return (
                      <td
                        key={letter}
                        className="text-center align-middle"
                        style={{
                          border: `${d.cellBorder}px solid var(--tal-accent)`,
                          background: isFree
                            ? "var(--tal-accent-light)"
                            : "#fff",
                          fontFamily: "'Space Mono', monospace",
                          fontSize: isFree ? d.freeFont : d.cellFont,
                          fontWeight: 700,
                          color: isFree
                            ? "var(--tal-accent-dark)"
                            : "var(--tal-ink)",
                          textTransform: isFree ? "uppercase" : "none",
                          letterSpacing: isFree ? "0.4px" : "normal",
                        }}
                      >
                        {isFree ? tl("Livre") : value}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================== SUPERMERCADO (PEDIDO + CAIXAS) ==============================

export function EntregaCard({ empresa, logo, rotuloTel, telefone, endereco, titulo, caixas, recebedor, linhas, rodape, numero, digits, prefix, numerar = true, watermarkStyle }) {
  const numStr = numerar ? `${prefix || ""}${pad(numero, digits)}` : "";
  const bd = "1.3px solid var(--tal-accent)";
  const rotulo = { fontSize: 9.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--tal-accent-dark)" };
  const linha = (children, extra = {}) => (
    <div className="flex items-end gap-2" style={{ borderBottom: "1px solid var(--tal-accent)", minHeight: 24, padding: "0 2px 1px", ...extra }}>{children}</div>
  );
  return (
    <div className="doc-card relative w-full max-w-160 rounded-2xl overflow-hidden bg-(--tal-paper) shadow-[0_14px_34px_-12px_rgba(0,0,0,0.19),0_2px_6px_rgba(0,0,0,0.07)]" style={{ border: "2.5px solid var(--tal-accent)", outline: "2px solid var(--tal-accent)", outlineOffset: 5, margin: 5 }}>
      <WatermarkLayer style={watermarkStyle} />
      <div className="relative z-2 px-6 pt-5 pb-4">
        <div className="flex" style={{ border: bd, borderRadius: 10, overflow: "hidden" }}>
          <div className="flex items-center gap-3 flex-1 min-w-0 px-3 py-2.5">
            <LogoImg logo={logo} base={68} />
            <div className="min-w-0 flex-1 text-center">
              {empresa && <div className="truncate font-bold text-[15px]" style={{ fontFamily: "'Cormorant Garamond', serif", color: "var(--tal-accent-dark)" }}>{empresa}</div>}
              {rotuloTel && <div className="text-[9.5px] font-bold tracking-wider uppercase" style={{ color: "var(--tal-accent-dark)" }}>{rotuloTel}</div>}
              {telefone && <div className="text-[22px] leading-none font-extrabold" style={{ color: "var(--tal-accent-dark)" }}>{telefone}</div>}
              {endereco && <div className="text-[8.5px] mt-1 text-(--tal-ink-soft) truncate">{endereco}</div>}
            </div>
          </div>
          <div className="flex flex-col items-center justify-center px-4 shrink-0 min-w-28" style={{ borderLeft: bd }}>
            <span className="text-[13px] font-bold tracking-[0.3em]" style={{ color: "var(--tal-accent-dark)" }}>{titulo}</span>
            {numerar && <span className="mt-1 font-bold text-[17px]" style={{ fontFamily: "'Space Mono', monospace", color: "var(--tal-stamp)" }}>Nº {numStr}</span>}
          </div>
        </div>

        <div className="mt-2.5 flex flex-col" style={{ border: bd, borderRadius: 10, padding: "4px 10px 6px" }}>
          {linha(<span style={rotulo}>{tl("Cliente:")}</span>)}
          {linha(<><span style={rotulo}>{tl("Endereço:")}</span><span className="flex-1" /><span style={rotulo}>{tl("Fone:")}</span><span style={{ width: "30%" }} /></>)}
          {linha(<><span style={rotulo}>{tl("Cidade:")}</span><span className="flex-1" />{caixas && <><span style={rotulo}>{tl("Qtde. de caixas:")}</span><span style={{ width: 56, height: 17, border: "1.3px solid var(--tal-accent)", borderRadius: 4, marginBottom: 2 }} /></>}</>, { borderBottom: "none" })}
        </div>

        <table className="w-full border-collapse mt-2.5 text-xs" style={{ border: bd }}>
          <thead>
            <tr>
              {[["Quant.", "11%"], [tl("Discriminação da mercadoria"), "auto"], ["P. unit.", "15%"], [tl("Preço total"), "17%"]].map(([h, w]) => (
                <th key={h} className="font-semibold text-[9.5px] uppercase tracking-wide py-1 px-1" style={{ width: w, color: "var(--tal-accent-dark)", background: "var(--tal-light)", border: "1px solid var(--tal-accent)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: linhas || 14 }).map((_, i) => (
              <tr key={i}>{[0, 1, 2, 3].map((c) => <td key={c} className="h-5" style={{ border: "1px solid var(--tal-accent)" }} />)}</tr>
            ))}
          </tbody>
        </table>

        <div className="mt-3 flex items-end gap-4" style={{ border: bd, borderRadius: 10, padding: "8px 12px" }}>
          <div className="flex-1 flex flex-col gap-3">
            <div className="text-center text-[9.5px] text-(--tal-ink-soft)" style={{ borderTop: "1px solid var(--tal-accent)", paddingTop: 2 }}>{tl("Assinatura do vendedor")}</div>
            {recebedor && <div className="text-center text-[9.5px] text-(--tal-ink-soft)" style={{ borderTop: "1px solid var(--tal-accent)", paddingTop: 2 }}>{tl("Cliente (conferiu as caixas)  ·  Data: ___/___/_____")}</div>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-extrabold text-[12px] uppercase" style={{ color: "var(--tal-accent-dark)" }}>{tl("Valor total R$")}</span>
            <span style={{ width: 96, height: 28, border: "1.5px solid var(--tal-accent)", borderRadius: 5 }} />
          </div>
        </div>
        {rodape && <div className="mt-2 text-[11px] text-(--tal-ink-soft)">{rodape}</div>}
        <ExtrasTalonario />
      </div>
    </div>
  );
}
