"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { ReadingLanguage } from "../../lib/reading/language";
import { readingHome } from "./client";
import { ReadingShell } from "./shell";
import { ReadingWorkspace } from "./workspace";

export function ReadingEdition({ language, children }: { language: ReadingLanguage; children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === readingHome(language)) return children;

  return <ReadingWorkspace language={language}><ReadingShell>{children}</ReadingShell></ReadingWorkspace>;
}
