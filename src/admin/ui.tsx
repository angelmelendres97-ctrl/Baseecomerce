import React, { useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImageUp, Loader2, Plus, X } from "lucide-react";
import { MAX_IMAGES } from "@/data/catalog";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ACCEPTED_IMAGE_TYPES, errorMessage, uploadImage } from "./adminApi";

/* Piezas de formulario del panel. Usan las clases del sistema de diseño
   (.field, .surface, .btn-primary, .btn-ghost) para verse como el sitio. */

/** Marca visible junto a la etiqueta: obligatorio (*) u opcional. */
export type Mark = "required" | "optional";

const LabelMark = ({ mark }: { mark?: Mark }) =>
  mark === "required" ? (
    <span className="ml-1 text-red-600" title="Obligatorio">
      *
    </span>
  ) : mark === "optional" ? (
    <span className="ml-2 text-xs font-normal text-soft">(opcional)</span>
  ) : null;

export const Panel = ({
  title,
  description,
  children,
  className,
  step,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  /** Número de paso: ordena el formulario para quien lo llena. */
  step?: number;
}) => (
  <section className={cn("surface p-5 sm:p-7", className)}>
    <h2 className="flex items-center gap-3 font-display text-lg font-bold text-fg">
      {step !== undefined && (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
          {step}
        </span>
      )}
      {title}
    </h2>
    {description && <p className="mt-2 text-sm leading-relaxed text-soft">{description}</p>}
    <div className="mt-5 space-y-5">{children}</div>
  </section>
);

type FieldProps = {
  label: string;
  mark?: Mark;
  hint?: string;
  error?: string;
  children: (id: string) => React.ReactNode;
};

export const Field = ({ label, mark, hint, error, children }: FieldProps) => {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-fg">
        {label}
        <LabelMark mark={mark} />
      </label>
      {/* La ayuda va antes del campo: se lee antes de escribir */}
      {hint && <p className="-mt-1 mb-2 text-xs leading-relaxed text-soft">{hint}</p>}
      {children(id)}
      {error && <p className="mt-1.5 text-xs font-medium text-red-700">{error}</p>}
    </div>
  );
};

type TextInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> & {
  label: string;
  mark?: Mark;
  hint?: string;
  error?: string;
  onChange: (value: string) => void;
};

export const TextInput = ({ label, mark, hint, error, onChange, className, ...props }: TextInputProps) => (
  <Field label={label} mark={mark} hint={hint} error={error}>
    {(id) => (
      <div className={cn("field", error && "!border-red-600", className)}>
        <input id={id} {...props} onChange={(e) => onChange(e.target.value)} />
      </div>
    )}
  </Field>
);

type TextAreaProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> & {
  label: string;
  mark?: Mark;
  hint?: string;
  error?: string;
  onChange: (value: string) => void;
};

export const TextArea = ({ label, mark, hint, error, onChange, rows = 4, ...props }: TextAreaProps) => (
  <Field label={label} mark={mark} hint={hint} error={error}>
    {(id) => (
      <div className={cn("field items-start", error && "!border-red-600")}>
        <textarea id={id} rows={rows} className="resize-y leading-relaxed" {...props} onChange={(e) => onChange(e.target.value)} />
      </div>
    )}
  </Field>
);

export const SelectInput = ({
  label,
  mark,
  hint,
  value,
  onChange,
  options,
}: {
  label: string;
  mark?: Mark;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) => (
  <Field label={label} mark={mark} hint={hint}>
    {(id) => (
      <div className="field py-0">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[52px] w-full cursor-pointer bg-transparent text-[15px] text-fg focus:outline-none"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    )}
  </Field>
);

export const SwitchRow = ({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) => {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-sm font-semibold text-fg">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-soft">{description}</span>}
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} className="mt-0.5" />
    </div>
  );
};

/** Lista editable de textos (características). */
export const StringListField = ({
  label,
  mark,
  emptyText,
  hint,
  items,
  onChange,
  max = 20,
  placeholder,
  addLabel = "Agregar",
}: {
  label: string;
  mark?: Mark;
  /** Texto que se muestra mientras la lista está vacía. */
  emptyText?: string;
  hint?: string;
  items: string[];
  onChange: (items: string[]) => void;
  max?: number;
  placeholder?: string;
  addLabel?: string;
}) => {
  const listRef = useRef<HTMLUListElement>(null);

  const add = () => {
    onChange([...items, ""]);
    // Enfoca el campo recién agregado
    requestAnimationFrame(() => {
      const inputs = listRef.current?.querySelectorAll("input");
      inputs?.[inputs.length - 1]?.focus();
    });
  };

  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-fg">
        {label}
        <LabelMark mark={mark} />
      </p>
      {hint && <p className="-mt-1 mb-3 text-xs leading-relaxed text-soft">{hint}</p>}
      {items.length === 0 && emptyText && (
        <p className="mb-3 rounded-xl border-[1.5px] border-dashed border-[rgb(var(--line)/0.2)] px-4 py-3 text-sm text-soft">
          {emptyText}
        </p>
      )}
      <ul ref={listRef} className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-2">
            <div className="field flex-1 py-2.5">
              <input
                value={item}
                maxLength={120}
                placeholder={placeholder}
                aria-label={`${label} ${i + 1}`}
                onChange={(e) => onChange(items.map((v, j) => (j === i ? e.target.value : v)))}
              />
            </div>
            <IconButton label="Quitar" onClick={() => onChange(items.filter((_, j) => j !== i))}>
              <X size={16} />
            </IconButton>
          </li>
        ))}
      </ul>
      {items.length < max && (
        <button
          type="button"
          onClick={add}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-fg"
        >
          <Plus size={16} aria-hidden="true" />
          {addLabel}
        </button>
      )}
    </div>
  );
};

