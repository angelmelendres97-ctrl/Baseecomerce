import React, { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";
import { BENEFIT_ICONS, allImages, benefitIcon, type BenefitData } from "@/data/catalog";
import {
  errorMessage,
  productsApi,
  type AdminProduct,
  type ProductInput,
} from "./adminApi";
import FormShell, { isHttpUrl, parseId } from "./FormShell";
import {
  ErrorBox,
  IconButton,
  ImagesField,
  Panel,
  SelectInput,
  Spinner,
  StringListField,
  SwitchRow,
  TextArea,
  TextInput,
} from "./ui";

const EMPTY: ProductInput = {
  title: "Plataforma para",
  subtitle: "",
  description: "",
  features: [],
  benefits: [],
  image: "",
  gallery: [],
  link: "",
  showOnHome: true,
  homeSubtitle: "",
  homeDescription: "",
  homeFeatures: [],
  published: true,
};

const MAX_BENEFITS = 8;
// Nombres de los iconos en lenguaje claro (la clave es el nombre técnico)
const ICON_LABELS: Record<string, string> = {
  FileCheck: "Documento aprobado",
  Shield: "Escudo (seguridad)",
  Users: "Personas",
  Database: "Base de datos",
  Clock: "Reloj (tiempo)",
  Server: "Servidor",
  Zap: "Rayo (rapidez)",
  Cloud: "Nube",
  Lock: "Candado",
  BarChart3: "Gráfico de barras",
  Bell: "Campana (avisos)",
  Smartphone: "Celular",
  Settings: "Engranaje (ajustes)",
  Globe: "Mundo (web)",
  Rocket: "Cohete",
  CheckCircle2: "Visto bueno",
};
const ICON_OPTIONS = Object.keys(BENEFIT_ICONS).map((name) => ({
  value: name,
  label: ICON_LABELS[name] ?? name,
}));

type Errors = Partial<Record<keyof ProductInput, string>>;

const validate = (v: ProductInput): Errors => {
  const e: Errors = {};
  if (!v.title.trim()) e.title = "Obligatorio.";
  if (!v.subtitle.trim()) e.subtitle = "Obligatorio.";
  if (!v.description.trim()) e.description = "Obligatorio.";
  if (!v.image) e.image = "Sube al menos una imagen.";
  if (!isHttpUrl(v.link.trim()))
    e.link = "Ingresa una URL completa, por ejemplo https://coltalent.com";
  if (v.benefits.some((b) => !b.title.trim() || !b.description.trim())) {
    e.benefits =
      "Completa el título y la descripción de cada beneficio (o quítalo).";
  }
  return e;
};

/** Quita espacios y elementos vacíos antes de enviar. */
const clean = (v: ProductInput): ProductInput => {
  const list = (items: string[]) => items.map((s) => s.trim()).filter(Boolean);
  return {
    ...v,
    title: v.title.trim(),
    subtitle: v.subtitle.trim(),
    description: v.description.trim(),
    link: v.link.trim(),
    features: list(v.features),
    homeFeatures: list(v.homeFeatures),
    homeSubtitle: v.homeSubtitle.trim(),
    homeDescription: v.homeDescription.trim(),
    benefits: v.benefits.map((b) => ({
      ...b,
      title: b.title.trim(),
      description: b.description.trim(),
    })),
  };
};

const BenefitsField = ({
  items,
  onChange,
  error,
}: {
  items: BenefitData[];
  onChange: (items: BenefitData[]) => void;
  error?: string;
}) => {
  const update = (i: number, patch: Partial<BenefitData>) =>
    onChange(items.map((b, j) => (j === i ? { ...b, ...patch } : b)));

  return (
    <div className="space-y-4">
      {items.map((benefit, i) => {
        const Icon = benefitIcon(benefit.icon);
        return (
          <div
            key={i}
            className="rounded-xl border-[1.5px] border-[rgb(var(--line)/0.12)] p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-fg">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand">
                  <Icon size={16} aria-hidden="true" />
                </span>
                Beneficio {i + 1}
              </span>
              <IconButton
                label="Quitar beneficio"
                onClick={() => onChange(items.filter((_, j) => j !== i))}
              >
                <X size={16} />
              </IconButton>
            </div>
            <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
              <TextInput
                label="Título del beneficio"
                mark="required"
                placeholder="Ej.: Ahorro de tiempo"
                value={benefit.title}
                maxLength={80}
                onChange={(title) => update(i, { title })}
              />
              <SelectInput
                label="Icono"
                value={benefit.icon}
                options={ICON_OPTIONS}
                onChange={(icon) => update(i, { icon })}
              />
            </div>
            <div className="mt-4">
              <TextArea
                label="Explicación corta"
                mark="required"
                placeholder="Ej.: Reduce el papeleo y agiliza las aprobaciones."
                rows={2}
                value={benefit.description}
                maxLength={240}
                onChange={(description) => update(i, { description })}
              />
            </div>
          </div>
        );
      })}
      {error && <p className="text-xs font-medium text-red-700">{error}</p>}
      {items.length < MAX_BENEFITS && (
        <button
          type="button"
          onClick={() =>
            onChange([
              ...items,
              { title: "", description: "", icon: "CheckCircle2" },
            ])
          }
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-fg"
        >
          <Plus size={16} aria-hidden="true" />
          Agregar beneficio
        </button>
      )}
    </div>
  );
};

const ProductEditor = ({
  id,
  initial,
}: {
  id: number | null;
  initial: ProductInput;
}) => {
  const navigate = useNavigate();
  const save = productsApi.useSave();
  const [values, setValues] = useState<ProductInput>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  // Los textos propios del inicio solo se despliegan si ya existen o si se piden
  const [customHome, setCustomHome] = useState(
    Boolean(
      initial.homeSubtitle ||
      initial.homeDescription ||
      initial.homeFeatures.length,
    ),
  );

  // Al editar un campo se borra su mensaje de error
  const set = <K extends keyof ProductInput>(
    key: K,
    value: ProductInput[K],
  ) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  };

  const submit = () => {
    const data = clean(values);
    const found = validate(data);
    setErrors(found);
    setServerError(null);
    if (Object.keys(found).length > 0) {
      toast.error("Revisa los campos marcados.");
      return;
    }
    save.mutate(
      { id, data },
      {
        onSuccess: () => {
          toast.success(
            id === null ? "Producto creado." : "Cambios guardados.",
          );
          navigate("/admin/productos");
        },
        onError: (err) => setServerError(errorMessage(err)),
      },
    );
  };

  return (
    <FormShell
      backTo="/admin/productos"
      backLabel="Productos"
      title={id === null ? "Nuevo producto" : "Editar producto"}
      onSubmit={submit}
      saving={save.isPending}
      error={serverError}
      aside={
        <>
          <Panel
            title="Imágenes del producto"
            description="Al menos una. Capturas del sistema; quedan mejor con fondo transparente (PNG o WebP)."
          >
            <ImagesField
              value={allImages(values)}
              error={errors.image}
              fit="contain"
              onChange={(list) => {
                set("image", list[0] ?? "");
                set("gallery", list.slice(1));
              }}
            />
          </Panel>

          <Panel title="¿Dónde se muestra?">
            <SwitchRow
              label={
                values.published
                  ? "Visible en el sitio"
                  : "Oculto (guardado sin publicar)"
              }
              description="Apágalo si quieres guardarlo sin que aparezca todavía. No se borra."
              checked={values.published}
              onChange={(v) => set("published", v)}
            />
            <SwitchRow
              label="Mostrarlo también en la página de inicio"
              description="Aparece en la sección “Plataformas que ya trabajan en producción”."
              checked={values.showOnHome}
              onChange={(v) => set("showOnHome", v)}
            />
            {values.showOnHome && (
              <>
                <SwitchRow
                  label="Usar textos más cortos en la página de inicio"
                  description="Normalmente no hace falta. Si lo enciendes, aparece el paso 4 al final del formulario."
                  checked={customHome}
                  onChange={(on) => {
                    setCustomHome(on);
                    if (!on) {
                      set("homeSubtitle", "");
                      set("homeDescription", "");
                      set("homeFeatures", []);
                    }
                  }}
                />
              </>
            )}
          </Panel>
        </>
      }
    >
      <Panel
        step={1}
        title="Datos del producto"
        description="Lo principal: cómo se llama, qué hace y a dónde lleva."
      >
        <TextInput
          label="Nombre del producto"
          mark="required"
          hint="El título grande que ve el visitante."
          placeholder="Ej.: Gestión de Talento Humano – ColTalent"
          value={values.subtitle}
          maxLength={120}
          error={errors.subtitle}
          onChange={(v) => set("subtitle", v)}
        />
        <TextInput
          label="Etiqueta sobre el nombre"
          mark="required"
          hint="Texto pequeño en mayúsculas que va encima del nombre. Normalmente se deja “Plataforma para”."
          placeholder="Plataforma para"
          value={values.title}
          maxLength={80}
          error={errors.title}
          onChange={(v) => set("title", v)}
        />
        <TextArea
          label="Descripción"
          mark="required"
          hint="Dos o tres frases: qué problema resuelve y para quién es."
          placeholder="Ej.: Automatiza la administración del personal: permisos, asistencias y evaluaciones en un solo lugar."
          value={values.description}
          maxLength={1000}
          error={errors.description}
          onChange={(v) => set("description", v)}
        />
        <TextInput
          label="Dirección web del producto"
          mark="required"
          hint="A dónde lleva el botón “Ver proyecto”. Debe empezar con https://"
          type="url"
          inputMode="url"
          placeholder="https://www.ejemplo.com"
          value={values.link}
          maxLength={300}
          error={errors.link}
          onChange={(v) => set("link", v)}
        />
      </Panel>

      <Panel
        step={2}
        title="Características"
        description="La lista con vistos (✓) que aparece junto al producto. Escribe una idea corta en cada línea."
      >
        <StringListField
          label="Lista de características"
          mark="optional"
          emptyText="Todavía no hay características. Agrega entre 4 y 6."
          placeholder="Ej.: Gestión de permisos y vacaciones"
          items={values.features}
          addLabel="Agregar característica"
          onChange={(v) => set("features", v)}
        />
      </Panel>

      <Panel
        step={3}
        title="Beneficios"
        description="Opcional. Son las tarjetas con icono que aparecen debajo del producto, solo en la página Productos. Si no agregas ninguna, esa parte no se muestra."
      >
        <BenefitsField
          items={values.benefits}
          error={errors.benefits}
          onChange={(v) => set("benefits", v)}
        />
      </Panel>

      {values.showOnHome && customHome && (
        <Panel
          step={4}
          title="Textos para la página de inicio"
          description="Solo se usan en el inicio. Lo que dejes vacío toma el texto del paso correspondiente de arriba."
        >
          <TextInput
            label="Nombre en el inicio"
            mark="optional"
            hint="Vacío = se usa el nombre del producto."
            value={values.homeSubtitle}
            maxLength={120}
            placeholder={values.subtitle}
            onChange={(v) => set("homeSubtitle", v)}
          />
          <TextArea
            label="Descripción en el inicio"
            mark="optional"
            hint="Vacío = se usa la descripción del producto."
            value={values.homeDescription}
            maxLength={1000}
            placeholder={values.description}
            onChange={(v) => set("homeDescription", v)}
          />
          <StringListField
            label="Características en el inicio"
            mark="optional"
            hint="Vacío = se usa la lista del paso 2."
            items={values.homeFeatures}
            addLabel="Agregar característica"
            onChange={(v) => set("homeFeatures", v)}
          />
        </Panel>
      )}
    </FormShell>
  );
};

const toInput = (p: AdminProduct): ProductInput => ({
  title: p.title,
  subtitle: p.subtitle,
  description: p.description,
  features: p.features,
  benefits: p.benefits,
  image: p.image,
  gallery: p.gallery ?? [],
  link: p.link,
  showOnHome: p.showOnHome,
  homeSubtitle: p.homeSubtitle,
  homeDescription: p.homeDescription,
  homeFeatures: p.homeFeatures,
  published: p.published,
});

const ProductForm = () => {
  const params = useParams();
  const id = parseId(params.id);
  const item = productsApi.useItem(id);

  if (params.id && id === null)
    return <Navigate to="/admin/productos" replace />;
  if (id === null) return <ProductEditor id={null} initial={EMPTY} />;
  if (item.isPending) return <Spinner />;
  if (item.isError)
    return (
      <ErrorBox
        message={errorMessage(item.error)}
        onRetry={() => void item.refetch()}
      />
    );
  return <ProductEditor key={id} id={id} initial={toInput(item.data)} />;
};

export default ProductForm;
