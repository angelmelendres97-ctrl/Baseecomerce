import React from "react";
import Footer from "./Footer";
import PageTransition from "@/components/motion/PageTransition";

interface LayoutProps {
  children: React.ReactNode;
}

/**
 * Contenedor de cada página. La barra de navegación vive en App para que
 * permanezca fija mientras la cortina cambia el contenido.
 */
const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <PageTransition>
      <div className="flex min-h-screen flex-col">
        <main className="flex-grow">{children}</main>
        <Footer />
      </div>
    </PageTransition>
  );
};

export default Layout;
