import React from "react";
import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import { Building2, Calendar, FileText, MessageSquare, Quote } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import Seo from "@/components/Seo";
import { Reveal, SpotlightCard, Stagger, StaggerItem } from "@/components/motion";

const benefits = [
  {
    icon: Calendar,
    title: "Respuesta rápida",
    desc: "Nuestro equipo te responderá en menos de 24 horas hábiles.",
  },
  {
    icon: FileText,
    title: "Propuesta detallada",
    desc: "Recibirás una propuesta personalizada según tus necesidades específicas.",
  },
  {
    icon: MessageSquare,
    title: "Asesoría especializada",
    desc: "Un consultor especializado te guiará durante todo el proceso.",
  },
  {
    icon: Building2,
    title: "Sin compromiso",
    desc: "La cotización no te compromete a adquirir nuestros servicios.",
  },
];

const testimonials = [
  {
    quote:
      "El proceso de cotización fue rápido y sencillo. La propuesta que recibimos se ajustaba perfectamente a nuestras necesidades.",
    author: "María Rodríguez - Gerente de Operaciones",
  },
  {
    quote:
      "Destaco la transparencia y el detalle de la cotización. No hubo sorpresas ni costos ocultos durante la implementación.",
    author: "Carlos Mendoza - Director de Logística",
  },
];

const Cotizar = () => {
  return (
    <Layout>
      <Seo
        title="Solicita una Cotización | CodeCima"
        description="Formulario para recibir una cotización personalizada de servicios web y hosting."
        keywords="cotización web Ecuador, desarrollo web Riobamba"
        image="/images/preview.webp"
        url="https://www.codecima.com.ec/cotizar"
      />

      <PageHeader
        eyebrow="Cotización"
        title={[{ text: "Solicita una" }, { text: "cotización", className: "text-gradient" }]}
        description="Completa el formulario a continuación y te enviaremos una cotización personalizada según tus necesidades."
      />

      <section className="pb-28">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal x={-40} y={0} className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="mb-6 font-display text-2xl font-bold text-fg">Formulario de cotización</h2>
            <ContactForm className="max-w-none" />
          </Reveal>

          <div className="space-y-10">
            <div>
              <Reveal>
                <h2 className="mb-6 font-display text-2xl font-bold text-fg">
                  Beneficios de solicitar una cotización
                </h2>
              </Reveal>
              <Stagger className="grid gap-4 sm:grid-cols-2" gap={0.09}>
                {benefits.map((item) => (
                  <StaggerItem key={item.title}>
                    <SpotlightCard tilt innerClassName="p-6">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand transition-transform duration-500 group-hover/card:-translate-y-1 group-hover/card:scale-110">
                        <item.icon size={20} aria-hidden="true" />
                      </span>
                      <h3 className="mt-5 font-display text-lg font-bold text-fg">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-soft">{item.desc}</p>
                    </SpotlightCard>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>

            <div>
              <Reveal>
                <h2 className="mb-6 font-display text-2xl font-bold text-fg">
                  Testimonios de clientes
                </h2>
              </Reveal>
              <Stagger className="space-y-4" gap={0.12}>
                {testimonials.map((item) => (
                  <StaggerItem key={item.author}>
                    <figure className="surface relative p-7">
                      <Quote
                        size={40}
                        aria-hidden="true"
                        className="absolute right-6 top-6 text-brand/25"
                      />
                      <blockquote className="relative leading-relaxed text-fg/90">
                        “{item.quote}”
                      </blockquote>
                      <figcaption className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-brand">
                        {item.author}
                      </figcaption>
                    </figure>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Cotizar;
