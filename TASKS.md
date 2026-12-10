# 网球档案小程序：修复「打了多久」网球标尺滑块滑动不顺畅 Bug 架构设计与任务拆解

> 需求目标：彻底修复「记录」页「打了多久」网球标尺滑块在微信小程序与移动端滑动卡顿、跳动、与页面纵向滚动冲突的问题，实现 60fps 跟手顺滑拖动 + 15 分钟刻度磁吸对齐，完成后推送至 Git 仓库。

---

## 一、问题根因与修复方案

### 1.1 问题根因（为什么原滑块不顺畅）
1. **原生 `<slider>` 受控回写冲突**：原实现将 `:value="durationMinutes"` 与 `@changing` 绑定在同一状态上，在微信小程序双线程架构下，每次 `@changing` 触发 JS 修改 `durationMinutes` 又回写原生 `<slider>`，造成明显的卡顿与回弹抖动。
2. **原生 `<slider>` 轨道边距偏移**：微信小程序原生 `<slider>` 内置默认左右外边距，与视觉标尺 `.td-ruler-visual` 左右边界不对齐，导致手指位置与网球视觉位置偏差。
3. **纵向滚动手势抢占**：未对标尺区域做 `@touchmove.stop.prevent`（`catchtouchmove`）拦截，手指微斜滑动时会被页面上下滚动抢占导致断触。

### 1.2 60fps 跟手滑块修复方案（`src/pages/record/index.vue`）
移除不稳定的透明原生 `<slider>`，改为基于 `.td-ruler-wrap` 的**纯触控/鼠标精准标尺控制器**：
1. **零延迟跟手位移 + 松手磁吸对齐**：
   - `touchstart`（及 H5 `mousedown`）：通过 `uni.createSelectorQuery()` 获取 `.td-ruler-visual` 的精确 `{ left, width }`（仅在按下时测量一次并缓存），立即将手指点击位置换算为连续百分比 `dragPercent`（0% ~ 100%），支持点哪跳哪；
   - `touchmove`（绑定 `@touchmove.stop.prevent`，小程序编译为 `catchtouchmove` 彻底杜绝页面滚动抢占）：实时更新连续百分比 `dragPercent`，让网球图标像素级丝滑紧跟手指移动，无台阶卡顿；同时仅在跨过 15 分钟刻度时才更新 `durationMinutes` 与 `syncDurationAndSlot()`，大幅减少无效重渲染；
   - `touchend / touchcancel`：结束拖动并开启短过渡（`transition: left 0.14s ease-out`），让网球优雅磁吸回正到最近的 15 分钟刻度线；
   - 拖动时给网球增加轻微放大反馈（`.is-dragging { transform: scale(1.12); }`），并增大标尺触控热区（`112rpx` 高）与左侧已选进度高亮线条。

---

## 二、任务拆解与验收标准

### Task 1：重构「打了多久」网球标尺滑块为 60fps 触控磁吸控制器
- **涉及文件**：
  - `src/pages/record/index.vue`
- **新增/更新状态与函数签名**：
  - `isRulerDragging = ref(false)`、`dragPercent = ref(null)`
  - `displayBallPercent = computed(() => (isRulerDragging.value && dragPercent.value !== null ? dragPercent.value : ballLeftPercent.value))`
  - `rulerRect = { left: 0, width: 0 }`（按下时通过 `uni.createSelectorQuery().in(instance).select('.td-ruler-visual').boundingClientRect(...)` 缓存）
  - `updateDurationByClientX(clientX, isFinal = false)`：根据 `clientX` 实时更新 `dragPercent`，仅在跨 15 分钟刻度时更新 `durationMinutes` 与 `syncDurationAndSlot()`；
  - `onRulerTouchStart(e)`、`onRulerTouchMove(e)`（`@touchmove.stop.prevent`）、`onRulerTouchEnd()`、`onRulerMouseDown(e)`（H5 桌面鼠标兼容，并在 `onBeforeUnmount` 清理监听）；
  - 移除旧的 `<slider class="td-native-slider">` 与 `onDurationSliderChange`。
- **验收标准**：
  - 微信小程序与 H5 下，拖动网球或点击标尺任意位置均像素级跟手顺滑，无卡顿、无回弹抖动、不触发页面上下滚动；
  - 松手后网球精准磁吸对齐至对应 15 分钟刻度（`15 分钟 ~ 4 小时`），时长文案、顶部摘要、起止时段与预计消耗实时同步；
  - 游客态点击/拖动标尺仍正常拦截跳转登录页；遵守 WXML 规范。
- **状态**：`[x] 已完成`

### Task 2：微信小程序构建校验、移动端浏览器拖动 QA 与 Git 推送
- **验证项**：
  1. `npm run build:mp-weixin` + WXML / JSON / WXSS 静态校验（确认 `record/index.wxml` 包含 `catchtouchmove`）；
  2. 移动端浏览器（`375×812`）QA：
     - 验证连续拖动网球从左侧滑至右侧（多步 `mousemove`），网球实时跟手移动、时长文案实时变化（如 `1 小时` → `2 小时 45 分钟` → `3 小时 30 分钟`）、松手后精准对齐刻度、0 JS 报错；
     - 验证点击标尺任意刻度位置可直接跳转对应时长；
  3. 更新 `TASKS.md`、提交代码并推送至 `origin main`。
- **状态**：`[x] 已完成`
