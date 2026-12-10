# 网球档案 v1.0.2 架构设计与任务拆解（TASKS.md）

## 1. 需求目标与权限架构设计

### 1.1 版本核心需求（v1.0.2）
1. **版本号升级至 `1.0.2`**：同步更新 `package.json`、`src/manifest.json`（`versionName: "1.0.2"`, `versionCode: "102"`）与 `src/utils/store.js`（`APP_VERSION = '1.0.2'`）。
2. **游客模式无数据（Zero-Data Guest Mode）**：
   - 未登录状态（`!authState.isLoggedIn` / `uid === 'guest'`）不再加载 93 场演示样本数据，也不再读取或持久化任何 `guest` / 旧版缓存数据；
   - 游客浏览首页、记录页、个人中心时，所有统计指标（网球生活天数、累计场次/时长/投入、本月概览、球拍列表、往期动态）一律呈现纯净的 **`0` / `--` 空白态**；
   - 存储层对游客开启底层写保护（`persistStore` 与全部增删改 API 在未登录时直接拒绝写入）。
3. **游客操作统一跳转登录（Redirect-on-Action Guard）**：
   - 新建独立全屏微信登录页 `/pages/login/index`（而非仅限个人中心底部弹窗），满足「跨页面操作直接跳转登录页」的交互体验；
   - 封装统一权限守卫 `requireAuth()`：游客在首页、记录页、个人中心点击任何业务操作（打球日历、查看数据、日期选择、沿用上场、选时长、填支出、管分类、选/加球拍、写感受、保存记录、编辑资料、网球人格、名片、四大模块、数据备份、设置等）以及直达任何二级子页时，全部拦截并通过 `uni.navigateTo({ url: '/pages/login/index' })` 跳转到微信登录页；
   - 登录页支持微信头像昵称授权登录与本机历史账号一键切换，登录成功后自动 `reloadStoreForUser` 并 `uni.navigateBack()` 返回原操作页面；同时保留「暂不登录，返回浏览」入口以符合微信小程序审核规范。
4. **Git 仓库交付与本地防冲突**：
   - `.gitignore` 忽略仓库根目录下的 `/project.config.json` 与 `/project.private.config.json`（不影响 `dist/build/mp-weixin/project.config.json`），避免覆盖用户本地微信开发者工具配置的 `miniprogramRoot` 与真实 `appid`；
   - QA 验收全部通过后提交代码、创建 `v1.0.2` 标签并推送至 `origin/main`。

---

## 2. 涉及文件路径与核心函数签名

### 2.1 版本与 Git 忽略配置
- **文件路径**：
  - `package.json`（`"version": "1.0.2"`）
  - `src/manifest.json`（`"versionName": "1.0.2"`, `"versionCode": "102"`）
  - `.gitignore`（新增 `/project.config.json`、`/project.private.config.json`）

### 2.2 认证与统一跳转守卫模块
- **文件路径**：`src/utils/auth.js`
- **新增/更新函数签名**：
  ```javascript
  // 校验当前是否已登录微信：
  // - 已登录：返回 true
  // - 未登录（游客）：弹出轻提示（如 '请先登录微信账号'），防抖调用 uni.navigateTo({ url: '/pages/login/index' }) 跳转登录页，并返回 false
  export function requireAuth(toastMsg?: string) -> boolean
  ```

### 2.3 状态存储与底层写保护引擎
- **文件路径**：`src/utils/store.js`
- **新增/改造常量与函数签名**：
  ```javascript
  export const APP_VERSION = '1.0.2'

  // 生成纯净零数据的游客占位状态（sessions: [], rackets: [], startDate: '', level: '--', backhand: '--', hand: '--'）
  export function createGuestEmptyState() -> Object

  // 读取指定用户状态：当 uid === GUEST_UID 或未登录时，固定返回 createGuestEmptyState()，不读取任何历史缓存或演示数据
  function readStateForUser(uid?: string, userMeta?: Object) -> Object

  // 持久化保护：当 !authState.isLoggedIn || authState.currentUid === GUEST_UID 时直接 return，禁止游客落盘任何数据
  export function persistStore() -> void

  // 计算球龄天数：未登录或 startDate 为空时返回 0
  export function getDaysSinceStart() -> number

  // 所有写操作（addOrUpdateSession / deleteSessionById / addCustomCategory / removeCategory / saveRacket / deleteRacket / updateProfile / importBackupJson / resetToSeedData / clearAllSessions）在 !authState.isLoggedIn 时均拒绝执行
  ```

### 2.4 独立微信登录页面与路由注册
- **文件路径**：
  - `src/pages/login/index.vue`（新增）
  - `src/pages.json`（在 `pages` 数组中注册 `pages/login/index`，`navigationStyle: "custom"`）
- **页面核心方法签名**：
  ```javascript
  function onChooseAvatar(e: Event) -> void
  function onNicknameBlur(e: Event) -> void
  async function handleLoginSubmit() -> Promise<void> // 登录成功 -> reloadStoreForUser -> navigateBack / switchTab
  function handleQuickAccountLogin(acc: Object) -> void // 历史已登录账号一键登录并返回
  function handleBackToBrowse() -> void // 暂不登录返回上一页或首页
  ```

