import { Link } from "@/i18n/navigation";

export function HistorySection({
  title,
  viewAllHref,
  viewAllLabel,
  hasMore,
  children,
}: {
  title: string;
  viewAllHref: string;
  viewAllLabel: string;
  hasMore: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-medium">{title}</h2>
        {hasMore ? (
          <Link
            href={viewAllHref}
            className="text-sm text-muted-foreground hover:text-foreground hover:underline"
          >
            {viewAllLabel}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}
