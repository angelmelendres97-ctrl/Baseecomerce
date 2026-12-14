import React, { useEffect, useMemo } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import { Atmosphere } from "@/components/layout/PageHeader";
import Seo from "@/components/Seo";
import { ArrowRight, Check, ChevronLeft, Minus } from "lucide-react";
import { toast } from "sonner";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { categoryData } from "@/data/pricingData";
import GlowButton from "@/components/ui/GlowButton";
import { ENTER_DELAY, Reveal, SpotlightCard, Stagger, StaggerItem, TextReveal } from "@/components/motion";
import { whatsappLink } from "@/lib/contact";
import { cn } from "@/lib/utils";

const toParagraphs = (description?: string | string[]) => {
  if (Array.isArray(description)) return description;
  if (typeof description === "string") {
    return description
      .split(". ")
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => (p.endsWith(".") ? p : `${p}.`));
  }
  return [];
};

const PlanDetails = () => {
  const { categoryId, planId } = useParams();
  const navigate = useNavigate();

  const category = categoryId ? categoryData[categoryId] : undefined;
  const plan = useMemo(() => category?.plans.find((p) => p.id === planId), [category, planId]);

  useEffect(() => {
    if (!plan) {
      toast.error("Plan no encontrado");
      navigate("/precios", { replace: true });
    }
  }, [plan, navigate]);

  if (!plan || !category) {
    return (
      <Layout>
        <div className="flex min-h-[70vh] items-center justify-center pt-28 text-soft">
          Cargando información del plan...
        </div>
      </Layout>
    );
  }

  const paragraphs = toParagraphs(plan.fullDescription);
  const gallery = plan.gallery || [];

  const contratar = () => {
    window.open(
      whatsappLink(
        `Hola, estoy interesado en el plan *${plan.name}* (${category.title}).\n\n` +
          `¿Podrían darme más detalles y una cotización personalizada?\n\nGracias.`
      ),
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <Layout>
      <Seo
        title={`${plan.name} | CodeCima`}
        description={`Conoce todos los detalles del ${plan.name}. Descubre sus características, galería y cómo contratarlo.`}
        keywords={`${plan.name}, planes web Ecuador, servicios digitales, desarrollo web`}
        image={gallery[0]?.url || "/images/preview.webp"}
        url={`https://www.codecima.com.ec/precios/${categoryId}/${planId}`}
      />

      <header className="relative overflow-hidden pb-12 pt-36 sm:pt-40">
        <Atmosphere />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal immediate delay={ENTER_DELAY} y={14}>
            <Link
              to="/precios"
              className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-soft transition-colors hover:text-fg"
            >
              <ChevronLeft
                size={14}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />
              Volver a precios
            </Link>
          </Reveal>

          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Reveal immediate delay={ENTER_DELAY + 0.05} y={14}>
                <p className="eyebrow">{category.title}</p>
              </Reveal>
              <TextReveal
                as="h1"
                immediate
                delay={ENTER_DELAY + 0.12}
                className="mt-4 text-4xl font-extrabold leading-[1.02] tracking-[-0.01em] text-fg sm:text-6xl"
                segments={[{ text: plan.name, className: "text-gradient" }]}
              />
            </div>
            <Reveal immediate delay={ENTER_DELAY + 0.4} y={18}>
              <div className="flex items-end gap-2">
                <span className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-soft">
                  USD
                </span>
                <span className="font-display text-7xl font-extrabold leading-none tracking-[-0.01em] text-fg">
                  {plan.price}
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </header>

      <section className="pb-28">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div className="space-y-8 lg:col-span-2">
            {gallery.length > 0 && (
              <Reveal y={40}>
                <SpotlightCard innerClassName="p-6">
                  <h2 className="font-display text-xl font-bold text-fg">Galería de ejemplos</h2>
                  <Carousel className="mt-4 w-full">
                    <CarouselContent>
                      {gallery.map((image, index) => (
                        <CarouselItem key={index}>
                          <div className="flex max-h-[420px] items-center justify-center overflow-hidden rounded-xl">
                            <img
                              src={image.url}
                              alt={image.alt || `Imagen del plan ${plan.name}`}
                              loading="lazy"
                              className="max-h-[400px] w-auto rounded-xl object-contain"
                            />
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    <div className="mt-4 flex justify-end gap-2">
                      <CarouselPrevious className="static translate-y-0 border-[rgb(var(--line)/0.25)] bg-transparent text-fg hover:bg-brand/30 hover:text-fg" />
                      <CarouselNext className="static translate-y-0 border-[rgb(var(--line)/0.25)] bg-transparent text-fg hover:bg-brand/30 hover:text-fg" />
                    </div>
                  </Carousel>
                </SpotlightCard>
              </Reveal>
            )}

            <Reveal y={40}>
              <SpotlightCard innerClassName="p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-fg">Descripción del Plan</h2>
                <Stagger className="mt-5 space-y-4 leading-relaxed text-soft" gap={0.04}>
                  {paragraphs.map((line, index) => (
                    <StaggerItem key={index}>
                      <p className={line.startsWith("🔹") ? "pt-2 font-semibold text-fg" : undefined}>
                        {line}
                      </p>
                    </StaggerItem>
                  ))}
                </Stagger>
              </SpotlightCard>
            </Reveal>
          </div>

          <div>
            <Reveal y={40} delay={0.1} className="lg:sticky lg:top-28">
              <SpotlightCard highlighted innerClassName="p-6 sm:p-7">
                <h2 className="font-display text-xl font-bold text-fg">Características</h2>

                {plan.icons && (
                  <div className="mt-4 flex gap-2">
                    {plan.icons.map((icon) => (
                      <span
                        key={icon.name}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/15 text-brand"
                      >
                        <icon.component size={17} aria-hidden="true" />
                      </span>
                    ))}
                  </div>
                )}

                <Stagger className="mt-5 space-y-3" gap={0.04}>
                  {plan.features.map((feature) => (
                    <StaggerItem
                      key={feature.text}
                      className={cn(
                        "flex items-start gap-3 text-sm",
                        feature.included ? "text-fg/90" : "text-soft/70"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                          feature.included
                            ? "bg-brand/15 text-brand"
                            : "bg-white/5 text-soft"
                        )}
                      >
                        {feature.included ? (
                          <Check size={12} strokeWidth={3} aria-hidden="true" />
                        ) : (
                          <Minus size={12} strokeWidth={3} aria-hidden="true" />
                        )}
                      </span>
                      {feature.text}
                    </StaggerItem>
                  ))}
                </Stagger>

                <GlowButton className="group mt-7 w-full" onClick={contratar}>
                  Contratar ahora
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </GlowButton>
              </SpotlightCard>
            </Reveal>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default PlanDetails;
