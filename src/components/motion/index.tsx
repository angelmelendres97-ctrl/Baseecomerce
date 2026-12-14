import React, { useEffect, useRef, useSyncExternalStore } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Los efectos ligados al scroll (parallax, 3D) solo se activan en escritorio
 * con ratón: en pantallas táctiles obligan a repintar en cada fotograma y
 * restan fluidez. Allí quedan únicamente las animaciones de entrada.
 */
const FX_QUERY = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";
const subscribeFx = (cb: () => void) => {
  const mq = window.matchMedia(FX_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
export const useScrollFx = () =>
  useSyncExternalStore(
    subscribeFx,
    () => window.matchMedia(FX_QUERY).matches,
    () => true
  );

/** Curva de salida suave usada en todo el sitio. */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Las animaciones de entrada esperan a que la cortina de página se levante. */
export const ENTER_DELAY = 0.55;

const VIEWPORT = { once: true, margin: "0px 0px -12% 0px" } as const;

/* ------------------------------------------------------------------ */
/* Reveal: aparece al entrar en pantalla                               */
/* ------------------------------------------------------------------ */

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** Desplazamiento inicial en px. */
  y?: number;
  x?: number;
  /** Anima al montar en lugar de esperar al scroll (para cabeceras). */
  immediate?: boolean;
};

export const Reveal = ({
  children,
  className,
  delay = 0,
  y = 32,
  x = 0,
  immediate = false,
}: RevealProps) => {
  const hidden = { opacity: 0, y, x };
  const shown = { opacity: 1, y: 0, x: 0 };
  const transition = { duration: 0.9, ease: EASE, delay };

  return immediate ? (
    <motion.div className={className} initial={hidden} animate={shown} transition={transition}>
      {children}
    </motion.div>
  ) : (
    <motion.div
      className={className}
      initial={hidden}
      whileInView={shown}
      viewport={VIEWPORT}
      transition={transition}
    >
      {children}
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/* Stagger: los hijos entran en cascada                                */
/* ------------------------------------------------------------------ */

type StaggerProps = {
  children: React.ReactNode;
  className?: string;
  gap?: number;
  delay?: number;
  immediate?: boolean;
};

export const Stagger = ({
  children,
  className,
  gap = 0.09,
  delay = 0,
  immediate = false,
}: StaggerProps) => {
  const variants = {
    hidden: {},
    show: { transition: { staggerChildren: gap, delayChildren: delay } },
  };
  return immediate ? (
    <motion.div className={className} variants={variants} initial="hidden" animate="show">
      {children}
    </motion.div>
  ) : (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
    >
      {children}
    </motion.div>
  );
};

export const staggerItem = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: EASE },
  },
};

export const StaggerItem = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <motion.div className={className} variants={staggerItem}>
    {children}
  </motion.div>
);

/* ------------------------------------------------------------------ */
/* TextReveal: el titular sube palabra por palabra tras una máscara    */
/* ------------------------------------------------------------------ */

export type TextSegment = { text: string; className?: string };

