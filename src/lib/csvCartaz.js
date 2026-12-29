// Importação em lote de cartazes: CSV (Excel salvo como CSV, vírgula, ponto e vírgula ou tab) ou lista colada.
import { itemNovo } from "./cartaz";
import { tl } from "../i18n";

const ALIAS = {
  nome: ["nome", "produto", "item", "name", "product", "nombre", "producto"],
  desc: ["desc", "descricao", "descrição", "description", "descripcion", "descripción"],
  de: ["de", "preco de", "preço de", "preco_de", "preço_de", "from", "old price", "antes", "precio anterior"],
  por: ["por", "preco", "preço", "valor", "price", "precio", "preco por", "preço por"],
  unid: ["unid", "unidade", "un", "unit", "unidad"],
  selo: ["selo", "badge", "stamp", "sello", "etiqueta"],
  obs: ["obs", "observacao", "observação", "note", "notes", "nota", "observación"],
  foto: ["foto", "imagem", "image", "photo", "arquivo", "arquivo da foto", "imagen"],
  copias: ["copias", "cópias", "qtd", "quantidade", "copies", "cantidad", "qty"],
};
const SEM_CABECALHO = ["nome", "por", "de", "unid", "desc", "selo", "obs", "copias", "foto"];
const norm = (s) => String(s || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function lerLinhas(texto) {
  const t = String(texto || "").replace(/^\uFEFF/, "");
  const prim = t.split(/\r?\n/).find((l) => l.trim()) || "";
  const cont = (c) => (prim.match(new RegExp(c === "\t" ? "\t" : `\\${c}`, "g")) || []).length;
  const sep = [";", "\t", ","].sort((a, b) => cont(b) - cont(a))[0];
  const linhas = [];
  let campo = "", linha = [], aspas = false;
  for (let i = 0; i < t.length; i += 1) {
    const ch = t[i];
    if (aspas) {
      if (ch === '"') { if (t[i + 1] === '"') { campo += '"'; i += 1; } else aspas = false; } else campo += ch;
    } else if (ch === '"') aspas = true;
    else if (ch === sep) { linha.push(campo); campo = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && t[i + 1] === "\n") i += 1;
      linha.push(campo); campo = "";
      if (linha.some((c) => c.trim())) linhas.push(linha);
      linha = [];
    } else campo += ch;
  }
  linha.push(campo);
  if (linha.some((c) => c.trim())) linhas.push(linha);
  return linhas;
}

const preco = (v) => {
  let s = String(v ?? "").replace(/R\$|\$|€|£|\s/g, "");
  if (!s) return "";
  if (s.includes(",") && s.includes(".")) s = s.replace(/\./g, "");
  return s.replace(".", ",");
};

// Devolve { itens, ignoradas } a partir do texto do CSV.
export function csvParaCartazes(texto, max = 500) {
  const linhas = lerLinhas(texto);
  if (!linhas.length) return { itens: [], ignoradas: 0 };
  const mapa = {};
  const cab = linhas[0].map(norm);
  const temCab = cab.some((c) => Object.values(ALIAS).some((a) => a.map(norm).includes(c)));
  let dados = linhas;
  if (temCab) {
    cab.forEach((c, i) => { for (const [k, a] of Object.entries(ALIAS)) if (!(k in mapa) && a.map(norm).includes(c)) mapa[k] = i; });
    dados = linhas.slice(1);
  } else SEM_CABECALHO.forEach((k, i) => { mapa[k] = i; });
  if (!("nome" in mapa)) mapa.nome = 0;
  const get = (l, k) => (k in mapa ? String(l[mapa[k]] ?? "").trim() : "");
  const itens = [];
  let ignoradas = 0;
  for (const l of dados) {
    const nome = get(l, "nome");
    if (!nome) { ignoradas += 1; continue; }
    if (itens.length >= max) { ignoradas += 1; continue; }
    itens.push(itemNovo({
      nome, desc: get(l, "desc"), de: preco(get(l, "de")), por: preco(get(l, "por")), unid: get(l, "unid"),
      selo: get(l, "selo"), obs: get(l, "obs"), fotoArq: get(l, "foto"), copias: Math.max(1, Math.min(500, parseInt(get(l, "copias"), 10) || 1)),
    }));
  }
  return { itens, ignoradas };
}

export const MODELO_CSV = () => `${tl("nome;descricao;de;por;unidade;selo;obs;copias;foto")}\nARROZ TIPO 1 5KG;${tl("Pacote com 5 kg")};29,90;24,99;un;;${tl("Oferta válida enquanto durarem os estoques.")};2;arroz.jpg\nFEIJÃO CARIOCA 1KG;;8,99;6,99;kg;${tl("OFERTA")};;1;feijao.jpg\nLEITE INTEGRAL 1L;;;4,79;un;;;3;leite.png\n`;

export async function lerArquivoTexto(file) {
  const buf = await file.arrayBuffer();
  try { return new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch { return new TextDecoder("windows-1252").decode(buf); }
}
