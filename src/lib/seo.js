// SEO do site: domínio, textos de cada página e dados usados no navegador e no build.
// (Sem JSX/imports do app: o script `scripts/prerender.mjs` também lê este arquivo.)
export const SITE = "https://www.chrisqueiroz.com.br";
export const NOME = "Miolos de Agenda";
export const IMG_SOCIAL = `${SITE}/og-image.png`;

const R = (titulo, descricao, extra = {}) => ({ titulo, descricao, ...extra });
export const SEO_ROTAS = {
  "/": R("Gerador de Miolo de Agenda Online para Imprimir em PDF",
    "Crie miolos de agenda, cadernos, planners, calendários, talonários, etiquetas e capas personalizados. Escolha o modelo, ajuste na tela e baixe o PDF pronto para imprimir.",
    { h1: "Gerador de miolo de agenda online", prioridade: "1.0" }),
  "/templates": R("Modelos de Miolo de Agenda: diário, semanal, mensal e anual",
    "Dezenas de modelos de miolo de agenda para imprimir: diário, semanal, mensal, anual, planner, devocional, Bíblia, professor e mais. Personalize cores, fontes e datas.", { prioridade: "0.9" }),
  "/calendarios": R("Calendário Personalizado para Imprimir: parede, mesa e pôster",
    "Faça calendários de parede, pôster anual, mesa triangular, ímã e planner de mesa com suas cores e fotos. Baixe em PDF e imprima.", { prioridade: "0.8" }),
  "/mockup-catalogo": R("Mockup de Agenda A5: wire-o, espiral e elástico",
    "Veja como sua agenda A5 vai ficar com wire-o, espiral ou elástico antes de produzir. Monte imagens para catálogo e vendas.", { prioridade: "0.6" }),
  "/capas": R("Capas de Caderno e Agenda Personalizadas com Molde de Corte",
    "Edite capas de agenda e caderno direto na tela, faça mala direta por planilha CSV e gere o molde de corte em PDF.", { prioridade: "0.8" }),
  "/cartao-de-visita": R("Gerador de Cartão de Visita para Imprimir (frente e verso)",
    "Crie cartões de visita com frente e verso alinhados e folhas montadas para impressão duplex. Baixe o PDF.", { prioridade: "0.7" }),
  "/qr-code": R("Gerador de QR Code Personalizado: PNG e SVG",
    "Gere QR Code de link, Wi-Fi, WhatsApp e texto, escolha as cores e baixe em PNG ou SVG.", { prioridade: "0.7" }),
  "/bottons": R("Gerador de Bottons: várias imagens por folha com guia de corte",
    "Monte folhas de bottons com várias imagens e guia circular de corte para imprimir e produzir.", { prioridade: "0.6" }),
  "/adesivos": R("Adesivos para Imprimir: redondo, quadrado, oval, selo e coração",
    "Crie folhas de adesivos em vários formatos, com vários por página, e baixe em PDF para imprimir.", { prioridade: "0.7" }),
  "/etiquetas": R("Etiquetas Escolares para Imprimir: mais de 35 modelos",
    "Faça etiquetas escolares personalizadas para caderno, livro, lápis, marcador e crachá. Importe os nomes por CSV e baixe em PDF.", { prioridade: "0.9" }),
  "/passatempos": R("Sudoku, Caça-Palavras e Palavras Cruzadas para Imprimir",
    "Gere sudoku em 5 níveis, caça-palavras com 10 mil palavras e palavras cruzadas com dicas. Jogos novos a cada clique, com gabarito, em PDF.", { prioridade: "0.9" }),
  "/embalagens": R("Moldes de Embalagem para Imprimir: sacola, caixa e cone",
    "Moldes de sacola, caixas, cone e pirâmide com arte personalizada por peça, prontos para imprimir e montar.", { prioridade: "0.6" }),
  "/talonario": R("Gerador de Talonário e Pedido de Venda com Numeração em PDF",
    "Crie talonários de pedido de venda, receituários e receitas com numeração automática e baixe o PDF pronto para a gráfica.", { prioridade: "0.8" }),
  "/cartazes": R("Cartazes de Oferta para Imprimir com Foto do Produto",
    "Monte cartazes de oferta com foto do produto, logo e cores ajustáveis. Baixe em PDF e imprima.", { prioridade: "0.6" }),
  "/estudio": R("Estúdio de Impressão: miolo com sangria, margem e wire-o em PDF",
    "Defina formato, sangria, margem, encadernação e gramatura, veja a página com furos de wire-o e exporte o PDF com marcas de corte. Inclui caligrafia cursiva e mockup 2D/3D.", { prioridade: "0.7" }),
  "/cardapios": R("Cardápio para Imprimir: modelos prontos e editor livre",
    "Crie o cardápio do seu restaurante, pizzaria, café ou lanchonete com seções, preços, modelos prontos e monte do seu jeito. Baixe em PDF.", { prioridade: "0.6" }),
  "/polaroides": R("Polaroides para Imprimir: envie as fotos e imprima de uma vez",
    "Transforme suas fotos em polaroides, Instax e tiras de cabine com legenda. Envie várias fotos e imprima tudo de uma só vez.", { prioridade: "0.6" }),
  "/encarte": R("Encarte de Ofertas Online: grade com foto, nome e preço",
    "Faça encartes de ofertas com grade de produtos, foto, nome e preço de cada item. Exporte em PDF.", { prioridade: "0.6" }),
  "/imprimir-pdf": R("Imprimir PDF em A4, A5 ou A6: 2 ou 4 por folha, frente e verso",
    "Organize seu PDF para impressão em A4, A5 ou A6, com 2 ou 4 páginas por folha, só frente ou só verso.", { prioridade: "0.7" }),
  "/numerar-pdf": R("Numerar PDF Online: carimbe números, datas e textos nas páginas",
    "Numere as páginas de qualquer PDF ou carimbe números, datas e textos em sequência. Tudo no navegador.", { prioridade: "0.7" }),
  "/sobre": R("Sobre o Miolos de Agenda",
    "Conheça o Miolos de Agenda: da folha em branco ao PDF pronto para imprimir, com modelos, temas e ferramentas de papelaria.", { prioridade: "0.4" }),
};
// Telas de trabalho interno: não aparecem no Google.
export const SEM_INDEXAR = ["/config", "/preview"];

