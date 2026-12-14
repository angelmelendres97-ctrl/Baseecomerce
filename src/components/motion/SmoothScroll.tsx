import { useEffect } from "react";
import Lenis from "lenis";

let lenis: Lenis | null = null;

/** Salta al inicio sin animación (se usa mientras la cortina cubre la pantalla). */
export const scrollToTop = () => {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
};

/** Vuelve arriba con animación (botón "volver arriba"). */
export const scrollToTopSmooth = () => {
  if (lenis) lenis.scrollTo(0, { duration: 1.4 });
  else window.scrollTo({ top: 0, behavior: "smooth" });
};

/** Bloquea el scroll de la página (menú móvil abierto). */
export const lockScroll = (locked: boolean) => {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
};

const SmoothScroll = () => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, autoRaf: true });

    return () => {
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  return null;
};

export default SmoothScroll;
