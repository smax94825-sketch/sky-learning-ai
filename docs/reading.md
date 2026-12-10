# Sky Learning AI 初中英语阅读工作台

## 本地体验

安装 Node.js 24 或以上，解压源代码，在根目录运行：

```powershell
npm ci
npm run dev
```

打开 [本地阅读工作台](http://127.0.0.1:3100/reading)。点击「逻辑关系」「语境词义」或「原文证据」进入离线预设演示。本机模式可直接使用。运行 `npm run build` 后可用 `npm start` 启动生产构建。

## 实时 AI

将官方 Windows CPU 包解压，并准备量化 GGUF 文件。可复测的版本为 llama.cpp **b8648** 与 **Qwen3-4B-Instruct-2507 Q4_K_M**。 [llama.cpp 发行版](https://github.com/ggml-org/llama.cpp/releases/tag/b8648) [Qwen 原始模型](https://huggingface.co/Qwen/Qwen3-4B-Instruct-2507) [本次使用的量化版本与固定修订](https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/tree/a06e946bb6b655725eafa393f4a9745d460374c9)

在第一个终端运行：

```powershell
.\llama-server.exe -m .\Qwen3-4B-Instruct-2507-Q4_K_M.gguf --alias Qwen3-4B-Instruct-2507-Q4_K_M --host 127.0.0.1 --port 8179 -c 8192 -t 8 -np 1 --cache-ram 0
```

在项目目录把下列设置写入 `.env.local`，然后重启工作台。终端导出同名环境变量也可以。

```dotenv
READING_MODEL_BASE_URL=http://127.0.0.1:8179/v1
READING_MODEL_ID=Qwen3-4B-Instruct-2507-Q4_K_M
READING_MODEL_BACKEND=llama-cpp
```

点「实时 AI」，可手动输入资料或在实时表单中填入合成示例。单次运行的模型等待时间与本机推理速度有关。兼容远端接口使用其 HTTPS 基地址、模型 ID 与服务端 `READING_MODEL_API_KEY`，并留空 `READING_MODEL_BACKEND`。本轮使用 Qwen 本机接口验证。DeepSeek、OpenAI 兼容端点和 Ollama 需要按各自支持的 JSON 行为单独验收。

本机引导生成最多等待 160 秒，普通兼容接口最多等待 90 秒，均含有限重试时间。可在等待提示消失后继续当前步骤。

## 开发与复测

```powershell
npm test
npm run check
npm run build

$env:READING_MODEL_BASE_URL = 'http://127.0.0.1:8179/v1'
$env:READING_MODEL_ID = 'Qwen3-4B-Instruct-2507-Q4_K_M'
$env:READING_MODEL_BACKEND = 'llama-cpp'
node evaluation/run.ts reports/diagnosis-evaluation.json
node scripts/reading-smoke.mjs --live
```

批量评估写完一批即保存结果。中断后可运行 `node evaluation/run.ts reports/diagnosis-evaluation.json --resume`。在工作台运行时，`node scripts/reading-smoke.mjs` 可重跑预设 HTTP 冒烟，添加 `--live` 会产生真实模型请求。

诊断、课程、迁移和复核协议位于 `lib/reading/contracts.ts`。提示词和精确引文校验位于 `lib/reading/engine.ts`。模型适配器位于 `provider.ts`，状态机和数据保存位于 `session.ts`，教学策略位于 `pedagogy.ts`。交互界面是 `/reading`，同账户记录与人工复核是 `/reading/records`。

```mermaid
flowchart LR
  browser["阅读工作台"] --> api["服务端阅读 API"]
  api --> pedagogy["诊断、CAT、迁移状态"]
  pedagogy --> provider["兼容模型接口"]
  provider --> validated["结构与证据校验"]
  validated --> pedagogy
  pedagogy --> storage["SQLite 会话"]
  validated --> browser
  storage --> records["学习记录与人工复核"]
```

默认数据目录为 `.local`，可用服务端 `STUDIO_DATA_DIR` 指向隔离目录。数据库写入题目、学生答案、追问和迁移记录。公网内测模式的实时 AI 默认关闭。启用远端模型后，该练习所需的文本会提交至所配置的供应商。
