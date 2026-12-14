import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import Seo from "@/components/Seo";
import CallToAction from "@/components/home/CallToAction";
import { CountUp, Reveal, SpotlightCard, Stagger, StaggerItem, TextReveal, useScrollFx } from "@/components/motion";
import { Users, Briefcase, Cpu, Server, type LucideIcon } from "lucide-react";

const stats = [
  { label: "Años de experiencia", value: "5+" },
  { label: "Clientes satisfechos", value: "50+" },
  { label: "Proyectos completados", value: "50" },
  { label: "Especialistas", value: "2+" },
];

const values = [
  {
    title: "Orientación al cliente",
    description:
      "Ponemos al cliente en el centro de todo lo que hacemos, adaptándonos a sus necesidades.",
  },
  {
    title: "Excelencia técnica",
    description: "Nos comprometemos con el más alto estándar de calidad en nuestras soluciones.",
  },
  {
    title: "Innovación constante",
    description:
      "Buscamos constantemente nuevas formas de mejorar y ofrecer soluciones de vanguardia.",
  },
  {
    title: "Compromiso con los plazos",
    description: "Entregamos en el tiempo acordado, respetando los cronogramas establecidos.",
  },
  {
    title: "Responsabilidad social",
    description:
      "Contribuimos positivamente a la sociedad a través de nuestras soluciones e iniciativas.",
  },
  {
    title: "Agilidad y adaptabilidad",
    description:
      "Nos adaptamos rápidamente a los cambios del mercado y a las necesidades de nuestros clientes.",
  },
];

