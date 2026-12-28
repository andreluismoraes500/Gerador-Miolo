// src/components/talonario/TalonarioPanels.jsx
//
// Formulários da barra lateral do Talonário, um por aba (Pedido,
// Receituário, Receita) mais o painel de marca d'água, compartilhado.

import NumInput from "../ui/NumInput";
import { useState, useEffect } from "react";
import { MdImage, MdCasino, MdRestartAlt, MdPalette } from "react-icons/md";
import { TAL_COLOR_PRESETS } from "../../hooks/useTalonarioBuilder";
import Faixa from "../ui/Faixa";
import { tl } from "../../i18n";

export function SectionTitle({ children }) {
  return (
    <div
      className="flex items-center gap-2 mt-6 mb-3 first:mt-0 text-[13px] font-bold uppercase tracking-wide"
      style={{
        color: "var(--tal-accent-dark)",
        fontFamily: "'Cormorant Garamond', serif",
      }}
    >
      <span
        className="w-1.5 h-4 rounded-sm inline-block"
        style={{ background: "var(--tal-accent)" }}
      />
      {children}
    </div>
  );
}

export function Label({ children, first }) {
  return (
    <label
      className={`block text-[12px] font-semibold text-(--tal-ink-soft) ${first ? "mt-0" : "mt-3"} mb-1`}
    >
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-lg px-2.5 py-2 text-[13.5px] text-[var(--tal-ink)] bg-[#fbfbfa] border-[1.5px] border-[#dfe3e1] focus:outline-none focus:bg-white transition-colors focus:border-[var(--tal-accent)]";

export function TextInput(props) {
  return <input type="text" {...props} className={inputCls} />;
}
export function NumberInput(props) {
  return <NumInput {...props} className={inputCls} />;
}
export function TextArea(props) {
  return <textarea {...props} className={`${inputCls} min-h-14 resize-y`} />;
}
export function Select({ children, ...props }) {
  return (
    <select {...props} className={inputCls}>
      {children}
    </select>
  );
}

export function UploadBox({ label, hint, thumb, onFile, inputId }) {
  return (
    <div
      className="flex items-center gap-2.5 rounded-lg p-2.5 mt-1 cursor-pointer bg-[#fafbfa] border-[1.5px] border-dashed border-[#cfd6d4] hover:border-(--tal-accent) hover:bg-(--tal-accent-light) transition-colors"
      onClick={() => document.getElementById(inputId)?.click()}
    >
      <div className="w-11 h-11 rounded-lg bg-white border border-[#e2e6e4] flex items-center justify-center overflow-hidden shrink-0">
        {thumb ? (
          <img src={thumb} alt="" className="w-full h-full object-contain" />
        ) : (
          <MdImage className="text-(--tal-ink-soft)" />
        )}
      </div>
      <div className="text-[12.5px] text-(--tal-ink-soft)">
        <b className="block text-[13px] text-(--tal-ink)">{label}</b>
        {hint}
      </div>
      <input
        id={inputId}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
    </div>
  );
}

export function CheckRow({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 py-1.5 text-[13px] text-(--tal-ink)">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 accent-(--tal-accent)"
      />
      {label}
    </label>
  );
}

export function CountBadge({ children }) {
  return (
    <div
      className="inline-flex items-center gap-1.5 font-bold text-[12.5px] rounded-full px-2.5 py-1 mt-1.5"
      style={{
        background: "var(--tal-accent-light)",
        color: "var(--tal-accent-dark)",
      }}
    >
      {children}
    </div>
  );
}

// ---------------- Pedido ----------------

export function PedidoPanel({ pedido, setField, toggleCampo, range }) {
  return (
    <div>
      <SectionTitle>{tl("Identidade")}</SectionTitle>
      <Label first>{tl("Nome da empresa / loja")}</Label>
      <TextInput
        placeholder={tl("Ex: Papelaria Estrela")}
        value={pedido.empresa}
        onChange={(e) => setField("empresa", e.target.value)}
      />
      <Label>{tl("Slogan (opcional)")}</Label>
      <TextInput
        placeholder={tl("Ex: Tudo para seu negócio")}
        value={pedido.slogan}
        onChange={(e) => setField("slogan", e.target.value)}
      />

      <SectionTitle>{tl("Numeração automática")}</SectionTitle>
      <CheckRow
        label={tl("Numerar os pedidos")}
        checked={pedido.numerar}
        onChange={(e) => setField("numerar", e.target.checked)}
      />
      {pedido.numerar && (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label first>{tl("Do número")}</Label>
              <NumberInput
                min={1}
                value={pedido.numStart}
                onChange={(e) => setField("numStart", e.target.value)}
              />
            </div>
            <div>
              <Label first>{tl("Até o número")}</Label>
              <NumberInput
                min={1}
                value={pedido.numEnd}
                onChange={(e) => setField("numEnd", e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label>{tl("Prefixo (opcional)")}</Label>
              <TextInput
                placeholder={tl("Ex: PV-")}
                value={pedido.prefix}
                onChange={(e) => setField("prefix", e.target.value)}
              />
            </div>
            <div>
              <Label>{tl("Zeros à esquerda")}</Label>
              <Select
                value={pedido.digits}
                onChange={(e) => setField("digits", Number(e.target.value))}
              >
                <option value={0}>{tl("Sem zeros (1, 2, 3…)")}</option>
                <option value={3}>{tl("3 dígitos (001)")}</option>
                <option value={4}>{tl("4 dígitos (0001)")}</option>
                <option value={5}>{tl("5 dígitos (00001)")}</option>
                <option value={6}>{tl("6 dígitos (000001)")}</option>
                <option value={7}>{tl("7 dígitos (0000001)")}</option>
                <option value={8}>{tl("8 dígitos (00000001)")}</option>
              </Select>
            </div>
          </div>
          <CountBadge>{tl(range.total > 1 ? "{0} páginas serão geradas" : "{0} página será gerada", { 0: range.total })}</CountBadge>
        </>
      )}

      <SectionTitle>{tl("Campos do cabeçalho")}</SectionTitle>
      <div className="grid grid-cols-2 gap-x-2.5">
        <CheckRow
          label={tl("Nome / Razão Social")}
          checked={pedido.campos.nome}
          onChange={() => toggleCampo("nome")}
        />
        <CheckRow
          label={tl("Endereço")}
          checked={pedido.campos.endereco}
          onChange={() => toggleCampo("endereco")}
        />
        <CheckRow
          label={tl("Telefone")}
          checked={pedido.campos.tel}
          onChange={() => toggleCampo("tel")}
        />
        <CheckRow
          label={tl("Município / UF / CEP")}
          checked={pedido.campos.municipio}
          onChange={() => toggleCampo("municipio")}
        />
        <CheckRow
          label={tl("CNPJ / CPF")}
          checked={pedido.campos.cnpj}
          onChange={() => toggleCampo("cnpj")}
        />
        <CheckRow
          label={tl("Insc. Estadual")}
          checked={pedido.campos.insc}
          onChange={() => toggleCampo("insc")}
        />
        <CheckRow
          label={tl("E-mail")}
          checked={pedido.campos.email}
          onChange={() => toggleCampo("email")}
        />
      </div>

      <SectionTitle>{tl("Tabela de itens")}</SectionTitle>
      <Label first>{tl("Linhas em branco na tabela")}</Label>
      <NumberInput
        min={4}
        max={60}
        value={pedido.linhas}
        onChange={(e) => setField("linhas", Number(e.target.value) || 12)}
      />
      <Label>{tl("Texto de rodapé (opcional)")}</Label>
      <TextInput
        placeholder={tl("Ex: Válido por 7 dias")}
        value={pedido.rodape}
        onChange={(e) => setField("rodape", e.target.value)}
      />
    </div>
  );
}

// ---------------- Ordem de Serviço ----------------

export function OrdemServicoPanel({ ordemServico, setField, range }) {
  return (
    <div>
      <SectionTitle>{tl("Identidade")}</SectionTitle>
      <Label first>{tl("Nome da oficina / assistência técnica")}</Label>
      <TextInput
        placeholder={tl("Ex: Assistência TechFix")}
        value={ordemServico.empresa}
        onChange={(e) => setField("empresa", e.target.value)}
      />
      <Label>{tl("Slogan (opcional)")}</Label>
      <TextInput
        placeholder={tl("Ex: Conserto rápido e garantido")}
        value={ordemServico.slogan}
        onChange={(e) => setField("slogan", e.target.value)}
      />

      <SectionTitle>{tl("Numeração automática")}</SectionTitle>
      <CheckRow
        label={tl("Numerar as ordens de serviço")}
        checked={ordemServico.numerar}
        onChange={(e) => setField("numerar", e.target.checked)}
      />
      {ordemServico.numerar && (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label first>{tl("Do número")}</Label>
              <NumberInput
                min={1}
                value={ordemServico.numStart}
                onChange={(e) => setField("numStart", e.target.value)}
              />
            </div>
            <div>
              <Label first>{tl("Até o número")}</Label>
              <NumberInput
                min={1}
                value={ordemServico.numEnd}
                onChange={(e) => setField("numEnd", e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label>{tl("Prefixo (opcional)")}</Label>
              <TextInput
                placeholder={tl("Ex: OS-")}
                value={ordemServico.prefix}
                onChange={(e) => setField("prefix", e.target.value)}
              />
            </div>
            <div>
              <Label>{tl("Zeros à esquerda")}</Label>
              <Select
                value={ordemServico.digits}
                onChange={(e) => setField("digits", Number(e.target.value))}
              >
                <option value={0}>{tl("Sem zeros (1, 2, 3…)")}</option>
                <option value={3}>{tl("3 dígitos (001)")}</option>
                <option value={4}>{tl("4 dígitos (0001)")}</option>
                <option value={5}>{tl("5 dígitos (00001)")}</option>
                <option value={6}>{tl("6 dígitos (000001)")}</option>
                <option value={7}>{tl("7 dígitos (0000001)")}</option>
                <option value={8}>{tl("8 dígitos (00000001)")}</option>
              </Select>
            </div>
          </div>
          <CountBadge>{tl(range.total > 1 ? "{0} ordens de serviço serão geradas" : "{0} ordem de serviço será gerada", { 0: range.total })}</CountBadge>
        </>
      )}

      <SectionTitle>{tl("Condições")}</SectionTitle>
      <Label first>{tl("Contato (lado direito do cabeçalho — uma linha por linha)")}</Label>
      <textarea
        rows={3}
        placeholder={tl("Ex: Jaime Castro - Responsável\nFone: (12) 3456-7890\nAceitamos todos os cartões")}
        value={ordemServico.contato}
        onChange={(e) => setField("contato", e.target.value)}
        className="w-full border border-[#D8CBA8] rounded-lg px-2.5 py-2 text-xs bg-[#FBF8F1] text-[#24344D]"
      />
      <Label>{tl("Linhas da tabela (produtos/serviços)")}</Label>
      <NumInput
        className="w-full border border-[#D8CBA8] rounded-lg px-2.5 py-2 text-xs bg-[#FBF8F1] text-[#24344D]"
        min={1}
        max={30}
        value={ordemServico.linhas ?? 10}
        onChange={(e) => setField("linhas", Math.min(30, Math.max(1, Number(e.target.value) || 10)))}
      />
      <Label>{tl("Garantia do serviço (opcional)")}</Label>
      <TextInput
        placeholder={tl("Ex: 90 dias")}
        value={ordemServico.garantia}
        onChange={(e) => setField("garantia", e.target.value)}
      />
      <Label>{tl("Texto de rodapé (opcional)")}</Label>
      <TextInput
        placeholder={tl("Ex: Peças substituídas ficam com a assistência")}
        value={ordemServico.rodape}
        onChange={(e) => setField("rodape", e.target.value)}
      />
    </div>
  );
}

// ---------------- Recibo de Pagamento ----------------

export function ReciboPanel({ recibo, setField, range }) {
  return (
    <div>
      <SectionTitle>{tl("Identidade")}</SectionTitle>
      <Label first>{tl("Nome / empresa")}</Label>
      <TextInput
        placeholder={tl("Ex: João Silva - Serviços Gerais")}
        value={recibo.empresa}
        onChange={(e) => setField("empresa", e.target.value)}
      />
      <Label>{tl("Slogan (opcional)")}</Label>
      <TextInput
        value={recibo.slogan}
        onChange={(e) => setField("slogan", e.target.value)}
      />

      <SectionTitle>{tl("Numeração automática")}</SectionTitle>
      <CheckRow
        label={tl("Numerar os recibos")}
        checked={recibo.numerar}
        onChange={(e) => setField("numerar", e.target.checked)}
      />
      {recibo.numerar && (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label first>{tl("Do número")}</Label>
              <NumberInput
                min={1}
                value={recibo.numStart}
                onChange={(e) => setField("numStart", e.target.value)}
              />
            </div>
            <div>
              <Label first>{tl("Até o número")}</Label>
              <NumberInput
                min={1}
                value={recibo.numEnd}
                onChange={(e) => setField("numEnd", e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label>{tl("Prefixo (opcional)")}</Label>
              <TextInput
                placeholder={tl("Ex: REC-")}
                value={recibo.prefix}
                onChange={(e) => setField("prefix", e.target.value)}
              />
            </div>
            <div>
              <Label>{tl("Zeros à esquerda")}</Label>
              <Select
                value={recibo.digits}
                onChange={(e) => setField("digits", Number(e.target.value))}
              >
                <option value={0}>{tl("Sem zeros (1, 2, 3…)")}</option>
                <option value={3}>{tl("3 dígitos (001)")}</option>
                <option value={4}>{tl("4 dígitos (0001)")}</option>
                <option value={5}>{tl("5 dígitos (00001)")}</option>
                <option value={6}>{tl("6 dígitos (000001)")}</option>
                <option value={7}>{tl("7 dígitos (0000001)")}</option>
                <option value={8}>{tl("8 dígitos (00000001)")}</option>
              </Select>
            </div>
          </div>
          <CountBadge>{tl(range.total > 1 ? "{0} recibos serão gerados" : "{0} recibo será gerado", { 0: range.total })}</CountBadge>
        </>
      )}

      <SectionTitle>{tl("Conteúdo")}</SectionTitle>
      <Label first>{tl("Texto padrão de \"Referente a\" (opcional)")}</Label>
      <TextInput
        placeholder={tl("Ex: Prestação de serviço")}
        value={recibo.referenteA}
        onChange={(e) => setField("referenteA", e.target.value)}
      />
      <Label>{tl("Texto de rodapé (opcional)")}</Label>
      <TextInput
        value={recibo.rodape}
        onChange={(e) => setField("rodape", e.target.value)}
      />
    </div>
  );
}

// ---------------- Comandas ----------------

export function ComandaPanel({ comanda, setField, range }) {
  return (
    <div>
      <SectionTitle>{tl("Identidade")}</SectionTitle>
      <Label first>{tl("Nome do estabelecimento")}</Label>
      <TextInput
        placeholder={tl("Ex: Restaurante Sabor & Arte")}
        value={comanda.empresa}
        onChange={(e) => setField("empresa", e.target.value)}
      />
      <Label>{tl("Slogan (opcional)")}</Label>
      <TextInput
        value={comanda.slogan}
        onChange={(e) => setField("slogan", e.target.value)}
      />

      <SectionTitle>{tl("Numeração automática")}</SectionTitle>
      <CheckRow
        label={tl("Numerar as comandas")}
        checked={comanda.numerar}
        onChange={(e) => setField("numerar", e.target.checked)}
      />
      {comanda.numerar && (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label first>{tl("Do número")}</Label>
              <NumberInput
                min={1}
                value={comanda.numStart}
                onChange={(e) => setField("numStart", e.target.value)}
              />
            </div>
            <div>
              <Label first>{tl("Até o número")}</Label>
              <NumberInput
                min={1}
                value={comanda.numEnd}
                onChange={(e) => setField("numEnd", e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label>{tl("Prefixo (opcional)")}</Label>
              <TextInput
                value={comanda.prefix}
                onChange={(e) => setField("prefix", e.target.value)}
              />
            </div>
            <div>
              <Label>{tl("Zeros à esquerda")}</Label>
              <Select
                value={comanda.digits}
                onChange={(e) => setField("digits", Number(e.target.value))}
              >
                <option value={0}>{tl("Sem zeros (1, 2, 3…)")}</option>
                <option value={3}>{tl("3 dígitos (001)")}</option>
                <option value={4}>{tl("4 dígitos (0001)")}</option>
                <option value={5}>{tl("5 dígitos (00001)")}</option>
                <option value={6}>{tl("6 dígitos (000001)")}</option>
                <option value={7}>{tl("7 dígitos (0000001)")}</option>
                <option value={8}>{tl("8 dígitos (00000001)")}</option>
              </Select>
            </div>
          </div>
          <CountBadge>{tl(range.total > 1 ? "{0} comandas serão geradas" : "{0} comanda será gerada", { 0: range.total })}</CountBadge>
        </>
      )}

      <SectionTitle>{tl("Layout")}</SectionTitle>
      <Label first>{tl("Linhas de itens")}</Label>
      <NumberInput
        min={4}
        max={60}
        value={comanda.linhas}
        onChange={(e) => setField("linhas", Number(e.target.value) || 10)}
      />
      <Label>{tl("Texto de rodapé (opcional)")}</Label>
      <TextInput
        value={comanda.rodape}
        onChange={(e) => setField("rodape", e.target.value)}
      />
    </div>
  );
}

// ---------------- Reserva / Agendamento ----------------

export function ReservaPanel({ reserva, setField, range }) {
  return (
    <div>
      <SectionTitle>{tl("Identidade")}</SectionTitle>
      <Label first>{tl("Nome do negócio")}</Label>
      <TextInput
        placeholder={tl("Ex: Studio Bela Hair")}
        value={reserva.empresa}
        onChange={(e) => setField("empresa", e.target.value)}
      />
      <Label>{tl("Slogan (opcional)")}</Label>
      <TextInput
        value={reserva.slogan}
        onChange={(e) => setField("slogan", e.target.value)}
      />

      <SectionTitle>{tl("Numeração automática")}</SectionTitle>
      <CheckRow
        label={tl("Numerar as fichas de reserva")}
        checked={reserva.numerar}
        onChange={(e) => setField("numerar", e.target.checked)}
      />
      {reserva.numerar && (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label first>{tl("Do número")}</Label>
              <NumberInput
                min={1}
                value={reserva.numStart}
                onChange={(e) => setField("numStart", e.target.value)}
              />
            </div>
            <div>
              <Label first>{tl("Até o número")}</Label>
              <NumberInput
                min={1}
                value={reserva.numEnd}
                onChange={(e) => setField("numEnd", e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label>{tl("Prefixo (opcional)")}</Label>
              <TextInput
                value={reserva.prefix}
                onChange={(e) => setField("prefix", e.target.value)}
              />
            </div>
            <div>
              <Label>{tl("Zeros à esquerda")}</Label>
              <Select
                value={reserva.digits}
                onChange={(e) => setField("digits", Number(e.target.value))}
              >
                <option value={0}>{tl("Sem zeros (1, 2, 3…)")}</option>
                <option value={3}>{tl("3 dígitos (001)")}</option>
                <option value={4}>{tl("4 dígitos (0001)")}</option>
                <option value={5}>{tl("5 dígitos (00001)")}</option>
                <option value={6}>{tl("6 dígitos (000001)")}</option>
                <option value={7}>{tl("7 dígitos (0000001)")}</option>
                <option value={8}>{tl("8 dígitos (00000001)")}</option>
              </Select>
            </div>
          </div>
          <CountBadge>{tl(range.total > 1 ? "{0} fichas de reserva serão geradas" : "{0} ficha de reserva será gerada", { 0: range.total })}</CountBadge>
        </>
      )}

      <SectionTitle>{tl("Condições")}</SectionTitle>
      <Label first>{tl("Política de cancelamento (opcional)")}</Label>
      <TextInput
        placeholder={tl("Ex: cancelamento com 24h de antecedência")}
        value={reserva.politica}
        onChange={(e) => setField("politica", e.target.value)}
      />
      <Label>{tl("Texto de rodapé (opcional)")}</Label>
      <TextInput
        value={reserva.rodape}
        onChange={(e) => setField("rodape", e.target.value)}
      />
    </div>
  );
}

// ---------------- Vale-Presente / Voucher ----------------

export function ValePresentePanel({ valePresente, setField, range }) {
  return (
    <div>
      <SectionTitle>{tl("Identidade")}</SectionTitle>
      <Label first>{tl("Nome da loja / negócio")}</Label>
      <TextInput
        placeholder={tl("Ex: Boutique Flor de Lis")}
        value={valePresente.empresa}
        onChange={(e) => setField("empresa", e.target.value)}
      />
      <Label>{tl("Slogan (opcional)")}</Label>
      <TextInput
        value={valePresente.slogan}
        onChange={(e) => setField("slogan", e.target.value)}
      />

      <SectionTitle>{tl("Numeração automática (código do vale)")}</SectionTitle>
      <CheckRow
        label={tl("Numerar os vales-presente")}
        checked={valePresente.numerar}
        onChange={(e) => setField("numerar", e.target.checked)}
      />
      {valePresente.numerar && (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label first>{tl("Do número")}</Label>
              <NumberInput
                min={1}
                value={valePresente.numStart}
                onChange={(e) => setField("numStart", e.target.value)}
              />
            </div>
            <div>
              <Label first>{tl("Até o número")}</Label>
              <NumberInput
                min={1}
                value={valePresente.numEnd}
                onChange={(e) => setField("numEnd", e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label>{tl("Prefixo (opcional)")}</Label>
              <TextInput
                placeholder={tl("Ex: VP-")}
                value={valePresente.prefix}
                onChange={(e) => setField("prefix", e.target.value)}
              />
            </div>
            <div>
              <Label>{tl("Zeros à esquerda")}</Label>
              <Select
                value={valePresente.digits}
                onChange={(e) => setField("digits", Number(e.target.value))}
              >
                <option value={0}>{tl("Sem zeros (1, 2, 3…)")}</option>
                <option value={4}>{tl("4 dígitos (0001)")}</option>
                <option value={5}>{tl("5 dígitos (00001)")}</option>
                <option value={6}>{tl("6 dígitos (000001)")}</option>
                <option value={7}>{tl("7 dígitos (0000001)")}</option>
                <option value={8}>{tl("8 dígitos (00000001)")}</option>
              </Select>
            </div>
          </div>
          <CountBadge>{tl(range.total > 1 ? "{0} vales-presente serão gerados" : "{0} vale-presente será gerado", { 0: range.total })}</CountBadge>
        </>
      )}

      <SectionTitle>{tl("Conteúdo")}</SectionTitle>
      <Label first>{tl("Validade (opcional)")}</Label>
      <TextInput
        placeholder={tl("Ex: 90 dias após a emissão")}
        value={valePresente.validade}
        onChange={(e) => setField("validade", e.target.value)}
      />
      <Label>{tl("Mensagem padrão (opcional)")}</Label>
      <TextInput
        placeholder={tl("Ex: Feliz aniversário!")}
        value={valePresente.mensagemPadrao}
        onChange={(e) => setField("mensagemPadrao", e.target.value)}
      />
    </div>
  );
}

// ---------------- Receituário ----------------

export function ReceituarioPanel({ receituario, setField, range }) {
  return (
    <div>
      <SectionTitle>{tl("Identidade da clínica")}</SectionTitle>
      <Label first>{tl("Nome da clínica / consultório")}</Label>
      <TextInput
        placeholder={tl("Ex: Clínica Vida Plena")}
        value={receituario.clinica}
        onChange={(e) => setField("clinica", e.target.value)}
      />
      <Label>{tl("Profissional responsável")}</Label>
      <TextInput
        placeholder={tl("Ex: Dr. João Pereira")}
        value={receituario.profissional}
        onChange={(e) => setField("profissional", e.target.value)}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <Label first>{tl("Registro (CRM/CRO...)")}</Label>
          <TextInput
            placeholder={tl("CRM 12345")}
            value={receituario.registro}
            onChange={(e) => setField("registro", e.target.value)}
          />
        </div>
        <div>
          <Label first>{tl("Especialidade")}</Label>
          <TextInput
            placeholder={tl("Clínico geral")}
            value={receituario.especialidade}
            onChange={(e) => setField("especialidade", e.target.value)}
          />
        </div>
      </div>
      <Label>{tl("Endereço")}</Label>
      <TextInput
        placeholder={tl("Rua, número, bairro, cidade")}
        value={receituario.endereco}
        onChange={(e) => setField("endereco", e.target.value)}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <Label first>{tl("Telefone")}</Label>
          <TextInput
            value={receituario.telefone}
            onChange={(e) => setField("telefone", e.target.value)}
          />
        </div>
        <div>
          <Label first>{tl("E-mail")}</Label>
          <TextInput
            value={receituario.email}
            onChange={(e) => setField("email", e.target.value)}
          />
        </div>
      </div>

      <SectionTitle>{tl("Conteúdo da via")}</SectionTitle>
      <Label first>{tl("Linhas para prescrição")}</Label>
      <NumberInput
        min={4}
        max={40}
        value={receituario.linhas}
        onChange={(e) => setField("linhas", Number(e.target.value) || 9)}
      />

      <SectionTitle>{tl("Numeração (talonário controlado)")}</SectionTitle>
      <CheckRow
        label={tl("Numerar as vias")}
        checked={receituario.numerar}
        onChange={(e) => setField("numerar", e.target.checked)}
      />
      {receituario.numerar && (
        <div className="mt-1">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <Label first>{tl("Do número")}</Label>
              <NumberInput
                min={1}
                value={receituario.numStart}
                onChange={(e) => setField("numStart", e.target.value)}
              />
            </div>
            <div>
              <Label first>{tl("Até o número")}</Label>
              <NumberInput
                min={1}
                value={receituario.numEnd}
                onChange={(e) => setField("numEnd", e.target.value)}
              />
            </div>
          </div>
          <CountBadge>{tl(range.total > 1 ? "{0} vias serão geradas" : "{0} via será gerada", { 0: range.total })}</CountBadge>
        </div>
      )}
    </div>
  );
}

// ---------------- Receita ----------------
// O cartão em si é só pauta em branco (com marcações) para escrever à mão
// — aqui só configuramos o cabeçalho e a quantidade de linhas de cada
// seção, sem listas estruturadas de ingrediente/passo.

export function ReceitaPanel({ receita, setField }) {
  return (
    <div>
      <SectionTitle>{tl("Sobre o prato")}</SectionTitle>
      <Label first>{tl("Nome da receita")}</Label>
      <TextInput
        placeholder={tl("Ex: Bolo de Cenoura com Cobertura")}
        value={receita.titulo}
        onChange={(e) => setField("titulo", e.target.value)}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <Label first>{tl("Categoria")}</Label>
          <TextInput
            placeholder={tl("Sobremesa")}
            value={receita.categoria}
            onChange={(e) => setField("categoria", e.target.value)}
          />
        </div>
        <div>
          <Label first>{tl("Dificuldade")}</Label>
          <Select
            value={receita.dificuldade}
            onChange={(e) => setField("dificuldade", e.target.value)}
          >
            <option>{tl("Fácil")}</option>
            <option>{tl("Média")}</option>
            <option>{tl("Difícil")}</option>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        <div>
          <Label first>{tl("Porções")}</Label>
          <TextInput
            placeholder="8"
            value={receita.porcoes}
            onChange={(e) => setField("porcoes", e.target.value)}
          />
        </div>
        <div>
          <Label first>{tl("Preparo")}</Label>
          <TextInput
            placeholder={tl("20 min")}
            value={receita.tempoPreparo}
            onChange={(e) => setField("tempoPreparo", e.target.value)}
          />
        </div>
        <div>
          <Label first>{tl("Cocção")}</Label>
          <TextInput
            placeholder={tl("40 min")}
            value={receita.tempoCoccao}
            onChange={(e) => setField("tempoCoccao", e.target.value)}
          />
        </div>
      </div>

      <Label>{tl("Assinatura / marca do autor")}</Label>
      <TextInput
        placeholder={tl("Ex: Receitas da Vovó Alice")}
        value={receita.autor}
        onChange={(e) => setField("autor", e.target.value)}
      />

      <SectionTitle>{tl("Pautas do talão")}</SectionTitle>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <Label first>{tl("Linhas p/ ingredientes")}</Label>
          <NumberInput
            min={3}
            max={30}
            value={receita.linhasIngredientes}
            onChange={(e) =>
              setField("linhasIngredientes", Number(e.target.value) || 6)
            }
          />
        </div>
        <div>
          <Label first>{tl("Linhas p/ modo de preparo")}</Label>
          <NumberInput
            min={4}
            max={50}
            value={receita.linhasPreparo}
            onChange={(e) =>
              setField("linhasPreparo", Number(e.target.value) || 11)
            }
          />
        </div>
      </div>
    </div>
  );
}

// ---------------- Bingo ----------------

export function BingoPanel({ bingo, setField, qty, onRegenerate }) {
  return (
    <div>
      <SectionTitle>{tl("Identidade do evento")}</SectionTitle>
      <Label first>{tl("Título")}</Label>
      <TextInput
        placeholder={tl("Ex: Bingo Beneficente")}
        value={bingo.titulo}
        onChange={(e) => setField("titulo", e.target.value)}
      />
      <Label>{tl("Subtítulo (opcional)")}</Label>
      <TextInput
        placeholder={tl("Ex: Sábado, 20h — Salão Paroquial")}
        value={bingo.subtitulo}
        onChange={(e) => setField("subtitulo", e.target.value)}
      />

      <SectionTitle>{tl("Cartelas")}</SectionTitle>
      <CheckRow
        label={tl("Numerar as cartelas")}
        checked={bingo.numerar}
        onChange={(e) => setField("numerar", e.target.checked)}
      />

      <Label first>{tl("Quantidade de cartelas")}</Label>
      <NumberInput
        min={1}
        max={300}
        value={bingo.quantidade}
        onChange={(e) => setField("quantidade", e.target.value)}
      />
      <CountBadge>{tl("{0} cartela{1} — números sorteados automaticamente", { 0: qty, 1: qty > 1 ? "s" : "" })}</CountBadge>

      <Label>{tl("Cartelas por folha impressa")}</Label>
      <Select
        value={bingo.porPagina}
        onChange={(e) => setField("porPagina", Number(e.target.value))}
      >
        <option value={1}>{tl("1 (uma cartela grande por folha)")}</option>
        <option value={2}>{tl("2 (lado a lado)")}</option>
        <option value={4}>{tl("4 (grade 2×2, recomendado)")}</option>
        <option value={6}>{tl("6 (grade 2×3, compacta)")}</option>
        <option value={9}>{tl("9 (grade 3×3, máximo por folha)")}</option>
      </Select>

      <div className="mt-3">
        <CheckRow
          label={tl("Espaço livre no centro (coluna N)")}
          checked={bingo.freeSpace}
          onChange={(e) => setField("freeSpace", e.target.checked)}
        />
      </div>

      <button
        onClick={onRegenerate}
        className="w-full flex items-center justify-center gap-2 rounded-lg py-2.5 mt-3 text-[13px] font-semibold transition-colors"
        style={{
          background: "var(--tal-accent-light)",
          color: "var(--tal-accent-dark)",
        }}
      >
        <MdCasino className="w-4 h-4" />{tl("Sortear novos números")}</button>
      <p className="text-[11px] text-(--tal-ink-soft) mt-2 leading-relaxed">{tl("Cada cartela segue o bingo tradicional de 75 bolas: coluna B (1–15), I (16–30), N (31–45), G (46–60) e O (61–75), sem números repetidos dentro da mesma cartela.")}</p>
    </div>
  );
}

// ---------------- Cor do talão ----------------
// Configuração de cor aplicada ao documento da aba ativa (Pedido,
// Receituário, Receita ou Bingo). A pessoa escolhe uma cor-base e as
// variações (título, badges, sombra do botão) se ajustam automaticamente.

export function ColorPanel({ activeTab, tabLabel, color, onChange, onReset }) {
  // Buffer local do campo de texto: o valor "oficial" (color) só é
  // atualizado quando o texto digitado for um hex válido, então digitar
  // "#" ou os primeiros dígitos não trava o campo nem volta pra cor antiga.
  const [text, setText] = useState(color);
  useEffect(() => setText(color), [color, activeTab]);

  const handleTextChange = (e) => {
    const v = e.target.value;
    setText(v);
    if (/^#[0-9a-fA-F]{6}$/.test(v)) onChange(v);
  };

  return (
    <div>
      <SectionTitle>{tl("Cor do {0}", { 0: tabLabel || "talão" })}</SectionTitle>
      <div className="flex items-center gap-2.5">
        <label
          className="relative w-10 h-10 rounded-lg border-[1.5px] border-[#dfe3e1] overflow-hidden shrink-0 cursor-pointer"
          style={{ background: color }}
        >
          <input
            type="color"
            value={color}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </label>
        <TextInput
          value={text}
          onChange={handleTextChange}
          className="flex-1"
        />
        <button
          type="button"
          onClick={onReset}
          title={tl("Restaurar cor padrão")}
          className="w-9 h-9 shrink-0 flex items-center justify-center rounded-lg border-[1.5px] border-[#dfe3e1] text-(--tal-ink-soft) hover:text-(--tal-accent-dark) hover:border-(--tal-accent) transition-colors"
        >
          <MdRestartAlt className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-2.5">
        {TAL_COLOR_PRESETS.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => onChange(hex)}
            title={hex}
            className="w-6 h-6 rounded-full border border-black/10 transition-transform hover:scale-110"
            style={{
              background: hex,
              outline:
                color?.toLowerCase() === hex
                  ? "2px solid var(--tal-accent-dark)"
                  : "none",
              outlineOffset: "2px",
            }}
          />
        ))}
      </div>
      <p className="text-[11px] text-(--tal-ink-soft) mt-2 leading-relaxed flex items-start gap-1">
        <MdPalette className="w-3.5 h-3.5 shrink-0 mt-0.5" />{tl("Essa cor é só desta aba ({0}) — cada tipo de talão guarda a própria cor.", { 0: tabLabel })}</p>
    </div>
  );
}

// ---------------- Marca d'água ----------------

export function WatermarkPanel({ watermark, setField, activeTab, hasLogo }) {
  return (
    <div>
      <SectionTitle>{tl("Marca d'água")}</SectionTitle>
      <CheckRow
        label={tl("Ativar marca d'água")}
        checked={watermark.on}
        onChange={(e) => setField("on", e.target.checked)}
      />
      {watermark.on && (
        <div className="mt-1">
          <div className="flex bg-[#f0f2f1] rounded-lg p-1 gap-1 mb-2">
            <button
              onClick={() => setField("type", "text")}
              className="flex-1 rounded-md py-1.5 text-[12.5px] font-semibold"
              style={
                watermark.type === "text"
                  ? {
                      background: "#fff",
                      color: "var(--tal-accent-dark)",
                      boxShadow: "0 1px 4px #0002",
                    }
                  : { color: "var(--tal-ink-soft)" }
              }
            >{tl("Texto")}</button>
            <button
              onClick={() => setField("type", "logo")}
              disabled={!hasLogo}
              className="flex-1 rounded-md py-1.5 text-[12.5px] font-semibold disabled:opacity-40"
              style={
                watermark.type === "logo"
                  ? {
                      background: "#fff",
                      color: "var(--tal-accent-dark)",
                      boxShadow: "0 1px 4px #0002",
                    }
                  : { color: "var(--tal-ink-soft)" }
              }
            >{tl("Usar logo")}</button>
          </div>
          {watermark.type === "text" && (
            <TextInput
              placeholder={tl("Ex: AMOSTRA")}
              value={watermark.text}
              onChange={(e) => setField("text", e.target.value)}
            />
          )}
          <Faixa rotulo={tl("Opacidade")} valor={watermark.opacity} min={4} max={35} un="%" onChange={(v) => setField("opacity", v)} />
          <Faixa rotulo={tl("Tamanho")} valor={watermark.size} min={120} max={420} onChange={(v) => setField("size", v)} />
        </div>
      )}
    </div>
  );
}

// ---------------- Supermercado: pedido com caixas ----------------

export function EntregaPanel({ entrega, setField, range }) {
  return (
    <div>
      <SectionTitle>{tl("Cabeçalho")}</SectionTitle>
      <Label first>{tl("Nome do estabelecimento")}</Label>
      <TextInput placeholder={tl("Ex: Mercado Bom Preço")} value={entrega.empresa} onChange={(e) => setField("empresa", e.target.value)} />
      <Label>{tl("Texto acima do telefone (opcional)")}</Label>
      <TextInput value={entrega.rotuloTel} onChange={(e) => setField("rotuloTel", e.target.value)} />
      <Label>{tl("Telefone / WhatsApp do mercado")}</Label>
      <TextInput placeholder="(00) 0000-0000" value={entrega.telefone} onChange={(e) => setField("telefone", e.target.value)} />
      <Label>{tl("Endereço do mercado (linha pequena)")}</Label>
      <TextInput value={entrega.endereco} onChange={(e) => setField("endereco", e.target.value)} />
      <Label>{tl("Título do canto direito")}</Label>
      <TextInput value={entrega.titulo} onChange={(e) => setField("titulo", e.target.value)} />

      <SectionTitle>{tl("Campos do pedido")}</SectionTitle>
      <CheckRow label={tl("Quantidade de caixas que vão com o cliente")} checked={entrega.caixas} onChange={(e) => setField("caixas", e.target.checked)} />
      <CheckRow label={tl("Linha de conferência do cliente (assinatura e data)")} checked={entrega.recebedor} onChange={(e) => setField("recebedor", e.target.checked)} />

      <SectionTitle>{tl("Numeração automática")}</SectionTitle>
      <CheckRow label={tl("Numerar os pedidos")} checked={entrega.numerar} onChange={(e) => setField("numerar", e.target.checked)} />
      {entrega.numerar && (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <div><Label first>{tl("Do número")}</Label><NumberInput min={1} value={entrega.numStart} onChange={(e) => setField("numStart", e.target.value)} /></div>
            <div><Label first>{tl("Até o número")}</Label><NumberInput min={1} value={entrega.numEnd} onChange={(e) => setField("numEnd", e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div><Label>{tl("Prefixo (opcional)")}</Label><TextInput value={entrega.prefix} onChange={(e) => setField("prefix", e.target.value)} /></div>
            <div>
              <Label>{tl("Zeros à esquerda")}</Label>
              <Select value={entrega.digits} onChange={(e) => setField("digits", Number(e.target.value))}>
                <option value={0}>{tl("Sem zeros (1, 2, 3…)")}</option>
                <option value={3}>{tl("3 dígitos (001)")}</option>
                <option value={4}>{tl("4 dígitos (0001)")}</option>
                <option value={5}>{tl("5 dígitos (00001)")}</option>
                <option value={6}>{tl("6 dígitos (000001)")}</option>
                <option value={7}>{tl("7 dígitos (0000001)")}</option>
                <option value={8}>{tl("8 dígitos (00000001)")}</option>
              </Select>
            </div>
          </div>
          <CountBadge>{tl(range.total > 1 ? "{0} pedidos serão gerados" : "{0} pedido será gerado", { 0: range.total })}</CountBadge>
        </>
      )}

      <SectionTitle>{tl("Layout")}</SectionTitle>
      <Label first>{tl("Linhas de mercadoria")}</Label>
      <NumberInput min={4} max={60} value={entrega.linhas} onChange={(e) => setField("linhas", Number(e.target.value) || 14)} />
      <Label>{tl("Texto de rodapé (opcional)")}</Label>
      <TextInput value={entrega.rodape} onChange={(e) => setField("rodape", e.target.value)} />
    </div>
  );
}
