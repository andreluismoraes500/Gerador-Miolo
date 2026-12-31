// src/pages/HomePage.jsx
//
// Página inicial: apresenta o app, explica o fluxo em 3 passos e lista todas as
// ferramentas agrupadas por assunto, com busca. Quem só quer a agenda vai direto
// pelo botão principal; quem procura outra coisa acha pelo grupo ou digitando.

import { useEffect, useMemo, useRef, useState } from "react";
import { MdExtension } from "react-icons/md";
import { MdLabel } from "react-icons/md";
import { Link } from "react-router-dom";
import {
  MdArrowForward, MdSearch, MdAutoStories, MdCalendarMonth, MdViewInAr, MdMenuBook, MdBadge, MdQrCode2,
  MdRadioButtonChecked, MdSell, MdInventory2, MdReceiptLong, MdLocalOffer, MdRestaurantMenu, MdPhotoLibrary, MdViewModule, MdPictureAsPdf, MdPin,
  MdTouchApp, MdTune, MdDownload, MdLockOutline,
} from "react-icons/md";
import { staggerIn } from "../utils/gsapAnimations";
import { lerRecentes } from "../lib/recentes";
import { FAQ } from "../lib/seo";
import { tl } from "../i18n";

const GRUPOS = [
  {
    id: "agenda", nome: tl("Agenda"), cor: "var(--acento)", desc: tl("Miolos para agendas e cadernos"),
    itens: [
      { to: "/templates", label: tl("Miolo de agenda"), desc: tl("Diário, semanal, mensal, anual e dezenas de modelos prontos."), icon: MdAutoStories, destaque: true },
      { to: "/calendarios", label: tl("Calendários"), desc: tl("Parede, pôster anual, mesa triangular, ímã e planner de mesa."), icon: MdCalendarMonth },
      { to: "/mockup-catalogo", label: tl("Mockup de catálogo"), desc: tl("Veja sua agenda A5 com wire-o, espiral ou elástico."), icon: MdViewInAr },
    ],
  },
  {
    id: "papelaria", nome: tl("Papelaria"), cor: "var(--dbg)", desc: tl("Capas, cartões e brindes"),
    itens: [
      { to: "/capas", label: tl("Capas"), desc: tl("Edite direto na tela, mala direta por CSV e molde de corte."), icon: MdMenuBook },
      { to: "/cartao-de-visita", label: tl("Cartão de visita"), desc: tl("Frente e verso alinhados, com as folhas montadas para duplex."), icon: MdBadge },
      { to: "/qr-code", label: tl("QR Code"), desc: tl("Escolha o tipo, personalize e baixe em PNG ou SVG."), icon: MdQrCode2 },
      { to: "/bottons", label: tl("Bottons"), desc: tl("Várias imagens por folha, com guia circular de corte."), icon: MdRadioButtonChecked },
      { to: "/adesivos", label: tl("Adesivos"), desc: tl("Redondo, quadrado, oval, selo e coração, vários por página."), icon: MdSell },
      { to: "/passatempos", label: tl("Passatempos"), desc: tl("Sudoku em 5 níveis e caça-palavras sorteados na hora, com gabarito."), icon: MdExtension },
      { to: "/etiquetas", label: tl("Etiquetas escolares"), desc: tl("Mais de 35 modelos para caderno, livro, lápis, marcador e crachá."), icon: MdLabel },
      { to: "/embalagens", label: tl("Embalagens"), desc: tl("Moldes de sacola, caixas, cone e pirâmide com arte por peça."), icon: MdInventory2 },
    ],
  },
  {
    id: "comercio", nome: tl("Comércio"), cor: "#B8933D", desc: tl("Para a rotina da sua loja"),
    itens: [
      { to: "/talonario", label: tl("Talonário"), desc: tl("Pedidos de venda, receituários e receitas com numeração automática."), icon: MdReceiptLong },
      { to: "/cardapios", label: tl("Cardápios"), desc: tl("Cardápios com seções, preços e modelos prontos, ou monte do seu jeito."), icon: MdRestaurantMenu },
      { to: "/polaroides", label: tl("Polaroides"), desc: tl("Envie várias fotos e imprima polaroides e Instax de uma vez."), icon: MdPhotoLibrary },
      { to: "/cartazes", label: tl("Cartazes"), desc: tl("Cartazes de oferta com foto do produto, logo e cores ajustáveis."), icon: MdLocalOffer },
      { to: "/encarte", label: tl("Encarte"), desc: tl("Grade de ofertas com foto, nome e preço de cada produto."), icon: MdViewModule },
    ],
  },
  {
    id: "pdf", nome: tl("Trabalhar com PDF"), cor: "#4B6B5A", desc: tl("Use um PDF que você já tem"),
    itens: [
      { to: "/imprimir-pdf", label: tl("Imprimir PDF"), desc: tl("A4, A5 ou A6, 2 ou 4 por folha, só frente ou só verso."), icon: MdPictureAsPdf },
      { to: "/numerar-pdf", label: tl("Numerar PDF"), desc: tl("Carimbe números, datas ou textos em sequência nas páginas."), icon: MdPin },
    ],
  },
];

