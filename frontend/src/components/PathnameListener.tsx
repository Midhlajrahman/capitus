"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";

function Listener({ onChange }: { onChange: (pathname: string) => void }) {
  const pathname = usePathname();
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  useEffect(() => {
    latest.current(pathname);
  }, [pathname]);
  return null;
}

/**
 * Calls `onChange` after mount and whenever the URL path changes. Renders nothing.
 * The path is request data on dynamic routes (e.g. /courses/[slug]), so with Cache Components it must be read
 * inside <Suspense>; isolating it here keeps the components that use it in the static shell.
 */
export function PathnameListener({ onChange }: { onChange: (pathname: string) => void }) {
  return (
    <Suspense fallback={null}>
      <Listener onChange={onChange} />
    </Suspense>
  );
}
