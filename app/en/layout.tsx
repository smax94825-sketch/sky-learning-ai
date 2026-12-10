import type { ReactNode } from "react";
import { ReadingEdition } from "../reading/edition";
import "../reading/design-tokens.css";
import "../reading/reading.css";

export default function Layout({ children }: { children: ReactNode }) {
  return <ReadingEdition language="en">{children}</ReadingEdition>;
}
