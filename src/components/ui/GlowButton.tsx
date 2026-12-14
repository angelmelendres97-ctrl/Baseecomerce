import React from "react";
import { cn } from "@/lib/utils";

interface GlowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: "primary" | "ghost";
}

/** Botón principal del sitio (brillo que barre al pasar el cursor). */
const GlowButton: React.FC<GlowButtonProps> = ({
  children,
  className,
  variant = "primary",
  type = "button",
  ...props
}) => {
  return (
    <button
      type={type}
      className={cn(variant === "primary" ? "btn-primary" : "btn-ghost", className)}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
};

export default GlowButton;
