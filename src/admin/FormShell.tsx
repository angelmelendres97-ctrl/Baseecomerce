import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { ErrorBox } from "./ui";

/**
 * Estructura común de los formularios. En escritorio: contenido a la izquierda y,
 * a la derecha, imagen, visibilidad y el botón Guardar siempre a la vista.
 * En móvil todo va en una columna con la barra de guardar fija abajo.
 */
const FormShell = ({
  backTo,
  backLabel,
  title,
  onSubmit,
  saving,
  error,
  aside,
  children,
}: {
  backTo: string;
  backLabel: string;
  title: string;
  onSubmit: () => void;
  saving: boolean;
  error: string | null;
  /** Columna lateral (imagen y visibilidad). En móvil va debajo del contenido. */
  aside?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <form
    noValidate
    onSubmit={(e) => {
      e.preventDefault();
      onSubmit();
    }}
  >
    <Link
      to={backTo}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-soft hover:text-fg"
    >
      <ArrowLeft size={15} aria-hidden="true" />
      {backLabel}
    </Link>
    <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.01em] text-fg">
      {title}
    </h1>
    <p className="mt-2 text-sm text-soft">
      Los campos con <span className="font-semibold text-red-600">*</span> son
      obligatorios; el resto puedes dejarlo vacío.
    </p>

    {error && (
      <div className="mt-6" role="alert">
        <ErrorBox message={error} />
      </div>
    )}

    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div className="space-y-6">{children}</div>

      <div className="space-y-6 lg:sticky lg:top-24">
        {aside}
        <div className="surface hidden p-5 lg:block">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary h-12 w-full disabled:pointer-events-none disabled:opacity-60"
          >
            {saving && (
              <Loader2
                size={16}
                className="relative z-10 animate-spin"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">
              {saving ? "Guardando…" : "Guardar"}
            </span>
          </button>
          <Link
            to={backTo}
            className="mt-3 block text-center text-sm font-medium text-soft hover:text-fg"
          >
            Cancelar y volver
          </Link>
        </div>
      </div>
    </div>

    {/* Barra de guardar fija, solo en móvil y tablet */}
    <div className="sticky bottom-0 z-20 -mx-4 mt-8 border-t-[1.5px] border-[rgb(var(--line)/0.12)] bg-paper px-4 py-4 sm:-mx-6 sm:px-6 lg:hidden">
      <div className="flex items-center justify-end gap-3">
        <Link to={backTo} className="btn-ghost h-11 px-5">
          <span className="relative z-10">Cancelar</span>
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="btn-primary h-11 px-7 disabled:pointer-events-none disabled:opacity-60"
        >
          {saving && (
            <Loader2
              size={16}
              className="relative z-10 animate-spin"
              aria-hidden="true"
            />
          )}
          <span className="relative z-10">
            {saving ? "Guardando…" : "Guardar"}
          </span>
        </button>
      </div>
    </div>
  </form>
);

export default FormShell;

/** Valida una URL http(s) completa. */
export const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

/** Convierte el parámetro :id de la ruta en número (null = nuevo). */
export const parseId = (raw: string | undefined): number | null => {
  if (!raw) return null;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
};
