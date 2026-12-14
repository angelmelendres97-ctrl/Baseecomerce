import React, { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import Seo from "@/components/Seo";
import CallToAction from "@/components/home/CallToAction";
import { EASE, ENTER_DELAY, Reveal, SpotlightCard } from "@/components/motion";
import { cn } from "@/lib/utils";
import { usePortfolio } from "@/hooks/useCatalog";
import { PORTFOLIO_CATEGORIES, allImages, categoryName } from "@/data/catalog";
import ImageGallery from "@/components/gallery/ImageGallery";

const categories = [{ id: "todos", name: "Todos" }, ...PORTFOLIO_CATEGORIES];

const Portafolio = () => {
  const projects = usePortfolio();
  const [activeCategory, setActiveCategory] = useState("todos");

  const filtered =
    activeCategory === "todos" ? projects : projects.filter((p) => p.category === activeCategory);

  return (
    <Layout>
      <Seo
        title="Portafolio | CodeCima"
        description="Conoce los proyectos desarrollados por CodeCima."
        keywords="portafolio desarrollo web, proyectos CodeCima, software Ecuador"
        image="/images/preview.webp"
        url="https://www.codecima.com.ec/portafolio"
      />

      <PageHeader
        eyebrow="Nuestro portafolio"
        title={[{ text: "Proyectos" }, { text: "destacados", className: "text-gradient" }]}
        description="Descubre nuestras soluciones tecnológicas implementadas para clientes en diversos sectores."
      />

      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Filtros con indicador deslizante */}
          <Reveal immediate delay={ENTER_DELAY + 0.5} y={16}>
            <div className="hide-scrollbar -mx-4 mb-14 overflow-x-auto px-4">
              <div
                role="tablist"
                aria-label="Filtrar proyectos por categoría"
                className="mx-auto flex w-max gap-1 rounded-full border border-[rgb(var(--line)/0.16)] bg-white p-1.5"
              >
                {categories.map((category) => {
                  const active = activeCategory === category.id;
                  const count =
                    category.id === "todos"
                      ? projects.length
                      : projects.filter((p) => p.category === category.id).length;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(category.id)}
                      className={cn(
                        "relative whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-300",
                        active ? "text-white" : "text-soft hover:text-fg"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="portfolio-filter"
                          className="absolute inset-0 rounded-full bg-navy"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="relative">
                        {category.name}
                        <span className="ml-2 font-mono text-[10px] opacity-70">{count}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Tarjetas: se reordenan, entran y salen con animación */}
          <LayoutGroup>
            <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {filtered.length === 0 ? (
                  <motion.p
                    key="empty"
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="col-span-full rounded-2xl border border-dashed border-[rgb(var(--line)/0.2)] py-20 text-center text-soft"
                  >
                    Aún no hay proyectos en esta categoría. ¡Pronto verás más!
                  </motion.p>
                ) : (
                  filtered.map((project, i) => (
                    <motion.article
                      key={project.id}
                      layout
                      initial={{ opacity: 0, scale: 0.85, y: 40 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.55, ease: EASE, delay: i * 0.05 }}
                    >
                      <SpotlightCard innerClassName="flex h-full flex-col">
                        <ImageGallery
                          images={allImages(project)}
                          alt={project.title}
                          aspect="aspect-[16/10]"
                          fit="cover"
                          imageClassName="transition-transform duration-700 ease-out group-hover/card:scale-[1.04]"
                          badge={
                            <span className="rounded-full bg-navy px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                              {categoryName(project.category)}
                            </span>
                          }
                        />

                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex flex-grow flex-col p-6"
                        >
                          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brand">
                            Cliente: {project.client}
                          </p>
                          <h2 className="mt-2 font-display text-xl font-bold text-fg">
                            {project.title}
                          </h2>
                          <p className="mt-3 flex-grow text-sm leading-relaxed text-soft">
                            {project.description}
                          </p>
                          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-fg">
                            <span className="link-draw group-hover:[background-size:100%_1px]">
                              Ver proyecto
                            </span>
                            <ArrowUpRight
                              size={15}
                              aria-hidden="true"
                              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            />
                          </span>
                        </a>
                      </SpotlightCard>
                    </motion.article>
                  ))
                )}
              </AnimatePresence>
            </motion.div>
          </LayoutGroup>
        </div>
      </section>

      <CallToAction eyebrow="¿Tu proyecto será el siguiente?" />
    </Layout>
  );
};

export default Portafolio;