export const IconButton = ({
  label,
  onClick,
  children,
  disabled,
  tone = "default",
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  tone?: "default" | "danger";
}) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
    disabled={disabled}
    className={cn(
      "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-[rgb(var(--line)/0.16)] bg-panel text-fg transition-colors",
      "hover:border-fg disabled:pointer-events-none disabled:opacity-35",
      tone === "danger" && "text-red-700 hover:border-red-700 hover:bg-red-50"
    )}
  >
    {children}
  </button>
);

/**
 * Varias imágenes (JPG, PNG o WebP de hasta 4 MB cada una).
 * La primera es la portada; el resto se ve deslizando en el sitio.
 */
export const ImagesField = ({
  value,
  onChange,
  error,
  max = MAX_IMAGES,
  fit = "cover",
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  error?: string;
  max?: number;
  /** cover para capturas horizontales; contain para imágenes con fondo transparente. */
  fit?: "cover" | "contain";
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const free = max - value.length;

  const handleFiles = async (list: FileList | File[] | null | undefined) => {
    const files = Array.from(list ?? []);
    if (files.length === 0) return;
    setUploadError(null);
    const accepted = files.slice(0, Math.max(0, free));
    const problems: string[] = [];
    if (files.length > accepted.length) {
      problems.push(`Solo se admiten ${max} imágenes; ${files.length - accepted.length} no se subieron.`);
    }
    const uploaded: string[] = [];
    setProgress({ done: 0, total: accepted.length });
    // Una por una: así una imagen con problemas no detiene a las demás
    for (const [i, file] of accepted.entries()) {
      try {
        uploaded.push(await uploadImage(file));
      } catch (err) {
        problems.push(`${file.name}: ${errorMessage(err)}`);
      }
      setProgress({ done: i + 1, total: accepted.length });
    }
    setProgress(null);
    if (inputRef.current) inputRef.current.value = "";
    if (uploaded.length > 0) onChange([...value, ...uploaded]);
    if (problems.length > 0) setUploadError(problems.join(" "));
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  const remove = (i: number) => onChange(value.filter((_, j) => j !== i));

  const uploading = progress !== null;
  const message = uploadError ?? error;

  return (
    <div>
      <div
        onDragOver={(e) => {
          if (!uploading && free > 0 && e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            setDragging(true);
          }
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!uploading && free > 0) void handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "rounded-xl border-[1.5px] border-dashed p-2 transition-colors",
          dragging ? "border-violet bg-violet/5" : message ? "border-red-600" : "border-[rgb(var(--line)/0.2)]"
        )}
      >
        {value.length === 0 && !uploading ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-lg bg-paper px-4 text-center text-sm text-soft transition-colors hover:text-fg"
          >
            <ImageUp size={22} aria-hidden="true" className="text-brand" />
            <span>
              <span className="font-semibold text-fg">Sube una o varias imágenes</span>
              <br />o arrástralas aquí
            </span>
          </button>
        ) : (
          <ul className="grid grid-cols-2 gap-2">
            {value.map((url, i) => (
              <li key={`${url}-${i}`} className="group/img relative overflow-hidden rounded-lg border border-[rgb(var(--line)/0.12)] bg-paper">
                <img
                  src={url}
                  alt={i === 0 ? "Portada" : `Imagen ${i + 1}`}
                  className={cn("aspect-[4/3] w-full", fit === "cover" ? "object-cover" : "object-contain")}
                />
                <span
                  className={cn(
                    "absolute left-1.5 top-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold",
                    i === 0 ? "bg-violet text-white" : "bg-white/90 text-navy"
                  )}
                >
                  {i === 0 ? "Portada" : i + 1}
                </span>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  aria-label={`Quitar imagen ${i + 1}`}
                  title="Quitar"
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-red-700 shadow-sm transition-colors hover:bg-red-50"
                >
                  <X size={14} aria-hidden="true" />
                </button>
                <div className="flex items-center justify-between gap-1 border-t border-[rgb(var(--line)/0.1)] bg-panel p-1">
                  <button
                    type="button"
                    onClick={() => move(i, i - 1)}
                    disabled={i === 0}
                    aria-label={`Mover imagen ${i + 1} a la izquierda`}
                    title="Mover antes"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-fg hover:bg-paper disabled:opacity-25"
                  >
                    <ChevronLeft size={15} aria-hidden="true" />
                  </button>
                  {i === 0 ? (
                    <span className="text-[10px] font-medium text-soft">Primera</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => move(i, 0)}
                      className="rounded-md px-1.5 py-1 text-[10px] font-semibold text-brand hover:bg-paper"
                    >
                      Usar de portada
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => move(i, i + 1)}
                    disabled={i === value.length - 1}
                    aria-label={`Mover imagen ${i + 1} a la derecha`}
                    title="Mover después"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-fg hover:bg-paper disabled:opacity-25"
                  >
                    <ChevronRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}

            {uploading && (
              <li className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-lg bg-paper text-xs text-soft">
                <Loader2 className="animate-spin text-brand" aria-hidden="true" />
                Subiendo {Math.min(progress.done + 1, progress.total)} de {progress.total}…
              </li>
            )}

            {!uploading && free > 0 && (
              <li>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-dashed border-[rgb(var(--line)/0.2)] text-xs font-semibold text-soft transition-colors hover:border-fg hover:text-fg"
                >
                  <Plus size={18} aria-hidden="true" />
                  Agregar más
                </button>
              </li>
            )}
          </ul>
        )}
      </div>

      <p className="mt-2 text-xs leading-relaxed text-soft">
        La <span className="font-semibold text-fg">primera es la portada</span>; las demás se ven deslizando en el sitio.
        Puedes elegir varias a la vez. JPG, PNG o WebP · máximo 4 MB cada una · hasta {max} imágenes
        {value.length > 0 && ` (llevas ${value.length})`}.
      </p>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => void handleFiles(e.target.files)}
      />
      {message && <p className="mt-2 text-xs font-medium text-red-700">{message}</p>}
    </div>
  );
};

/** Confirmación antes de eliminar. */
export const ConfirmDelete = ({
  open,
  name,
  onCancel,
  onConfirm,
  pending,
}: {
  open: boolean;
  name: string;
  onCancel: () => void;
  onConfirm: () => void;
  pending?: boolean;
}) => (
  <AlertDialog open={open} onOpenChange={(o) => !o && onCancel()}>
    <AlertDialogContent className="w-[calc(100%-2rem)] rounded-2xl border-[1.5px] border-[rgb(var(--line)/0.14)] bg-panel font-sans">
      <AlertDialogHeader>
        <AlertDialogTitle className="font-display text-fg">¿Eliminar “{name}”?</AlertDialogTitle>
        <AlertDialogDescription className="text-soft">
          Se quitará del sitio público y no se puede deshacer.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter className="gap-2">
        <AlertDialogCancel className="mt-0 rounded-full border-[1.5px] border-fg font-semibold text-fg sm:mt-0">
          Cancelar
        </AlertDialogCancel>
        <AlertDialogAction
          onClick={(e) => {
            e.preventDefault();
            onConfirm();
          }}
          disabled={pending}
          className="rounded-full bg-red-700 font-semibold text-white hover:bg-red-800"
        >
          {pending ? "Eliminando…" : "Sí, eliminar"}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

export const Spinner = ({ label = "Cargando…" }: { label?: string }) => (
  <div className="flex items-center justify-center gap-3 py-20 text-sm text-soft">
    <Loader2 className="animate-spin text-brand" size={20} aria-hidden="true" />
    {label}
  </div>
);

export const ErrorBox = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <div className="rounded-xl border-[1.5px] border-red-600/40 bg-red-50 px-4 py-3 text-sm text-red-800">
    {message}
    {onRetry && (
      <button type="button" onClick={onRetry} className="ml-2 font-semibold underline">
        Reintentar
      </button>
    )}
  </div>
);
