import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowDown, ArrowRight, ShieldCheck, TrendingUp, Zap } from "lucide-react";
import { EASE, ENTER_DELAY, Magnetic, Reveal, TextReveal, useScrollFx } from "@/components/motion";
import { whatsappLink } from "@/lib/contact";

const services = ["Sitios web", "Tiendas online", "Plataformas empresariales", "Sistemas a medida"];

const RotatingService = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % services.length), 2600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="relative inline-flex h-[2.1em] items-center overflow-hidden align-bottom">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={services[index]}
          className="inline-block whitespace-nowrap rounded-md bg-navy px-2.5 py-1 text-white"
          initial={{ y: "110%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-110%", opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {services[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

type ChipProps = {
  className: string;
  depth: number;
  px: MotionValue<number>;
  py: MotionValue<number>;
  delay: number;
  children: React.ReactNode;
};

/** Tarjeta flotante que se desplaza con el cursor según su profundidad. */
const FloatingChip = ({ className, depth, px, py, delay, children }: ChipProps) => {
  const x = useTransform(px, (v) => v * depth);
  const y = useTransform(py, (v) => v * depth);
  return (
    <motion.div className={`absolute ${className}`} style={{ x, y }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.6, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: ENTER_DELAY + delay, type: "spring", stiffness: 180, damping: 16 }}
      >
        <div
          style={{ animationDuration: `${5 + depth * 30}s` }}
          className="animate-float flex items-center gap-3 rounded-2xl border-[1.5px] border-navy bg-white px-4 py-3 shadow-[5px_5px_0_#0B0F3B]"
        >
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
};

const Hero = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // Salida ligada al scroll: el contenido se eleva y se desvanece
  const fx = useScrollFx();
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const discY = useTransform(scrollYProgress, [0, 1], [0, 240]);

  // Parallax con el cursor
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const px = useSpring(pointerX, { stiffness: 60, damping: 18 });
  const py = useSpring(pointerY, { stiffness: 60, damping: 18 });
  const mascotX = useTransform(px, (v) => v * 0.05);
  const mascotY = useTransform(py, (v) => v * 0.05);
  const ringX = useTransform(px, (v) => v * -0.03);
  const ringY = useTransform(py, (v) => v * -0.03);

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.set(e.clientX - rect.left - rect.width / 2);
    pointerY.set(e.clientY - rect.top - rect.height / 2);
  };

  return (
    <section
      ref={ref}
      onPointerMove={onPointerMove}
      className="relative flex min-h-[100svh] items-center overflow-hidden pb-24 pt-32 sm:pb-28"
      aria-label="Sección principal: desarrollo de software"
    >
      {/* Patrón institucional (zigzag de cumbres) */}
      <div aria-hidden="true" className="brand-pattern pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-paper" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Texto */}
          <motion.div style={fx ? { y: contentY, opacity: contentOpacity } : undefined} className="text-center lg:text-left">
            <Reveal immediate delay={ENTER_DELAY} y={14}>
              <p className="eyebrow">Soluciones tecnológicas · Ecuador</p>
            </Reveal>

            <TextReveal
              as="h1"
              immediate
              delay={ENTER_DELAY + 0.1}
              className="mt-6 text-[2.6rem] font-bold leading-[1.02] tracking-[-0.02em] sm:text-6xl xl:text-[4.9rem]"
              segments={[
                { text: "Creamos soluciones que" },
                { text: "impulsan tu negocio", className: "text-gradient" },
              ]}
            />

            <Reveal immediate delay={ENTER_DELAY + 0.5} y={18}>
              <p className="mt-6 flex flex-wrap items-center justify-center gap-x-3 text-xs font-medium uppercase tracking-[0.16em] sm:text-sm lg:justify-start">
                <span className="text-azul">→</span>
                <RotatingService />
              </p>
            </Reveal>

            <Reveal immediate delay={ENTER_DELAY + 0.6} y={18}>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-soft sm:text-lg lg:mx-0">
                Somos una empresa de desarrollo enfocada en resultados. Diseñamos{" "}
                <span className="font-semibold text-fg">sitios rápidos, seguros y escalables</span> que te
                ayudan a vender más, automatizar procesos y destacar online. Desde landing pages hasta
                sistemas empresariales completos.
              </p>
            </Reveal>

            <Reveal immediate delay={ENTER_DELAY + 0.72} y={18}>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                <Magnetic>
                  <a
                    href={whatsappLink(
                      "Hola, estoy interesado en conocer más sobre sus servicios de desarrollo de software. ¿Podrían ayudarme con una cotización adaptada a mi empresa?"
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary group"
                  >
                    Solicita una cotización
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </a>
                </Magnetic>
                <Link to="/portafolio" className="btn-ghost">
                  Ver portafolio
                </Link>
              </div>
            </Reveal>

          </motion.div>

          {/* Mascota sobre un disco violeta, con órbita y tarjetas flotantes */}
          <motion.div
            style={fx ? { y: visualY } : undefined}
            className="relative mx-auto aspect-square w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[520px]"
          >
            <motion.div style={fx ? { y: discY } : undefined} className="absolute inset-0" aria-hidden="true">
              <motion.div
                className="absolute inset-[9%] rounded-full bg-violet"
                initial={{ scale: 0, y: 120 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ delay: ENTER_DELAY, duration: 1.3, ease: EASE }}
              />
            </motion.div>

            <motion.div style={{ x: ringX, y: ringY }} className="absolute inset-0" aria-hidden="true">
              <motion.div
                className="absolute inset-0 animate-spin-slow rounded-full border-[1.5px] border-dashed border-navy/30"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: ENTER_DELAY + 0.3, duration: 1.2, ease: EASE }}
              >
                <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border-[1.5px] border-navy bg-azul" />
                <span className="absolute -bottom-1.5 left-1/4 h-3 w-3 rounded-full bg-navy" />
              </motion.div>
            </motion.div>

            <motion.div style={{ x: mascotX, y: mascotY }} className="absolute inset-0">
              <motion.img
                src="/images/img-hero.webp"
                alt="Mascota de CodeCima programando soluciones digitales para empresas"
                width={800}
                height={800}
                className="relative h-full w-full object-contain"
                initial={{ opacity: 0, scale: 0.8, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: ENTER_DELAY + 0.25, duration: 1.2, ease: EASE }}
              />
            </motion.div>

            <FloatingChip className="-left-2 top-[10%] sm:-left-8" depth={0.09} px={px} py={py} delay={0.9}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet text-white">
                <TrendingUp size={18} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-lg font-bold leading-none text-navy">50+</span>
                <span className="text-[11px] text-navy/60">clientes</span>
              </span>
            </FloatingChip>

            <FloatingChip className="-right-1 top-[44%] sm:-right-6" depth={0.13} px={px} py={py} delay={1.05}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-azul text-white">
                <Zap size={18} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-lg font-bold leading-none text-navy">Rápido</span>
                <span className="text-[11px] text-navy/60">y optimizado</span>
              </span>
            </FloatingChip>

            <FloatingChip className="bottom-[2%] left-[6%]" depth={0.06} px={px} py={py} delay={1.2}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white">
                <ShieldCheck size={18} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-lg font-bold leading-none text-navy">Seguro</span>
                <span className="text-[11px] text-navy/60">y escalable</span>
              </span>
            </FloatingChip>
          </motion.div>
        </div>
      </div>

      {/* Indicador de scroll */}
      <motion.div
        aria-hidden="true"
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 sm:block"
        style={fx ? { opacity: contentOpacity } : undefined}
      >
        <motion.div
          className="flex flex-col items-center gap-2 text-fg/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: ENTER_DELAY + 1.5, duration: 1 }}
        >
          <span className="text-[10px] font-medium uppercase tracking-[0.3em]">Desliza</span>
          <span className="animate-float [animation-duration:1.8s]">
            <ArrowDown size={14} />
          </span>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero;
