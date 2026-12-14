import React from "react";
import { CountUp, Marquee, Reveal, Stagger, StaggerItem } from "@/components/motion";

const logos = [
  { alt: "Eudaimonia", src: "/images/CompanyLogos/eudaimonia-logo.webp", url: "https://www.codecima.com" },
  { alt: "TropicTrade", src: "/images/CompanyLogos/tropictrade-logo.webp", url: "https://www.tropictradesas.com/" },
  { alt: "BetaDent", src: "/images/CompanyLogos/betadent-logo.webp", url: "https://dent.codecima.com/" },
  { alt: "Zahofer Dental", src: "/images/CompanyLogos/zahofer-logo.webp", url: "https://zahofer.codecima.com/" },
];

const stats = [
  { value: "5+", label: "Años de experiencia" },
  { value: "50+", label: "Clientes satisfechos" },
  { value: "50", label: "Proyectos completados" },
  { value: "24/7", label: "Soporte técnico" },
];

const LogoTile = ({ logo }: { logo: (typeof logos)[number] }) => {
  const tile = (
    <span className="mx-3 flex h-20 w-44 items-center justify-center rounded-2xl border border-[rgb(var(--line)/0.12)] bg-fg/[0.04] px-6 transition-all duration-500 hover:-translate-y-1 hover:border-brand/50 hover:bg-fg/[0.04]">
      <img
        src={logo.src}
        alt={logo.alt}
        className="max-h-10 w-auto object-contain opacity-70 grayscale transition duration-500 hover:opacity-100 hover:grayscale-0"
      />
    </span>
  );
  return logo.url ? (
    <a href={logo.url} target="_blank" rel="noopener noreferrer" aria-label={`Visitar ${logo.alt}`}>
      {tile}
    </a>
  ) : (
    tile
  );
};

const CompanyLogos = () => {
  return (
    <section className="theme-ink relative py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="text-center font-mono text-[11px] uppercase tracking-[0.24em] text-soft">
            Empresas que <span className="text-brand">confían en nosotros</span>
          </p>
        </Reveal>

        <Reveal delay={0.15}>
          <Marquee className="mt-10" duration={28}>
            {[...logos, ...logos].map((logo, i) => (
              <LogoTile key={i} logo={logo} />
            ))}
          </Marquee>
        </Reveal>

        <Stagger className="mt-20 grid grid-cols-2 gap-y-10 lg:grid-cols-4" gap={0.12}>
          {stats.map((stat, i) => (
            <StaggerItem
              key={stat.label}
              className={
                i > 0
                  ? "px-4 text-center lg:border-l lg:border-[rgb(var(--line)/0.14)]"
                  : "px-4 text-center"
              }
            >
              <CountUp
                value={stat.value}
                className="font-display text-5xl font-extrabold tracking-[-0.01em] text-fg sm:text-6xl"
              />
              <p className="mt-2 text-sm text-soft">{stat.label}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
};

export default CompanyLogos;
