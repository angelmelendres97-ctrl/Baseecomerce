/**
 * Cliente mínimo para la API (/api). En desarrollo Vite redirige /api al
 * puerto 3001; en producción nginx hace lo mismo hacia el contenedor.
 */
export const API_BASE = "/api";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ApiOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  /** Tiempo máximo de espera en milisegundos. */
  timeout?: number;
};

const messageFrom = (data: unknown, fallback: string) => {
  if (data && typeof data === "object" && "message" in data) {
    const m = (data as { message: unknown }).message;
    if (Array.isArray(m)) return m.join(" ");
    if (typeof m === "string") return m;
  }
  return fallback;
};

export async function api<T>(path: string, { method = "GET", body, timeout = 15000 }: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  // Cabecera anti-CSRF exigida por la API en peticiones que modifican datos
  if (method !== "GET") headers["X-Requested-With"] = "codecima-admin";

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: payload,
      credentials: "same-origin",
      signal: AbortSignal.timeout(timeout),
    });
  } catch {
    throw new ApiError("No se pudo conectar con el servidor.", 0);
  }

  if (res.status === 204) return undefined as T;

  // Si /api no existe, el servidor puede devolver el index.html del sitio
  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data: unknown = isJson ? await res.json().catch(() => null) : null;

  if (!res.ok) {
    const fallback =
      res.status === 429
        ? "Demasiados intentos. Espera un minuto e inténtalo de nuevo."
        : `Error del servidor (${res.status}).`;
    throw new ApiError(messageFrom(data, fallback), res.status);
  }
  if (!isJson) throw new ApiError("Respuesta inesperada del servidor.", res.status);
  return data as T;
}
