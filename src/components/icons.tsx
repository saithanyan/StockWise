import type { SVGProps } from "react";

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
      <path d="M2 7v10l4.65-4.65L2 7" />
      <path d="m22 7-4.65 4.65L22 7" />
      <path d="M7.4 16.5 2 22" />
      <path d="m16.6 16.5 5.4 5.5" />
      <path d="M12 12.5 7.4 7" />
      <path d="m12 12.5 4.6 5.5" />
      <path d="M12 2v2.5" />
      <path d="m12 18 v2.5" />
    </svg>
  );
}