### 2.5 三大 Tab 页与六个二级页游客权限拦截
- **文件路径**：
  - `src/pages/index/index.vue`（游客 `0 天 / 0 场` 空态展示；`onOpenCalendar()`、`goStats()`、`goHistory()`、`goRecord()`、`onTapMonthly()` 全部接入 `requireAuth()`）
  - `src/pages/record/index.vue`（日期选择器对游客禁用原生 picker 改为触发 `requireAuth()`；`reuseLastSession()`、`selectPresetDuration()`、`openCustomDuration()`、`openCaloriesEdit()`、地点/类型/时段面板触发、`toggleExpenseOnlyMode()`、`openAmountModal()`、分类管理触发、`toggleRacket()`、`goEquipment()`、感受面板触发、`handleSave()` 全部接入 `requireAuth()`）
  - `src/pages/profile/index.vue`（游客态隐藏/置空个人球龄与技术参数为 `--`；点击头像昵称、微信登录按钮、属性栏、网球人格、球员名片、四大网球模块、数据备份、设置等操作在游客态全部跳转 `/pages/login/index`；已登录态下退出登录后自动调用 `reloadStoreForUser(GUEST_UID)` 清空界面回零数据态）
  - 二级页面路由兜底守卫（`onShow` 调用 `requireAuth()`）：
    - `src/pages/stats/index.vue`
    - `src/pages/history/index.vue`
    - `src/pages/equipment/index.vue`
    - `src/pages/milestones/index.vue`
    - `src/pages/review/index.vue`
    - `src/pages/backup/index.vue`

---

## 3. 原子任务拆解（严格每次派发 1 个 Aider 任务）

- **Task 1 [已完成 & QA 通过]**：升级 `package.json` 与 `src/manifest.json` 至 `1.0.2`（`versionCode: "102"`），并在 `.gitignore` 忽略根目录 `/project.config.json` 与 `/project.private.config.json`。
- **Task 2 [已完成 & QA 通过]**：改造 `src/utils/auth.js`，新增带防连点导航锁的 `requireAuth(toastMsg)` 统一跳转登录守卫。
- **Task 3 [已完成 & QA 通过]**：改造 `src/utils/store.js`，升级 `APP_VERSION = '1.0.2'`，实现 `createGuestEmptyState()` 游客零数据态、`getDaysSinceStart()` 游客归零及全量写接口未登录拦截。
- **Task 4 [已完成 & QA 通过]**：新建独立微信登录页 `src/pages/login/index.vue`（含防重定向死循环返回守卫）并注册到 `src/pages.json`。
- **Task 5 [已完成 & QA 通过]**：改造首页 `src/pages/index/index.vue`，实现游客零数据引导文案并对首页所有点击操作接入 `requireAuth()` 跳转登录。
- **Task 6 [已完成 & QA 通过]**：改造记录页 `src/pages/record/index.vue`，对日期、沿用上场、时长、四维信息、支出、球拍、感受及保存按钮全量接入 `requireAuth()` 游客拦截跳转登录。
- **Task 7 [已完成 & QA 通过]**：改造个人中心 `src/pages/profile/index.vue` 及 6 个二级子页（`stats` / `history` / `equipment` / `milestones` / `review` / `backup`），实现游客零数据展示、全操作跳转 `/pages/login/index` 及二级页 `onShow` 登录守卫。
- **Task 8 [已完成 & QA 通过]**：执行 `npm run build:mp-weixin`、全部 13 个 WXML/WXSS/JSON 静态语法扫描、H5 浏览器自动化验收（游客零数据 + 跨页点击跳转登录 + 登录后读写隔离 + 退出后清零），提交并打 `v1.0.2` Tag 推送到 GitHub。

---

## 4. QA 验收标准（Acceptance Criteria）

1. **版本准确**：`package.json`、`src/manifest.json`、`APP_VERSION` 及登录后「设置」页均显示 `v1.0.2`。
2. **游客严格零数据**：
   - 未登录状态下（含首次打开及已登录账号退出登录后），首页显示 `0 天`、累计 `0 场 / 0 小时 / ¥0`、无最近动态记录、本月概览 `0 场 / 0 小时 / ¥0`；
   - 记录页无预选球拍、支出全为 `¥0`；
   - 我的页显示 `未登录`，开始打球时间/水平/单双反/惯用手均为 `--`。
3. **游客任意操作均跳转登录页**：
   - 游客在首页点击「打球日历」「查看我的网球数据」「查看全部」「去登录/记录一场」「本月概览」均跳转至 `/pages/login/index`；
   - 游客在记录页点击日期、沿用上场、时长、卡路里/地点/打球类型/时段、任意支出项、添加分类、添加球拍、本场感受、保存记录均跳转至 `/pages/login/index`；
   - 游客在我的页点击头像昵称、属性栏、网球人格、名片、往期记录/我的装备/我的里程碑/成长回顾、数据与备份、设置均跳转至 `/pages/login/index`。
4. **登录后恢复完整能力且数据隔离**：
   - 在 `/pages/login/index` 完成微信登录后自动返回并解锁全部记录、装备、统计与备份功能；
   - 不同登录账号数据严格按 `TENNIS_ARCHIVE_USER_<uid>` 隔离；退出登录后页面立即归零回到受限游客态。
5. **构建与 Git 交付**：`npm run build:mp-weixin` 零报错，所有 `.wxml`/`.wxss`/`.json` 校验通过，成功推送到 `kakkioshioffical/tennis-archive` 远端仓库并打上 `v1.0.2` 标签。
