"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { DESKTOP_QUERY, useMediaQuery } from "@/lib/use-media-query";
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

type MonitorActionsProps = {
  id: string;
  name: string;
  values: MonitorFormValues;
};

// One "⋯" button: a menu on desktop, a list of actions in a bottom sheet on mobile.
export function MonitorActions({ id, name, values }: MonitorActionsProps) {
  const t = useTranslations("monitorForm");
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const openEdit = () => {
    setSheetOpen(false);
    setEditOpen(true);
  };
  const openDelete = () => {
    setSheetOpen(false);
    setDeleteOpen(true);
  };
  const trigger = (
    <Button variant="outline" size="icon" aria-label={t("actions")} title={t("actions")} />
  );

  return (
    <>
      {isDesktop ? (
        <DropdownMenu>
          <DropdownMenuTrigger render={trigger}>
            <EllipsisIcon className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-40">
            <DropdownMenuItem onClick={openEdit}>
              <PencilIcon />
              {t("edit")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={openDelete}>
              <Trash2Icon />
              {t("delete")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <>
          <Button
            variant="outline"
            size="icon"
            aria-label={t("actions")}
            onClick={() => setSheetOpen(true)}
          >
            <EllipsisIcon className="size-4" />
          </Button>
          <Drawer open={sheetOpen} onOpenChange={(next) => setSheetOpen(next)} showSwipeHandle>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>{name}</DrawerTitle>
              </DrawerHeader>
              <div className="flex flex-col gap-1 p-4">
                <Button variant="ghost" className="justify-start" onClick={openEdit}>
                  <PencilIcon className="size-4" />
                  {t("edit")}
                </Button>
                <Button
                  variant="ghost"
                  className="justify-start text-destructive hover:text-destructive"
                  onClick={openDelete}
                >
                  <Trash2Icon className="size-4" />
                  {t("delete")}
                </Button>
              </div>
            </DrawerContent>
          </Drawer>
        </>
      )}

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
