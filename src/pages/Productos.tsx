import React from "react";
import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import Seo from "@/components/Seo";
import SoftwareSection from "@/components/home/SoftwareSection";
import { Magnetic, Reveal, SpotlightCard, TextReveal } from "@/components/motion";
import { whatsappLink } from "@/lib/contact";
import { useProducts } from "@/hooks/useCatalog";
import { benefitIcon, allImages } from "@/data/catalog";

const Productos = () => {
  const products = useProducts();

  return (
    <Layout>
      <Seo
        title="Productos | CodeCima"
        description="Software diseñado para empresas e instituciones: ColTalent para talento humano y ColtaVirtual para gestión de trámites."
        keywords="software talento humano, gestión de trámites, sistemas institucionales Ecuador"
        image="/images/preview.webp"
        url="https://www.codecima.com.ec/productos"
      />

      <PageHeader
        eyebrow="Soluciones digitales"
        title={[
          { text: "Software diseñado para" },
          { text: "empresas e instituciones", className: "text-gradient" },
        ]}
        description="Optimizamos procesos operativos, administrativos y de atención con sistemas web escalables adaptados a tus necesidades."
      />

      <section className="pb-28 pt-20">
        <div className="space-y-40">
          {products.map((product, index) => (
            <SoftwareSection
              key={product.id}
              index={index + 1}
              title={product.title}
              subtitle={product.subtitle}
              description={product.description}
              features={product.features}
              images={allImages(product)}
              link={product.link}
              reversed={index % 2 === 1}
              benefits={product.benefits.map((b) => ({ ...b, icon: benefitIcon(b.icon) }))}
            />
          ))}
        </div>

        <div className="mx-auto mt-36 max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal y={50}>
            <SpotlightCard highlighted innerClassName="px-6 py-14 text-center sm:px-14">
              <TextReveal
                className="text-3xl font-extrabold tracking-[-0.01em] text-fg sm:text-5xl"
                segments={[
                  { text: "¿Listo para impulsar tu" },
                  { text: "negocio?", className: "text-gradient" },
                ]}
              />
              <p className="mt-5 font-medium text-fg">Cuéntanos tu idea o proyecto</p>
              <p className="mt-1 text-sm text-soft">
                Te ayudamos a hacerlo realidad con asesoría gratuita de nuestro equipo.
              </p>

              <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
                <Magnetic>
                  <a
                    href={whatsappLink(
                      "Hola, quisiera agendar una asesoría personalizada con el equipo de CodeCima."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary w-full sm:w-auto"
                  >
                    <span className="relative z-10">Agendar una reunión</span>
                  </a>
                </Magnetic>
                <a
                  href={whatsappLink(
                    "Hola, me interesan los productos de CodeCima y quiero más información."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost"
                >
                  Hablar por WhatsApp
                </a>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
};

export default Productos;
