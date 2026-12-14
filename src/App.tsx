import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Rutas: el inicio va en el paquete principal; el resto se carga bajo demanda
import Index from "./pages/Index";

const loaders = {
  Productos: () => import("./pages/Productos"),
  CimaCuadra: () => import("./pages/CimaCuadra"),
  Portafolio: () => import("./pages/Portafolio"),
  Precios: () => import("./pages/Precios"),
  PlanDetails: () => import("./pages/PlanDetails"),
  Nosotros: () => import("./pages/Nosotros"),
  Contacto: () => import("./pages/Contacto"),
  Cotizar: () => import("./pages/Cotizar"),
  Legal: () => import("./pages/Legal"),
  NotFound: () => import("./pages/NotFound"),
};
const Productos = lazy(loaders.Productos);
const CimaCuadra = lazy(loaders.CimaCuadra);
const Portafolio = lazy(loaders.Portafolio);
const Precios = lazy(loaders.Precios);
const PlanDetails = lazy(loaders.PlanDetails);
const Nosotros = lazy(loaders.Nosotros);
const Contacto = lazy(loaders.Contacto);
const Cotizar = lazy(loaders.Cotizar);
const Legal = lazy(loaders.Legal);
const NotFound = lazy(loaders.NotFound);

// Panel administrativo: paquete aparte que no se precarga para los visitantes
const AdminApp = lazy(() => import("./admin/AdminApp"));

/** Descarga el resto de páginas en segundo plano para que navegar sea inmediato. */
const preloadPages = () =>
  Object.values(loaders).forEach((load) => void load());

import Navbar from "./components/layout/Navbar";
import FloatingActions from "./components/layout/FloatingActions";
import ScrollProgress from "./components/motion/ScrollProgress";
import SmoothScroll, { scrollToTop } from "./components/motion/SmoothScroll";
import { prefetchCatalog } from "./hooks/useCatalog";

const queryClient = new QueryClient();

/**
 * Rutas con transición: la página saliente termina su animación de salida
 * (cortina) antes de montar la nueva. El scroll se reinicia mientras la
 * pantalla está cubierta.
 */
const AnimatedRoutes = () => {
  const location = useLocation();

  useEffect(() => {
    const idle =
      window.requestIdleCallback ??
      ((cb: () => void) => window.setTimeout(cb, 1500));
    idle(() => {
      preloadPages();
      prefetchCatalog(queryClient);
    });
  }, []);

  return (
    <Suspense fallback={null}>
      <AnimatePresence mode="wait" onExitComplete={scrollToTop}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Index />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/cimacuadra" element={<CimaCuadra />} />
          <Route path="/portafolio" element={<Portafolio />} />
          <Route path="/precios" element={<Precios />} />
          <Route
            path="/precios/:categoryId/:planId"
            element={<PlanDetails />}
          />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/cotizar" element={<Cotizar />} />
          <Route path="/legal" element={<Legal />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
};

/** Sitio público: navegación, scroll suave, cortina y botones flotantes. */
const PublicSite = () => (
  <>
    <SmoothScroll />
    <div>
      <ScrollProgress />
      <Navbar />
      <AnimatedRoutes />
      <FloatingActions />
    </div>
  </>
);

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            {/* /admin no usa la navegación ni los efectos del sitio público */}
            <Routes>
              <Route
                path="/admin/*"
                element={
                  <Suspense fallback={null}>
                    <AdminApp />
                  </Suspense>
                }
              />
              <Route path="*" element={<PublicSite />} />
            </Routes>
            <Toaster />
            <Sonner />
          </BrowserRouter>
        </MotionConfig>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