export const FAQ = [
  ["O que é um miolo de agenda?", "Miolo é o conjunto de páginas internas de uma agenda ou caderno (dias, semanas, meses, anotações). Aqui você escolhe o modelo, personaliza e baixa o PDF para imprimir e encadernar."],
  ["Preciso instalar algum programa?", "Não. Tudo funciona direto no navegador, no computador ou no celular. Você ajusta na tela e baixa o PDF pronto."],
  ["Posso imprimir em casa ou levar para a gráfica?", "As duas coisas. O PDF sai nos formatos A4, A5 e A6, e o app ajuda a organizar a folha para imprimir frente e verso ou vários por folha."],
  ["Dá para personalizar cores, fontes e datas?", "Sim. Cada modelo permite trocar as cores, a fonte, o ano, o idioma dos meses e o que aparece em cada página."],
  ["Além de agendas, o que mais posso criar?", "Calendários, capas, etiquetas escolares, adesivos, talonários, cartões de visita, QR Code, cartazes, encartes, embalagens e passatempos como sudoku, caça-palavras e palavras cruzadas."],
  ["Os sudokus e caça-palavras são sempre os mesmos?", "Não. Cada clique em “Gerar novos jogos” sorteia jogos diferentes, com folha de respostas."],
];

export const seoDaRota = (caminho) => {
  const p = (caminho || "/").replace(/\/+$/, "") || "/";
  const d = SEO_ROTAS[p];
  const indexar = !!d && !SEM_INDEXAR.includes(p);
  const dados = d || SEO_ROTAS["/"];
  return {
    caminho: p, indexar,
    titulo: p === "/" ? `${dados.titulo} | ${NOME}` : `${dados.titulo} | ${NOME}`,
    descricao: dados.descricao,
    url: `${SITE}${p === "/" ? "/" : p}`,
  };
};
