import Link from "next/link";
import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  children?: ReactNode;
  action?: { href: string; label: string };
}

/** Explains why a list is empty and, where it helps, what to do next. */
export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className="panel px-4 py-8 text-center">
      <p className="break-words text-lg font-bold text-ink">{title}</p>
      {children && <p className="mx-auto mt-2 max-w-md text-sm text-ink-2">{children}</p>}
      {action && (
        <Link href={action.href} className="btn btn-primary mt-4">
          {action.label}
        </Link>
      )}
    </div>
  );
}
