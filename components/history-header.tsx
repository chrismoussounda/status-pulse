import { ArrowLeftIcon } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";

export function HistoryHeader({
  backHref,
  backLabel,
  title,
  subtitle,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2">
      <Link
        href={backHref}
        aria-label={backLabel}
        title={backLabel}
        className={buttonVariants({ variant: "ghost", size: "icon", className: "-ml-2 shrink-0" })}
      >
        <ArrowLeftIcon className="size-5" />
      </Link>
      <div className="min-w-0">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="truncate text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}
