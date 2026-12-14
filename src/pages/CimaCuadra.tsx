import React from "react";
import {
  ArrowDown,
  CheckCircle2,
  CloudDownload,
  Download,
  FileSpreadsheet,
  FileText,
  HardDrive,
  Lock,
  MonitorCheck,
  RefreshCw,
  ShieldCheck,
  Table2,
  Users,
} from "lucide-react";
import Layout from "@/components/layout/Layout";
import Seo from "@/components/Seo";
import {
  ENTER_DELAY,
  Magnetic,
  Reveal,
  SpotlightCard,
  Stagger,
  StaggerItem,
  TextReveal,
} from "@/components/motion";
import { whatsappLink } from "@/lib/contact";

/** Enlace fijo: siempre baja la última versión publicada de CimaCuadra. */
const DESCARGA =
  "https://github.com/CodeCima/cimacuadra-descargas/releases/latest/download/CimaCuadra-instalar.exe";
const VERSION = "1.1.0";
const IMG = "/images/cimacuadra";

/** Botón principal de descarga, igual en la portada y en el cierre. */
const BotonDescarga = ({ className = "" }: { className?: string }) => (
  <Magnetic>
    <a href={DESCARGA} className={`btn-primary group h-14 whitespace-nowrap px-8 text-base ${className}`} download>
      <Download size={18} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-y-0.5" />
      Descargar gratis para Windows
    </a>
  </Magnetic>
);

const DatoDescarga = () => (
  <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-soft">
    Versión {VERSION} · Windows 10 y 11 · Gratis
  </p>
);

/** Captura real de la app dentro de una ventana sencilla. */
const Pantalla = ({ src, alt, className = "" }: { src: string; alt: string; className?: string }) => (
  <div
    className={`overflow-hidden rounded-2xl border-[1.5px] border-navy bg-white shadow-[8px_8px_0_#0B0F3B] ${className}`}
  >
    <div className="flex items-center gap-1.5 border-b-[1.5px] border-navy/15 bg-paper px-4 py-2.5" aria-hidden="true">
      <span className="h-2.5 w-2.5 rounded-full bg-navy/20" />
      <span className="h-2.5 w-2.5 rounded-full bg-navy/20" />
      <span className="h-2.5 w-2.5 rounded-full bg-navy/20" />
      <span className="ml-3 text-[11px] font-medium text-navy/50">CimaCuadra</span>
    </div>
    <img src={src} alt={alt} loading="lazy" className="block w-full" />
  </div>
);

const ventajas = [
  { icon: CloudDownload, texto: "Descarga del SRI" },
  { icon: FileText, texto: "104, 103 y ATS" },
  { icon: Lock, texto: "Tus datos en tu PC" },
  { icon: Users, texto: "Modo contador" },
];

const funciones = [
  {
    eyebrow: "Descarga automática",
    titulo: ["Tus comprobantes del SRI,", "sin bajarlos uno por uno"],
    texto:
      "Escribes tu RUC y CimaCuadra trae tus datos del SRI. Después descarga del portal tus comprobantes recibidos, fila por fila, y los cuadra contra el reporte del SRI para avisarte si falta alguno. Tus ventas las agregas con sus XML, sueltos, en ZIP o una carpeta completa.",
    puntos: ["Facturas, retenciones y notas de crédito", "Cuadre contra el reporte del portal", "XML guardados y ordenados por mes"],
    img: "comprobantes.webp",
    alt: "Lista de comprobantes descargados del SRI en CimaCuadra",
  },
  {
    eyebrow: "Mi mes",
    titulo: ["Todo tu mes en", "una sola tabla"],
    texto:
      "Cuánto vendiste, cuánto compraste, cuánto te retuvieron y cuánto te toca pagar. Debajo, cada declaración con un solo paso siguiente y su botón, para que no se te pase nada.",
    puntos: ["Resumen de compras, ventas y retenciones", "Un paso siguiente claro", "Excel del mes con formato contable"],
    img: "mimes.webp",
    alt: "Resumen del mes con compras, ventas y retenciones",
  },
  {
    eyebrow: "Formulario 104",
    titulo: ["Tu declaración de IVA", "lista para copiar"],
    texto:
      "El 104 sale calculado casilla por casilla, con lo que te toca pagar a la vista y de dónde sale cada valor. Solo copias los valores en SRI en línea. También el 103 de retenciones en la fuente.",
    puntos: ["Mensual o semestral", "Saldo a favor que pasa al siguiente mes", "Formulario 103 incluido"],
    img: "f104.webp",
    alt: "Formulario 104 con el total a pagar y las casillas para copiar en el SRI",
  },
  {
    eyebrow: "Anexo ATS",
    titulo: ["El ATS se arma solo,", "listo para el DIMM"],
    texto:
      "En el mismo orden que el 104: anotas los anulados, preparas el archivo y CimaCuadra te dice qué revisar en el DIMM antes de subirlo.",
    puntos: ["Archivo XML y ZIP para el DIMM", "Avisos de lo que conviene revisar", "Anulados que anotas en la tabla"],
    img: "ats.webp",
    alt: "Pantalla del anexo ATS con el archivo listo para el DIMM",
  },
  {
    eyebrow: "Para contadores",
    titulo: ["Todos tus clientes en", "un solo tablero"],
    texto:
      "Agrega a cada cliente con su RUC y mira de un vistazo qué declaración está lista, cuál falta y cuánto queda para cada vencimiento según el noveno dígito.",
    puntos: ["Varios clientes en la misma app", "Estados por etapa de cada declaración", "Calendario por noveno dígito"],
    img: "contador.webp",
    alt: "Tablero del contador con el estado de cada cliente",
  },
];

