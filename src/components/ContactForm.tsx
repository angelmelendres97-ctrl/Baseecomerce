import React, { useId, useState } from "react";
import { motion } from "framer-motion";
import { User, Phone, Mail, Send, MessageCircle, type LucideIcon } from "lucide-react";
import GlowButton from "@/components/ui/GlowButton";
import { SpotlightCard, Stagger, staggerItem } from "@/components/motion";
import { whatsappLink } from "@/lib/contact";
import { cn } from "@/lib/utils";

type FieldProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  multiline?: boolean;
};

const Field = ({ icon: Icon, label, value, onChange, type = "text", autoComplete, multiline }: FieldProps) => {
  const id = useId();
  return (
    <motion.div variants={staggerItem}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className={cn("field", multiline && "items-start")}>
        <Icon size={18} aria-hidden="true" className={cn("shrink-0 text-brand", multiline && "mt-1")} />
        {multiline ? (
          <textarea
            id={id}
            rows={3}
            placeholder={label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            required
            className="resize-none"
          />
        ) : (
          <input
            id={id}
            type={type}
            placeholder={label}
            autoComplete={autoComplete}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            required
          />
        )}
      </div>
    </motion.div>
  );
};

const ContactForm: React.FC<{ className?: string }> = ({ className }) => {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text =
      `Hola CodeCima, me gustaría solicitar una cotización.\n\n` +
      `Nombre: ${nombre}\n` +
      `Correo: ${correo}\n` +
      `WhatsApp: ${telefono}\n` +
      `Mensaje: ${mensaje}`;
    window.open(whatsappLink(text), "_blank", "noopener,noreferrer");
  };

  return (
    <SpotlightCard className={cn("theme-paper mx-auto w-full max-w-xl", className)} innerClassName="p-6 sm:p-8">
      <form onSubmit={handleSubmit} aria-label="Formulario de contacto">
        <Stagger className="space-y-3.5" gap={0.07}>
          <Field icon={User} label="Tu nombre completo" value={nombre} onChange={setNombre} autoComplete="name" />
          <Field icon={Mail} label="Correo electrónico" type="email" value={correo} onChange={setCorreo} autoComplete="email" />
          <Field icon={Phone} label="Número de WhatsApp" type="tel" value={telefono} onChange={setTelefono} autoComplete="tel" />
          <Field icon={MessageCircle} label="Cuéntanos tu idea o proyecto" value={mensaje} onChange={setMensaje} multiline />

          <motion.div variants={staggerItem} className="pt-2">
            <GlowButton type="submit" className="w-full">
              <Send size={16} aria-hidden="true" />
              Enviar mensaje por WhatsApp
            </GlowButton>
            <p className="mt-3 text-center text-xs text-soft">
              Se abrirá WhatsApp con tu mensaje listo para enviar.
            </p>
          </motion.div>
        </Stagger>
      </form>
    </SpotlightCard>
  );
};

export default ContactForm;
