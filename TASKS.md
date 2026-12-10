# 网球档案小程序 v1.0.4.1 架构设计与任务拆解

> 需求目标：新建 `1.0.4.1` 版本，修复「选用此拍」页面与详情弹窗在微信小程序/移动端无法滚动的 Bug，并将「记录」页面顶部内容下移避开微信小程序右上角胶囊控件遮挡，完成后推送至 Git 仓库（含 `v1.0.4.1` 标签）。

---

## 一、问题根因与修复方案

### 1.1 Bug 1：「选用此拍」页面（`src/pages/equipment/picker.vue`）无法滚动
- **根因**：
  1. 页面主列表 `<scroll-view scroll-y class="pk-list">` 位于 `height: 100vh` 的 Flex 纵向容器 `.pk-page` 内，但 `.pk-page` 缺少 `overflow: hidden`，`.pk-list` 仅设 `flex: 1` 而未设 `height: 0; min-height: 0;`，在微信小程序 WebView 中 `scroll-view[scroll-y]` 会被子内容撑开而失去纵向滚动能力。
  2. 点击「选用此拍」弹出的详情确认弹窗 `.ta-sheet` 仅设 `max-height: 88vh` 而无确定高度，且内部 `<scroll-view scroll-y class="ta-sheet-body">` 同样缺少 `height: 0; min-height: 0;`，导致弹窗内完整参数与个人配置表单无法纵向滚动。
- **修复方案**：
  - `.pk-page` 增加 `overflow: hidden; box-sizing: border-box;`；`.pk-search-wrap` 增加 `flex-shrink: 0;`；`.pk-list` 增加 `height: 0; min-height: 0; overflow: hidden;` 并添加 `enable-flex` 兼容；
  - `.ta-sheet` 改为确定高度 `height: 86vh; max-height: 86vh;`，`.ta-sheet-head` 与 `.ta-sheet-foot` 增加 `flex-shrink: 0;`，`.ta-sheet-body` 增加 `flex: 1; height: 0; min-height: 0; overflow: hidden;`；
  - `.ta-mask` 统一提升 `z-index: 2000`，并在弹窗头部增加右上角关闭按钮 `✕` 提升交互体验。

### 1.2 Bug 2：「记录」页面（`src/pages/record/index.vue`）顶部被小程序胶囊控件遮挡
- **根因**：
  - `pages/record/index` 使用自定义导航栏（`"navigationStyle": "custom"`），但页面顶部仅设置了 `paddingTop: (statusBarPx + 10) + 'px'`，未避让微信小程序右上角胶囊按钮（`MenuButton`，通常位于 `statusBarHeight + 4px ~ +36px`，底部约在 `statusBarHeight + 40px` 附近），导致顶部日期卡片与「沿用上场」按钮被胶囊遮挡。
- **修复方案**：
  - 新增 `calcSafeTopPaddingPx()`：
    - 在支持 `uni.getMenuButtonBoundingClientRect()` 的微信小程序环境，动态计算 `Math.max(statusBarPx + 48, menuBtn.bottom + 12)`，精确落在胶囊按钮下方并保留 12px 呼吸间距；
    - 在无胶囊按钮的 H5 环境，使用 `statusBarPx + 24`（适当下移，视觉更舒适）；
  - 模板根节点改为 `:style="{ paddingTop: safeTopPx + 'px' }"`。

### 1.3 版本号同步
- `package.json`：`version: "1.0.4-1"`
- `src/manifest.json`：`versionName: "1.0.4.1"`、`versionCode: "1041"`
- `src/utils/store.js`：`APP_VERSION = '1.0.4.1'`

---

## 二、任务拆解与验收标准

### Task 1：升级版本号至 v1.0.4.1
- **涉及文件**：
  - `package.json`
  - `src/manifest.json`
  - `src/utils/store.js`
- **验收标准**：
  - `package.json` 为 `"1.0.4-1"`，`src/manifest.json` 为 `"1.0.4.1"` / `"1041"`，`src/utils/store.js` 的 `APP_VERSION` 为 `'1.0.4.1'`。
- **状态**：`[x] 已完成`

### Task 2：修复「选择球拍」页面列表与「选用此拍」详情弹窗滚动 Bug
- **涉及文件**：
  - `src/pages/equipment/picker.vue`
- **核心改动**：
  - `.pk-page` 约束 `height: 100vh; overflow: hidden;`；`.pk-search-wrap` 增加 `flex-shrink: 0;`；`.pk-list` 增加 `flex: 1; height: 0; min-height: 0; overflow: hidden;`；
  - `.ta-sheet` 改为明确高度 `height: 86vh; max-height: 86vh;`，`.ta-sheet-head` 与 `.ta-sheet-foot` 增加 `flex-shrink: 0;`，`.ta-sheet-body` 增加 `flex: 1; height: 0; min-height: 0; overflow: hidden;`；
  - `.ta-mask` 设为 `z-index: 2000`，弹窗头部右侧增加关闭按钮 `✕`。
- **验收标准**：
  - 「选择球拍」页列表可顺畅上下滚动并触发 `@scrolltolower` 加载更多；
  - 点击任意球拍弹出「选用此拍」详情弹窗后，弹窗中间参数与个人配置区域可顺畅上下滚动，底部「确认添加到我的球拍」按钮始终固定可见不被挤出视口。
- **状态**：`[x] 已完成`

### Task 3：调整「记录」页面顶部安全间距，避开小程序胶囊控件
- **涉及文件**：
  - `src/pages/record/index.vue`
- **新增/更新函数签名**：
  - `function calcSafeTopPaddingPx(): number`
  - `const safeTopPx = calcSafeTopPaddingPx()`
- **验收标准**：
  - 微信小程序下 `safeTopPx >= menuButton.bottom + 12`（默认兜底 `statusBarPx + 52`），顶部日期卡片与「沿用上场」按钮完全位于胶囊控件下方，无任何遮挡；
  - H5 下 `safeTopPx = statusBarPx + 24`，顶部留白舒适自然。
- **状态**：`[x] 已完成`

### Task 4：构建校验、浏览器滚动与布局 QA 验收
- **验证项**：
  1. `npm run build:mp-weixin` + WXML / JSON / WXSS 静态校验；
  2. 浏览器端到端 QA（移动端视口 `375x812`）：
     - 验证 `#/pages/equipment/picker` 列表 `scrollHeight > clientHeight` 且可实际滚动（`scrollTop` 变化），点击球拍后详情弹窗 `.ta-sheet-body` 也可实际滚动且底部确认按钮固定可见；
     - 验证 `#/pages/record/index` 顶部 `paddingTop` 已下移且顶部卡片/「沿用上场」按钮布局完整无遮挡、0 JS 报错。
- **状态**：`[x] 已完成`

### Task 5：Git 提交、打标签 `v1.0.4.1` 并推送至远程仓库
- **执行内容**：
  - 更新 `TASKS.md` 任务状态；
  - 提交代码、打标签 `v1.0.4.1` 并推送至 `origin main --tags`，同步更新发布包与关联目录。
- **状态**：`[x] 已完成`
