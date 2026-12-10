import type { Metadata } from "next";
import { ReadingHome } from "../../reading/home";

export const metadata: Metadata = { title: "Reading Studio · Sky Learning AI" };

export default function Page() { return <ReadingHome />; }
