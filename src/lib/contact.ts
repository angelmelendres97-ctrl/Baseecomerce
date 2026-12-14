export const WHATSAPP_NUMBER = "593979018689";

/** Enlace a WhatsApp con un mensaje ya escrito. */
export const whatsappLink = (message?: string) =>
  message
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    : `https://wa.me/${WHATSAPP_NUMBER}`;
