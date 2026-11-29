import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";

type PagerProps = {
  basePath: string;
  page: number;
  pageCount: number;
  labels: { previous: string; next: string; page: string };
};

export function Pager({ basePath, page, pageCount, labels }: PagerProps) {
  if (pageCount <= 1) return null;
  const link = (target: number) => (target === 1 ? basePath : `${basePath}?page=${target}`);
  const disabled = "pointer-events-none opacity-50";

  return (
    <nav className="flex items-center justify-between gap-3 text-sm">
      <Link
        href={link(page - 1)}
        aria-disabled={page <= 1}
        className={buttonVariants({
          variant: "outline",
          className: page <= 1 ? disabled : undefined,
        })}
      >
        <ChevronLeftIcon className="size-4" />
        {labels.previous}
      </Link>
      <span className="text-muted-foreground">{labels.page}</span>
      <Link
        href={link(page + 1)}
        aria-disabled={page >= pageCount}
        className={buttonVariants({
          variant: "outline",
          className: page >= pageCount ? disabled : undefined,
        })}
      >
        {labels.next}
        <ChevronRightIcon className="size-4" />
      </Link>
    </nav>
  );
}
