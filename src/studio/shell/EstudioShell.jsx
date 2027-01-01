// App Shell do Estúdio: barra enxuta (marca, modos, ações) e as telas dos modos carregadas sob demanda.
import { Suspense, useLayoutEffect, useState } from "react";
import { NavLink, Outlet, Link, useOutletContext } from "react-router-dom";
import { MdStorefront, MdTune, MdGesture, Md3dRotation, MdAdd, MdPictureAsPdf } from "react-icons/md";
import { toast } from "react-hot-toast";
import { documentoStore } from "../../lib/documento";
import { tl } from "../../i18n";

export const EVT_EXPORTAR = "estudio:exportar";
export const EVT_NOVO = "estudio:novo";
const MODOS = [
  { to: "/", fim: true, nome: () => tl("Vitrine"), icon: MdStorefront },
  { to: "/estudio", fim: true, nome: () => tl("Workspace"), icon: MdTune },
  { to: "/estudio/caligrafia", nome: () => tl("Caligrafia"), icon: MdGesture },
  { to: "/estudio/mockup", nome: () => tl("Mockup 2D/3D"), icon: Md3dRotation },
];

export default function EstudioShell() {
  const ctx = useOutletContext();
  const [topo, setTopo] = useState(64);
  useLayoutEffect(() => {
    const hd = document.querySelector("header");
    const medir = () => hd && setTopo(Math.max(0, Math.round(hd.getBoundingClientRect().bottom)));
    medir(); window.addEventListener("resize", medir); window.addEventListener("scroll", medir, { passive: true });
    return () => { window.removeEventListener("resize", medir); window.removeEventListener("scroll", medir); };
  }, []);
  const novo = () => {
    if (!window.confirm(tl("Começar um novo documento? As configurações atuais serão substituídas."))) return;
    documentoStore.resetar(); window.dispatchEvent(new Event(EVT_NOVO)); toast.success(tl("Novo documento criado."));
  };
  return (
    <div>
      <div data-estudio-bar style={{ top: topo }} className="sticky z-30 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[#E5E8EF] bg-white/90 backdrop-blur px-4 py-2">
        <Link to="/estudio" className="flex items-center gap-2 font-extrabold text-[#24344D] tracking-tight"><span className="grid h-7 w-7 place-items-center rounded-lg bg-[#24344D] text-xs text-white">GM</span><span className="hidden sm:inline">Gerador Miolo</span></Link>
        <nav aria-label={tl("Modos do estúdio")} className="flex items-center gap-1 rounded-xl bg-[#F1F3F8] p-1">
          {MODOS.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.fim} className={({ isActive }) => `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${isActive && m.to !== "/" ? "bg-white text-[#24344D] shadow-sm" : "text-[#697386] hover:text-[#24344D]"}`}>
              <m.icon className="h-4 w-4" /><span className="hidden md:inline">{m.nome()}</span><span className="md:hidden">{m.nome().split(" ")[0]}</span>
            </NavLink>))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={novo} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E8EF] bg-white px-3 text-xs font-semibold text-[#24344D] hover:border-[#24344D]"><MdAdd className="h-4 w-4" />{tl("Novo documento")}</button>
          <button type="button" onClick={() => window.dispatchEvent(new Event(EVT_EXPORTAR))} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#24344D] px-3 text-xs font-semibold text-white hover:bg-[#354B6B]"><MdPictureAsPdf className="h-4 w-4" />{tl("Exportar PDF")}</button>
        </div>
      </div>
      <Suspense fallback={<div className="p-10 text-center text-sm text-[#697386]">{tl("Carregando…")}</div>}><Outlet context={ctx} /></Suspense>
    </div>
  );
}
