// Small formatting helpers (Indonesian locale).

export function formatRupiah(value: number): string {
  return "Rp " + value.toLocaleString("id-ID");
}
export type ButtonVariant = "primary" | "dark" | "outline" | "danger";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-volt text-carbon hover:bg-crimson hover:text-paper",
  dark: "bg-carbon text-paper hover:bg-asphalt",
  outline: "border-2 border-carbon text-carbon hover:bg-carbon hover:text-paper",
  danger: "bg-crimson text-paper hover:brightness-110",
};

const sizeClasses = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
} as const;

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: keyof typeof sizeClasses = "md",
): string {
  return className(
    "inline-flex items-center justify-center gap-2 rounded font-bold uppercase tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-40",
    sizeClasses[size],
    variantClasses[variant],
  );
}

export function formatDateID(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function className(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
