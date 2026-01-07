import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
      <path d="M15.55 6.22C17.65 7.15 19 8.91 19 11c0 2.09-1.35 3.85-3.45 4.78" stroke="hsl(var(--primary))" />
      <path d="M8.45 17.78C6.35 16.85 5 15.09 5 13c0-2.09 1.35-3.85 3.45-4.78" stroke="hsl(var(--accent))" />
    </svg>
  );
}