const PASSOS = [
  { icon: MdTouchApp, titulo: tl("Escolha"), texto: tl("Selecione o modelo ou a ferramenta que você precisa.") },
  { icon: MdTune, titulo: tl("Personalize"), texto: tl("Ajuste cores, fontes, páginas e veja tudo na tela.") },
  { icon: MdDownload, titulo: tl("Baixe ou imprima"), texto: tl("Gere o PDF pronto para a gráfica ou imprima em casa.") },
];

const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Folhas decorativas do hero (só CSS)
function FolhasHero() {
  const linhas = Array.from({ length: 7 });
  const Folha = ({ cls, faixa }) => (
    <div className={`absolute w-44 h-60 sm:w-52 sm:h-72 rounded-xl bg-[#FBF8F1] border border-[#D8CBA8] shadow-[0_10px_30px_-12px_rgba(36,52,77,.45)] p-4 ${cls}`}>
      <div className="h-6 rounded-md" style={{ background: faixa }} />
      <div className="mt-4 flex flex-col gap-3">
        {linhas.map((_, i) => <div key={i} className="h-px bg-[#D8CBA8]" />)}
      </div>
      <div className="absolute left-0 top-1/2 -translate-x-1/2 flex flex-col gap-3">
        {[0, 1, 2].map((i) => <span key={i} className="block w-3 h-3 rounded-full bg-[#F1EADB] border border-[#D8CBA8]" />)}
      </div>
    </div>
  );
  return (
    <div aria-hidden="true" className="relative w-full h-72 sm:h-80 hidden lg:block">
      <Folha cls="left-4 top-6 -rotate-6" faixa="#B8933D" />
      <Folha cls="left-24 top-2 rotate-3" faixa="#8B2E3F" />
      <Folha cls="left-44 top-10 rotate-[10deg]" faixa="#24344D" />
      <span className="absolute right-2 top-2 rounded-full bg-[#FBF8F1] border border-[#D8CBA8] shadow-md px-3 py-1.5 text-xs font-bold text-[#24344D]">📅 {tl("Agendas")}</span>
      <span className="absolute right-0 top-28 rounded-full bg-[#FBF8F1] border border-[#D8CBA8] shadow-md px-3 py-1.5 text-xs font-bold text-[#24344D]">🍽️ {tl("Cardápios")}</span>
      <span className="absolute right-10 bottom-8 rounded-full bg-[#FBF8F1] border border-[#D8CBA8] shadow-md px-3 py-1.5 text-xs font-bold text-[#24344D]">📷 {tl("Polaroides")}</span>
      <span className="absolute left-2 bottom-0 rounded-full bg-[#FBF8F1] border border-[#D8CBA8] shadow-md px-3 py-1.5 text-xs font-bold text-[#24344D]">🏷️ {tl("Etiquetas")}</span>
    </div>
  );
}

function CartaoFerramenta({ item, cor }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      className="group relative flex items-start gap-3.5 p-4 rounded-2xl bg-[#FBF8F1] border border-[#D8CBA8] shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-[#24344D] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24344D]"
    >
      <span className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white shadow-md transition-transform group-hover:scale-105 group-hover:-rotate-3" style={{ background: `linear-gradient(135deg, ${cor}, color-mix(in srgb, ${cor} 70%, #000))` }}>
        <Icon className="w-5 h-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-sm font-bold text-[#24344D]">
          {item.label}
          {item.destaque && <span className="text-[9px] uppercase tracking-wider bg-[#EFE4C8] text-[#8B6A1F] px-1.5 py-0.5 rounded-full border border-[#DEC98B]">{tl("mais usado")}</span>}
        </span>
        <span className="block text-xs text-[#6B6458] mt-1 leading-relaxed">{item.desc}</span>
      </span>
      <MdArrowForward className="w-4 h-4 mt-1 shrink-0 text-[#B8933D] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
    </Link>
  );
}

