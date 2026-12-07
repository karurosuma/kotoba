import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "outline";
}) {
  return (
    <button
      type={type}
      className={cn(
        "press inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        "disabled:pointer-events-none disabled:opacity-40",
        variant === "primary" && "bg-accent text-accent-foreground",
        variant === "secondary" && "bg-secondary text-foreground",
        variant === "outline" && "border border-border bg-card text-foreground",
        variant === "ghost" && "bg-transparent text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function PageHeader({
  kicker,
  title,
  body,
  action,
}: {
  kicker?: string;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {kicker ? (
          <p className="text-xs font-medium tracking-widest text-muted-foreground">{kicker}</p>
        ) : null}
        <h1 className="mt-1 font-display text-4xl leading-tight font-medium tracking-tight">{title}</h1>
        {body ? <p className="mt-3 text-base text-muted-foreground">{body}</p> : null}
      </div>
      {action}
    </header>
  );
}

export function Mastery({ level }: { level: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden="true">
      {[0, 1, 2, 3].map((index) => (
        <span
          key={index}
          className={cn("size-1.5 rounded-full", index < level ? "bg-accent" : "bg-border")}
        />
      ))}
    </span>
  );
}

export const quietLinkClass =
  "press inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground";


