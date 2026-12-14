import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import Seo from "@/components/Seo";
import PricingTabs from "@/components/pricing/PricingTabs";
import { Reveal, SpotlightCard, Stagger, StaggerItem } from "@/components/motion";
import { ShieldCheck, Headphones, Handshake, RefreshCw, Sparkles } from "lucide-react";

const guarantees = [
  { icon: Headphones, title: "Soporte técnico 24/7", text: "incluido en todos los planes" },
  {
    icon: Handshake,
    title: "Acompañamiento personalizado",
    text: "desde la planificación hasta el lanzamiento",
  },
  { icon: RefreshCw, title: "Actualizaciones gratuitas", text: "durante el primer año" },
  { icon: Sparkles, title: "Mejoras continuas", text: "según feedback de nuestros clientes" },
];

const Precios = () => {
  const [activeTab, setActiveTab] = useState("diseno-web");
  const navigate = useNavigate();

  const handlePlanClick = (categoryId: string, planId: string) => {
    navigate(`/precios/${categoryId}/${planId}`);
  };

  return (
    <Layout>
      <Seo
        title="Precios | CodeCima"
        description="Planes de diseño web, hosting, logotipos y contenido para todos los presupuestos. Página web + hosting + dominio."
        keywords="precios páginas web Ecuador, planes hosting, diseño de logotipos"
        image="/images/preview.webp"
        url="https://www.codecima.com.ec/precios"
      />

      <PageHeader
        eyebrow="Planes y precios"
        title={[{ text: "Nuestros" }, { text: "precios", className: "text-gradient" }]}
        description="Ofrecemos soluciones para todos los presupuestos. Contrata HOY tu página WEB + HOSTING + DOMINIO. ¡Ahora con Chatbot GRATIS!"
      />

      <section className="pb-28">
        <PricingTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          handlePlanClick={handlePlanClick}
        />

        <div className="mx-auto mt-32 max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal y={50}>
            <SpotlightCard innerClassName="p-8 sm:p-12">
              <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
                <div>
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/15 text-brand">
                    <ShieldCheck size={28} aria-hidden="true" />
                  </span>
                  <h2 className="mt-6 text-3xl font-extrabold tracking-[-0.01em] text-fg sm:text-4xl">
                    Garantía de Satisfacción
                  </h2>
                  <p className="mt-3 text-soft">
                    Tu tranquilidad es lo primero. Todos nuestros planes incluyen:
                  </p>
                </div>

                <Stagger className="grid gap-4 sm:grid-cols-2" gap={0.1}>
                  {guarantees.map((item) => (
                    <StaggerItem
                      key={item.title}
                      className="rounded-xl border border-[rgb(var(--line)/0.12)] bg-fg/[0.04] p-5 transition-colors duration-300 hover:border-brand/40"
                    >
                      <item.icon size={20} className="text-brand" aria-hidden="true" />
                      <p className="mt-3 font-semibold text-fg">{item.title}</p>
                      <p className="mt-1 text-sm text-soft">{item.text}</p>
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
};

export default Precios;
