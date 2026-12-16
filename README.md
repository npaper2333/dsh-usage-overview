# DSH 用量总览

DeepSeek Harness（DSH）的个人用量仪表盘。左侧独立页面 + 右侧栏标签页，只做一件事：一眼看清每天用了多少。

## 功能

- 顶部三个数字：今日 Token、近 7 天 Token、连续使用天数。
- 一张 GitHub 贡献图风格的热力图：过去一年 53 周 × 7 天，每格一天；空格子为纯灰底、无边框，格子越深用量越大。
- 悬停任意格子：右下角浮层 + 下方明细实时显示当天 Token、估算费用、会话数；无需点击，移开鼠标回到今日。
- 明细内容：Token、估算费用、会话数、模型调用、Token 构成（输出 / 未命中缓存输入 / 缓存命中）、按模型拆分、按小时活跃分布；无记录的日期各项显示 0。数字、占比条、小时柱平滑过渡。
- 主题色：预设 + 任意自定义颜色，保存到浏览器本地。主题色不仅改变热力图，还会应用到整个 DSH 的蓝色强调色：工作区选中文件夹、类似 `1214` 的信息徽标、输入框发送按钮及悬停、链接、聚焦环、选中态、深度求索状态文字与扫光等。黑/白主按钮保持不变，停用/卸载插件后恢复原样。

## 安装

需要 DeepSeek Harness，已在 `0.3.0-rc.2` 上验证。

### 方式一：插件管理器安装本地目录（推荐）

把本仓库克隆到任意目录后，在 DSH 的插件管理里添加本地目录；或通过 `plugin_manager` 工具/插件管理器界面安装该目录。插件会进入当前 profile，刷新页面即可使用。

```sh
git clone https://github.com/npaper2333/dsh-usage-overview.git
```

然后在 DSH 中把 `dsh-usage-overview` 目录作为本地插槽安装。

### 方式二：从 GitHub 源安装（pnpm）

```sh
dsh plugin --profile desktop add github:npaper2333/dsh-usage-overview
```

> Desktop 端如果命令行无法操作 `desktop` profile，请改用 DSH 内置插件管理器安装本地目录。

## 使用

- 左侧栏 → **用量总览**：完整页面。
- 右侧栏 → 点击展开面板 → 引导卡片选择 **用量总览**（已有标签时点 `+` 打开引导页）；窄栏中年份网格可横向滑动，默认停在最近一周。
- 右上角 **主题色**：选预设或自定义颜色，整个 DSH 的蓝色强调色会实时切换。

## 数据口径

- 只读 `$DSH_HOME/sessions` 下的本机会话日志（zstd 多帧压缩的 JSONL），不联网、不上传、不写入会话。
- 统计 `assistant/message` 中的真实 `usage`，按消息 id 去重，避免 fork 复制历史导致重复计数。
- 费用为**估算**：按 DeepSeek 官方 `deepseek-flash` 列表价与消息发生时间（北京时间）的高峰/空闲时段计算；非 Flash 模型按 Flash 价估算；法定节假日未纳入高峰判断，实际账单以 DeepSeek 为准。

## 目录结构

- `index.js` — 宿主侧：只读统计、本地 HTTP 数据路由 `/usage-overview/data`（需要登录）。
- `usage.js` — 会话日志解析、用量聚合、去重、费用估算。
- `client.js` — 浏览器侧 React 插件：两处界面、主题色与全局主题令牌覆盖。
- `locale/`、`docs/DETAIL.md`、`icon.svg` — 插件元数据与说明。

## 说明

`client.js` 里选择主题色后会通过 `ctx.theme.overrideTokens('@local/dsh-usage-overview', …)` 覆盖一组蓝色/业务强调令牌；只影响强调色，不修改 DSH 系统主题设置。
