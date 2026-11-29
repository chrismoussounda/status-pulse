import { ArrowLeftIcon } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";

// A back arrow on the title line, the title, a muted subtitle and optional actions on the right.
export function PageHeader({
  backHref,
  backLabel,
  title,
  subtitle,
  actions,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 items-start gap-2">
        <Link
          href={backHref}
          aria-label={backLabel}
          title={backLabel}
          className={buttonVariants({
            variant: "ghost",
            size: "icon",
            className: "-ml-2 shrink-0",
          })}
        >
          <ArrowLeftIcon className="size-5" />
        </Link>
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-semibold tracking-tight break-words">
            {title}
          </h1>
          <p className="text-sm break-all text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      {actions}
    </div>
  );
}
