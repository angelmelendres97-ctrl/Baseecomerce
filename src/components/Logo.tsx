import { useId } from "react";

type LogoProps = {
  className?: string;
  /** "color": degradado de marca · "white": una sola tinta para fondos de color */
  variant?: "color" | "white";
};

/** Isotipo de CodeCima: una "C" con la cumbre en su interior. */
const Logo = ({ className, variant = "color" }: LogoProps) => {
  const id = useId();
  const grad = `${id}-g`;
  const clip = `${id}-c`;
  const fill = variant === "white" ? "#FFFFFF" : `url(#${grad})`;

  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={grad} x1="30" y1="20" x2="170" y2="185" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8B45F5" />
          <stop offset=".55" stopColor="#5B3FE8" />
          <stop offset="1" stopColor="#2563EB" />
        </linearGradient>
        <clipPath id={clip}>
          <circle cx="100" cy="100" r="90" />
        </clipPath>
      </defs>
      <path fill={fill} d="M184.6 69.2A90 90 0 1 0 42.1 168.9L64 142.9A56 56 0 1 1 152.6 80.8Z" />
      <path fill={fill} clipPath={`url(#${clip})`} d="M50 180 88 130l16 14 20-28 72 36v48H50Z" />
      <path fill={variant === "white" ? "#FFFFFF" : "#2563EB"} d="M116 62l42 52-28-14-17 20-16-16-19 12Z" />
    </svg>
  );
};

export default Logo;
