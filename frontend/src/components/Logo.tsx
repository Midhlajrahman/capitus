import Image from "next/image";
import { site } from "@/lib/site";

/**
 * Brand logo. "light" = white wordmark for dark backgrounds, "dark" = navy wordmark for light backgrounds.
 * Source files: public/brand/capitus-logo(-light).png (1417x247). Replace with SVG when available.
 */
export function Logo({
  variant = "dark",
  className = "h-8 w-auto sm:h-9",
  eager = false,
}: {
  variant?: "dark" | "light";
  className?: string;
  /** above-the-fold usage (header): skip lazy loading */
  eager?: boolean;
}) {
  return (
    <Image
      src={variant === "light" ? "/brand/capitus-logo-light.png" : "/brand/capitus-logo.png"}
      alt={site.name}
      width={1417}
      height={247}
      loading={eager ? "eager" : "lazy"}
      // small and loaded early anyway: never ahead of the page's main photo
      fetchPriority="low"
      sizes="240px"
      className={className}
    />
  );
}
