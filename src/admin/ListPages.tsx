import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { allImages, categoryName } from "@/data/catalog";

const imageCount = (item: { image: string; gallery?: string[] }) => {
  const n = allImages(item).length;
  return n === 1 ? "1 imagen" : `${n} imágenes`;
};
import { errorMessage, portfolioApi, productsApi } from "./adminApi";
import { ConfirmDelete, ErrorBox, IconButton, Spinner } from "./ui";

type Row = {
  id: number;
  name: string;
  meta: string;
  image: string;
  published: boolean;
};

type ListProps = {
  title: string;
  description: string;
  newLabel: string;
  basePath: string;
  emptyText: string;
  rows: Row[] | undefined;
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
  onTogglePublished: (id: number, published: boolean) => Promise<unknown>;
  onReorder: (ids: number[]) => Promise<unknown>;
  onDelete: (id: number) => Promise<unknown>;
};

const ItemList = ({
  title,
  description,
  newLabel,
  basePath,
  emptyText,
  rows,
  isPending,
  error,
  onRetry,
  onTogglePublished,
  onReorder,
  onDelete,
}: ListProps) => {
  const [toDelete, setToDelete] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState<number | null>(null);

  const run = async (
    id: number,
    action: () => Promise<unknown>,
    success?: string,
  ) => {
    setBusy(id);
    try {
      await action();
      if (success) toast.success(success);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const move = (index: number, delta: number) => {
    if (!rows) return;
    const ids = rows.map((r) => r.id);
    const target = index + delta;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    void run(rows[index].id, () => onReorder(ids));
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await onDelete(toDelete.id);
      toast.success(`“${toDelete.name}” eliminado.`);
      setToDelete(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Contenido del sitio</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.01em] text-fg">
            {title}
            {rows && rows.length > 0 && (
              <span className="ml-3 align-middle text-base font-semibold text-soft">
                {rows.length}
              </span>
            )}
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-soft">{description}</p>
        </div>
        <Link to={`${basePath}/nuevo`} className="btn-primary h-11">
          <Plus size={16} aria-hidden="true" className="relative z-10" />
          <span className="relative z-10">{newLabel}</span>
        </Link>
      </div>

      <div className="mt-8">
        {isPending ? (
          <Spinner />
        ) : error ? (
          <ErrorBox message={errorMessage(error)} onRetry={onRetry} />
        ) : !rows?.length ? (
          <p className="rounded-2xl border-[1.5px] border-dashed border-[rgb(var(--line)/0.2)] py-16 text-center text-sm text-soft">
            {emptyText}
          </p>
        ) : (
          <ul className="surface divide-y-[1.5px] divide-[rgb(var(--line)/0.08)] overflow-hidden">
            {rows.map((row, index) => (
              <li
                key={row.id}
                className={cn(
                  "flex flex-col gap-4 p-4 transition-opacity sm:flex-row sm:items-center sm:gap-5 sm:px-5",
                  busy === row.id && "opacity-60",
                )}
              >
                <Link
                  to={`${basePath}/${row.id}`}
                  className="group flex min-w-0 flex-1 items-center gap-4"
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white"
                    title="Posición en el sitio"
                  >
                    {index + 1}
                  </span>
                  <span className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border-[1.5px] border-[rgb(var(--line)/0.1)] bg-paper">
                    <img
                      src={row.image}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-2 font-semibold leading-snug text-fg group-hover:text-brand">
                      {row.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-soft">
                      {row.meta}
                    </span>
                  </span>
                </Link>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <label className="flex cursor-pointer items-center gap-2.5">
                    <Switch
                      checked={row.published}
                      disabled={busy === row.id}
                      onCheckedChange={(v) =>
                        void run(
                          row.id,
                          () => onTogglePublished(row.id, v),
                          v ? "Publicado." : "Ocultado del sitio.",
                        )
                      }
                      aria-label={`Publicar ${row.name}`}
                    />
                    <span
                      className={cn(
                        "w-[72px] text-xs font-semibold",
                        row.published ? "text-brand" : "text-soft",
                      )}
                    >
                      {row.published ? "Publicado" : "Oculto"}
                    </span>
                  </label>

                  <div className="flex items-center gap-1.5">
                    <IconButton
                      label="Subir un puesto"
                      onClick={() => move(index, -1)}
                      disabled={index === 0 || busy !== null}
                    >
                      <ArrowUp size={16} />
                    </IconButton>
                    <IconButton
                      label="Bajar un puesto"
                      onClick={() => move(index, 1)}
                      disabled={index === rows.length - 1 || busy !== null}
                    >
                      <ArrowDown size={16} />
                    </IconButton>
                    <Link
                      to={`${basePath}/${row.id}`}
                      aria-label={`Editar ${row.name}`}
                      title="Editar"
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border-[1.5px] border-[rgb(var(--line)/0.16)] bg-panel px-3.5 text-sm font-semibold text-fg transition-colors hover:border-fg"
                    >
                      <Pencil size={15} aria-hidden="true" />
                      <span className="hidden sm:inline">Editar</span>
                    </Link>
                    <IconButton
                      label="Eliminar"
                      tone="danger"
                      onClick={() => setToDelete(row)}
                    >
                      <Trash2 size={16} />
                    </IconButton>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDelete
        open={toDelete !== null}
        name={toDelete?.name ?? ""}
        pending={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
};

export const ProductList = () => {
  const list = productsApi.useList();
  const save = productsApi.useSave();
  const reorder = productsApi.useReorder();
  const remove = productsApi.useRemove();

  return (
    <ItemList
      title="Productos"
      description="Los sistemas propios que se muestran en la página de inicio y en Productos. El número es el orden en que aparecen; cámbialo con las flechas."
      newLabel="Nuevo producto"
      basePath="/admin/productos"
      emptyText="Aún no hay productos. Crea el primero."
      rows={list.data?.map((p) => ({
        id: p.id,
        name: p.subtitle,
        meta: `${p.showOnHome ? "Se muestra en Inicio y en Productos" : "Se muestra solo en Productos"} · ${imageCount(p)}`,
        image: p.image,
        published: p.published,
      }))}
      isPending={list.isPending}
      error={list.error}
      onRetry={() => void list.refetch()}
      onTogglePublished={(id, published) =>
        save.mutateAsync({ id, data: { published } })
      }
      onReorder={(ids) => reorder.mutateAsync(ids)}
      onDelete={(id) => remove.mutateAsync(id)}
    />
  );
};

export const PortfolioList = () => {
  const list = portfolioApi.useList();
  const save = portfolioApi.useSave();
  const reorder = portfolioApi.useReorder();
  const remove = portfolioApi.useRemove();

  return (
    <ItemList
      title="Portafolio"
      description="Los trabajos para clientes que se muestran en la página Portafolio. El número es el orden en que aparecen; cámbialo con las flechas."
      newLabel="Nuevo proyecto"
      basePath="/admin/portafolio"
      emptyText="Aún no hay proyectos. Crea el primero."
      rows={list.data?.map((p) => ({
        id: p.id,
        name: p.title,
        meta: `${categoryName(p.category)} · Cliente: ${p.client} · ${imageCount(p)}`,
        image: p.image,
        published: p.published,
      }))}
      isPending={list.isPending}
      error={list.error}
      onRetry={() => void list.refetch()}
      onTogglePublished={(id, published) =>
        save.mutateAsync({ id, data: { published } })
      }
      onReorder={(ids) => reorder.mutateAsync(ids)}
      onDelete={(id) => remove.mutateAsync(id)}
    />
  );
};
