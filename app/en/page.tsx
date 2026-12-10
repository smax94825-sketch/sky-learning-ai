import type { Metadata } from "next";
import { ReadingCover } from "../reading/cover";

export const metadata: Metadata = {
  title: "Sky Learning AI · Make Understanding Truly Happen",
  description: "An evidence-led reading practice prototype for middle-school learners.",
};

export default function Page() { return <ReadingCover language="en" />; }
