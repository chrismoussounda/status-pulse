"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useRouter } from "@/i18n/navigation";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/use-media-query";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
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
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      await deleteMonitor(id);
      toast.success(t("deleted", { name }));
      onOpenChange(false);
      router.push("/dashboard");
    });
  }

  const title = t("deleteTitle", { name });
  const description = t("deleteConfirm");
  const confirm = (
    <Button variant="destructive" disabled={isPending} onClick={handleDelete}>
      {isPending ? t("deleting") : t("delete")}
    </Button>
  );

  if (isDesktop) {
    return (
      <AlertDialog open={open} onOpenChange={(next) => onOpenChange(next)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>{t("cancel")}</AlertDialogCancel>
            {confirm}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={(next) => onOpenChange(next)} showSwipeHandle>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="pt-4">
          {confirm}
          <DrawerClose render={<Button variant="outline" disabled={isPending} />}>
            {t("cancel")}
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
