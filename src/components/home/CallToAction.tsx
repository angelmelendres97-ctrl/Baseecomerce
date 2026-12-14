import React, { useId } from "react";
import ContactForm from "../ContactForm";
import { Reveal, TextReveal } from "@/components/motion";

type CallToActionProps = {
  eyebrow?: string;
};

// Patrón institucional (zigzag de cumbres) en trazo claro para fondo marino
const PATTERN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='56' fill='none'%3E%3Cpath d='M10 40 30 18l10 10 16-20 30 32' stroke='%23A78BFA' stroke-opacity='.1' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")";

/**
 * Forma de apoyo del manual de marca: colinas redondeadas con el degradado
 * violeta → azul. Mantienen su proporción (no se estiran) y se funden con el
 * azul marino del pie de página, de modo que las dos secciones quedan
 * encadenadas sin corte.
 */
const BrandHills = () => {
  const id = useId();
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-1/2 w-full min-w-[900px] -translate-x-1/2"
    >
      <svg className="block h-auto w-full" viewBox="0 0 1440 420">
        {/* Cada colina va de su color en la cresta al marino en la base: así se funden con el footer sin velos */}
        <defs>
          <linearGradient id={`${id}-back`} gradientUnits="userSpaceOnUse" x1="0" y1="62" x2="0" y2="420">
            <stop offset="0" stopColor="#7C3AED" />
            <stop offset="0.5" stopColor="#4420B0" />
            <stop offset="1" stopColor="#0B0F3B" />
          </linearGradient>
          <linearGradient id={`${id}-left`} gradientUnits="userSpaceOnUse" x1="0" y1="222" x2="0" y2="420">
            <stop offset="0" stopColor="#A78BFA" />
            <stop offset="0.4" stopColor="#7C3AED" />
            <stop offset="1" stopColor="#0B0F3B" />
          </linearGradient>
          <linearGradient id={`${id}-right`} gradientUnits="userSpaceOnUse" x1="0" y1="264" x2="0" y2="420">
            <stop offset="0" stopColor="#3B72F6" />
            <stop offset="0.45" stopColor="#2548C8" />
            <stop offset="1" stopColor="#0B0F3B" />
          </linearGradient>
        </defs>
        <path
          fill={`url(#${id}-back)`}
          d="M0 420V338C190 326 340 256 520 158C640 93 762 62 884 98C1044 145 1204 204 1440 172V420Z"
        />
        <path fill={`url(#${id}-left)`} d="M0 420V262C92 224 204 222 322 268C470 326 606 378 830 420Z" />
        <path
          fill={`url(#${id}-right)`}
          d="M380 420C624 406 804 334 1004 304C1184 277 1322 292 1440 264V420Z"
        />
      </svg>
    </div>
  );
};

const CallToAction = ({ eyebrow = "Empecemos" }: CallToActionProps) => (
  <section
    className="theme-ink relative overflow-hidden pb-[clamp(14rem,25vw,30rem)] pt-28"
    aria-labelledby="cta-heading"
  >
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
      style={{ backgroundImage: PATTERN, backgroundSize: "96px 56px" }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-paper" />
    </div>

    <BrandHills />

    <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
      <div className="text-center lg:text-left">
        <Reveal y={14}>
          <p className="eyebrow">{eyebrow}</p>
        </Reveal>
        <TextReveal
          id="cta-heading"
          className="mt-5 text-4xl font-extrabold leading-[1.02] tracking-[-0.01em] text-fg sm:text-6xl"
          segments={[
            { text: "¿Listo para impulsar tu" },
            { text: "negocio?", className: "text-gradient" },
          ]}
        />
        <Reveal delay={0.2}>
          <p className="mt-6 text-lg font-medium text-fg">Cuéntanos tu idea o proyecto.</p>
          <p className="mt-1 text-soft">Te ayudamos a hacerlo realidad.</p>
        </Reveal>
      </div>

      <Reveal delay={0.15} y={50}>
        <ContactForm />
      </Reveal>
    </div>
  </section>
);

export default CallToAction;
