import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Check, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal, SpotlightCard, Stagger, StaggerItem, TextReveal, useScrollFx } from "@/components/motion";
import { whatsappLink } from "@/lib/contact";
import ImageGallery from "@/components/gallery/ImageGallery";

export type Benefit = { title: string; description: string; icon: LucideIcon };

type SoftwareSectionProps = {
  index: number;
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  /** Portada primero; si hay más de una se muestra como galería deslizable. */
  images: string[];
  reversed?: boolean;
  link: string;
  benefits?: Benefit[];
};

const SoftwareSection: React.FC<SoftwareSectionProps> = ({
  index,
  title,
  subtitle,
  description,
  features,
  images,
  reversed = false,
  link,
  benefits,
}) => {
  const visualRef = useRef<HTMLDivElement>(null);
  const fx = useScrollFx();
  const { scrollYProgress } = useScroll({ target: visualRef, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.5 });

  // El equipo "se levanta" al entrar y se aleja al salir
  const rotateX = useTransform(progress, [0, 0.45, 1], [26, 0, -8]);
  const rotateY = useTransform(progress, [0, 0.45, 1], [reversed ? 14 : -14, 0, reversed ? -4 : 4]);
  const scale = useTransform(progress, [0, 0.45, 1], [0.8, 1, 0.95]);
  const y = useTransform(progress, [0, 1], [70, -70]);
  const glowOpacity = useTransform(progress, [0, 0.45, 1], [0, 1, 0.3]);
  const numberY = useTransform(progress, [0, 1], [120, -120]);

  return (
    <article className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div
        className={cn(
          "grid items-center gap-12 lg:grid-cols-2 lg:gap-20",
          reversed && "lg:[&>*:first-child]:order-2"
        )}
      >
        {/* Texto */}
        <div className="relative">
          <motion.span
            aria-hidden="true"
            style={fx ? { y: numberY } : undefined}
            className="text-outline pointer-events-none absolute -top-32 left-0 select-none font-display text-[11rem] font-extrabold leading-none opacity-70"
          >
            0{index}
          </motion.span>

          <div className="relative">
            <Reveal y={14}>
              <p className="eyebrow">{title}</p>
            </Reveal>
            <TextReveal
              as="h3"
              className="mt-4 text-3xl font-extrabold leading-[1.05] tracking-[-0.01em] text-fg sm:text-5xl"
              segments={[{ text: subtitle }]}
            />
            <Reveal delay={0.15}>
              <p className="mt-5 max-w-xl leading-relaxed text-soft">{description}</p>
            </Reveal>

            <Stagger className="mt-8 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2" gap={0.06} delay={0.2}>
              {features.map((feature) => (
                <StaggerItem key={feature} className="flex items-start gap-3 text-sm text-fg/90">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
                    <Check size={12} strokeWidth={3} aria-hidden="true" />
                  </span>
                  {feature}
                </StaggerItem>
              ))}
            </Stagger>

            <Reveal delay={0.3}>
              <div className="mt-9 flex flex-wrap gap-3">
                <a href={link} target="_blank" rel="noopener noreferrer" className="btn-primary group">
                  <span className="relative z-10">Ver proyecto</span>
                  <ArrowUpRight
                    size={16}
                    aria-hidden="true"
                    className="relative z-10 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
                <a
                  href={whatsappLink(`Hola, quisiera una asesoría sobre ${subtitle}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost"
                >
                  Solicitar asesoría
                </a>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Imagen con perspectiva ligada al scroll */}
        <div ref={visualRef} className="relative [perspective:1400px]">
          <motion.div
            aria-hidden="true"
            style={fx ? { opacity: glowOpacity } : undefined}
            className={cn("absolute inset-x-[4%] inset-y-[16%] rounded-[2.5rem]", reversed ? "bg-azul" : "bg-violet")}
          />
          <motion.div
            style={fx ? { rotateX, rotateY, scale, y } : undefined}
            className="relative mx-auto w-full max-w-[620px] will-change-transform"
          >
            <ImageGallery
              images={images}
              alt={`Vista del sistema ${subtitle}`}
              aspect="aspect-square"
              fit="contain"
              dots="below"
            />
          </motion.div>
        </div>
      </div>

      {benefits && (
        <Stagger className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" gap={0.08}>
          {benefits.map((benefit) => (
            <StaggerItem key={benefit.title}>
              <SpotlightCard tilt innerClassName="p-6">
                <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand transition-transform duration-500 group-hover/card:-translate-y-1 group-hover/card:scale-110">
                  <benefit.icon size={20} aria-hidden="true" />
                </span>
                <h4 className="font-display text-lg font-bold text-fg">{benefit.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-soft">{benefit.description}</p>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </article>
  );
};

export default SoftwareSection;
