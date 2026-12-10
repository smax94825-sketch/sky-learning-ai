# 已有资产

| 能力 | 现有实现 | 在阅读工作台的使用 |
| --- | --- | --- |
| Next.js、React、响应式页面 | `app/`、`package-lock.json` | 同一运行时，新入口 `/reading` |
| 本机与内测会话，原有 Host/Origin 校验 | `lib/accounts.ts`、`app/api/[[...segments]]/route.ts` | 复用入口与账户隔离 |
| OpenAI 兼容 Chat Completions | `lib/deepseek.ts` | 提取可传入校验回调的 JSON 传输层，旧调用签名保留 |
| Zod 结果与引文检查 | `lib/contracts.ts`、`lib/content.ts` | 沿用 Zod 和原文匹配思路，新增阅读专用协议和精确子串检查 |
| SQLite 与数据目录 | `lib/store.ts`、`lib/config.ts` | 复用连接，增加阅读会话和复核表 |
| 原文正文及引用展示 | `app/studio.tsx` | 阅读页使用纯文本和固定高亮，支持无上传的自定义英语输入 |
| 自测、闪卡、路线与图谱 | `app/study-view.tsx`、`lib/study.ts`、`app/knowledge-graph.tsx` | 原工作流继续存在，阅读页使用较简单的数据形态及 CAT 交互 |
| PDF、PPTX、MP4 与原封面 | `lib/study-pdf.ts`、`lib/pptx.ts`、`lib/productions.ts`、`public/` | 随历史应用保留。阅读首版以文本为输入 |

活动前归属以原始提交、活动规则和可对照的版本为准。本次 Git 基线只记录找回的历史工作台源码。
