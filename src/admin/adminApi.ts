import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api";
import { publicKeys } from "@/hooks/useCatalog";
import type { PortfolioData, ProductData } from "@/data/catalog";

export type AdminUser = { id: number; email: string };

type Meta = { published: boolean; sortOrder: number; createdAt: string; updatedAt: string };
export type AdminProduct = ProductData & Meta;
export type AdminProject = PortfolioData & Meta;

export type ProductInput = Omit<AdminProduct, "id" | keyof Meta> & { published: boolean };
export type ProjectInput = Omit<AdminProject, "id" | keyof Meta> & { published: boolean };

export const adminKeys = {
  me: ["admin", "me"] as const,
  products: ["admin", "products"] as const,
  portfolio: ["admin", "portfolio"] as const,
};

/** No reintenta errores de sesión, permisos o "no encontrado". */
const retry = (count: number, error: unknown) =>
  !(error instanceof ApiError && [401, 403, 404].includes(error.status)) && count < 1;

// ---------- Sesión ----------

export const useMe = () =>
  useQuery({
    queryKey: adminKeys.me,
    queryFn: async () => {
      try {
        const { user } = await api<{ user: AdminUser }>("/auth/me");
        return user;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
    retry,
    staleTime: 60_000,
  });

export const useLogin = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { email: string; password: string }) =>
      api<{ user: AdminUser }>("/auth/login", { method: "POST", body: input }),
    onSuccess: ({ user }) => qc.setQueryData(adminKeys.me, user),
  });
};

export const useLogout = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<void>("/auth/logout", { method: "POST" }),
    onSettled: () => {
      qc.removeQueries({ queryKey: adminKeys.products });
      qc.removeQueries({ queryKey: adminKeys.portfolio });
      qc.setQueryData(adminKeys.me, null);
    },
  });
};

// ---------- Recursos (productos y portafolio comparten la misma forma de CRUD) ----------

type Resource = "products" | "portfolio";

const refresh = (qc: QueryClient, resource: Resource) => {
  void qc.invalidateQueries({ queryKey: adminKeys[resource] });
  // El sitio público (en esta misma pestaña) también debe ver el cambio
  void qc.invalidateQueries({ queryKey: publicKeys[resource] });
};

function makeResourceHooks<T extends { id: number }, I>(resource: Resource) {
  const base = `/admin/${resource}`;

  const useList = () =>
    useQuery({ queryKey: adminKeys[resource], queryFn: () => api<T[]>(base), retry });

  const useItem = (id: number | null) =>
    useQuery({
      queryKey: [...adminKeys[resource], id],
      queryFn: () => api<T>(`${base}/${id}`),
      enabled: id !== null,
      retry,
    });

  const useSave = () => {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: ({ id, data }: { id: number | null; data: Partial<I> }) =>
        id === null
          ? api<T>(base, { method: "POST", body: data })
          : api<T>(`${base}/${id}`, { method: "PATCH", body: data }),
      onSuccess: () => refresh(qc, resource),
    });
  };

  const useRemove = () => {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: (id: number) => api<void>(`${base}/${id}`, { method: "DELETE" }),
      onSuccess: () => refresh(qc, resource),
    });
  };

  const useReorder = () => {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: (ids: number[]) => api<T[]>(`${base}/order`, { method: "PUT", body: { ids } }),
      onSuccess: (list) => {
        qc.setQueryData(adminKeys[resource], list);
        void qc.invalidateQueries({ queryKey: publicKeys[resource] });
      },
    });
  };

  return { useList, useItem, useSave, useRemove, useReorder };
}

export const productsApi = makeResourceHooks<AdminProduct, ProductInput>("products");
export const portfolioApi = makeResourceHooks<AdminProject, ProjectInput>("portfolio");

// ---------- Imágenes ----------

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const uploadImage = async (file: File): Promise<string> => {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    throw new ApiError("Formato no permitido. Usa una imagen JPG, PNG o WebP.", 415);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new ApiError("La imagen supera el máximo de 4 MB.", 413);
  }
  const form = new FormData();
  form.append("file", file);
  const { url } = await api<{ url: string }>("/admin/uploads", { method: "POST", body: form, timeout: 60_000 });
  return url;
};

export const errorMessage = (err: unknown) =>
  err instanceof Error ? err.message : "Ocurrió un error inesperado.";
