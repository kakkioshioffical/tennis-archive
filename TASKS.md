# 网球档案小程序：参考原型整合「时间与上场时长」统一模块 架构设计与任务拆解

> 需求目标：严格参考用户提供的原型图，将「记录」页的日期/开始时间与「上场时长」整合进一个统一的交互模块（顶部 `今天 HH:mm ∨ · X 小时 Y 分钟` 胶囊 + 可展开三列日期/时/分滚轮 + 下方「打了多久」网球标尺滑块），同时从元数据卡中移除独立的「时段」选项，完成后推送至 Git 仓库。

---

## 一、架构设计（`src/pages/record/index.vue`）

### 1.1 统一「时间与时长」模块设计（1:1 对齐原型结构）
1. **顶部摘要与快捷操作行**：
   - 中/左侧胶囊按钮：`{{ startDateLabel }} {{ startTimeText }} {{ showTimeWheel ? '∧' : '∨' }}`（例如 `今天 19:00 ∨`），点击展开/收起内嵌滚轮；
   - 紧邻展示联动时长：`· {{ durationDisplayText }}`（例如 `· 2 小时 45 分钟` / `· 2 小时`）；
   - 右侧保留「沿用上场」快捷按钮，游客态点击触发 `requireAuth()` 登录拦截。
2. **可折叠三列日期 + 时间滚轮（`v-if="showTimeWheel"`）**：
   - 浅灰圆角卡片容器内嵌 uni-app 原生 `<picker-view>`（兼容微信小程序与 H5）：
     - 第 1 列：日期列表（过去 30 天 ~ 未来 7 天，今天显示 `今天`，其余显示 `M月D日 周X`）；
     - 第 2 列：小时（`00` ~ `23`）；
     - 第 3 列：分钟（`00` ~ `59`）；
   - 滚动时实时同步 `form.date` 与 `startTimeText`，并自动计算更新 `form.slot = startTimeText + '-' + endTimeText`。
3. **「打了多久」网球标尺滑块区（`v-if="!form.isExpenseOnly"`）**：
   - 头部左侧灰色标签 `打了多久`，右侧加粗黑色数值 `{{ durationDisplayText }}`（如 `2 小时 45 分钟`）；
   - 下方横向黑色标尺轴线 + 刻度线（每小时长粗刻度、每 15 分钟短细刻度，范围 `15 分钟 ~ 4 小时`，步进 `15 分钟`）；
   - 网球滑块（亮绿黄网球造型，带白色弧线缝线）精准定位在当前刻度位置，支持**直接拖拽网球**（基于透明叠加原生 `<slider min="15" max="240" step="15">` 实现微信小程序与 H5 全端丝滑拖动与点击跳转）；
   - 拖动滑块时实时联动：
     - `durationMinutes` → `form.duration`（保留两位小数，如 `2.75` 小时）；
     - `form.slot`（`startTime` + `durationMinutes` → `HH:mm-HH:mm`）；
     - `form.calories`（未手动覆盖时自动重算预计消耗千卡）。

### 1.2 元数据卡片精简（去掉独立「时段」选项）
- 原 4 列元数据卡（预计消耗 / 地点 / 打球类型 / 时段）精简为 **3 列元数据卡（预计消耗 / 地点 / 打球类型）**；
- 移除旧的独立「选择打球时段」`<BottomSheet>` 和「自定义上场时长」`<BottomSheet>`，大幅减少冗余弹窗与重复操作；
- 保留 `form.slot`（`HH:mm-HH:mm`）随记录保存，首页/详情页仍完整展示打球时段与时长，历史记录编辑自动解析回填日期、开始时间与滑块分钟数。

---

## 二、任务拆解与验收标准

### Task 1：在 `src/pages/record/index.vue` 中实现原型风格统一「时间与时长」模块并移除独立「时段」选项
- **涉及文件**：
  - `src/pages/record/index.vue`
- **新增/更新状态与函数签名**：
  - `showTimeWheel = ref(false)`（点击顶部 `今天 HH:mm ∨` 胶囊切换展开/收起）
  - `dateOptions = buildDateOptions()`（返回 `{ value: 'YYYY-MM-DD', label: '今天' | '12月9日 周三' }[]`）
  - `HOUR_OPTIONS`（`'00'..'23'`）、`MINUTE_OPTIONS`（`'00'..'59'`）
  - `wheelIndices = ref([dateIdx, hourIdx, minIdx])`
  - `durationMinutes = ref(120)`（15 ~ 240，步进 15 分钟）
  - `durationDisplayText = computed(...)`（格式化为 `2 小时 45 分钟` / `2 小时` / `45 分钟`）
  - `ballLeftPercent = computed(() => ((durationMinutes.value - 15) / (240 - 15)) * 100)`
  - `toggleTimeWheel()`：校验登录态后切换三列滚轮展开/收起；
  - `onWheelChange(e)`：根据 `[dIdx, hIdx, mIdx]` 实时同步 `form.date`、`startTimeDraft` 与 `form.slot`；
  - `onDurationSliderChange(e)`：实时更新 `durationMinutes`、`form.duration`、`form.slot` 与 `form.calories`；
  - 移除独立「时段」列、`showSlotSheet` 弹窗与 `showCustomDurationModal` 弹窗；
  - 遵守 WXML 规范（无属性嵌套双引号、无 `*` 选择器）。
- **验收标准**：
  - 「记录」页顶部清晰展示 `今天 HH:mm ∨ · X 小时 Y 分钟` 整合卡片、可展开/收起三列日期/小时/分钟滚轮，以及「打了多久」网球标尺滑块；
  - 拖动网球标尺滑块时，右侧时长文案、顶部摘要时长、预计消耗千卡与隐藏 `form.slot` 实时联动变化；
  - 下方元数据卡为 3 列（预计消耗 / 地点 / 打球类型），不再出现独立的「时段」选项；
  - 游客模式操作仍正常拦截跳转登录页；保存记录后首页与详情页准确显示时长与起止时段。
- **状态**：`[x] 已完成`

### Task 2：微信小程序构建校验、移动端浏览器端到端 QA 与 Git 推送
- **验证项**：
  1. `npm run build:mp-weixin` + WXML / JSON / WXSS 静态校验；
  2. 浏览器端到端 QA（移动端 `375×812`）：
     - 验证顶部整合模块样式对齐原型（胶囊 + 可展开三列滚轮 + 「打了多久」网球标尺滑块）；
     - 验证点击 `今天 HH:mm ∨` 展开/收起三列滚轮；
     - 验证拖动/点击「打了多久」网球滑块（如调至 `2 小时 45 分钟`），顶部摘要与预计消耗千卡实时联动更新；
     - 验证元数据卡已去掉「时段」选项（仅剩 3 列：预计消耗 / 地点 / 打球类型）；
     - 验证保存本场记录成功且首页正确回显，0 JS 报错；
  3. 更新 `TASKS.md`、提交代码并推送至 `origin main`。
- **状态**：`[x] 已完成`
