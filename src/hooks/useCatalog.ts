import { useQuery, type QueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import {
  FALLBACK_PORTFOLIO,
  FALLBACK_PRODUCTS,
  type PortfolioData,
  type ProductData,
} from "@/data/catalog";

export const publicKeys = {
  products: ["public", "products"] as const,
  portfolio: ["public", "portfolio"] as const,
};

const fetchList = async <T,>(path: string): Promise<T[]> => {
  const data = await api<T[]>(path, { timeout: 6000 });
  if (!Array.isArray(data)) throw new Error("Respuesta inválida");
  return data;
};

const options = {
  staleTime: 5 * 60 * 1000,
  retry: 1,
  refetchOnWindowFocus: false,
} as const;

/**
 * Contenido público desde la API. Mientras carga o si la API falla se usa el
 * contenido estático de src/data, así el sitio nunca queda en blanco.
 */
export const useProducts = (): ProductData[] => {
  const { data } = useQuery({
    queryKey: publicKeys.products,
    queryFn: () => fetchList<ProductData>("/products"),
    ...options,
  });
  return data ?? FALLBACK_PRODUCTS;
};

export const usePortfolio = (): PortfolioData[] => {
  const { data } = useQuery({
    queryKey: publicKeys.portfolio,
    queryFn: () => fetchList<PortfolioData>("/portfolio"),
    ...options,
  });
  return data ?? FALLBACK_PORTFOLIO;
};

/** Precarga ambas listas para que al navegar ya estén listas. */
export const prefetchCatalog = (client: QueryClient) => {
  void client.prefetchQuery({
    queryKey: publicKeys.products,
    queryFn: () => fetchList<ProductData>("/products"),
    ...options,
  });
  void client.prefetchQuery({
    queryKey: publicKeys.portfolio,
    queryFn: () => fetchList<PortfolioData>("/portfolio"),
    ...options,
  });
};
