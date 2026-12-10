import type { Metadata } from "next";
import { RecordBrowser } from "./records";

export const metadata: Metadata = { title: "学习档案 · Sky Learning AI" };

export default function Page() { return <RecordBrowser />; }