type TextRevealProps = {
  segments: TextSegment[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  delay?: number;
  immediate?: boolean;
  id?: string;
};

export const TextReveal = ({
  segments,
  as = "h2",
  className,
  delay = 0,
  immediate = false,
  id,
}: TextRevealProps) => {
  const Tag = motion[as];
  const label = segments.map((s) => s.text).join(" ");
  const words = segments.flatMap((segment) =>
    segment.text
      .split(" ")
      .filter(Boolean)
      .map((word) => ({ word, className: segment.className }))
  );

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.055, delayChildren: delay } },
  };
  const child = {
    hidden: { y: "115%", rotate: 4 },
    show: { y: "0%", rotate: 0, transition: { duration: 0.95, ease: EASE } },
  };

  const trigger = immediate
    ? { animate: "show" }
    : { whileInView: "show", viewport: VIEWPORT };

  return (
    <Tag id={id} className={className} aria-label={label} variants={container} initial="hidden" {...trigger}>
      {words.map(({ word, className: wordClass }, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom"
        >
          <motion.span variants={child} className={cn("inline-block origin-bottom-left", wordClass)}>
            {word}
          </motion.span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
};

/* ------------------------------------------------------------------ */
/* Parallax y ScrollFade: movimiento ligado a la posición del scroll   */
/* ------------------------------------------------------------------ */

export const Parallax = ({
  children,
  className,
  offset = 60,
}: {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  const fx = useScrollFx();
  return (
    <div ref={ref} className={className}>
      <motion.div style={fx ? { y } : undefined} className="h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
};

/** Entra desde abajo y sale por arriba acompañando el scroll (entrada + salida). */
export const ScrollFade = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const opacity = useTransform(scrollYProgress, [0, 0.22, 0.8, 1], [0, 1, 1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.22, 0.8, 1], [60, 0, 0, -60]);
  const scale = useTransform(scrollYProgress, [0, 0.22, 0.8, 1], [0.96, 1, 1, 0.97]);
  const fx = useScrollFx();
  if (!fx) return <Reveal className={className}>{children}</Reveal>;
  return (
    <motion.div ref={ref} className={className} style={{ opacity, y, scale }}>
      {children}
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/* Magnetic: el elemento se acerca al cursor                           */
/* ------------------------------------------------------------------ */

export const Magnetic = ({
  children,
  className,
  strength = 0.3,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className={cn("inline-block", className)}
      style={{ x: sx, y: sy }}
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      {children}
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/* SpotlightCard: tarjeta que se levanta dejando una sombra sólida     */
/* ------------------------------------------------------------------ */

type SpotlightCardProps = {
  children: React.ReactNode;
  className?: string;
  /** Clases del contenedor interno (padding, layout). */
  innerClassName?: string;
  /** Se conserva por compatibilidad; el efecto de elevación es el mismo. */
  tilt?: boolean;
  /** Tarjeta protagonista: fondo violeta. */
  highlighted?: boolean;
  onClick?: () => void;
};

export const SpotlightCard = ({
  children,
  className,
  innerClassName,
  highlighted = false,
  onClick,
}: SpotlightCardProps) => (
  <div
    onClick={onClick}
    className={cn(
      "group/card relative h-full rounded-2xl border-[1.5px] transition-[transform,box-shadow,border-color] duration-300 ease-out",
      "hover:-translate-x-1 hover:-translate-y-1",
      highlighted
        ? "theme-violet border-navy shadow-[6px_6px_0_#0B0F3B] hover:shadow-[10px_10px_0_#2563EB]"
        : "border-[rgb(var(--line)/0.14)] bg-panel hover:border-fg hover:shadow-[6px_6px_0_rgb(var(--brand))]",
      onClick && "cursor-pointer",
      className
    )}
  >
    <div className={cn("relative h-full overflow-hidden rounded-[calc(1rem-1.5px)]", innerClassName)}>
      {children}
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* CountUp: número que cuenta al entrar en pantalla                    */
/* ------------------------------------------------------------------ */

export const CountUp = ({ value, className }: { value: string; className?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const match = value.match(/^(\D*)(\d+)(.*)$/);

  useEffect(() => {
    if (!inView || !match || !ref.current) return;
    const node = ref.current;
    const [, prefix, digits, suffix] = match;
    const controls = animate(0, Number(digits), {
      duration: 1.8,
      ease: EASE,
      onUpdate: (v) => {
        node.textContent = `${prefix}${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {match ? `${match[1]}0${match[3]}` : value}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/* Marquee: cinta infinita que se detiene al pasar el cursor           */
/* ------------------------------------------------------------------ */

export const Marquee = ({
  children,
  className,
  duration = 32,
}: {
  children: React.ReactNode;
  className?: string;
  duration?: number;
}) => (
  <div className={cn("group/marquee relative overflow-hidden", className)}>
    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-paper to-transparent sm:w-24" />
    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-paper to-transparent sm:w-24" />
    <div
      className="flex w-max animate-marquee group-hover/marquee:[animation-play-state:paused]"
      style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
    >
      <div className="flex shrink-0 items-center">{children}</div>
      <div className="flex shrink-0 items-center" aria-hidden="true">
        {children}
      </div>
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Utilidad: progreso de scroll de un elemento                         */
/* ------------------------------------------------------------------ */

export const useSectionProgress = (
  offset: [string, string] = ["start end", "end start"]
): [React.RefObject<HTMLDivElement>, MotionValue<number>] => {
  const ref = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { scrollYProgress } = useScroll({ target: ref, offset: offset as any });
  return [ref, scrollYProgress];
};
