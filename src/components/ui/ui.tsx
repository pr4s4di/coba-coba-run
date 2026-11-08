"use client";

import { ButtonHTMLAttributes, ReactNode } from "react";
import { className, buttonClasses, type ButtonVariant } from "@/lib/format";


interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
}

export function Button({
  variant = "primary",
  size = "md",
  className: extra,
  children,
  ...rest
}: ButtonProps) {
  return <button {...rest} className={className(buttonClasses(variant, size), extra)}>
    {children}
  </button>;
}
export function Skeleton({ h = 20, className: extra }: { h?: number; className?: string }) {
  return <div className={className("skeleton w-full", extra)} style={{ height: h }} aria-hidden="true" />;
}

export function Badge({
  tone,
  children,
}: {
  tone: "volt" | "crimson" | "neutral" | "dark";
  children: ReactNode;
}) {
  const tones = {
    volt: "bg-volt text-carbon",
    crimson: "bg-crimson text-paper",
    neutral: "bg-asphalt/10 text-carbon",
    dark: "bg-carbon text-paper",
  }[tone];
  return (
    <span className={className("inline-flex items-center rounded px-2 py-0.5 text-xs font-bold uppercase tracking-wide", tones)}>
      {children}
    </span>
  );
}

export function FieldError({ id, message }: { id?: string; message?: string | null }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm font-medium text-crimson" role="alert">
      {message}
    </p>
  );
}
