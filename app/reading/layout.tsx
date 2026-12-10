import type { ReactNode } from "react";
import { ReadingEdition } from "./edition";
import "./design-tokens.css";
import "./reading.css";

export default function Layout({ children }: { children: ReactNode }) {
  return <ReadingEdition language="zh">{children}</ReadingEdition>;
}
