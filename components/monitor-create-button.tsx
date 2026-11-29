"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MonitorForm } from "@/components/monitor-form";
import { ResponsiveDialog } from "@/components/responsive-dialog";
import { createMonitor } from "@/app/[locale]/dashboard/monitors/actions";

export function MonitorCreateButton({
  label,
  variant = "default",
}: {
  label: string;
  variant?: "default" | "outline";
}) {
  const t = useTranslations("dashboard");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant={variant} className="h-9" onClick={() => setOpen(true)}>
        {variant === "default" ? <PlusIcon className="size-4" /> : null}
        {label}
      </Button>
      <ResponsiveDialog open={open} onOpenChange={setOpen} title={t("newMonitor")}>
        <MonitorForm
          mode="create"
          onSubmitAction={createMonitor}
          onSuccess={() => setOpen(false)}
        />
      </ResponsiveDialog>
    </>
  );
}
