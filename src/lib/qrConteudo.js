import { tl } from "../i18n";
// Monta o texto que vai dentro do QR Code para cada tipo (link, WhatsApp, contato com CNPJ, Pix, Wi-Fi…).
export const soNumeros = (s) => String(s ?? "").replace(/\D/g, "");

export function mascaraCnpj(v) {
  const d = soNumeros(v).slice(0, 14);
  return d.replace(/^(\d{2})(\d)/, "$1.$2").replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d)/, ".$1/$2").replace(/(\d{4})(\d)/, "$1-$2");
}
export function cnpjValido(v) {
  const d = soNumeros(v);
  if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false;
  const dv = (base) => { let soma = 0, p = base.length - 7; for (let i = 0; i < base.length; i += 1) { soma += Number(base[i]) * p; p = p === 2 ? 9 : p - 1; } const r = soma % 11; return r < 2 ? 0 : 11 - r; };
  return dv(d.slice(0, 12)) === Number(d[12]) && dv(d.slice(0, 13)) === Number(d[13]);
}
export function mascaraTel(v) {
  const d = soNumeros(v).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
const tel55 = (v) => { const d = soNumeros(v); return d.length >= 12 ? d : d ? `55${d}` : ""; };
const semAcento = (s) => String(s ?? "").normalize(tl("NFD")).replace(/[\u0300-\u036f]/g, "");
const vEsc = (s) => String(s ?? "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
const wEsc = (s) => String(s ?? "").replace(/([;,:"])/g, "\\$1");
const comHttp = (u) => { const t = String(u ?? "").trim(); return !t ? "" : /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`; };

// CRC16-CCITT (usado pelo Pix "copia e cola")
function crc16(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i += 1) { crc ^= str.charCodeAt(i) << 8; for (let j = 0; j < 8; j += 1) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff; }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
const tlv = (id, v) => `${id}${String(v.length).padStart(2, "0")}${v}`;
export function pixPayload(d) {
  let chave = String(d.chave ?? "").trim();
  if (!chave) return "";
  const dig = soNumeros(chave);
  if (/^[\d.\-/() +]+$/.test(chave)) chave = dig.length === 11 && /^\(?\d{2}\)?\s?9/.test(chave) && !/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(chave) ? `+55${dig}` : dig; // telefone, CPF ou CNPJ
  const nome = semAcento(d.pixNome || tl("RECEBEDOR")).toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, 25) || tl("RECEBEDOR");
  const cidade = semAcento(d.pixCidade || tl("BRASIL")).toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, 15) || tl("BRASIL");
  const conta = tlv("00", "br.gov.bcb.pix") + tlv("01", chave) + (d.descricao ? tlv("02", semAcento(d.descricao).slice(0, 40)) : "");
  const valor = Number(String(d.valor ?? "").replace(",", "."));
  let p = tlv("00", "01") + tlv("26", conta) + tlv("52", "0000") + tlv("53", "986") + (valor > 0 ? tlv("54", valor.toFixed(2)) : "") + tlv("58", "BR") + tlv("59", nome) + tlv("60", cidade) + tlv("62", tlv("05", "***")) + "6304";
  return p + crc16(p);
}

export const TIPOS_QR = [
  { id: "url", nome: tl("Link / Site"), dica: tl("Abre uma página da internet") },
  { id: "whatsapp", nome: tl("WhatsApp"), dica: tl("Abre conversa com mensagem pronta") },
  { id: "contato", nome: tl("Contato / Empresa"), dica: tl("Nome, CNPJ, telefone, e-mail, endereço…") },
  { id: "pix", nome: tl("Pix"), dica: tl("Pagamento com chave, nome e valor") },
  { id: "instagram", nome: tl("Instagram"), dica: tl("Abre o perfil") },
  { id: "telefone", nome: tl("Telefone"), dica: tl("Liga para o número") },
  { id: "email", nome: tl("E-mail"), dica: tl("Abre e-mail já preenchido") },
  { id: "sms", nome: tl("SMS"), dica: tl("Mensagem de texto pronta") },
  { id: "wifi", nome: tl("Wi-Fi"), dica: tl("Conecta na rede sem digitar senha") },
  { id: "local", nome: tl("Localização"), dica: tl("Abre o endereço no mapa") },
  { id: "texto", nome: tl("Texto livre"), dica: tl("Qualquer texto") },
];

export const CAMPOS_QR = {
  url: [{ k: "url", rotulo: tl("Endereço do site"), ph: "www.seusite.com.br" }],
  whatsapp: [{ k: "telefone", rotulo: tl("WhatsApp (com DDD)"), ph: "(11) 91234-5678", tipo: "tel" }, { k: "mensagem", rotulo: tl("Mensagem pronta (opcional)"), ph: tl("Olá! Vim pelo QR Code."), tipo: "area" }],
  contato: [
    { k: "nome", rotulo: tl("Nome"), ph: tl("Maria da Silva") }, { k: "empresa", rotulo: tl("Empresa / razão social"), ph: tl("Silva Papelaria LTDA") },
    { k: "cnpj", rotulo: tl("CNPJ"), ph: "00.000.000/0000-00", tipo: "cnpj" }, { k: "cargo", rotulo: tl("Cargo (opcional)"), ph: tl("Proprietária") },
    { k: "telefone", rotulo: tl("Telefone / WhatsApp"), ph: "(11) 91234-5678", tipo: "tel" }, { k: "email", rotulo: tl("E-mail"), ph: "contato@empresa.com.br" },
    { k: "site", rotulo: tl("Site"), ph: "www.empresa.com.br" }, { k: "endereco", rotulo: tl("Rua e número"), ph: tl("Rua das Flores, 123") },
    { k: "cidade", rotulo: tl("Cidade"), ph: tl("São Paulo") }, { k: "uf", rotulo: tl("UF"), ph: "SP", curto: true }, { k: "cep", rotulo: tl("CEP"), ph: "00000-000", curto: true },
  ],
  pix: [
    { k: "chave", rotulo: tl("Chave Pix"), ph: tl("CPF, CNPJ, e-mail, telefone ou chave aleatória") }, { k: "pixNome", rotulo: tl("Nome do recebedor"), ph: tl("Maria da Silva") },
    { k: "pixCidade", rotulo: tl("Cidade"), ph: tl("São Paulo") }, { k: "valor", rotulo: tl("Valor (opcional)"), ph: "0,00" }, { k: "descricao", rotulo: tl("Descrição (opcional)"), ph: "Pedido 123" },
  ],
  instagram: [{ k: "usuario", rotulo: tl("Usuário"), ph: "@seuperfil" }],
  telefone: [{ k: "telefone", rotulo: tl("Telefone (com DDD)"), ph: "(11) 91234-5678", tipo: "tel" }],
  email: [{ k: "email", rotulo: tl("E-mail de destino"), ph: "contato@empresa.com.br" }, { k: "assunto", rotulo: tl("Assunto (opcional)"), ph: tl("Orçamento") }, { k: "mensagem", rotulo: tl("Mensagem (opcional)"), ph: "Olá…", tipo: "area" }],
  sms: [{ k: "telefone", rotulo: tl("Telefone (com DDD)"), ph: "(11) 91234-5678", tipo: "tel" }, { k: "mensagem", rotulo: tl("Mensagem"), ph: "Olá…", tipo: "area" }],
  wifi: [{ k: "ssid", rotulo: tl("Nome da rede (SSID)"), ph: tl("MinhaRede") }, { k: "senha", rotulo: tl("Senha"), ph: "••••••••" }, { k: "seguranca", rotulo: tl("Segurança"), tipo: "sel", ops: [[tl("WPA"), "WPA/WPA2/WPA3"], [tl("WEP"), tl("WEP")], ["nopass", tl("Sem senha")]] }],
  local: [{ k: "local", rotulo: tl("Endereço ou lugar"), ph: tl("Av. Paulista, 1000, São Paulo") }],
  texto: [{ k: "texto", rotulo: tl("Texto"), ph: tl("Digite o que quiser"), tipo: "area" }],
};

export const DADOS_PADRAO = {
  url: "", telefone: "", mensagem: "", nome: "", empresa: "", cnpj: "", cargo: "", email: "", site: "", endereco: "", cidade: "", uf: "", cep: "",
  chave: "", pixNome: "", pixCidade: "", valor: "", descricao: "", usuario: "", assunto: "", ssid: "", senha: "", seguranca: tl("WPA"), local: "", texto: "",
};

export function montarConteudo(tipo, d) {
  const t = (k) => String(d[k] ?? "").trim();
  switch (tipo) {
    case "url": return comHttp(t("url"));
    case "texto": return d.texto ?? "";
    case "whatsapp": { const n = tel55(t("telefone")); return n ? `https://wa.me/${n}${t("mensagem") ? `?text=${encodeURIComponent(d.mensagem)}` : ""}` : ""; }
    case "telefone": { const n = tel55(t("telefone")); return n ? `tel:+${n}` : ""; }
    case "email": return t("email") ? `mailto:${t("email")}${t("assunto") || t("mensagem") ? `?subject=${encodeURIComponent(t("assunto"))}&body=${encodeURIComponent(d.mensagem ?? "")}` : ""}` : "";
    case "sms": { const n = tel55(t("telefone")); return n ? `SMSTO:+${n}:${d.mensagem ?? ""}` : ""; }
    case "instagram": { const u = t("usuario").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/[@/?].*$/, "").replace(/^@/, ""); return u ? `https://www.instagram.com/${u}` : ""; }
    case "local": return t("local") ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t("local"))}` : "";
    case "wifi": return t("ssid") ? `WIFI:T:${d.seguranca === "nopass" ? "nopass" : d.seguranca};S:${wEsc(d.ssid)};${d.seguranca === "nopass" ? "" : `P:${wEsc(d.senha)};`};` : "";
    case "pix": return pixPayload(d);
    case "contato": {
      if (!t("nome") && !t("empresa") && !t("telefone") && !t("email")) return "";
      const partes = t("nome").split(/\s+/);
      const sobrenome = partes.length > 1 ? partes.pop() : "";
      const nl = ["BEGIN:VCARD", "VERSION:3.0", `N:${vEsc(sobrenome)};${vEsc(partes.join(" "))};;;`, `FN:${vEsc(t("nome") || t("empresa"))}`];
      if (t("empresa")) nl.push(`ORG:${vEsc(t("empresa"))}`);
      if (t("cargo")) nl.push(`TITLE:${vEsc(t("cargo"))}`);
      if (t("telefone")) nl.push(`TEL;TYPE=CELL,VOICE:+${tel55(t("telefone"))}`);
      if (t("email")) nl.push(`EMAIL;TYPE=INTERNET:${t("email")}`);
      if (t("site")) nl.push(`URL:${comHttp(t("site"))}`);
      if (t("endereco") || t("cidade") || t("cep")) nl.push(`ADR;TYPE=WORK:;;${vEsc(t("endereco"))};${vEsc(t("cidade"))};${vEsc(t("uf"))};${vEsc(t("cep"))};Brasil`);
      if (soNumeros(t("cnpj"))) nl.push(`NOTE:CNPJ ${mascaraCnpj(t("cnpj"))}`);
      nl.push("END:VCARD");
      return nl.join("\n");
    }
    default: return "";
  }
}
