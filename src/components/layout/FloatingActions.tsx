import React, { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { EASE } from "@/components/motion";
import { scrollToTopSmooth } from "@/components/motion/SmoothScroll";
import { whatsappLink } from "@/lib/contact";

/** Botones flotantes: WhatsApp siempre, "volver arriba" tras bajar. */
const FloatingActions = () => {
  const { scrollY } = useScroll();
  const [showTop, setShowTop] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => setShowTop(y > 700));

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-center gap-3">
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            onClick={scrollToTopSmooth}
            aria-label="Volver arriba"
            initial={{ opacity: 0, y: 16, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.6 }}
            transition={{ duration: 0.4, ease: EASE }}
            whileHover={{ y: -3 }}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-navy text-white transition-colors hover:bg-violet"
          >
            <ArrowUp size={18} />
          </motion.button>
        )}
      </AnimatePresence>

      <motion.a
        href={whatsappLink("Hola CodeCima, quisiera más información sobre sus servicios.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escríbenos por WhatsApp"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.6, type: "spring", stiffness: 260, damping: 18 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_14px_34px_-10px_rgba(37,211,102,0.8)]"
      >
        <span className="absolute inset-0 animate-pulse-ring rounded-full bg-[#25d366]" aria-hidden="true" />
        <SiWhatsapp size={26} className="relative" />
      </motion.a>
    </div>
  );
};

export default FloatingActions;
