"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { DESKTOP_QUERY } from "@/lib/use-media-query";
import type { MonitorFormValues } from "@/lib/validation/monitor";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { MonitorForm } from "@/components/monitor-form";
import { MonitorDeleteDialog } from "@/components/monitor-delete-dialog";
import { ResponsiveDialog } from "@/components/responsive-dialog";
import { updateMonitor } from "@/app/[locale]/dashboard/monitors/actions";

// Vaul's close animation (TRANSITIONS.DURATION in vaul).
const SHEET_CLOSE_MS = 500;

type MonitorActionsProps = {
  id: string;
  name: string;
  values: MonitorFormValues;
};

// One "⋯" button. It decides on click, so the server and the first render agree:
// a dropdown on desktop, a bottom sheet on phones.
export function MonitorActions({ id, name, values }: MonitorActionsProps) {
  const t = useTranslations("monitorForm");
  const [menuOpen, setMenuOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  function handleMenuOpenChange(next: boolean) {
    if (next && !window.matchMedia(DESKTOP_QUERY).matches) {
      setSheetOpen(true);
      return;
    }
    setMenuOpen(next);
  }
  function show(target: "edit" | "delete") {
    (target === "edit" ? setEditOpen : setDeleteOpen)(true);
  }
  function open(target: "edit" | "delete") {
    if (sheetOpen) {
      // Open the next sheet once this one has finished closing, so two Vaul sheets never overlap.
      setSheetOpen(false);
      setTimeout(() => show(target), SHEET_CLOSE_MS);
      return;
    }
    setMenuOpen(false);
    show(target);
  }

  return (
    <>
      <DropdownMenu open={menuOpen} onOpenChange={handleMenuOpenChange}>
        <DropdownMenuTrigger
          render={<Button variant="outline" size="icon" aria-label={t("actions")} />}
        >
          <EllipsisIcon className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-40">
          <DropdownMenuItem onClick={() => open("edit")}>
            <PencilIcon />
            {t("edit")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => open("delete")}>
            <Trash2Icon />
            {t("delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Drawer open={sheetOpen} onOpenChange={setSheetOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{name}</DrawerTitle>
          </DrawerHeader>
          <div className="flex flex-col gap-1 px-4 pb-6">
            <Button variant="ghost" className="h-12 justify-start" onClick={() => open("edit")}>
              <PencilIcon className="size-4" />
              {t("edit")}
            </Button>
            <Button
              variant="ghost"
              className="h-12 justify-start text-destructive hover:text-destructive"
              onClick={() => open("delete")}
            >
              <Trash2Icon className="size-4" />
              {t("delete")}
            </Button>
          </div>
        </DrawerContent>
      </Drawer>

      <ResponsiveDialog open={editOpen} onOpenChange={setEditOpen} title={t("editTitle")}>
        <MonitorForm
          mode="edit"
          defaultValues={values}
          onSubmitAction={updateMonitor.bind(null, id)}
          onSuccess={() => setEditOpen(false)}
        />
      </ResponsiveDialog>
      <MonitorDeleteDialog id={id} name={name} open={deleteOpen} onOpenChange={setDeleteOpen} />
    </>
  );
}
