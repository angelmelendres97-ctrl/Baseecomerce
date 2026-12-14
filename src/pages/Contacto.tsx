import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Phone, Mail, Plus, type LucideIcon } from "lucide-react";
import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import ContactForm from "@/components/ContactForm";
import Seo from "@/components/Seo";
import { EASE, Reveal, SpotlightCard, Stagger, StaggerItem, TextReveal } from "@/components/motion";
import { cn } from "@/lib/utils";

const faqList = [
  {
    q: "¿Ofrecen periodo de prueba?",
    a: "Sí, ofrecemos un periodo de prueba de 14 días para que puedas evaluar nuestras soluciones.",
  },
  {
    q: "¿Cuánto tiempo toma la implementación?",
    a: "El tiempo de implementación varía según la complejidad, pero generalmente entre 2 y 4 semanas.",
  },
  {
    q: "¿Ofrecen capacitación?",
    a: "Sí, incluimos capacitación completa para tu equipo como parte de la implementación.",
  },
  {
    q: "¿Qué soporte técnico ofrecen?",
    a: "Dependiendo del plan, ofrecemos soporte técnico en horario laboral o 24/7.",
  },
];

const channels: { icon: LucideIcon; label: string; value: string; href?: string }[] = [
  { icon: Mail, label: "Correo", value: "info@codecima.com", href: "mailto:info@codecima.com" },
  { icon: Phone, label: "Teléfono", value: "+593 99 940 6026", href: "tel:+593999406026" },
  { icon: MapPin, label: "Matriz", value: "Ent. 1 ESPOCH, Riobamba, Ecuador" },
];

const Contacto = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Layout>
      <Seo
        title="Contáctanos | CodeCima"
        description="¿Tienes preguntas o quieres trabajar con nosotros? Contáctanos y recibe asesoría personalizada sobre páginas web, hosting o sistemas a medida."
        keywords="contacto CodeCima, desarrollo web Ecuador, hosting Riobamba, agencia digital Ecuador"
        image="/images/preview.webp"
        url="https://www.codecima.com.ec/contacto"
      />

      <PageHeader
        eyebrow="Hablemos"
        title={[{ text: "Contáctanos", className: "text-gradient" }]}
        description="Estamos aquí para responder a tus preguntas y ayudarte a encontrar la solución perfecta para tu empresa."
      />

      <section className="pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Canales directos */}
          <Stagger className="mb-8 grid gap-4 md:grid-cols-3" gap={0.1}>
            {channels.map((channel) => {
              const content = (
                <SpotlightCard innerClassName="flex items-center gap-4 p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand transition-transform duration-500 group-hover/card:scale-110">
                    <channel.icon size={19} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-soft">
                      {channel.label}
                    </span>
                    <span className="block truncate font-medium text-fg">{channel.value}</span>
                  </span>
                </SpotlightCard>
              );
              return (
                <StaggerItem key={channel.label}>
                  {channel.href ? <a href={channel.href}>{content}</a> : content}
                </StaggerItem>
              );
            })}
          </Stagger>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <Reveal x={-40} y={0}>
              <div className="h-full">
                <h2 className="font-display text-2xl font-bold text-fg">Envíanos un mensaje</h2>
                <p className="mb-6 mt-2 text-soft">
                  Completa el formulario y un asesor se pondrá en contacto contigo a la brevedad.
                </p>
                <ContactForm className="max-w-none" />
              </div>
            </Reveal>

            <Reveal x={40} y={0} delay={0.1}>
              <div className="flex h-full flex-col">
                <h2 className="font-display text-2xl font-bold text-fg">Nuestra ubicación</h2>
                <p className="mb-6 mt-2 text-soft">Matriz en Riobamba. Sucursales en Machala y Puyo.</p>
                <div
                  className="h-[470px] overflow-hidden rounded-2xl border border-[rgb(var(--line)/0.16)]"
                  data-lenis-prevent
                >
                  <iframe
                    title="Ubicación de CodeCima en Google Maps"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3977.408292797993!2d-78.6459522!3d-1.6628384!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x91d3810a5fa36f8f%3A0x28f3f09e89e0aa18!2sEntrada%201%20ESPOCH%2C%20Riobamba%20060155%2C%20Ecuador!5e0!3m2!1ses!2sec!4v1715741874924!5m2!1ses!2sec"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full"
                  />
                </div>
              </div>
            </Reveal>
          </div>

          {/* Preguntas frecuentes */}
          <div className="mt-28 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <Reveal y={14}>
                <p className="eyebrow">FAQ</p>
              </Reveal>
              <TextReveal
                className="mt-5 text-4xl font-extrabold leading-[1.02] tracking-[-0.01em] text-fg sm:text-5xl"
                segments={[{ text: "Preguntas" }, { text: "frecuentes", className: "text-gradient" }]}
              />
              <Reveal delay={0.15}>
                <p className="mt-5 text-soft">Haz clic en cada pregunta para ver la respuesta.</p>
              </Reveal>
            </div>

            <Stagger className="space-y-3" gap={0.08}>
              {faqList.map((item, i) => {
                const open = openIndex === i;
                return (
                  <StaggerItem key={item.q}>
                    <div
                      className={cn(
                        "rounded-2xl border transition-colors duration-300",
                        open
                          ? "border-brand/50 bg-brand/[0.07]"
                          : "border-[rgb(var(--line)/0.14)] bg-fg/[0.04] hover:border-[rgb(var(--line)/0.3)]"
                      )}
                    >
                      <h3>
                        <button
                          type="button"
                          onClick={() => setOpenIndex(open ? null : i)}
                          aria-expanded={open}
                          aria-controls={`faq-${i}`}
                          className="flex w-full items-center justify-between gap-4 p-6 text-left font-display text-lg font-semibold text-fg"
                        >
                          {item.q}
                          <motion.span
                            animate={{ rotate: open ? 135 : 0 }}
                            transition={{ duration: 0.4, ease: EASE }}
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
                              open
                                ? "border-brand bg-brand text-paper"
                                : "border-[rgb(var(--line)/0.3)] text-brand"
                            )}
                          >
                            <Plus size={16} aria-hidden="true" />
                          </motion.span>
                        </button>
                      </h3>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            id={`faq-${i}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.45, ease: EASE }}
                            className="overflow-hidden"
                          >
                            <p className="px-6 pb-6 leading-relaxed text-soft">{item.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contacto;
