import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { EASE } from "@/components/motion";
import { lockScroll } from "@/components/motion/SmoothScroll";
import Logo from "@/components/Logo";

const navLinks = [
  { name: "Inicio", path: "/" },
  { name: "Productos", path: "/productos" },
  { name: "Portafolio", path: "/portafolio" },
  { name: "Precios", path: "/precios" },
  { name: "Nosotros", path: "/nosotros" },
  { name: "Contacto", path: "/contacto" },
];

const isActive = (pathname: string, path: string) =>
  path === "/" ? pathname === "/" : pathname.startsWith(path);

const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const { pathname } = useLocation();
  const { scrollY } = useScroll();

  // Se esconde al bajar y reaparece al subir
  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    if (y > previous && y > 160) setHidden(true);
    else if (y < previous) setHidden(false);
  });

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    lockScroll(open);
    return () => lockScroll(false);
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const highlighted = hovered ?? navLinks.find((l) => isActive(pathname, l.path))?.path ?? null;

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5"
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: hidden && !open ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <nav
          aria-label="Principal"
          className={cn(
            "mx-auto flex max-w-6xl items-center justify-between rounded-full border py-2 pl-4 pr-2 transition-[background-color,border-color,box-shadow] duration-500",
            scrolled || open
              ? "border-[rgb(var(--line)/0.18)] bg-white/95 shadow-[0_12px_30px_-16px_rgba(11,15,59,0.4)]"
              : "border-transparent bg-transparent"
          )}
        >
          <Link to="/" className="group flex items-center gap-2.5" aria-label="CodeCima, ir al inicio">
            <Logo className="h-9 w-9 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:scale-110" />
            <span className="text-xl font-bold tracking-[-0.02em] text-fg">CodeCima</span>
          </Link>

          {/* Escritorio */}
          <ul className="hidden items-center lg:flex" onMouseLeave={() => setHovered(null)}>
            {navLinks.map((link) => {
              const active = isActive(pathname, link.path);
              return (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    onMouseEnter={() => setHovered(link.path)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative block rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300",
                      active ? "text-fg" : "text-soft hover:text-fg"
                    )}
                  >
                    {highlighted === link.path && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full border border-[rgb(var(--line)/0.22)] bg-fg/[0.04]"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative">{link.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <Link to="/cotizar" className="btn-primary hidden h-10 px-5 sm:inline-flex">
              Cotizar
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>

            {/* Botón menú móvil */}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="menu-movil"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(var(--line)/0.22)] bg-fg/[0.04] lg:hidden"
            >
              <motion.span
                className="absolute h-[1.5px] w-4 bg-fg"
                animate={open ? { rotate: 45, y: 0 } : { rotate: 0, y: -3.5 }}
                transition={{ duration: 0.35, ease: EASE }}
              />
              <motion.span
                className="absolute h-[1.5px] w-4 bg-fg"
                animate={open ? { rotate: -45, y: 0 } : { rotate: 0, y: 3.5 }}
                transition={{ duration: 0.35, ease: EASE }}
              />
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Menú móvil a pantalla completa */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-movil"
            className="fixed inset-0 z-[45] theme-ink flex flex-col px-6 pb-10 pt-28 lg:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 44px) 44px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 44px) 44px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 44px) 44px)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <motion.ul
              className="flex flex-1 flex-col justify-center gap-1"
              initial="hidden"
              animate="show"
              exit="hidden"
              variants={{
                hidden: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
                show: { transition: { staggerChildren: 0.07, delayChildren: 0.2 } },
              }}
            >
              {navLinks.map((link, i) => {
                const active = isActive(pathname, link.path);
                return (
                  <li key={link.path} className="overflow-hidden">
                    <motion.div
                      variants={{
                        hidden: { y: "110%", opacity: 0 },
                        show: { y: "0%", opacity: 1, transition: { duration: 0.7, ease: EASE } },
                      }}
                    >
                      <Link
                        to={link.path}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-baseline gap-4 py-2 font-display text-4xl font-bold tracking-[-0.01em]",
                          active ? "text-gradient" : "text-fg"
                        )}
                      >
                        <span className="font-mono text-xs font-normal text-soft">
                          0{i + 1}
                        </span>
                        {link.name}
                      </Link>
                    </motion.div>
                  </li>
                );
              })}
            </motion.ul>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.55, duration: 0.6, ease: EASE } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <Link to="/cotizar" onClick={() => setOpen(false)} className="btn-primary w-full">
                Solicitar cotización
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <p className="mt-5 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-soft">
                Riobamba · Machala · Puyo
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
