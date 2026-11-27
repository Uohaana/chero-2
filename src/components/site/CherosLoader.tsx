export function CherosLoader({ size = 90, className = "" }: { size?: number; className?: string }) {
  return (
    <div
      className={`cheros-sphere ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    />
  );
}