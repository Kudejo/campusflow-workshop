import { cn } from "@/lib/utils";

/**
 * The CampusFlow mark (same geometry as /assets/logos/campusflow-mark.svg),
 * drawn inline so it follows the theme (black tile in light mode, white in dark).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      className={cn("size-8 shrink-0", className)}
    >
      <rect width="64" height="64" rx="16" className="fill-primary" />
      <g fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path className="stroke-primary-foreground" d="M41.18 18.89A16 16 0 1 0 41.18 45.11" />
        <path className="stroke-primary-foreground" d="M24 31l7 7 17-12" />
      </g>
    </svg>
  );
}
