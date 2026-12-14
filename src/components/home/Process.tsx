import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Compass, PenTool, Code2, Rocket } from "lucide-react";
import { Reveal, Stagger, StaggerItem, TextReveal } from "@/components/motion";

const steps = [
  {
    icon: Compass,
    title: "Descubrimiento",
    description:
      "Escuchamos tu idea, entendemos tu negocio y definimos juntos los objetivos y el alcance del proyecto.",
  },
  {
    icon: PenTool,
    title: "Diseño",
    description:
      "Creamos una interfaz a tu medida, pensada para tus usuarios y adaptada a cualquier dispositivo.",
  },
  {
    icon: Code2,
    title: "Desarrollo",
    description:
      "Construimos con código optimizado, seguro y escalable, mostrándote avances durante el proceso.",
  },
  {
    icon: Rocket,
    title: "Lanzamiento y soporte",
    description:
      "Publicamos tu proyecto, capacitamos a tu equipo y te acompañamos después de la salida a producción.",
  },
];

const Intro = () => (
  <>
    <Reveal y={14}>
      <p className="eyebrow">Cómo trabajamos</p>
    </Reveal>
    <TextReveal
      className="mt-5 text-4xl font-extrabold leading-[1.02] tracking-[-0.01em] text-fg sm:text-5xl lg:text-6xl"
      segments={[{ text: "De la idea a la" }, { text: "cima", className: "text-gradient" }]}
    />
    <Reveal delay={0.15}>
      <p className="mt-6 max-w-md leading-relaxed text-soft">
        Un proceso claro en cuatro etapas, con acompañamiento desde la planificación hasta el
        lanzamiento.
      </p>
    </Reveal>
  </>
);

const StepCard = ({ step, index }: { step: (typeof steps)[number]; index: number }) => (
  <div className="surface relative flex h-full flex-col justify-between overflow-hidden p-8">
    <span
      aria-hidden="true"
      className="text-outline absolute right-5 top-3 select-none font-display text-[7rem] font-extrabold leading-none"
    >
      {index + 1}
    </span>
    <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/15 text-brand">
      <step.icon size={26} aria-hidden="true" />
    </span>
    <div className="relative mt-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brand">
        Etapa 0{index + 1}
      </p>
      <h3 className="mt-3 font-display text-2xl font-bold text-fg sm:text-3xl">{step.title}</h3>
      <p className="mt-3 leading-relaxed text-soft">{step.description}</p>
    </div>
  </div>
);

/**
 * En escritorio la sección queda fija y el scroll vertical desplaza las
 * etapas en horizontal. En móvil se muestra como lista vertical.
 */
const Process = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const x = useTransform(progress, [0, 1], ["0vw", "-82vw"]);

  return (
    <section aria-label="Cómo trabajamos" className="theme-ink">
      {/* Escritorio: scroll horizontal fijado */}
      <div ref={ref} className="relative hidden h-[320vh] lg:block">
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
          <motion.div style={{ x }} className="flex w-max items-stretch gap-[3vw] pl-[8vw] pr-[8vw] will-change-transform">
            <div className="flex w-[34vw] shrink-0 flex-col justify-center">
              <Intro />
            </div>
            {steps.map((step, i) => (
              <div key={step.title} className="h-[52vh] min-h-[360px] w-[30vw] shrink-0">
                <StepCard step={step} index={i} />
              </div>
            ))}
          </motion.div>

          {/* Línea de progreso de las etapas */}
          <div className="absolute inset-x-[8vw] bottom-[9vh] h-px bg-[rgb(var(--line)/0.16)]">
            <motion.div
              className="h-full origin-left bg-brand"
              style={{ scaleX: progress }}
            />
          </div>
        </div>
      </div>

      {/* Móvil / tablet */}
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:hidden">
        <Intro />
        <Stagger className="mt-12 grid gap-4 sm:grid-cols-2" gap={0.1}>
          {steps.map((step, i) => (
            <StaggerItem key={step.title} className="min-h-[300px]">
              <StepCard step={step} index={i} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
};

export default Process;
