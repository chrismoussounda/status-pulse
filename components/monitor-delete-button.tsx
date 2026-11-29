"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MonitorDeleteDialog } from "@/components/monitor-delete-dialog";

export function MonitorDeleteButton({ id, name }: { id: string; name: string }) {
  const t = useTranslations("monitorForm");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        <Trash2Icon className="size-4" />
        {t("delete")}
      </Button>
      <MonitorDeleteDialog id={id} name={name} open={open} onOpenChange={setOpen} />
    </>
  );
}
