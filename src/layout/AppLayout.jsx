// src/layout/AppLayout.jsx
//
// Casca visual persistente do app: cabeçalho, navegação entre páginas
// (Modelos / Configurações / Visualização) e o botão de impressão global.
// O estado de sessão (useAgendaSettings) e de montagem (useAgendaBuilder)
// vive aqui e é repassado às páginas via <Outlet context={...} />, então
// nada se perde ao trocar de rota.

import { cssFonte, fonteCfg } from "../lib/configFonte";
import { MdExtension, MdRestaurantMenu, MdPhotoLibrary } from "react-icons/md";
import { MdLabel } from "react-icons/md";
import { useEffect, useRef, useState } from "react";
import { Suspense } from "react";
import { Outlet, NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { MdHome, MdPrint, MdGridView, MdTune, MdVisibility, MdReceiptLong, MdFavorite, MdPictureAsPdf, MdBadge, MdRadioButtonChecked, MdCalendarMonth, MdAutoStories, MdLocalOffer, MdSell, MdMenuBook, MdInventory2, MdViewModule, MdExpandMore, MdQrCode2, MdPin, MdFolderOpen } from "react-icons/md";
import { Toaster } from "react-hot-toast";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAgendaSettings } from "../hooks/useAgendaSettings";
import { useAgendaBuilder } from "../hooks/useAgendaBuilder";
import { animateHeaderIn, animatePageIn } from "../utils/gsapAnimations";
import ErrorBoundary from "../components/ErrorBoundary";
import EtapasAgenda from "../components/EtapasAgenda";
import "../styles/print.css";
import "../styles/temas.css";
import "../styles/layout.css";
import SeletorTema from "../components/SeletorTema";
import SeletorIdioma from "../components/SeletorIdioma";
import SeoRota from "../components/SeoRota";
import { registrarRecente } from "../lib/recentes";
import { tl } from "../i18n";

gsap.registerPlugin(ScrollTrigger);

const NAV_ITEMS = [
  { to: "/", label: tl("Início"), icon: MdHome },
  { to: "/templates", label: tl("Modelos"), icon: MdGridView },
  { to: "/config", label: tl("Configurações"), icon: MdTune },
  { to: "/preview", label: tl("Visualização"), icon: MdVisibility },
  { to: "/talonario", label: tl("Talonário"), icon: MdReceiptLong },
  { to: "/imprimir-pdf", label: tl("Imprimir PDF"), icon: MdPictureAsPdf },
  { to: "/numerar-pdf", label: tl("Numerar PDF"), icon: MdPin },
  { to: "/cartao-de-visita", label: tl("Cartão de visita"), icon: MdBadge },
  { to: "/bottons", label: tl("Bottons"), icon: MdRadioButtonChecked },
  { to: "/calendarios", label: tl("Calendários"), icon: MdCalendarMonth },
  { to: "/estudio", label: tl("Estúdio de impressão"), icon: MdTune },
  { to: "/mockup-catalogo", label: tl("Mockup catálogo"), icon: MdAutoStories },
  { to: "/qr-code", label: tl("QR Code"), icon: MdQrCode2 },
  { to: "/cartazes", label: tl("Cartazes"), icon: MdLocalOffer },
  { to: "/cardapios", label: tl("Cardápios"), icon: MdRestaurantMenu },
  { to: "/polaroides", label: tl("Polaroides"), icon: MdPhotoLibrary },
  { to: "/encarte", label: tl("Encarte"), icon: MdViewModule },
  { to: "/adesivos", label: tl("Adesivos"), icon: MdSell },
  { to: "/passatempos", label: tl("Passatempos"), icon: MdExtension },
  { to: "/etiquetas", label: tl("Etiquetas escolares"), icon: MdLabel },
  { to: "/capas", label: tl("Capas"), icon: MdMenuBook },
  { to: "/embalagens", label: tl("Embalagens"), icon: MdInventory2 },
  { to: "/sobre", label: tl("Sobre"), icon: MdFavorite },
  { to: "/projetos", label: tl("Meus projetos"), icon: MdFolderOpen },
];

// Menu agrupado por assunto: cada grupo abre uma lista com as ferramentas dele.
const GRUPOS = [
  { id: "inicio", nome: tl("Início"), icon: MdHome, itens: ["/", "/projetos"] },
  { id: "agenda", nome: tl("Agenda"), icon: MdAutoStories, itens: ["/templates", "/config", "/preview", "/calendarios", "/estudio", "/mockup-catalogo"] },
  { id: "papelaria", nome: tl("Papelaria"), icon: MdMenuBook, itens: ["/capas", "/cartao-de-visita", "/qr-code", "/bottons", "/adesivos", "/etiquetas", "/polaroides", "/passatempos", "/embalagens"] },
  { id: "comercio", nome: tl("Comércio"), icon: MdLocalOffer, itens: ["/talonario", "/cartazes", "/cardapios", "/encarte"] },
  { id: "imprimir", nome: tl("Imprimir PDF"), curto: tl("Imprimir"), icon: MdPictureAsPdf, itens: ["/imprimir-pdf", "/numerar-pdf"] },
  { id: "sobre", nome: tl("Sobre"), icon: MdFavorite, itens: ["/sobre"] },
];
const ITEM = Object.fromEntries(NAV_ITEMS.map((n) => [n.to, n]));

