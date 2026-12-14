import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Facebook, Instagram, Linkedin, MapPin, Phone, Mail, ArrowUpRight } from "lucide-react";
import { SiTiktok } from "react-icons/si";
import { Stagger, StaggerItem, useScrollFx } from "@/components/motion";
import Logo from "@/components/Logo";

const columns = [
  {
    title: "Empresa",
    links: [
      { name: "Nosotros", to: "/nosotros" },
      { name: "Contacto", to: "/contacto" },
      { name: "Legal", to: "/legal" },
    ],
  },
  {
    title: "Servicios",
    links: [
      { name: "Productos", to: "/productos" },
      { name: "CimaCuadra (gratis)", to: "/cimacuadra" },
      { name: "Precios", to: "/precios" },
      { name: "Portafolio", to: "/portafolio" },
    ],
  },
];

const socials = [
  { name: "Facebook", href: "https://www.facebook.com/CodeCimaEc/", icon: Facebook },
  { name: "Instagram", href: "https://www.instagram.com/codecimaec/", icon: Instagram },
  { name: "TikTok", href: "https://www.tiktok.com/@codecimaec", icon: SiTiktok },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/codecima", icon: Linkedin },
];

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const ref = useRef<HTMLElement>(null);
  const fx = useScrollFx();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const wordY = useTransform(scrollYProgress, [0, 1], ["45%", "0%"]);
  const wordOpacity = useTransform(scrollYProgress, [0.2, 1], [0, 1]);

  return (
    <footer
      ref={ref}
      className="relative overflow-hidden theme-ink text-sm text-soft"
    >

      <div className="relative mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <Stagger className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.7fr_0.7fr_1.2fr]">
          <StaggerItem>
            <Link to="/" className="mb-5 inline-flex items-center gap-2.5">
              <Logo className="h-11 w-11" />
              <span className="text-2xl font-bold tracking-[-0.02em] text-fg">CodeCima</span>
            </Link>
            <p className="max-w-sm leading-relaxed">
              Transformamos ideas en soluciones digitales para empresas privadas, instituciones
              públicas y emprendimientos que buscan destacar en un mundo cada vez más conectado.
            </p>
            <div className="mt-6 flex gap-2">
              {socials.map(({ name, href, icon: Icon }) => (
                <motion.a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.92 }}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(var(--line)/0.2)] text-soft transition-colors duration-300 hover:border-brand hover:bg-brand/10 hover:text-fg"
                >
                  <Icon size={16} />
                </motion.a>
              ))}
            </div>
          </StaggerItem>

          {columns.map((column) => (
            <StaggerItem key={column.title}>
              <h3 className="mb-5 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-fg">
                {column.title}
              </h3>
              <ul className="space-y-3">
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="group inline-flex items-center gap-1 transition-colors duration-300 hover:text-fg"
                    >
                      <span className="link-draw">{link.name}</span>
                      <ArrowUpRight
                        size={14}
                        aria-hidden="true"
                        className="-translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </StaggerItem>
          ))}

          <StaggerItem>
            <h3 className="mb-5 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-fg">
              Contacto
            </h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <Mail className="shrink-0 text-brand" size={16} aria-hidden="true" />
                <a href="mailto:info@codecima.com" className="link-draw break-words hover:text-fg">
                  info@codecima.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="shrink-0 text-brand" size={16} aria-hidden="true" />
                <a href="tel:+593999406026" className="link-draw hover:text-fg">
                  +593 99 940 6026
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 shrink-0 text-brand" size={16} aria-hidden="true" />
                <div className="space-y-1">
                  <p>
                    <span className="font-medium text-fg">Matriz:</span> Riobamba, Ecuador
                  </p>
                  <p>
                    <span className="font-medium text-fg">Sucursal 1:</span> Machala, Ecuador
                  </p>
                  <p>
                    <span className="font-medium text-fg">Sucursal 2:</span> Puyo, Ecuador
                  </p>
                </div>
              </li>
            </ul>
          </StaggerItem>
        </Stagger>

        <div className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-[rgb(var(--line)/0.1)] py-6 text-xs sm:flex-row">
          <p>© {currentYear} CODECIMA. Todos los derechos reservados.</p>
          <p className="font-mono uppercase tracking-[0.2em]">Hecho en Ecuador</p>
        </div>
      </div>

      {/* Marca gigante que emerge al llegar al final */}
      <div aria-hidden="true" className="relative -mb-[3.5vw] select-none overflow-hidden">
        <motion.p
          style={fx ? { y: wordY, opacity: wordOpacity } : undefined}
          className="text-outline whitespace-nowrap text-center font-display text-[17vw] font-bold leading-[0.8] tracking-[-0.03em]"
        >
          CodeCima
        </motion.p>
      </div>
    </footer>
  );
};

export default Footer;
