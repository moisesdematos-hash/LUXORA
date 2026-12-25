import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-[#D8CBB8]/70 pb-7 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#C5A46D]">
            {eyebrow}
          </p>
        )}
        <h1 className="font-serif text-3xl font-medium leading-tight tracking-[0.01em] text-[#171717] sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2.5 text-sm leading-relaxed text-[#858585]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}
