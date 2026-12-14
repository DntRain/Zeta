import * as React from "react";
import { cn } from "../../lib/utils";

/**
 * Mirrors T3 Code's `SettingsSection`, `SettingsGroup`, and `SettingsRow`
 * (`apps/web/src/components/settings/SettingsGroup.tsx` & `settingsLayout.tsx`).
 */
export function SettingsSection({
  title,
  action,
  className,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("space-y-2.5", className)}>
      <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 sm:px-4">
        <h2 className="flex min-h-7 items-center gap-2 text-base font-semibold text-foreground">
          {title}
        </h2>
        {action && <div className="flex min-h-7 items-center justify-end">{action}</div>}
      </div>
      {children}
    </section>
  );
}

export function SettingsGroup({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-slot="settings-group"
      className={cn(
        "relative overflow-visible rounded-xl border border-border/60 bg-card/40 text-foreground shadow-xs/5 *:not-first:border-t *:not-first:border-border/50",
        className
      )}
    >
      {children}
    </div>
  );
}

export function SettingsRow({
  title,
  description,
  children,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="settings-row"
      className={cn(
        "flex flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:px-4",
        className
      )}
    >
      <div className="min-w-0 flex-1 space-y-1">
        <h3 className="min-w-0 text-sm font-medium text-foreground">{title}</h3>
        {description && (
          <p className="max-w-2xl text-pretty text-xs leading-normal text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}
