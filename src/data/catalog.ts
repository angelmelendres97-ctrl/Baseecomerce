/**
 * Contenido de Productos y Portafolio.
 *
 * Los JSON de esta carpeta cumplen dos funciones:
 *   - Respaldo: si la API no responde, el sitio público muestra este contenido.
 *   - Carga inicial: el script `npm run seed` de la API los usa para llenar la base.
 *
 * Los valores permitidos (iconos, categorías) deben coincidir con
 * api/src/common/constants.ts.
 */
import {
  BarChart3,
  Bell,
  CheckCircle2,
  Clock,
  Cloud,
  Database,
  FileCheck,
  Globe,
  Lock,
  Rocket,
  Server,
  Settings,
  Shield,
  Smartphone,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import productsJson from "./products.json";
import portfolioJson from "./portfolio.json";

export type BenefitData = { title: string; description: string; icon: string };

export type ProductData = {
  id: number;
  /** Texto pequeño sobre el título (p. ej. "Plataforma para"). */
  title: string;
  /** Título principal. */
  subtitle: string;
  description: string;
  features: string[];
  benefits: BenefitData[];
  /** Imagen principal (portada). */
  image: string;
  /** Imágenes adicionales, en orden, después de la portada. */
  gallery?: string[];
  link: string;
  showOnHome: boolean;
  /** Versión para la página de inicio; vacío = usar los campos principales. */
  homeSubtitle: string;
  homeDescription: string;
  homeFeatures: string[];
};

export type PortfolioCategory = "web" | "ecommerce" | "sistemas";

export type PortfolioData = {
  id: number;
  title: string;
  description: string;
  client: string;
  /** Imagen principal (portada). */
  image: string;
  /** Imágenes adicionales, en orden, después de la portada. */
  gallery?: string[];
  category: PortfolioCategory;
  link: string;
};

/** Todas las imágenes de un registro: la portada primero y luego la galería. */
export const allImages = (item: { image: string; gallery?: string[] }) =>
  [item.image, ...(item.gallery ?? [])].filter(Boolean);

/** Máximo de imágenes por registro (portada + galería). Igual que en la API. */
export const MAX_IMAGES = 12;

export const FALLBACK_PRODUCTS = productsJson as ProductData[];
export const FALLBACK_PORTFOLIO = portfolioJson as PortfolioData[];

export const PORTFOLIO_CATEGORIES: { id: PortfolioCategory; name: string }[] = [
  { id: "web", name: "Páginas Web Corporativas" },
  { id: "ecommerce", name: "Tiendas Online" },
  { id: "sistemas", name: "Sistemas Institucionales" },
];

export const categoryName = (id: string) =>
  PORTFOLIO_CATEGORIES.find((c) => c.id === id)?.name ?? "";

/** Iconos disponibles para los beneficios (nombre guardado → componente). */
export const BENEFIT_ICONS: Record<string, LucideIcon> = {
  FileCheck,
  Shield,
  Users,
  Database,
  Clock,
  Server,
  Zap,
  Cloud,
  Lock,
  BarChart3,
  Bell,
  Smartphone,
  Settings,
  Globe,
  Rocket,
  CheckCircle2,
};

export const benefitIcon = (name: string): LucideIcon => BENEFIT_ICONS[name] ?? CheckCircle2;

/** Datos que se muestran en la portada para un producto. */
export const homeVersion = (p: ProductData) => ({
  subtitle: p.homeSubtitle || p.subtitle,
  description: p.homeDescription || p.description,
  features: p.homeFeatures.length > 0 ? p.homeFeatures : p.features,
});
