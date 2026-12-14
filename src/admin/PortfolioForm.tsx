import React, { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { PORTFOLIO_CATEGORIES, allImages, type PortfolioCategory } from "@/data/catalog";
import {
  errorMessage,
  portfolioApi,
  type AdminProject,
  type ProjectInput,
} from "./adminApi";
import FormShell, { isHttpUrl, parseId } from "./FormShell";
import {
  ErrorBox,
  ImagesField,
  Panel,
  SelectInput,
  Spinner,
  SwitchRow,
  TextArea,
  TextInput,
} from "./ui";

const EMPTY: ProjectInput = {
  title: "",
  description: "",
  client: "",
  image: "",
  gallery: [],
  category: "web",
  link: "",
  published: true,
};

type Errors = Partial<Record<keyof ProjectInput, string>>;

const validate = (v: ProjectInput): Errors => {
  const e: Errors = {};
  if (!v.title) e.title = "Obligatorio.";
  if (!v.client) e.client = "Obligatorio.";
  if (!v.description) e.description = "Obligatorio.";
  if (!v.image) e.image = "Sube al menos una imagen.";
  if (!isHttpUrl(v.link))
    e.link = "Ingresa una URL completa, por ejemplo https://cliente.com";
  return e;
};

const PortfolioEditor = ({
  id,
  initial,
}: {
  id: number | null;
  initial: ProjectInput;
}) => {
  const navigate = useNavigate();
  const save = portfolioApi.useSave();
  const [values, setValues] = useState<ProjectInput>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);

  // Al editar un campo se borra su mensaje de error
  const set = <K extends keyof ProjectInput>(
    key: K,
    value: ProjectInput[K],
  ) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  };

  const submit = () => {
    const data: ProjectInput = {
      ...values,
      title: values.title.trim(),
      client: values.client.trim(),
      description: values.description.trim(),
      link: values.link.trim(),
    };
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
            id === null ? "Proyecto creado." : "Cambios guardados.",
          );
          navigate("/admin/portafolio");
        },
        onError: (err) => setServerError(errorMessage(err)),
      },
    );
  };

  return (
    <FormShell
      backTo="/admin/portafolio"
      backLabel="Portafolio"
      title={id === null ? "Nuevo proyecto" : "Editar proyecto"}
      onSubmit={submit}
      saving={save.isPending}
      error={serverError}
      aside={
        <>
          <Panel
            title="Imágenes del proyecto"
            description="Al menos una. Capturas del sitio o sistema en formato horizontal (más anchas que altas)."
          >
            <ImagesField
              value={allImages(values)}
              error={errors.image}
              onChange={(list) => {
                set("image", list[0] ?? "");
                set("gallery", list.slice(1));
              }}
            />
          </Panel>

          <Panel title="¿Se muestra en el sitio?">
            <SwitchRow
              label={
                values.published
                  ? "Sí, visible para los visitantes"
                  : "No, guardado como oculto"
              }
              description="Apágalo si quieres guardarlo sin que aparezca todavía. No se borra."
              checked={values.published}
              onChange={(v) => set("published", v)}
            />
          </Panel>
        </>
      }
    >
      <Panel
        title="Datos del proyecto"
        description="Esto es lo que se lee en la tarjeta del proyecto en la página Portafolio."
      >
        <TextInput
          label="Nombre del proyecto"
          mark="required"
          hint="El nombre grande de la tarjeta."
          placeholder="Ej.: Zahofer Dental"
          value={values.title}
          maxLength={120}
          error={errors.title}
          onChange={(v) => set("title", v)}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput
            label="Cliente"
            mark="required"
            hint="Empresa o institución para la que se hizo."
            placeholder="Ej.: Zahofer Dental"
            value={values.client}
            maxLength={120}
            error={errors.client}
            onChange={(v) => set("client", v)}
          />
          <SelectInput
            label="Tipo de proyecto"
            mark="required"
            hint="Define en qué filtro del portafolio aparece."
            value={values.category}
            options={PORTFOLIO_CATEGORIES.map((c) => ({
              value: c.id,
              label: c.name,
            }))}
            onChange={(v) => set("category", v as PortfolioCategory)}
          />
        </div>
        <TextArea
          label="Descripción"
          mark="required"
          hint="Una o dos frases: qué se hizo y para qué sirve."
          placeholder="Ej.: Sitio web moderno para clínica odontológica, con agenda de citas y catálogo de servicios."
          value={values.description}
          maxLength={1000}
          error={errors.description}
          onChange={(v) => set("description", v)}
        />
        <TextInput
          label="Dirección web del proyecto"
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
    </FormShell>
  );
};

const toInput = (p: AdminProject): ProjectInput => ({
  title: p.title,
  description: p.description,
  client: p.client,
  image: p.image,
  gallery: p.gallery ?? [],
  category: p.category,
  link: p.link,
  published: p.published,
});

const PortfolioForm = () => {
  const params = useParams();
  const id = parseId(params.id);
  const item = portfolioApi.useItem(id);

  if (params.id && id === null)
    return <Navigate to="/admin/portafolio" replace />;
  if (id === null) return <PortfolioEditor id={null} initial={EMPTY} />;
  if (item.isPending) return <Spinner />;
  if (item.isError)
    return (
      <ErrorBox
        message={errorMessage(item.error)}
        onRetry={() => void item.refetch()}
      />
    );
  return <PortfolioEditor key={id} id={id} initial={toInput(item.data)} />;
};

export default PortfolioForm;
