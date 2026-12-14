import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import Logo from "@/components/Logo";

const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const;

// Silueta de cumbres en el borde superior de la cortina
const PEAKS =
  "polygon(0 100%, 0 62%, 12% 38%, 21% 55%, 34% 18%, 43% 44%, 55% 0, 66% 40%, 76% 22%, 88% 52%, 100% 30%, 100% 100%)";

type PanelProps = {
  color: string;
  from: string;
  to: string;
  exit: string;
  delayIn: number;
  delayOut: number;
  logo?: boolean;
};

const Panel = ({ color, from, to, exit, delayIn, delayOut, logo }: PanelProps) => (
  <motion.div
    aria-hidden="true"
    className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[100dvh]"
    style={{ background: color }}
    initial={{ y: from }}
    animate={{ y: to, transition: { duration: 0.75, ease: CURTAIN_EASE, delay: delayIn } }}
    exit={{ y: exit, transition: { duration: 0.6, ease: CURTAIN_EASE, delay: delayOut } }}
  >
    <div
      className="absolute inset-x-0 bottom-[calc(100%-1px)] h-[24vh]"
      style={{ background: color, clipPath: PEAKS }}
    />
    {logo && (
      <div className="absolute inset-0 flex items-center justify-center">
        <Logo variant="white" className="h-16 w-16" />
      </div>
    )}
  </motion.div>
);

/**
 * Envuelve cada página. Al salir, una montaña sube y cubre la pantalla;
 * al entrar, sigue subiendo y descubre la página nueva.
 */
const PageTransition = ({ children }: { children: React.ReactNode }) => {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.3 } }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <>
      {children}

      {/* Salida: suben desde abajo hasta cubrir */}
      <Panel color="#7C3AED" from="130%" to="130%" exit="0%" delayIn={0} delayOut={0} />
      <Panel color="#0B0F3B" from="130%" to="130%" exit="0%" delayIn={0} delayOut={0.1} logo />

      {/* Entrada: empiezan cubriendo y se van por arriba */}
      <Panel color="#7C3AED" from="0%" to="-130%" exit="-130%" delayIn={0.12} delayOut={0} />
      <Panel color="#0B0F3B" from="0%" to="-130%" exit="-130%" delayIn={0} delayOut={0} logo />
    </>
  );
};

export default PageTransition;