const pasos = [
  { titulo: "Descárgala", texto: "Instala CimaCuadra en tu computadora con Windows. Es gratis." },
  { titulo: "Pon tu RUC", texto: "Tus datos del SRI se llenan solos: nombre, régimen y obligaciones." },
  { titulo: "Trae tus comprobantes", texto: "Se descargan del portal del SRI y se cuadran contra su reporte." },
  { titulo: "Copia y presenta", texto: "Pasas los valores a SRI en línea o subes el ATS. Tú presentas, sin sorpresas." },
];

const preguntas = [
  {
    p: "¿CimaCuadra es gratis?",
    r: "Sí. La descargas e instalas sin pagar nada, y las versiones nuevas llegan solas.",
  },
  {
    p: "¿CimaCuadra presenta mis declaraciones?",
    r: "No. CimaCuadra prepara todo y te dice qué copiar; la declaración la presentas tú en SRI en línea. Así siempre sabes qué se envía.",
  },
  {
    p: "¿Dónde quedan mis datos y mi clave del SRI?",
    r: "En tu computadora. CimaCuadra no tiene un servidor con tu información. Guardar la clave del SRI es opcional y queda cifrada en tu equipo.",
  },
  {
    p: "¿Qué necesito para usarla?",
    r: "Una computadora con Windows 10 u 11 e internet para descargar del SRI. Si el portal pide un captcha, tú lo resuelves y CimaCuadra sigue.",
  },
  {
    p: "Windows me dice “Windows protegió su PC”. ¿Es seguro?",
    r: "Ese aviso aparece con programas nuevos que aún no tienen firma de código; no significa que tenga virus. Toca “Más información” y luego “Ejecutar de todas formas”. Cada versión se revisa con antivirus antes de publicarse.",
  },
  {
    p: "¿Sirve si soy contador y llevo varios clientes?",
    r: "Sí. El modo Contador reúne a todos tus clientes en un tablero, con sus vencimientos y el avance de cada declaración.",
  },
];

