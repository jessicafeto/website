"use client";

import { createContext, useContext } from "react";
import type { SiteSettings } from "@/lib/cms/types";

/**
 * Global website settings (logo, navigation, footer, contact details), loaded
 * once per page in app/[locale]/layout.tsx and shared with the header and
 * footer wherever they appear.
 */
const Ctx = createContext<SiteSettings | null>(null);

export function SiteSettingsProvider({ value, children }: { value: SiteSettings; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSiteSettings(): SiteSettings {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSiteSettings must be used inside <SiteSettingsProvider>");
  return v;
}
