import React from "react";
import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import Seo from "@/components/Seo";
import { Reveal } from "@/components/motion";

const sections = [
  {
    id: "terminos",
    title: "Términos y Condiciones",
    intro:
      "Los siguientes términos y condiciones rigen el uso de los servicios ofrecidos por CodeCima, incluyendo el software, aplicaciones y sitio web. Al utilizar nuestros servicios, usted acepta estar sujeto a estos términos.",
    items: [
      {
        title: "1. Uso del Servicio",
        text: "Nuestros servicios están diseñados para empresas y profesionales. Usted se compromete a usarlos únicamente con fines legales y bajo estos términos.",
      },
      {
        title: "2. Cuentas y Seguridad",
        text: "Usted es responsable de su cuenta y contraseña. Toda actividad bajo su cuenta es su responsabilidad.",
      },
      {
        title: "3. Privacidad y Datos",
        text: "La información personal que recopilamos está protegida bajo nuestra política de privacidad.",
      },
      {
        title: "4. Propiedad Intelectual",
        text: "Todo el contenido y software son propiedad de CodeCima o sus licenciantes.",
      },
    ],
  },
  {
    id: "privacidad",
    title: "Política de Privacidad",
    intro:
      "En CodeCima, protegemos tu privacidad. Aquí detallamos cómo manejamos y protegemos tu información.",
    items: [
      {
        title: "1. Información que Recopilamos",
        text: "Recopilamos datos como nombres, correos electrónicos, teléfonos y datos empresariales mediante formularios.",
      },
      {
        title: "2. Uso de la Información",
        text: "Usamos tus datos para ofrecerte servicios, responderte, procesar pagos y cumplir con obligaciones legales.",
      },
      {
        title: "3. Protección de Datos",
        text: "Aplicamos medidas de seguridad para evitar accesos no autorizados o alteración de tus datos.",
      },
      {
        title: "4. Derechos del Usuario",
        text: "Puedes acceder, corregir o eliminar tus datos. Contáctanos para ejercer estos derechos.",
      },
    ],
  },
];

const company = [
  { label: "Nombre de la empresa", value: "CodeCima" },
  { label: "RUC", value: "0705871689001" },
  { label: "Dirección", value: "Ent. 1 ESPOCH, Riobamba 060155, Ecuador" },
  { label: "Correo electrónico", value: "info@codecima.com" },
  { label: "Teléfono", value: "+593 99 940 6026" },
];

const index = [...sections.map((s) => ({ id: s.id, title: s.title })), { id: "empresa", title: "Información de la Empresa" }];

const Legal = () => {
  return (
    <Layout>
      <Seo
        title="Términos y Políticas de Privacidad | CodeCima"
        description="Consulta los términos de uso, condiciones de servicio y políticas de privacidad de CodeCima. Transparencia y compromiso con tus datos."
        keywords="términos y condiciones CodeCima, política de privacidad, información legal, seguridad de datos, derechos del usuario"
        image="/images/preview.webp"
        url="https://www.codecima.com.ec/legal"
      />

      <PageHeader
        eyebrow="Legal"
        title={[{ text: "Información" }, { text: "legal", className: "text-gradient" }]}
        description="Términos, condiciones y políticas de CodeCima."
      />

      <section className="pb-28">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[220px_1fr] lg:px-8">
          {/* Índice fijo */}
          <nav aria-label="Secciones legales" className="hidden lg:block">
            <ul className="sticky top-32 space-y-3 border-l border-[rgb(var(--line)/0.16)] pl-5">
              {index.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="link-draw text-sm text-soft transition-colors hover:text-fg"
                  >
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-6">
            {sections.map((section) => (
              <Reveal key={section.id}>
                <section aria-labelledby={section.id} className="surface scroll-mt-32 p-7 sm:p-10">
                  <h2 id={section.id} className="text-2xl font-extrabold tracking-[-0.01em] text-fg sm:text-3xl">
                    {section.title}
                  </h2>
                  <p className="mt-4 leading-relaxed text-soft">{section.intro}</p>
                  <div className="mt-6 divide-y divide-[rgb(var(--line)/0.1)]">
                    {section.items.map((item) => (
                      <div key={item.title} className="py-5">
                        <h3 className="font-display text-lg font-semibold text-fg">{item.title}</h3>
                        <p className="mt-2 leading-relaxed text-soft">{item.text}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </Reveal>
            ))}

            <Reveal>
              <section aria-labelledby="empresa" className="surface scroll-mt-32 p-7 sm:p-10">
                <h2 id="empresa" className="text-2xl font-extrabold tracking-[-0.01em] text-fg sm:text-3xl">
                  Información de la Empresa
                </h2>
                <dl className="mt-6 divide-y divide-[rgb(var(--line)/0.1)]">
                  {company.map((row) => (
                    <div key={row.label} className="flex flex-col gap-1 py-4 sm:flex-row sm:justify-between">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-soft">
                        {row.label}
                      </dt>
                      <dd className="text-fg">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </Reveal>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Legal;
