# Sky Learning AI 界面重构

## 现有代码与范围

基线为 `fd504fc`。项目使用 Next.js、React、TypeScript 和 SQLite。中英文原型共用阅读业务与 API，原入口把材料输入、诊断、教学和迁移放在一个路由内。学习档案已支持记录查阅和人工复核。

中文封面位于 `/reading`，英文封面位于 `/en`。选择「开始学习」或 **Start Learning** 后进入 `/reading/home` 或 `/en/home`。阅读首页、认知诊断、可视化教学、迁移训练和学习档案均有独立页面。主站学习资料工作台有独立入口。

## 中英文封面

英文桌面封面使用用户提供的 P1，中文桌面封面使用 P2。手机版使用补充竖版参考中的品牌标志与全宽书本插图。英文标题分三行，中文分两行。导航、标题、说明和按钮使用真实可访问文本，操作接入对应页面或说明区域。

## 设计系统

| 项目 | 实现 |
| --- | --- |
| 色彩 | 主色 `#142D55`、`#377BE6`，背景 `#F6F8FC`，证据高亮及反馈使用独立语义色 |
| 尺寸 | 8 px 基础间距，主卡片 12 px 圆角、浅边框和弱阴影 |
| 字体 | 中英系统无衬线字体组合。英文原文用衬线版式并设定语言标记 |
| 公共组件 | 导航壳、页面标题、按钮、状态标签、信息卡、原文高亮、选项组、学习步骤和记录列表 |
| 适配 | 宽屏侧栏，窄屏底部导航，学习内容按自然顺序堆叠。可键盘访问主要操作，减少动态效果时停用装饰动画 |

设计令牌位于 `app/reading/design-tokens.css`，共享样式与公共组件分别位于 `app/reading/reading.css`、`app/reading/components.tsx`。

## 记录与趋势

档案卡片读取当前语言下的真实会话摘要。错因分类采用诊断首候选或已保存的人工修订。独立迁移趋势在最近 12 轮有提交的实时练习中，最多展示六个有效结果。分母为实际已判分、未请求提示的迁移题。多个合理答案待复核、未提交和预设案例均排除。样本不足时呈现真实的空态或单次结果，方便判断数据覆盖范围。

## 首页图像

内置 imagegen 生成书本与星光，选用后保存为 `public/reading-book-starlight.webp`，在中英文首页复用。压缩后为 960 × 640 像素的 WebP。

```text
Use case: product-mockup. Asset: a wide 3:2 editorial still life for the right-hand side of the Sky Learning AI reading dashboard homepage. A single open, realistically photographed cream-paper hardback, blank pages, with a deep navy #142D55 cloth cover and fine #377BE6 edge details, floats a few centimeters above a smooth pale ice-blue matte studio surface. A tiny cluster of two refined four-point starlight glints near the open pages. The scene should feel thoughtful, precise, and scholarly. Balanced three-quarter overhead composition, book in the visual center, subject fully visible in a shallow landscape crop, ample clean margins. Restrained tonal depth and soft real-world shadows, no dramatic glow. Palette of #F6F8FC, misty blue, navy, paper white, and one cornflower-blue accent. No text anywhere, no lettering, no UI, no hands, no watermark, no clutter, no glass or busy particles.
```