const teamMembers: { name: string; position: string; description: string; icon: LucideIcon; founder?: boolean }[] = [
  {
    name: "Erik Quisnia",
    position: "CEO & Cofundador",
    founder: true,
    description:
      "Con más de 6 años de experiencia en el sector tecnológico, Erik ha liderado la visión estratégica de CodeCima desde sus inicios.",
    icon: Briefcase,
  },
  {
    name: "Edison Gualle",
    position: "CTO & Cofundador",
    founder: true,
    description:
      "Ingeniero de software con experiencia en desarrollo de soluciones empresariales. Lidera nuestro equipo técnico y define la arquitectura de nuestros productos.",
    icon: Cpu,
  },
  {
    name: "Alexander Aucancela",
    position: "Director de Marketing",
    description:
      "Especialista en marketing digital con enfoque en el sector B2B. Responsable de nuestra estrategia de comunicación y crecimiento.",
    icon: Users,
  },
  {
    name: "Angel Melendres",
    position: "Administrador de Sistemas",
    description:
      "Ingeniero de software con experiencia en soluciones empresariales, servidores e infraestructura en la nube. Garantiza la estabilidad de nuestros productos.",
    icon: Server,
  },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("");

const Nosotros = () => {
  const imageRef = useRef<HTMLDivElement>(null);
  const fx = useScrollFx();
  const { scrollYProgress } = useScroll({ target: imageRef, offset: ["start end", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.25, 1.1, 1.2]);

  return (
    <Layout>
      <Seo
        title="Nosotros | CodeCima"
        description="Conoce al equipo de CodeCima y los valores que nos guían. Somos una empresa enfocada en soluciones digitales efectivas, escalables y humanas."
        keywords="equipo CodeCima, quienes somos, valores empresa, desarrolladores Ecuador, empresa de software"
        image="/images/preview.webp"
        url="https://www.codecima.com.ec/nosotros"
      />

      <PageHeader
        eyebrow="Quiénes somos"
        title={[{ text: "Sobre" }, { text: "CodeCima", className: "text-gradient" }]}
        description="Somos una empresa ecuatoriana especializada en desarrollo de software y sitios web. Desde 2019, hemos ayudado a empresas a digitalizarse con soluciones modernas y eficientes."
      />

      {/* Imagen con parallax + misión */}
      <section className="pb-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
          <Reveal y={50}>
            <div
              ref={imageRef}
              className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-[rgb(var(--line)/0.16)]"
            >
              <motion.img
                style={fx ? { y: imageY, scale: imageScale } : undefined}
                src="https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1400&q=70"
                alt="Equipo de desarrollo de CodeCima"
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/70 to-transparent" />
              <p className="absolute bottom-5 left-5 font-mono text-[10px] uppercase tracking-[0.22em] text-white">
                Riobamba · Ecuador · desde 2019
              </p>
            </div>
          </Reveal>

          <div>
            <Reveal y={14}>
              <p className="eyebrow">Nuestra misión</p>
            </Reveal>
            <TextReveal
              as="p"
              className="mt-5 font-display text-2xl font-semibold leading-snug text-fg sm:text-3xl"
              segments={[
                { text: "Simplificar procesos complejos con tecnología" },
                { text: "útil, intuitiva y hecha a medida", className: "text-gradient" },
                { text: "para cada cliente." },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Estadísticas */}
      <section className="theme-ink py-16">
        <Stagger className="mx-auto grid max-w-7xl grid-cols-2 gap-y-10 px-4 sm:px-6 lg:grid-cols-4 lg:px-8" gap={0.12}>
          {stats.map((stat) => (
            <StaggerItem key={stat.label} className="text-center">
              <CountUp
                value={stat.value}
                className="font-display text-5xl font-extrabold tracking-[-0.01em] text-fg sm:text-6xl"
              />
              <p className="mt-2 text-sm text-soft">{stat.label}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Valores */}
      <section className="py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 max-w-2xl">
            <Reveal y={14}>
              <p className="eyebrow">Lo que nos guía</p>
            </Reveal>
            <TextReveal
              className="mt-5 text-4xl font-extrabold leading-[1.02] tracking-[-0.01em] text-fg sm:text-5xl"
              segments={[{ text: "Nuestros" }, { text: "valores", className: "text-gradient" }]}
            />
            <Reveal delay={0.15}>
              <p className="mt-5 text-soft">Estos principios guían todo lo que hacemos.</p>
            </Reveal>
          </div>

          <Stagger className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" gap={0.08}>
            {values.map((value, i) => (
              <StaggerItem key={value.title}>
                <SpotlightCard tilt innerClassName="p-7">
                  <span className="font-mono text-xs text-brand">0{i + 1}</span>
                  <h3 className="mt-8 font-display text-xl font-bold text-fg">{value.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-soft">{value.description}</p>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Equipo */}
      <section className="pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 text-center">
            <Reveal y={14}>
              <p className="eyebrow">Las personas</p>
            </Reveal>
            <TextReveal
              className="mt-5 text-4xl font-extrabold leading-[1.02] tracking-[-0.01em] text-fg sm:text-5xl"
              segments={[{ text: "Nuestro" }, { text: "equipo", className: "text-gradient" }]}
            />
            <Reveal delay={0.15}>
              <p className="mx-auto mt-5 max-w-2xl text-soft">
                Conoce a las personas que hacen posible nuestras soluciones.
              </p>
            </Reveal>
          </div>

          <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" gap={0.12}>
            {teamMembers.map((member) => (
              <StaggerItem key={member.name}>
                <SpotlightCard
                  tilt
                  innerClassName="p-7 text-center"
                  className={
                    member.founder
                      ? "border-navy shadow-[6px_6px_0_rgb(var(--brand))] hover:shadow-[10px_10px_0_#2563EB]"
                      : undefined
                  }
                >
                  <div className="relative mx-auto h-28 w-28">
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-brand/40"
                    />
                    <span className="absolute inset-2 flex items-center justify-center rounded-full bg-violet text-3xl font-bold text-white transition-transform duration-500 group-hover/card:scale-105">
                      {initials(member.name)}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-bold text-fg">{member.name}</h3>
                  <p className="mt-2 inline-flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-brand">
                    <member.icon size={14} aria-hidden="true" className="shrink-0" />
                    {member.position}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-soft">{member.description}</p>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <CallToAction eyebrow="Trabajemos juntos" />
    </Layout>
  );
};

export default Nosotros;
