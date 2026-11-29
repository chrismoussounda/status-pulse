"use client";

import { createContext, useContext, type RefObject } from "react";

// Vaul blocks taps outside its sheet, so popups opened inside a sheet
// (like the select) must render into the sheet instead of document.body.
const PortalContainerContext = createContext<RefObject<HTMLElement | null> | null>(null);

export const PortalContainerProvider = PortalContainerContext.Provider;

export function usePortalContainer() {
  return useContext(PortalContainerContext) ?? undefined;
}
