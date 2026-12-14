/** Lee una columna JSON guardada como texto; ante datos corruptos devuelve el valor por defecto. */
export function parseJson<T>(value: string, fallback: T): T {
  try {
    const parsed = JSON.parse(value);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}
