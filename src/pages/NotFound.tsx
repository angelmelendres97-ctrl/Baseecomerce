import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Home } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { Atmosphere } from "@/components/layout/PageHeader";
import { EASE, ENTER_DELAY, Reveal } from "@/components/motion";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <Layout>
      <section className="relative flex min-h-[90vh] flex-col items-center justify-center overflow-hidden px-4 py-32 text-center">
        <Atmosphere />
        <div className="relative">
          <p className="flex justify-center font-display text-[9rem] font-extrabold leading-none tracking-tighter sm:text-[14rem]" aria-label="404">
            {["4", "0", "4"].map((digit, i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                initial={{ opacity: 0, y: 80, rotate: i === 1 ? 0 : i === 0 ? -12 : 12 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ delay: ENTER_DELAY + i * 0.12, duration: 1, ease: EASE }}
              >
                <motion.span
                  className={i === 1 ? "text-outline inline-block" : "text-gradient inline-block"}
                  animate={{ y: [0, -14, 0] }}
                  transition={{ duration: 4, delay: i * 0.4, repeat: Infinity, ease: "easeInOut" }}
                >
                  {digit}
                </motion.span>
              </motion.span>
            ))}
          </p>

          <Reveal immediate delay={ENTER_DELAY + 0.45}>
            <p className="eyebrow mt-2">Te saliste del sendero</p>
            <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.01em] text-fg sm:text-4xl">
              Página no encontrada
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-lg text-soft">
              Lo sentimos, la página que estás buscando no existe o ha sido movida.
            </p>
            <Link to="/" className="btn-primary mt-9">
              <Home size={17} aria-hidden="true" className="relative z-10" />
              <span className="relative z-10">Volver al inicio</span>
            </Link>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
};

export default NotFound;
