import React from "react";
import Layout from "@/components/layout/Layout";
import Hero from "@/components/home/Hero";
import CompanyLogos from "@/components/home/CompanyLogos";
import SoftwareSection from "@/components/home/SoftwareSection";
import Features from "@/components/home/Features";
import Process from "@/components/home/Process";
import CallToAction from "@/components/home/CallToAction";
import Seo from "@/components/Seo";
import { Reveal, ScrollFade, TextReveal } from "@/components/motion";
import { useProducts } from "@/hooks/useCatalog";
import { homeVersion, allImages } from "@/data/catalog";

const Index = () => {
  const homeProducts = useProducts().filter((p) => p.showOnHome);

  return (
    <Layout>
      <Seo
        title="CodeCima | Desarrollo de Software a Medida para Empresas"
        description="Empresa de desarrollo de software a medida. Creamos landing pages, ecommerce y sistemas web escalables para empresas que buscan resultados reales."
        keywords="desarrollo web Ecuador, páginas web Riobamba, diseño web, hosting económico"
        image="/images/preview.webp"
        url="https://www.codecima.com.ec"
      />

      <Hero />

      <CompanyLogos />

      <section className="relative py-24" aria-labelledby="productos-heading">
        <ScrollFade className="mx-auto mb-28 max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal y={14}>
            <p className="eyebrow">Productos propios</p>
          </Reveal>
          <TextReveal
            id="productos-heading"
            className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-[1.02] tracking-[-0.01em] text-fg sm:text-6xl"
            segments={[
              { text: "Plataformas que ya" },
              { text: "trabajan en producción", className: "text-gradient" },
            ]}
          />
        </ScrollFade>

        <div className="space-y-40">
          {homeProducts.map((product, index) => {
            const home = homeVersion(product);
            return (
              <SoftwareSection
                key={product.id}
                index={index + 1}
                title={product.title}
                subtitle={home.subtitle}
                description={home.description}
                features={home.features}
                images={allImages(product)}
                reversed={index % 2 === 1}
                link={product.link}
              />
            );
          })}
        </div>
      </section>

      <Features />

      <Process />

      <CallToAction />
    </Layout>
  );
};

export default Index;
