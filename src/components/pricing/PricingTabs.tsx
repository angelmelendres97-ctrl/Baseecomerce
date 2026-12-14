import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import PlanCard from "./PlanCard";
import { categoryData } from "@/data/pricingData";
import { EASE, ENTER_DELAY, Reveal } from "@/components/motion";
import { cn } from "@/lib/utils";

interface PricingTabsProps {
  activeTab: string;
  setActiveTab: (value: string) => void;
  handlePlanClick: (categoryId: string, planId: string) => void;
}

const tabs = [
  { value: "diseno-web", label: "Diseño Web" },
  { value: "hosting", label: "Hosting" },
  { value: "logotipos", label: "Logotipos" },
  { value: "contenido", label: "Contenido" },
];

const gridClass: Record<string, string> = {
  "diseno-web": "sm:grid-cols-2 lg:grid-cols-4 max-w-7xl",
  hosting: "sm:grid-cols-2 max-w-3xl",
  logotipos: "sm:grid-cols-2 lg:grid-cols-3 max-w-5xl",
  contenido: "sm:grid-cols-2 lg:grid-cols-3 max-w-5xl",
};

const PricingTabs: React.FC<PricingTabsProps> = ({ activeTab, setActiveTab, handlePlanClick }) => {
  const category = categoryData[activeTab];

  const ctaFor = (highlighted: boolean) => {
    if (activeTab === "hosting") return "¡Lo quiero! – 10% DCTO";
    return highlighted ? "¡Lo quiero! – 30% DCTO" : "¡Lo quiero!";
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Pestañas con indicador deslizante */}
      <Reveal immediate delay={ENTER_DELAY + 0.5} y={16}>
        <div className="hide-scrollbar -mx-4 overflow-x-auto px-4">
          <div
            role="tablist"
            aria-label="Categorías de planes"
            className="mx-auto flex w-max gap-1 rounded-full border border-[rgb(var(--line)/0.16)] bg-white p-1.5"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  id={`tab-${tab.value}`}
                  aria-selected={active}
                  aria-controls="planes-panel"
                  onClick={() => setActiveTab(tab.value)}
                  className={cn(
                    "relative whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-300 sm:px-7",
                    active ? "text-white" : "text-soft hover:text-fg"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="pricing-tab"
                      className="absolute inset-0 rounded-full bg-navy"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      {/* El panel sale y entra al cambiar de pestaña */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          id="planes-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          initial="hidden"
          animate="show"
          exit="exit"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
            exit: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
          }}
          className="pt-14"
        >
          <motion.div
            className="mb-14 text-center"
            variants={{
              hidden: { opacity: 0, y: 20 },
              show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
              exit: { opacity: 0, y: -12, transition: { duration: 0.2 } },
            }}
          >
            <h2 className="text-3xl font-extrabold tracking-[-0.01em] text-fg sm:text-4xl">
              {category.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-soft">{category.subtitle}</p>
          </motion.div>

          <div className={cn("mx-auto grid grid-cols-1 gap-6", gridClass[activeTab])}>
            {category.plans.map((plan) => (
              <motion.div
                key={plan.id}
                className="h-full"
                variants={{
                  hidden: { opacity: 0, y: 50, scale: 0.94 },
                  show: {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: { duration: 0.7, ease: EASE },
                  },
                  exit: { opacity: 0, y: -24, scale: 0.97, transition: { duration: 0.22 } },
                }}
              >
                <PlanCard
                  plan={plan}
                  cta={ctaFor(plan.highlighted)}
                  onClick={() => handlePlanClick(activeTab, plan.id)}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default PricingTabs;