export default function HomePage() {
  const [busca, setBusca] = useState("");
  const raiz = useRef(null);
  const campoBusca = useRef(null);
  useEffect(() => {
    const atalho = (e) => {
      const t = e.target;
      if (e.key !== "/" || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return;
      e.preventDefault(); campoBusca.current?.focus(); campoBusca.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    };
    window.addEventListener("keydown", atalho);
    return () => window.removeEventListener("keydown", atalho);
  }, []);
  const recentes = useMemo(() => {
    const todos = Object.fromEntries(GRUPOS.flatMap((g) => g.itens.map((i) => [i.to, { ...i, cor: g.cor }])));
    return lerRecentes().map((c) => todos[c]).filter(Boolean).slice(0, 4);
  }, []);
  useEffect(() => {
    const tween = staggerIn(raiz.current?.children);
    return () => tween?.kill();
  }, []);

  const grupos = useMemo(() => {
    const q = norm(busca.trim());
    if (!q) return GRUPOS;
    return GRUPOS.map((g) => ({ ...g, itens: g.itens.filter((i) => norm(`${i.label} ${i.desc} ${g.nome}`).includes(q)) })).filter((g) => g.itens.length);
  }, [busca]);

  return (
    <div ref={raiz} className="max-w-6xl mx-auto px-5 sm:px-6 py-8 sm:py-12 flex flex-col gap-12">
      {/* Hero */}
      <section className="relative grid lg:grid-cols-[1.1fr_1fr] gap-10 items-center pt-2 sm:pt-6">
        <div aria-hidden="true" className="pointer-events-none absolute -z-10 -top-24 -left-24 h-80 w-80 rounded-full blur-3xl" style={{ background: "var(--brilho)" }} />
        <div aria-hidden="true" className="pointer-events-none absolute -z-10 top-0 right-0 h-80 w-80 rounded-full blur-3xl opacity-50" style={{ background: "color-mix(in srgb, var(--ouro) 28%, transparent)" }} />
        <div>
          <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] font-semibold text-[#8B6A1F] bg-[#EFE4C8] border border-[#DEC98B] px-3 py-1 rounded-full"><span className="w-1.5 h-1.5 rounded-full bg-[#B8933D]" />{tl("Gerador de miolo de agenda e materiais gráficos")}</span>
          <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.04] font-semibold tracking-tight text-[#24344D]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{tl("Suas ideias ganham")}{" "}<em className="text-[#8B2E3F] not-italic">{tl("forma aqui.")}</em></h1>
          <p className="mt-5 text-base sm:text-lg text-[#6B6458] max-w-xl leading-relaxed">{tl("Crie agendas, planners, calendários e materiais gráficos personalizados com ferramentas práticas e profissionais.")}</p>
          <form role="search" onSubmit={(e) => { e.preventDefault(); document.getElementById("ferramentas")?.scrollIntoView({ behavior: "smooth" }); }} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-xl">
            <label className="relative flex-1">
              <span className="sr-only">{tl("Buscar ferramenta")}</span>
              <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B6A1F]" />
              <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={tl("Buscar: capa, QR, cardápio…")} className="w-full h-12 border border-[#D8CBA8] rounded-xl pl-11 pr-3 text-sm bg-[#FBF8F1] focus:outline-none transition" />
            </label>
            <a href="#ferramentas" className="h-12 bg-[#24344D] hover:bg-[#1B2740] text-[#F6F1E7] font-semibold text-sm px-6 rounded-xl inline-flex items-center justify-center gap-2 shadow-sm transition-all">{tl("Explorar ferramentas")}<MdArrowForward className="w-4 h-4" /></a>
          </form>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#8B6A1F]">
            <Link to="/templates" className="font-semibold text-[#24344D] underline underline-offset-4 decoration-[#B8933D]">{tl("Criar minha agenda")}</Link>
            <span className="flex items-center gap-1.5"><MdLockOutline className="w-3.5 h-3.5" />{tl("Tudo roda no seu navegador, sem enviar arquivos para servidores.")}</span>
          </div>
        </div>
        <FolhasHero />
      </section>

      {/* Categorias */}
      <section aria-labelledby="categorias" className="-mt-2">
        <h2 id="categorias" className="sr-only">{tl("Categorias")}</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {GRUPOS.map((g) => (
            <a key={g.id} href={`#g-${g.id}`} className="group flex flex-col gap-3 p-4 sm:p-5 rounded-2xl bg-[#FBF8F1] border border-[#D8CBA8] shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-[#24344D] transition-all">
              <span className="w-10 h-10 rounded-xl grid place-items-center text-white" style={{ background: g.cor }}>{(() => { const I = g.itens[0].icon; return <I className="w-5 h-5" />; })()}</span>
              <span>
                <span className="block text-sm font-bold text-[#24344D]">{g.nome}</span>
                <span className="block text-xs text-[#6B6458] mt-0.5 leading-snug">{g.desc}</span>
              </span>
              <span className="mt-auto text-[11px] font-semibold text-[#8B6A1F]">{tl("{0} ferramentas", { 0: g.itens.length })}</span>
            </a>
          ))}
        </div>
      </section>

      {recentes.length > 0 && (
        <section aria-labelledby="recentes" className="-mt-4">
          <h2 id="recentes" className="text-xs uppercase tracking-[0.18em] font-bold text-[#8B6A1F] mb-3">{tl("Continue de onde parou")}</h2>
          <div className="flex flex-wrap gap-2">
            {recentes.map((r) => {
              const Icon = r.icon;
              return (
                <Link key={r.to} to={r.to} className="group inline-flex items-center gap-2.5 rounded-full border border-[#D8CBA8] bg-[#FBF8F1] py-1.5 pl-1.5 pr-4 text-sm font-semibold text-[#24344D] shadow-sm hover:-translate-y-0.5 hover:border-[#24344D] hover:shadow-md transition-all">
                  <span className="grid h-8 w-8 place-items-center rounded-full text-white" style={{ background: r.cor }}><Icon className="h-4 w-4" /></span>
                  {r.label}
                  <MdArrowForward className="h-3.5 w-3.5 text-[#B8933D] transition-transform group-hover:translate-x-0.5" />
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Como funciona */}
      <section aria-labelledby="como-funciona">
        <h2 id="como-funciona" className="text-xs uppercase tracking-[0.18em] font-bold text-[#8B6A1F] mb-4">{tl("Como funciona")}</h2>
        <ol className="grid sm:grid-cols-3 gap-4">
          {PASSOS.map((p, i) => {
            const Icon = p.icon;
            return (
              <li key={p.titulo} className="relative flex items-start gap-4 p-5 rounded-2xl bg-[#FBF8F1]/70 border border-dashed border-[#D8CBA8]">
                <span className="relative w-11 h-11 rounded-full bg-[#EFE4C8] text-[#8B6A1F] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                  <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-[#24344D] text-[#F6F1E7] text-[11px] font-bold flex items-center justify-center">{i + 1}</span>
                </span>
                <div>
                  <div className="text-sm font-bold text-[#24344D]">{p.titulo}</div>
                  <p className="text-xs text-[#6B6458] mt-1 leading-relaxed">{p.texto}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Ferramentas */}
      <section id="ferramentas" className="scroll-mt-28 flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-[#24344D]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{tl("Ferramentas")}</h2>
            <p className="text-sm text-[#6B6458] mt-0.5">{tl("Escolha por assunto ou procure pelo nome.")}</p>
          </div>
          <label className="relative w-full sm:w-72">
            <span className="sr-only">{tl("Buscar ferramenta")}</span>
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B6A1F]" />
            <input
              ref={campoBusca} type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={tl("Buscar: capa, QR, adesivo…  ( / )")}
              className="w-full border border-[#D8CBA8] rounded-xl pl-9 pr-3 py-2.5 text-sm bg-[#FBF8F1] focus:ring-2 focus:ring-[#B8933D]/40 focus:border-[#B8933D] focus:outline-none transition"
            />
          </label>
        </div>

        {grupos.length === 0 && (
          <div className="text-center text-sm text-[#6B6458] py-10 border border-dashed border-[#D8CBA8] rounded-2xl bg-[#FBF8F1]/60">{tl("Nenhuma ferramenta encontrada para “{0}”. Tente outra palavra.", { 0: busca })}</div>
        )}

        {grupos.map((g) => (
          <div key={g.id} id={`g-${g.id}`} className="flex flex-col gap-3 scroll-mt-28">
            <div className="flex items-center gap-3">
              <span className="w-1.5 h-6 rounded-full" style={{ background: g.cor }} />
              <h3 className="text-sm font-bold text-[#24344D]">{g.nome}</h3>
              <span className="text-xs text-[#8B6A1F]">{g.desc}</span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {g.itens.map((item) => <CartaoFerramenta key={item.to} item={item} cor={g.cor} />)}
            </div>
          </div>
        ))}
      </section>

      <section className="mt-12" aria-labelledby="faq">
        <h2 id="faq" className="text-xs uppercase tracking-[0.18em] font-bold text-[#8B6A1F] mb-4">{tl("Perguntas frequentes")}</h2>
        <div className="flex flex-col gap-2">
          {FAQ.map(([q0, a0]) => { const q = tl(q0), a = tl(a0); return (
            <details key={q} className="border border-[#D8CBA8] rounded-xl bg-[#FBF8F1] px-4 py-3">
              <summary className="cursor-pointer font-semibold text-sm text-[#24344D]">{q}</summary>
              <p className="mt-2 text-sm text-[#6B6458] leading-relaxed">{a}</p>
            </details>
          ); })}
        </div>
      </section>
    </div>
  );
}
