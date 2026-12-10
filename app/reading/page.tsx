import type { Metadata } from "next";
import { ReadingCover } from "./cover";

export const metadata: Metadata = {
  title: "Sky Learning AI · 让理解，真正发生",
  description: "以原文证据、验证追问和迁移练习为核心的初中英语阅读工作台。",
};

export default function Page() { return <ReadingCover language="zh" />; }
