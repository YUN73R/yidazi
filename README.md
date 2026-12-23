<div align="center">
  <img width="100%" alt="Yidazi Banner" src="assets/readme/banner_v3.png" />
</div>

<br />

# 易打字 (Yidazi) - 在线零基础键盘盲打指法跟练器 ⌨️✨

> **零基础、免下载、即开即练！帮助您或您的孩子快速掌握计算机标准盲打指法。**

**易打字 (Yidazi)** 是一款专为键盘零基础用户、初学者及儿童设计的**在线指法盲打跟练器**。我们结合了游戏化的闯关设计、智能拼音汉字对照和动态虚拟双手引导，让打字练习变得不再枯燥，轻松帮助您建立正确的肌肉记忆，实现快速盲打。

✨ **在线体验**：[https://lianpy.netlify.app](https://lianpy.netlify.app/) —— 直接用浏览器打开即可开始练习，无需下载安装。

## ☁️ 一键部署到 Netlify

<a href="https://app.netlify.com/start/deploy?repository=https://github.com/YUN73R/yidazi">
  <img src="https://www.netlify.com/img/deploy/button.svg" alt="Deploy to Netlify" width="180" height="50" />
</a>

点击上面的按钮，Netlify 会自动读取仓库中的 [`netlify.toml`](netlify.toml)：构建命令为 `npm run build`，发布目录为 `dist`，Node 版本为 20。授权后几分钟内就能拿到线上地址，无需任何手动配置。

### 🤖 GitHub Actions 自动发布

仓库内置了 [`.github/workflows/deploy-netlify.yml`](.github/workflows/deploy-netlify.yml)：每次推送到 `main` 分支，或在 Actions 页面手动触发，都会自动执行

```
npm ci → npm run lint → npm run test → npm run build → netlify deploy --prod
```

只有类型检查和单元测试全部通过，才会真正发布，避免把坏代码推到线上。

首次启用前，请在 GitHub 仓库的 `Settings → Secrets and variables → Actions` 中添加两个 Secret：

| Secret 名称 | 获取位置 |
| --- | --- |
| `NETLIFY_AUTH_TOKEN` | Netlify 头像菜单 → User settings → Applications → Personal access tokens → New access token |
| `NETLIFY_SITE_ID` | Netlify 站点 → Site settings → General → Site information → Site ID |

> 推荐顺序：先用上面的 Deploy 按钮创建一次站点，拿到 Site ID，再回到 GitHub 配置这两个 Secret，之后每次推送都会自动更新线上站点。

---

## 📌 关于本项目

- **源仓库**：[weklyy/Yidazi](https://github.com/weklyy/Yidazi) —— 易打字原版项目。本项目的基础功能（关卡挑战、虚拟键盘、拼音对照、古诗词练习等）全部来自源仓库。
- **本仓库**：[YUN73R/yidazi](https://github.com/YUN73R/yidazi) —— 在源仓库基础上的改进版本，新增了「认识键盘」零基础引导模块，并完成了一轮代码质量与工程化重构。

本项目遵循源仓库的 Apache-2.0 协议开源，感谢原作者 [@weklyy](https://github.com/weklyy) 的开源贡献。下面列出的是**相对源仓库新增或调整的部分**，原版功能全部保留可用。

---

## 🆕 相对源仓库的改进

### 1. 新增「认识键盘」零基础引导模块

原版一进来就是关卡练习，对完全不懂电脑的初学者门槛偏高。本项目新增了独立的键盘认知页面（首页「认识键盘」按钮进入）：

- **键盘分区总览**：真实 ANSI 104 键布局，默认看不出分区；鼠标移到某个分区，整片区域出现高亮蒙版并浮出该分区的作用说明，点击即跳到下方对应详情。
- **逐键说明**：每个按键都有中英双语解释，说明它是干什么的、什么场景下会用到。
- **组合键教学**：Ctrl+C / Ctrl+V / Ctrl+S / Ctrl+Z 等常用组合键的组合方式与作用，按键时实时匹配提示。
- **按键即时反馈**：按下任意键，键盘上对应键位亮起，屏幕底部弹出不遮挡视野的提示卡片，写明这个键的作用。
- **屏蔽按键默认行为**：该页面对所有按键与组合键调用 `preventDefault`，按 Ctrl+A 不会全选、Ctrl+P 不会打印、F5 不会刷新，避免初学者误操作打乱学习节奏。
- **双字符键帽**：反引号与波浪号、减号与下划线、等号与加号、数字键上档符号等，一次性显示上下两个符号。
- **功能键图标化**：退格、回车、Tab、Shift、方向键改用图标 + 文字，降低识别成本。
- **NumLock 竖排**：`Num` / `Lock` 分两行显示，避免长单词撑破键帽。

### 2. 键盘渲染重构为网格对齐系统

- 引入 `units` 键宽单位（1 单位 = 4 列网格），替代原先手写的 `width` 字符串，所有行共享同一套网格轨道，实现像素级左右对齐。
- 主键区、编辑键区、数字键盘三块共用同一行轨道，顶边与底边各自严格对齐；数字键盘内部再用独立 5 行子网格撑满整块高度，键高略大于主键区。
- 双字符上档符号改为单一数据源：从 `SHIFT_CHARS` 自动生成 `SHIFTED_BY_BASE` 反向映射，练习页与引导页行为完全一致，避免两处硬编码不同步。

### 3. 代码质量与可测试性

- 抽出纯函数工具层：[`src/utils/typing.ts`](src/utils/typing.ts)（大小写判定、前缀校验、输入值归一、正确率、星级、CPM/WPM 计算）与 [`src/utils/tokenize.ts`](src/utils/tokenize.ts)（练习文本分词，连续汉字段整段解析 + 逐字兜底）。
- 新增 Vitest 单元测试 [`src/utils/typing.test.ts`](src/utils/typing.test.ts)，覆盖 28 个用例，`npm run test` 可一键验证核心算法。

### 4. 工程化清理

- 移除 AI Studio 遗留依赖与文件：`@google/genai`、`express`、`dotenv`、`tsx`、`esbuild`、`autoprefixer`、`.env.example`、`assets/.aistudio`，回归纯前端架构。
- 修正 `@` 路径别名指向 `src`（源仓库指向项目根目录）。
- `clean` 脚本改为跨平台 Node 实现（源仓库为 `rm -rf`，Windows 无法执行）。
- 新增 `npm test` 脚本，`npm run lint` 保持为 `tsc --noEmit` 类型检查。
- 练习页改为 `React.lazy` + `Suspense` 按需加载，独立分包，首屏更小。

### 5. 部署自动化

- 新增 [`netlify.toml`](netlify.toml)：固定 Node 20、构建命令与 `dist` 发布目录、SPA 回退规则。
- 新增 [GitHub Actions 工作流](.github/workflows/deploy-netlify.yml)：推送到 `main` 自动执行 `npm ci → lint → test → build → netlify deploy --prod`，检查不通过不会上线。
- README 增加 Netlify 一键部署按钮。

### 6. 其他细节

- `index.html` 的 `lang` 改为 `zh-CN`，利于中文站点 SEO 与无障碍朗读。
- 首页新增第三个入口按钮「认识键盘」，与原有两个入口并列，移动端自适应换行。
- 统一代码风格：清理多余空行、统一引号与缩进，修掉若干类型定义不一致（`KeyMap.width` → `KeyMap.units`，`ViewState` 增加 `keyboard`）。

---

## 🚀 核心特色亮点

### 🎮 1. 游戏化趣味关卡设计
项目内置了 **10 个循序渐进的跟练关卡**。从最基础的基准键（`A S D F` 与 `J K L ;`）开始，逐步扩展到食指/中指、无名指/小指、大写字母与标点符号，最后挑战综合大测试。
每个关卡通关后，系统会根据您的**错误率**与**正确率**动态结算 **3 星评级**，自动记录您的练习进度！

### 🧠 2. 拼音汉字对照，完美攻克中文打字
不同于市面上仅支持英文练习的传统打字工具，易打字特别针对中文输入进行了系统化优化。
- **关卡内拼音提示**：在拼音跟练关卡中，系统会在汉字上方实时标示对应的拼音音节，手把手教您如何用英文键盘拼写出正确汉字。
- **智能音节拆解**：基于强大的 `pinyin-pro` 处理库，将汉字拼音准确映射到每一个键位上。

### 🪁 3. 经典古诗词与自由练习模式
除了标准关卡，我们还贴心地加入了**自由练习（诗词跟练）模式**：
- **内置唐诗宋词**：精选《静夜思》、《春晓》、《登鹳雀楼》等脍炙人口的经典诗词，在练习指法的同时领略国学之美。
- **一键随机挑选**：随机为你匹配练习文本，保持新鲜感。
- **自定义文章支持**：完美支持长短文练习，动态生成拼音对照。

<div align="center">
  <img width="80%" alt="Yidazi Free Practice Mode" src="assets/readme/stages.png" />
</div>

### 👐 4. 科学指法与虚拟双手动态引导
打字时总是忍不住看键盘？易打字拥有强大的**实时视觉指引系统**：
- **虚拟键盘高亮**：动态在屏幕上高亮当前需要按下的键位。
- **虚拟双手动态投影**：屏幕上有一双半透明的双手，会根据当前按键实时闪烁对应的小手指，指示正确的指法按键区域。

<div align="center">
  <img width="80%" alt="Yidazi Finger Zones" src="assets/readme/fingers.png" />
</div>

### ⚠️ 5. 输入法状态智能检测提醒
在使用网页打字练习时，中文输入法（IME）常常会干扰练习流程。易打字内置了**输入法智能分析**，当检测到用户开启了中文输入法时，会在屏幕上弹出温馨且显眼的提示：
> *"请切换到【英文输入法】！(关闭中文输入)"*

帮助用户保持在最流畅的盲打盲练状态。

---

## 🛠️ 本地运行与开发指南

如果您希望在本地运行或部署 **易打字**，只需按照以下极简步骤操作：

### 前提条件
- 您的系统需安装 **Node.js** (推荐 v18+)

### 步骤说明

1. **获取代码**
   ```bash
   git clone https://github.com/YUN73R/yidazi.git yidazi
   cd yidazi
   ```

2. **安装项目依赖**
   ```bash
   npm install
   ```

3. **配置环境变量 (可选，若需体验 AI 进阶功能)**
   复制根目录下的 `.env.example` 并重命名为 `.env.local`：
   ```bash
   cp .env.example .env.local
   ```
   并在其中填写您的 `GEMINI_API_KEY` 以启用云端智能辅导功能。

4. **启动本地开发服务器**
   ```bash
   npm run dev
   ```
   启动成功后，在浏览器中访问 `http://localhost:3000` 即可开始本地跟练！

5. **项目打包构建**
   ```bash
   npm run build
   ```
   静态页面资源将生成在 `./dist` 目录中，可直接部署在任意静态托管服务器（如 Cloudflare Pages、Vercel 等）。

---

## 💻 现代技术栈

易打字采用业界前沿的现代前端架构进行构建，确保响应极速、画面灵动：

- **核心框架**：React 19 & TypeScript 5 (强类型支持，代码坚固)
- **工程打包工具**：Vite 6 (极速热重载，秒级构建)
- **样式系统**：TailwindCSS v4 & Vanilla CSS (流畅的响应式布局，精致的色彩搭配)
- **动效库**：Motion (实现关卡过渡、按钮按压和虚拟按键的丝滑微动效)
- **拼音解析**：`pinyin-pro` (精准且高性能的中文汉字拼音转换器)
- **图标库**：Lucide React (精美的极简矢量图标集)

---

## 🔒 隐私与安全性声明

易打字 (Yidazi) 极其尊重您的个人隐私：
- 您的打字速度、错误次数、闯关星星评级等练习进度数据**完全保存在您本地的浏览器中**（通过 `localStorage` 缓存），绝不上传任何服务器。
- 练习过程完全绿色无广告，为您或您的孩子提供专注、清爽的学习环境。

---

## 📝 开源协议

本项目基于 [Apache-2.0 License](LICENSE) 协议开源。欢迎大家提交 Issue 和 Pull Request，一起让键盘盲打跟练变得更加简单有趣！

---
<div align="center">
  <b>用 易打字 (Yidazi)，零基础快速爱上指法练习！🚀</b>
</div>