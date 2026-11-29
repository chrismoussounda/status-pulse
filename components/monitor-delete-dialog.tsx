"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { ResponsiveDialog } from "@/components/responsive-dialog";
import { deleteMonitor } from "@/app/[locale]/dashboard/monitors/actions";

type MonitorDeleteDialogProps = {
  id: string;
  name: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function MonitorDeleteDialog({ id, name, open, onOpenChange }: MonitorDeleteDialogProps) {
  const t = useTranslations("monitorForm");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteMonitor(id);
      } catch {
        toast.error(t("deleteFailed"));
        return;
      }
      toast.success(t("deleted", { name }));
      onOpenChange(false);
      router.push("/dashboard");
    });
  }

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => !isPending && onOpenChange(next)}
      title={t("deleteTitle", { name })}
      description={t("deleteConfirm")}
      footer={
        <>
          <Button variant="outline" disabled={isPending} onClick={() => onOpenChange(false)}>
            {t("cancel")}
          </Button>
          <Button variant="destructive" disabled={isPending} onClick={handleDelete}>
            {isPending ? t("deleting") : t("delete")}
          </Button>
        </>
      }
    />
  );
}
