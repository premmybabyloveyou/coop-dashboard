import type { ButtonHTMLAttributes, ReactNode } from "react";

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("min-w-0 rounded-xl border border-line bg-card", className)}>{children}</section>;
}

export function Button({
  variant = "outline",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost" }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors disabled:opacity-40",
        variant === "primary" && "bg-primary text-primary-ink hover:opacity-90",
        variant === "outline" && "border border-line bg-card hover:bg-hover",
        variant === "ghost" && "text-muted hover:bg-hover hover:text-ink",
        className,
      )}
      {...props}
    />
  );
}

export const fieldClass =
  "h-10 w-full min-w-0 rounded-lg border border-line bg-card px-3 text-sm text-ink placeholder:text-muted";