function MenuGrupos() {
  const location = useLocation();
  const [aberto, setAberto] = useState(null);
  const raiz = useRef(null);
  useEffect(() => { setAberto(null); }, [location.pathname]);
  useEffect(() => {
    const fora = (e) => { if (raiz.current && !raiz.current.contains(e.target)) setAberto(null); };
    const esc = (e) => { if (e.key === "Escape") setAberto(null); };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", fora); document.removeEventListener("keydown", esc); };
  }, []);
  const base = "flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 flex-1 min-w-0 px-1 sm:px-3.5 py-1.5 sm:py-2.5 whitespace-nowrap rounded-lg text-[10px] sm:text-xs leading-tight font-semibold transition-all";
  const on = "bg-[#24344D] text-[#F6F1E7] shadow-sm";
  const off = "text-[#6B6458] hover:bg-[#EFE4C8] hover:text-[#24344D]";
  return (
    <nav ref={raiz} aria-label={tl("Navegação principal")} className="order-last xl:order-none w-full max-w-3xl xl:max-w-[820px] xl:flex-1 xl:w-auto mx-auto xl:mx-0 flex items-center gap-1 bg-[#F1EADB] border border-[#D8CBA8] rounded-xl p-1 shadow-inner relative">
      {GRUPOS.map((g) => {
        const Icon = g.icon;
        const ativoGrupo = g.itens.includes(location.pathname);
        const atual = ativoGrupo && g.itens.length > 1 ? ITEM[location.pathname]?.label : null;
        if (g.itens.length === 1) {
          return (
            <NavLink key={g.id} to={g.itens[0]} title={g.nome} className={({ isActive }) => `${base} ${isActive ? on : off}`}>
              {({ isActive }) => (<><Icon className="w-4 h-4 shrink-0" /><span className={`whitespace-nowrap ${isActive ? "" : "max-sm:sr-only"}`}>{g.curto || g.nome}</span></>)}
            </NavLink>
          );
        }
        const open = aberto === g.id;
        return (
          <div key={g.id} className={`relative min-w-0 flex ${g.itens.includes(location.pathname) ? "flex-[1.5] sm:min-w-fit" : "flex-1 sm:min-w-fit"}`}>
            <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setAberto(open ? null : g.id)} className={`${base} w-full ${ativoGrupo ? on : off} ${open && !ativoGrupo ? "bg-[#EFE4C8]" : ""}`} title={g.nome}>
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex items-center gap-0.5 max-w-full"><span className={atual ? "truncate max-w-[9.5rem]" : `whitespace-nowrap ${ativoGrupo ? "" : "max-sm:sr-only"}`}>{atual || g.nome}</span><MdExpandMore className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} /></span>
            </button>
            {open && (
              <div role="menu" className="absolute left-0 top-full mt-2 z-50 min-w-[210px] bg-[#FBF8F1] border border-[#D8CBA8] rounded-xl shadow-lg p-1.5 flex flex-col gap-0.5">
                {g.itens.map((to) => {
                  const { label, icon: I } = ITEM[to];
                  return (
                    <NavLink key={to} to={to} role="menuitem" className={({ isActive }) => `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold ${isActive ? "bg-[#24344D] text-[#F6F1E7]" : "text-[#24344D] hover:bg-[#EFE4C8]"}`}>
                      <I className="w-4 h-4 shrink-0" />{label}
                    </NavLink>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export default function AppLayout() {
  const settings = useAgendaSettings();
  const builder = useAgendaBuilder();
  const navigate = useNavigate();
  const location = useLocation();
  const { escala: escalaFonte } = fonteCfg.useStore();

  useEffect(() => {
    const st = document.createElement("style");
    st.textContent = cssFonte(escalaFonte);
    document.head.appendChild(st);
    return () => st.remove();
  }, [escalaFonte]);

  const rotaPropria = ["/", "/talonario", "/sobre", "/imprimir-pdf", "/numerar-pdf", "/cartao-de-visita", "/bottons", "/calendarios", "/mockup-catalogo", "/estudio", "/estudio/caligrafia", "/estudio/mockup", "/qr-code", "/cartazes", "/cardapios", "/polaroides", "/encarte", "/adesivos", "/etiquetas", "/passatempos", "/capas", "/embalagens"].includes(location.pathname);
  const headerRef = useRef(null);
  const mainRef = useRef(null);

  // Altura do cabeçalho fixo (as pré-visualizações fixas se posicionam logo abaixo dele).
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;
    const aplica = () => document.documentElement.style.setProperty("--cab-h", `${el.offsetHeight}px`);
    aplica();
    const ro = new ResizeObserver(aplica);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Cabeçalho entra suavemente uma única vez, ao montar o app.
  useEffect(() => {
    animateHeaderIn(headerRef.current);
  }, []);

  // A cada troca de rota, o conteúdo principal recebe um fade + leve subida
  // — dá sensação de transição de página sem precisar de rota animada.
  //
  // Também é aqui que resolvemos um bug de navegação: se o usuário rolar a
  // página (ex.: Sobre, que é longa e usa ScrollTrigger) e trocar de rota, o
  // React Router NÃO reseta o scroll do navegador sozinho. O resultado é
  // "aterrissar" na página nova já rolado lá embaixo — às vezes além da
  // altura do conteúdo dela — dando a impressão de que a página não
  // carregou, e só um F5 (que reseta o scroll) resolvia. Por isso, a cada
  // troca de rota: voltamos o scroll pro topo e mandamos o ScrollTrigger
  // recalcular as posições dos triggers da página recém-montada.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    registrarRecente(location.pathname);

    const tween = animatePageIn(mainRef.current);

    // Espera o próximo frame (DOM da nova página já pintado) antes de
    // recalcular; refresh() antes disso mediria a página anterior/errada.
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      tween?.kill();
      cancelAnimationFrame(raf);
    };
  }, [location.pathname]);

  // Imprimir de qualquer página: se não estivermos na Visualização, navega
  // até lá primeiro (é onde o miolo completo é renderizado) e só então
  // dispara o diálogo de impressão do navegador.
  const handlePrintClick = () => {
    if (location.pathname !== "/preview") {
      navigate("/preview");
      setTimeout(() => settings.handlePrint(), 350);
    } else {
      settings.handlePrint();
    }
  };

  return (
    <div className="min-h-screen print:!bg-none print:!bg-white bg-[#F6F1E7] flex flex-col font-sans text-[#2B2A28]" style={{ backgroundImage: "var(--fundo-grad)", backgroundAttachment: "fixed" }}>
      <SeoRota />
      <Toaster position="bottom-right" toastOptions={{ className: "toast-tema", style: { borderRadius: "14px", fontSize: "13px", fontWeight: 600 } }} />

      <header
        ref={headerRef}
        className="sticky top-0 z-40 bg-[#FBF8F1]/90 backdrop-blur-md border-b border-[#D8CBA8] print:hidden"
      >
        <div aria-hidden="true" className="h-[3px] w-full bg-gradient-to-r from-[var(--acento)] via-[var(--ouro)] to-[var(--destaque)] opacity-90" />
        <div className="max-w-7xl 2xl:max-w-[2100px] mx-auto px-4 sm:px-6 py-2 md:py-3 flex flex-wrap xl:flex-nowrap items-center justify-center gap-x-6 gap-y-2">
          {/* Marca */}
          <Link to="/" aria-label={tl("Ir para o início")} className="flex items-center justify-center gap-3 shrink-0">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-[#24344D] shadow-[2px_2px_0_0_var(--ouro)]">
              <span
                className="text-[#F6F1E7] text-base leading-none"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                M
              </span>
            </div>
            <div className="hidden sm:flex items-baseline gap-2.5">
              <p
                className="text-xl font-semibold tracking-tight text-[#24344D]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >{tl("Miolos de Agenda")}</p>
              <span className="text-[9px] uppercase tracking-[0.15em] bg-[#EFE4C8] text-[#8B6A1F] px-2 py-0.5 font-semibold rounded-full border border-[#DEC98B]">{tl("Beta")}</span>
            </div>
          </Link>

          {/* Navegação entre páginas (agrupada) */}
          <MenuGrupos />

          <SeletorIdioma />
          <SeletorTema />

          {/* Ação principal — o Talonário tem seu próprio botão de impressão
              em lote (numeração/marca d'água), então o botão global de PDF
              da agenda fica escondido nessa rota para não confundir. */}
          {!rotaPropria && (
            <button
              onClick={handlePrintClick}
              className="relative shrink-0 bg-[#8B2E3F] hover:bg-[#7A2837] text-[#FBF8F1] text-xs font-semibold py-2.5 px-4 sm:px-5 rounded-lg flex items-center gap-2 transition-all shadow-[0_2px_0_0_var(--dsombra)] hover:shadow-[0_1px_0_0_var(--dsombra)] hover:translate-y-px active:translate-y-0.5 active:shadow-none"
            >
              <MdPrint className="w-4 h-4" />
              <span className="hidden sm:inline">{tl("Gerar Impressão / PDF")}</span>
            </button>
          )}
        </div>
      </header>

      <main ref={mainRef} className="flex-1 print:p-0 print:overflow-visible">
        <EtapasAgenda />
        <ErrorBoundary key={location.pathname}>
          <Suspense fallback={<div role="status" aria-live="polite" style={{ minHeight: "40vh", display: "grid", placeItems: "center", opacity: 0.6, fontSize: 14 }}>{tl("Carregando…")}</div>}>
            <Outlet context={{ settings, builder }} />
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  );
}
