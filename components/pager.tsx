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
  const href = (target: number) => (target === 1 ? basePath : `${basePath}?page=${target}`);

  return (
    <nav className="flex items-center justify-between gap-3 text-sm">
      <PagerLink href={page > 1 ? href(page - 1) : null}>
        <ChevronLeftIcon className="size-4" />
        {labels.previous}
      </PagerLink>
      <span className="text-muted-foreground">{labels.page}</span>
      <PagerLink href={page < pageCount ? href(page + 1) : null}>
        {labels.next}
        <ChevronRightIcon className="size-4" />
      </PagerLink>
    </nav>
  );
}

// Without a target it renders as plain text, so it can't be focused or clicked.
function PagerLink({ href, children }: { href: string | null; children: React.ReactNode }) {
  const className = buttonVariants({ variant: "outline" });
  if (!href) {
    return (
      <span aria-disabled="true" className={`${className} opacity-50`}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
