import type { HTMLAttributes } from "react";

export function Skeleton({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`chero-skeleton rounded-md ${className}`}
      aria-hidden="true"
      {...props}
    />
  );
}
