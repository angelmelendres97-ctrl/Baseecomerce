import React, { useRef } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";

// De Riobamba (2.754 m) a la cumbre del Chimborazo (6.263 m)
const BASE = 2754;
const SUMMIT = 6263;

const formatMeters = (n: number) => n.toLocaleString("es-EC").replace(",", ".");

/**
 * Barra de progreso superior + altímetro lateral: al bajar por la página
 * "subes" hacia la cima.
 */
const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  const markerTop = useTransform(progress, (v) => `${(1 - v) * 100}%`);
  const label = useRef<HTMLSpanElement>(null);

  useMotionValueEvent(progress, "change", (v) => {
    if (!label.current) return;
    label.current.textContent =
      v > 0.985 ? "CIMA" : `${formatMeters(Math.round(BASE + (SUMMIT - BASE) * v))} m`;
  });

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-violet"
        style={{ scaleX: progress }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-5 top-1/2 z-40 hidden h-44 -translate-y-1/2 mix-blend-difference 2xl:block"
      >
        <div className="relative h-full w-px bg-white/30">
          <motion.div
            className="absolute inset-x-0 bottom-0 top-0 origin-bottom bg-white"
            style={{ scaleY: progress }}
          />
          <motion.div className="absolute left-1/2" style={{ top: markerTop }}>
            <span className="absolute -left-[5px] -top-[5px] block h-[10px] w-[10px] rotate-45 bg-white" />
            <span
              ref={label}
              className="absolute right-4 top-0 -translate-y-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.18em] text-white"
            >
              {formatMeters(BASE)} m
            </span>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default ScrollProgress;
