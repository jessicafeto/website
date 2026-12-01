"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * A small pill shown only while previewing unpublished changes outside the
 * Studio (e.g. a preview link opened in its own tab). Hidden inside the
 * Studio's Preview tab, which has its own controls.
 */
export default function PreviewBar() {
  const pathname = usePathname();
  const [inStudio, setInStudio] = useState(true);
  useEffect(() => setInStudio(window.self !== window.top), []);
  if (inStudio) return null;
  return (
    <a
      href={`/api/draft-mode/disable?redirect=${encodeURIComponent(pathname)}`}
      className="fixed bottom-4 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 font-sans text-[0.72rem] uppercase tracking-[0.2em] text-white shadow-lg"
    >
      Previewing unpublished changes · Exit
    </a>
  );
}
