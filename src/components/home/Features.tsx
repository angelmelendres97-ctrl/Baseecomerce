import React from "react";
import { Smartphone, Settings, CreditCard, Gauge, BarChart3, ShieldCheck, ArrowRight } from "lucide-react";
import { Magnetic, Reveal, SpotlightCard, Stagger, StaggerItem, TextReveal } from "@/components/motion";
import { whatsappLink } from "@/lib/contact";

const features = [
  {
    icon: Settings,
    title: "Panel Administrable",
    description:
      "Modifica el contenido de tu sitio sin conocimientos técnicos desde un panel seguro y fácil de usar.",
  },
  {
    icon: CreditCard,
    title: "Pasarela de Pagos",
    description:
      "Acepta pagos en línea con integración a Stripe, PayPhone o PayPal en tu tienda o plataforma.",
  },
  {
    icon: Smartphone,
    title: "Diseño Adaptable & App Android",
    description:
      "Tu sitio web se verá increíble en móviles, tablets y PCs. Además, puedes transformarlo en una app Android.",
  },
  {
    icon: BarChart3,
    title: "Dashboard con estadísticas",
    description:
      "Visualiza datos en tiempo real para tomar decisiones informadas con gráficos dinámicos e intuitivos.",
  },
  {
    icon: ShieldCheck,
    title: "Seguridad avanzada",
    description:
      "Protección con autenticación segura, roles de acceso, encriptación y actualizaciones periódicas.",
  },
  {
    icon: Gauge,
    title: "Optimización SEO y carga rápida",
    description:
      "Diseñado para posicionar en Google y ofrecer una experiencia veloz incluso en conexiones lentas.",
  },
];

const Features = () => {
  return (
    <section className="relative py-28">
      <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        {/* Columna fija mientras las tarjetas pasan */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal y={14}>
            <p className="eyebrow">Funciones</p>
          </Reveal>
          <TextReveal
            className="mt-5 text-4xl font-extrabold leading-[1.02] tracking-[-0.01em] text-fg sm:text-5xl"
            segments={[
              { text: "Creamos tu sistema como" },
              { text: "si fuera nuestro", className: "text-gradient" },
            ]}
          />
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-md leading-relaxed text-soft">
              Estas son solo algunas de las funciones que nuestros clientes han integrado. Tú eliges
              las que mejor se ajustan a tu empresa.
            </p>
          </Reveal>
          <Reveal delay={0.25}>
            <Magnetic className="mt-8">
              <a
                href={whatsappLink(
                  "Hola, estoy interesado en desarrollar una solución personalizada para mi empresa. ¿Podemos agendar una asesoría con su equipo?"
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary group"
              >
                <span className="relative z-10">Habla con un experto</span>
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="relative z-10 transition-transform duration-300 group-hover:translate-x-1"
                />
              </a>
            </Magnetic>
          </Reveal>
        </div>

        <Stagger className="grid gap-4 sm:grid-cols-2" gap={0.1}>
          {features.map((feature, i) => (
            <div key={feature.title} className={i % 2 === 1 ? "sm:translate-y-8" : undefined}>
              <StaggerItem className="h-full">
              <SpotlightCard tilt innerClassName="p-7">
                <div className="flex items-start justify-between">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand/15 text-brand transition-transform duration-500 group-hover/card:-translate-y-1 group-hover/card:rotate-6 group-hover/card:scale-110">
                    <feature.icon size={22} aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs text-soft/60">0{i + 1}</span>
                </div>
                <h3 className="mt-6 font-display text-xl font-bold text-fg">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-soft">{feature.description}</p>
              </SpotlightCard>
              </StaggerItem>
            </div>
          ))}
        </Stagger>
      </div>
    </section>
  );
};

export default Features;
