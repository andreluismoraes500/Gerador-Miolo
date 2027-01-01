// src/App.jsx
//
// Ponto de entrada das rotas. O estado da agenda (useAgendaSettings /
// useAgendaBuilder) vive em AppLayout e é repassado às páginas via
// <Outlet context /> — assim nada se perde ao navegar entre elas.

import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./layout/AppLayout";
import HomePage from "./pages/HomePage";
const NumerarPdfPage = lazy(() => import("./pages/NumerarPdfPage"));
const ImprimirPdfPage = lazy(() => import("./pages/ImprimirPdfPage"));
const CartaoVisitaPage = lazy(() => import("./pages/CartaoVisitaPage"));
const BottonsPage = lazy(() => import("./pages/BottonsPage"));
const CalendarioPage = lazy(() => import("./pages/CalendarioPage"));
const MockupCatalogoPage = lazy(() => import("./pages/MockupCatalogoPage"));
const QrCodePage = lazy(() => import("./pages/QrCodePage"));
const CartazesPage = lazy(() => import("./pages/CartazesPage"));
const EstudioShell = lazy(() => import("./studio/shell/EstudioShell"));
const WorkspacePage = lazy(() => import("./studio/WorkspacePage"));
const CaligrafiaStudio = lazy(() => import("./studio/CaligrafiaStudio"));
const StudioMockup = lazy(() => import("./studio/StudioPage"));
const CardapiosPage = lazy(() => import("./pages/CardapiosPage"));
const PolaroidesPage = lazy(() => import("./pages/PolaroidesPage"));
const EncartePage = lazy(() => import("./pages/EncartePage"));
const AdesivosPage = lazy(() => import("./pages/AdesivosPage"));
const EtiquetasPage = lazy(() => import("./pages/EtiquetasPage"));
const PassatemposPage = lazy(() => import("./pages/PassatemposPage"));
const CapasPage = lazy(() => import("./pages/CapasPage"));
const EmbalagensPage = lazy(() => import("./pages/EmbalagensPage"));
const TemplatesPage = lazy(() => import("./pages/TemplatesPage"));
const ConfigPage = lazy(() => import("./pages/ConfigPage"));
const PreviewPage = lazy(() => import("./pages/PreviewPage"));
const TalonarioPage = lazy(() => import("./pages/TalonarioPage"));
const SobrePage = lazy(() => import("./pages/SobrePage"));
const ProjetosPage = lazy(() => import("./pages/ProjetosPage"));
import { AgendaConfigProvider } from "./context/AgendaConfigContext";
import { AgendaDataProvider } from "./context/AgendaDataContext";
import { BusinessProfileProvider } from "./context/BusinessProfileContext";

export default function App() {
  return (
    <AgendaConfigProvider>
      <AgendaDataProvider>
        <BusinessProfileProvider initialProfileId="default">
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<HomePage />} />
                <Route path="templates" element={<TemplatesPage />} />
                <Route path="config" element={<ConfigPage />} />
                <Route path="preview" element={<PreviewPage />} />
                {/* Talonário agora vive dentro do layout principal do app,
                    compartilhando cabeçalho, navegação e (crucialmente) o
                    print.css global — antes ele ficava fora do AppLayout e,
                    ao ser acessado direto, carregava sem Tailwind/CSS de
                    impressão nenhum. */}
                <Route path="talonario" element={<TalonarioPage />} />
                <Route path="imprimir-pdf" element={<ImprimirPdfPage />} />
                <Route path="numerar-pdf" element={<NumerarPdfPage />} />
                <Route path="cartao-de-visita" element={<CartaoVisitaPage />} />
                <Route path="bottons" element={<BottonsPage />} />
                <Route path="calendarios" element={<CalendarioPage />} />
                <Route path="mockup-agenda" element={<Navigate to="/mockup-catalogo" replace />} />
                <Route path="mockup-cenas" element={<Navigate to="/mockup-catalogo" replace />} />
                <Route path="mockup-catalogo" element={<MockupCatalogoPage />} />
                <Route path="qr-code" element={<QrCodePage />} />
                <Route path="cartazes" element={<CartazesPage />} />
                <Route path="cardapios" element={<CardapiosPage />} />
                <Route path="estudio" element={<EstudioShell />}>
                  <Route index element={<WorkspacePage />} />
                  <Route path="caligrafia" element={<CaligrafiaStudio />} />
                  <Route path="mockup" element={<StudioMockup />} />
                </Route>
                <Route path="polaroides" element={<PolaroidesPage />} />
                <Route path="encarte" element={<EncartePage />} />
                <Route path="adesivos" element={<AdesivosPage />} />
                <Route path="etiquetas" element={<EtiquetasPage />} />
                <Route path="passatempos" element={<PassatemposPage />} />
                <Route path="capas" element={<CapasPage />} />
                <Route path="embalagens" element={<EmbalagensPage />} />
                <Route path="sobre" element={<SobrePage />} />
                <Route path="projetos" element={<ProjetosPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </BusinessProfileProvider>
      </AgendaDataProvider>
    </AgendaConfigProvider>
  );
}