const CimaCuadra = () => (
  <Layout>
    <Seo
      title="CimaCuadra | Tus impuestos del SRI, sin cuadrar a mano · Gratis para Windows"
      description="CimaCuadra descarga tus comprobantes del SRI, arma tu formulario 104, el 103 y el ATS, y te dice qué copiar. Gratis para Windows y tus datos se quedan en tu computadora."
      keywords="SRI Ecuador, formulario 104, ATS, declaración de IVA, descargar comprobantes SRI, app contadores Ecuador, CimaCuadra"
      image={`${IMG}/mimes.webp`}
      url="https://www.codecima.com/cimacuadra"
    />

    {/* Portada */}
    <section className="relative overflow-hidden pb-24 pt-32 sm:pt-36" aria-labelledby="cc-titulo">
      <div aria-hidden="true" className="brand-pattern pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-paper" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
        <div className="text-center lg:text-left">
          <Reveal immediate delay={ENTER_DELAY} y={14}>
            <p className="inline-flex flex-col items-center gap-3 sm:flex-row">
              <img src={`${IMG}/icono.png`} alt="" width={40} height={40} className="h-10 w-10 rounded-xl" />
              <span className="eyebrow">CimaCuadra · Producto de CodeCima</span>
            </p>
          </Reveal>

          <TextReveal
            as="h1"
            id="cc-titulo"
            immediate
            delay={ENTER_DELAY + 0.1}
            className="mt-6 text-[2.5rem] font-bold leading-[1.02] tracking-[-0.02em] sm:text-6xl xl:text-[4.4rem]"
            segments={[{ text: "Todo cuadra con el" }, { text: "SRI", className: "text-gradient" }]}
          />

          <Reveal immediate delay={ENTER_DELAY + 0.5} y={18}>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-soft sm:text-lg lg:mx-0">
              Deja de cuadrar tus facturas a mano.{" "}
              <span className="font-semibold text-fg">
                CimaCuadra descarga tus comprobantes del SRI, arma tu 104 y tu ATS
              </span>{" "}
              y te dice exactamente qué copiar. Para personas, emprendedores y contadores.
            </p>
          </Reveal>

          <Reveal immediate delay={ENTER_DELAY + 0.65} y={18}>
            <div className="mt-9 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <BotonDescarga />
              <a href="#como-funciona" className="btn-ghost h-14 whitespace-nowrap px-7">
                Ver cómo funciona
                <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
            <DatoDescarga />
          </Reveal>
        </div>

        <Reveal immediate delay={ENTER_DELAY + 0.3} y={40}>
          <div className="relative">
            <Pantalla src={`${IMG}/mimes.webp`} alt="CimaCuadra: resumen del mes con compras, ventas y retenciones" />
            <div className="absolute -bottom-6 -left-3 hidden items-center gap-3 rounded-2xl border-[1.5px] border-navy bg-white px-4 py-3 shadow-[5px_5px_0_#0B0F3B] sm:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet text-white">
                <CheckCircle2 size={18} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold leading-none text-navy">20 comprobantes</span>
                <span className="text-[11px] text-navy/60">descargados del SRI</span>
              </span>
            </div>
            <div className="absolute -right-3 -top-6 hidden items-center gap-3 rounded-2xl border-[1.5px] border-navy bg-white px-4 py-3 shadow-[5px_5px_0_#0B0F3B] sm:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-azul text-white">
                <ShieldCheck size={18} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold leading-none text-navy">Tus datos</span>
                <span className="text-[11px] text-navy/60">se quedan en tu PC</span>
              </span>
            </div>
          </div>
        </Reveal>
      </div>

      <Stagger immediate delay={ENTER_DELAY + 0.9} className="relative mx-auto mt-20 grid max-w-5xl grid-cols-2 gap-3 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
        {ventajas.map(({ icon: Icon, texto }) => (
          <StaggerItem key={texto}>
            <div className="surface flex items-center gap-3 px-4 py-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-fg">{texto}</span>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </section>

    {/* Video */}
    <section id="como-funciona" className="relative scroll-mt-24 py-24" aria-labelledby="cc-video">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1fr_0.8fr] lg:px-8">
        <div className="text-center lg:text-left">
          <Reveal y={14}>
            <p className="eyebrow">En 40 segundos</p>
          </Reveal>
          <TextReveal
            id="cc-video"
            className="mt-5 text-4xl font-extrabold leading-[1.02] tracking-[-0.01em] text-fg sm:text-5xl"
            segments={[{ text: "Mira cómo trabaja" }, { text: "CimaCuadra", className: "text-gradient" }]}
          />
          <Reveal delay={0.15}>
            <p className="mx-auto mt-6 max-w-md leading-relaxed text-soft lg:mx-0">
              Del RUC a la declaración: tus comprobantes se descargan solos, ves tu mes en una tabla y el
              formulario sale listo para copiar.
            </p>
          </Reveal>
          <Reveal delay={0.25}>
            <ol className="mx-auto mt-10 max-w-md space-y-5 text-left lg:mx-0">
              {pasos.map((paso, i) => (
                <li key={paso.titulo} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-navy bg-white font-mono text-sm font-bold text-navy">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-display font-bold text-fg">{paso.titulo}</span>
                    <span className="text-sm leading-relaxed text-soft">{paso.texto}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>

        <Reveal delay={0.1} y={40}>
          <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-[2rem] border-[1.5px] border-navy bg-navy shadow-[8px_8px_0_#7C3AED]">
            <video
              className="block aspect-[9/16] w-full"
              src={`${IMG}/anuncio.mp4`}
              poster={`${IMG}/anuncio-portada.webp`}
              controls
              playsInline
              preload="none"
            >
              Tu navegador no puede reproducir este video.
            </video>
          </div>
        </Reveal>
      </div>
    </section>

    {/* Funciones */}
    <section className="relative py-16" aria-label="Funciones de CimaCuadra">
      <div className="mx-auto max-w-7xl space-y-32 px-4 sm:px-6 lg:px-8">
        {funciones.map((fn, i) => (
          <div
            key={fn.eyebrow}
            className={`grid items-center gap-12 lg:grid-cols-2 ${i % 2 === 1 ? "lg:[&>*:first-child]:order-2" : ""}`}
          >
            <div>
              <Reveal y={14}>
                <p className="eyebrow">{fn.eyebrow}</p>
              </Reveal>
              <TextReveal
                as="h2"
                className="mt-5 text-3xl font-extrabold leading-[1.05] tracking-[-0.01em] text-fg sm:text-5xl"
                segments={[{ text: fn.titulo[0] }, { text: fn.titulo[1], className: "text-gradient" }]}
              />
              <Reveal delay={0.15}>
                <p className="mt-6 max-w-lg leading-relaxed text-soft">{fn.texto}</p>
              </Reveal>
              <Stagger className="mt-7 space-y-3" delay={0.2}>
                {fn.puntos.map((punto) => (
                  <StaggerItem key={punto}>
                    <p className="flex items-center gap-3 text-sm font-medium text-fg">
                      <CheckCircle2 size={18} className="shrink-0 text-brand" aria-hidden="true" />
                      {punto}
                    </p>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
            <Reveal delay={0.1} y={40}>
              <Pantalla src={`${IMG}/${fn.img}`} alt={fn.alt} />
            </Reveal>
          </div>
        ))}
      </div>
    </section>

    {/* Confianza */}
    <section className="relative py-28" aria-labelledby="cc-confianza">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal y={14}>
            <p className="eyebrow">Hecha para confiar</p>
          </Reveal>
          <TextReveal
            id="cc-confianza"
            className="mt-5 text-4xl font-extrabold leading-[1.02] tracking-[-0.01em] text-fg sm:text-5xl"
            segments={[{ text: "Tu información" }, { text: "no sale de tu computadora", className: "text-gradient" }]}
          />
        </div>

        <Stagger className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" gap={0.1}>
          {[
            { icon: HardDrive, t: "Local primero", d: "Tus comprobantes, tus datos y tu clave viven en tu equipo. No hay un servidor con tu información." },
            { icon: FileSpreadsheet, t: "El XML manda", d: "Fechas, montos y emisores salen del XML autorizado por el SRI, no de adivinar." },
            { icon: Table2, t: "Siempre cuadra", d: "Cada descarga se compara con el reporte del SRI y te avisa si falta algo." },
            { icon: RefreshCw, t: "Se actualiza sola", d: "Las versiones nuevas llegan firmadas por CodeCima y se instalan al cerrar la app." },
          ].map((c) => (
            <StaggerItem key={c.t} className="h-full">
              <SpotlightCard innerClassName="p-7">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand/15 text-brand">
                  <c.icon size={22} aria-hidden="true" />
                </span>
                <h3 className="mt-6 font-display text-xl font-bold text-fg">{c.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-soft">{c.d}</p>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>

    {/* Preguntas */}
    <section className="relative py-20" aria-labelledby="cc-preguntas">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <Reveal y={14}>
            <p className="eyebrow">Preguntas frecuentes</p>
          </Reveal>
          <TextReveal
            id="cc-preguntas"
            className="mt-5 text-4xl font-extrabold leading-[1.02] tracking-[-0.01em] text-fg sm:text-5xl"
            segments={[{ text: "Lo que más nos" }, { text: "preguntan", className: "text-gradient" }]}
          />
        </div>
        <Stagger className="mt-12 space-y-3">
          {preguntas.map((q) => (
            <StaggerItem key={q.p}>
              <details className="surface group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-fg">
                  {q.p}
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[rgb(var(--line)/0.2)] text-lg leading-none transition-transform duration-300 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-soft">{q.r}</p>
              </details>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>

    {/* Cierre */}
    <section className="theme-ink relative overflow-hidden py-28" aria-labelledby="cc-cierre">
      <div aria-hidden="true" className="brand-pattern pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <Reveal y={20}>
          <img src={`${IMG}/icono.png`} alt="" width={88} height={88} className="mx-auto h-[88px] w-[88px] rounded-[1.4rem]" />
        </Reveal>
        <TextReveal
          id="cc-cierre"
          className="mt-8 text-4xl font-extrabold leading-[1.02] tracking-[-0.01em] text-fg sm:text-6xl"
          segments={[{ text: "Tu próxima declaración," }, { text: "sin cuadrar a mano", className: "text-gradient" }]}
        />
        <Reveal delay={0.2}>
          <p className="mx-auto mt-6 max-w-xl text-lg text-soft">
            Descarga CimaCuadra gratis y prepara tu mes en minutos.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4">
            <BotonDescarga />
            <DatoDescarga />
            <p className="mt-6 flex items-center gap-2 text-sm text-soft">
              <MonitorCheck size={16} aria-hidden="true" />
              ¿Dudas o quieres una demostración?{" "}
              <a
                href={whatsappLink("Hola, quiero saber más sobre CimaCuadra.")}
                target="_blank"
                rel="noopener noreferrer"
                className="link-draw font-semibold text-fg"
              >
                Escríbenos por WhatsApp
              </a>
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  </Layout>
);

export default CimaCuadra;
