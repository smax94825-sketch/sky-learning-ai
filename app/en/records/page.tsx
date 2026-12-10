import type { Metadata } from "next";
import { RecordBrowser } from "../../reading/records/records";

export const metadata: Metadata = { title: "Learning Records · Sky Learning AI" };

export default function Page() { return <RecordBrowser />; }
