# 网球档案小程序 v1.0.4.3 架构设计与任务拆解

> 需求目标：新建 `1.0.4.3` 版本，修复「我的」页面中名片、网球人格、个人档案、设置以及「数据」页支出构成、记录详情、日历、装备编辑等底部弹窗**无法下拉关闭**的 Bug，并为所有此类弹窗统一加上**防穿透全屏遮罩**，确保弹窗打开时无法滚动或误操作弹窗后方的底层页面，完成后推送至 Git 仓库（含 `v1.0.4.3` 标签）。

---

## 一、问题根因与架构设计

### 1.1 问题根因
1. **缺少下拉关闭手势**：现有底部弹窗仅有静态装饰条 `.ta-sheet-handle`，未绑定 `touchstart / touchmove / touchend` 下拉追踪与阈值关闭逻辑，导致用户下拉手势完全无响应。
2. **缺少遮罩穿透拦截**：现有 `.ta-mask` 未绑定 `@touchmove.stop.prevent`（小程序 `catchtouchmove`），在微信小程序与移动端打开弹窗后，滑动遮罩或弹窗边缘仍会触发底层页面滚动与交互。

### 1.2 统一架构方案：通用底部抽屉组件 `src/components/BottomSheet.vue`
抽离统一组件 `src/components/BottomSheet.vue`，一次解决所有同类弹窗的下拉关闭、遮罩锁定与内部滚动问题：
- **Props**：
  - `visible: Boolean`（控制显示）
  - `title: String`（可选标题）
  - `showClose: Boolean`（默认 `true`，右上角 `✕` 关闭按钮）
  - `maxHeight: String`（默认 `'86vh'`）
- **Emits**：`['close']`
- **核心能力**：
  1. **防穿透全屏遮罩**：根节点 `.bs-mask` 固定 `position: fixed; inset: 0; z-index: 2500; background: rgba(12, 26, 19, 0.58); backdrop-filter: blur(4px);`，绑定 `@tap="handleClose"` 与 `@touchmove.stop.prevent`，弹窗打开时彻底锁死底层页面点击与滚动。
  2. **跟手下拉关闭**：
     - 顶部拖拽区（含 `.bs-handle` 与可选标题栏）绑定 `@touchstart / @touchmove.stop.prevent / @touchend / @touchcancel`（同时在内容区顶部未滚动时也支持下拉关闭）；
     - 实时计算纵向位移 `dragOffsetY`，跟手施加 `transform: translateY(${dragOffsetY}px)`；
     - 松手时若向下拖拽 `>= 70px` 或快速下划（`>= 35px` 且耗时 `< 220ms`）立即触发 `emit('close')`，否则平滑回弹至 `0`。
  3. **内部独立滚动**：内容区使用 `<scroll-view scroll-y class="bs-body">`，保证长表单/长列表在抽屉内顺畅滚动且绝不穿透到底层页面。

### 1.3 版本号同步
- `package.json`：`version: "1.0.4-3"`
- `src/manifest.json`：`versionName: "1.0.4.3"`、`versionCode: "1043"`
- `src/utils/store.js`：`APP_VERSION = '1.0.4.3'`

---

## 二、任务拆解与验收标准

### Task 1：升级版本号至 v1.0.4.3 并新建通用 `<BottomSheet>` 组件
- **涉及文件**：
  - `package.json`、`src/manifest.json`、`src/utils/store.js`
  - `src/components/BottomSheet.vue`（新建）
- **验收标准**：
  - 版本号同步更新为 `1.0.4.3` / `1043` / `1.0.4-3`；
  - `BottomSheet.vue` 具备全屏防穿透遮罩（`@touchmove.stop.prevent`、`z-index: 2500`）、顶部把手与标题栏跟手下拉关闭（阈值 `>= 70px` 或快划 `>= 35px`）、点击遮罩关闭、右上角 `✕` 关闭及内部 `<scroll-view scroll-y>` 滚动；符合 WXML 规范（无嵌套双引号、无 `*` 选择器）。
- **状态**：`[x] 已完成`

### Task 2：改造「我的」页面 4 个核心弹窗接入 `<BottomSheet>`
- **涉及文件**：
  - `src/pages/profile/index.vue`
- **覆盖弹窗**：
  - 个人档案编辑弹窗（`showEditSheet`）
  - 网球人格弹窗（`showPersonaSheet`）
  - 球员名片弹窗（`showCardModal`）
  - 设置与关于弹窗（`showSettingsSheet`）
- **验收标准**：
  - 4 个弹窗全部具备全屏暗色防穿透遮罩、跟手下拉关闭、点击遮罩关闭与 `✕` 关闭按钮；弹窗打开时底层页面不可滚动、不可点击。
- **状态**：`[x] 已完成`

### Task 3：改造「数据」页支出构成弹窗、记录详情与日历弹窗、装备编辑弹窗接入 `<BottomSheet>`
- **涉及文件**：
  - `src/pages/stats/index.vue`（`showExpenseModal` 支出构成弹窗）
  - `src/components/SessionDetailSheet.vue`（单场/支出记录详情弹窗）
  - `src/components/CalendarSheet.vue`（打球日历弹窗）
  - `src/pages/equipment/index.vue`（球拍编辑弹窗 `showSheet`）
- **验收标准**：
  - 上述所有弹窗均支持下拉关闭、点击遮罩关闭且遮罩阻断底层页面一切操作与滚动，原有业务功能完全保留。
- **状态**：`[x] 已完成`

### Task 4：为「记录」页各类选择弹窗与地图选场/登录弹窗补齐遮罩防穿透
- **涉及文件**：
  - `src/pages/record/index.vue`（自定义时长、打球类型、时段、支出金额键盘、分类管理、本场感受共 6 个 `.ta-mask` 弹窗补齐 `@touchmove.stop.prevent` 与下拉关闭支持）
  - `src/components/VenueMapSheet.vue`、`src/components/WeChatLoginSheet.vue`（`.ta-mask` 补齐 `@touchmove.stop.prevent`）
- **验收标准**：
  - 全应用所有底部弹窗打开时均无法滚动或操作后方页面。
- **状态**：`[x] 已完成`

### Task 5：微信小程序构建校验、浏览器端到端 QA 与 Git 推送发布
- **验证项**：
  1. `npm run build:mp-weixin` + WXML / JSON / WXSS 静态校验；
  2. 浏览器端到端 QA（移动端视口 `375×812`）：
     - 在「我的」页依次打开**球员名片、网球人格、个人档案、设置**弹窗，验证遮罩覆盖全屏（底层无法点击）、模拟下拉手势可成功关闭弹窗、点击遮罩与 `✕` 均可关闭；
     - 在「数据」页打开**支出构成弹窗**，验证遮罩与下拉关闭正常；
     - 0 JS 控制台报错。
  3. 更新 `TASKS.md`、提交代码、打标签 `v1.0.4.3` 并推送至 `origin main --tags`。
- **状态**：`[x] 已完成`
