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
const semAcento = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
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
  const nome = semAcento(d.pixNome || "RECEBEDOR").toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, 25) || "RECEBEDOR";
  const cidade = semAcento(d.pixCidade || "BRASIL").toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, 15) || "BRASIL";
  const conta = tlv("00", "br.gov.bcb.pix") + tlv("01", chave) + (d.descricao ? tlv("02", semAcento(d.descricao).slice(0, 40)) : "");
  const valor = Number(String(d.valor ?? "").replace(",", "."));
  let p = tlv("00", "01") + tlv("26", conta) + tlv("52", "0000") + tlv("53", "986") + (valor > 0 ? tlv("54", valor.toFixed(2)) : "") + tlv("58", "BR") + tlv("59", nome) + tlv("60", cidade) + tlv("62", tlv("05", "***")) + "6304";
  return p + crc16(p);
}

export const TIPOS_QR = [
  { id: "url", nome: "Link / Site", dica: "Abre uma página da internet" },
  { id: "whatsapp", nome: "WhatsApp", dica: "Abre conversa com mensagem pronta" },
  { id: "contato", nome: "Contato / Empresa", dica: "Nome, CNPJ, telefone, e-mail, endereço…" },
  { id: "pix", nome: "Pix", dica: "Pagamento com chave, nome e valor" },
  { id: "instagram", nome: "Instagram", dica: "Abre o perfil" },
  { id: "telefone", nome: "Telefone", dica: "Liga para o número" },
  { id: "email", nome: "E-mail", dica: "Abre e-mail já preenchido" },
  { id: "sms", nome: "SMS", dica: "Mensagem de texto pronta" },
  { id: "wifi", nome: "Wi-Fi", dica: "Conecta na rede sem digitar senha" },
  { id: "local", nome: "Localização", dica: "Abre o endereço no mapa" },
  { id: "texto", nome: "Texto livre", dica: "Qualquer texto" },
];

export const CAMPOS_QR = {
  url: [{ k: "url", rotulo: "Endereço do site", ph: "www.seusite.com.br" }],
  whatsapp: [{ k: "telefone", rotulo: "WhatsApp (com DDD)", ph: "(11) 91234-5678", tipo: "tel" }, { k: "mensagem", rotulo: "Mensagem pronta (opcional)", ph: "Olá! Vim pelo QR Code.", tipo: "area" }],
  contato: [
    { k: "nome", rotulo: "Nome", ph: "Maria da Silva" }, { k: "empresa", rotulo: "Empresa / razão social", ph: "Silva Papelaria LTDA" },
    { k: "cnpj", rotulo: "CNPJ", ph: "00.000.000/0000-00", tipo: "cnpj" }, { k: "cargo", rotulo: "Cargo (opcional)", ph: "Proprietária" },
    { k: "telefone", rotulo: "Telefone / WhatsApp", ph: "(11) 91234-5678", tipo: "tel" }, { k: "email", rotulo: "E-mail", ph: "contato@empresa.com.br" },
    { k: "site", rotulo: "Site", ph: "www.empresa.com.br" }, { k: "endereco", rotulo: "Rua e número", ph: "Rua das Flores, 123" },
    { k: "cidade", rotulo: "Cidade", ph: "São Paulo" }, { k: "uf", rotulo: "UF", ph: "SP", curto: true }, { k: "cep", rotulo: "CEP", ph: "00000-000", curto: true },
  ],
  pix: [
    { k: "chave", rotulo: "Chave Pix", ph: "CPF, CNPJ, e-mail, telefone ou chave aleatória" }, { k: "pixNome", rotulo: "Nome do recebedor", ph: "Maria da Silva" },
    { k: "pixCidade", rotulo: "Cidade", ph: "São Paulo" }, { k: "valor", rotulo: "Valor (opcional)", ph: "0,00" }, { k: "descricao", rotulo: "Descrição (opcional)", ph: "Pedido 123" },
  ],
  instagram: [{ k: "usuario", rotulo: "Usuário", ph: "@seuperfil" }],
  telefone: [{ k: "telefone", rotulo: "Telefone (com DDD)", ph: "(11) 91234-5678", tipo: "tel" }],
  email: [{ k: "email", rotulo: "E-mail de destino", ph: "contato@empresa.com.br" }, { k: "assunto", rotulo: "Assunto (opcional)", ph: "Orçamento" }, { k: "mensagem", rotulo: "Mensagem (opcional)", ph: "Olá…", tipo: "area" }],
  sms: [{ k: "telefone", rotulo: "Telefone (com DDD)", ph: "(11) 91234-5678", tipo: "tel" }, { k: "mensagem", rotulo: "Mensagem", ph: "Olá…", tipo: "area" }],
  wifi: [{ k: "ssid", rotulo: "Nome da rede (SSID)", ph: "MinhaRede" }, { k: "senha", rotulo: "Senha", ph: "••••••••" }, { k: "seguranca", rotulo: "Segurança", tipo: "sel", ops: [["WPA", "WPA/WPA2/WPA3"], ["WEP", "WEP"], ["nopass", "Sem senha"]] }],
  local: [{ k: "local", rotulo: "Endereço ou lugar", ph: "Av. Paulista, 1000, São Paulo" }],
  texto: [{ k: "texto", rotulo: "Texto", ph: "Digite o que quiser", tipo: "area" }],
};

export const DADOS_PADRAO = {
  url: "", telefone: "", mensagem: "", nome: "", empresa: "", cnpj: "", cargo: "", email: "", site: "", endereco: "", cidade: "", uf: "", cep: "",
  chave: "", pixNome: "", pixCidade: "", valor: "", descricao: "", usuario: "", assunto: "", ssid: "", senha: "", seguranca: "WPA", local: "", texto: "",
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
