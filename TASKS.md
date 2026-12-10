# 网球档案 v1.0.1 架构设计与任务拆解（TASKS.md）

## 1. 需求概述与问题根因分析

### 1.1 版本目标（v1.0.1）
1. **新建 `1.0.1` 版本**：统一升级项目配置、小程序清单及应用内关于信息至 `v1.0.1`（`versionCode: 101`）。
2. **接入微信登录**：在微信小程序端基于 `uni.login({ provider: 'weixin' })` + 微信官方推荐的「头像昵称填写能力」（`button[open-type="chooseAvatar"]` + `input[type="nickname"]`）完成微信身份登录，同时在 H5 预览端提供兼容登录调试体验，支持退出登录与多账号切换。
3. **隔离用户数据**：将原本全局共享的单一存储键拆分为按用户 `uid` 独立命名空间的隔离存储（`TENNIS_ARCHIVE_USER_<uid>`）：
   - 未登录状态（`uid = 'guest'`）：使用游客演示空间，供未登录浏览体验；
   - 微信登录用户（`uid = 'wx_<hash>'`）：每个微信用户拥有独立物理隔离的 `profile`、`categories`、`rackets`、`sessions` 存储桶；新账号首次登录默认初始化为**空白个人网球档案（0 场记录）**，不同账号增删记录、装备、备份互不串号。
4. **修复「记录支出时填写金额错位」Bug**：
   - **根因定位**：`src/pages/record/index.vue` 的「记录支出」底部弹窗 `.ta-sheet` 带有 `transform: translateY(...)` 上滑入场动画，内部同时使用了 `<input type="digit" focus />`。在微信小程序真机与模拟器中，`transform` 容器内的原生 `<input>` 在动画尚未结束及软键盘顶起（`adjust-position`）瞬间计算原生输入框坐标，导致输入文字/光标漂浮错位；且 `.amt-input` 未设置匹配的 `line-height` 与 `min-height`，与左侧 `¥` 符号基线不一致。
   - **架构修复方案**：移除该底部弹窗内的原生 `<input type="digit" focus />`，改为**纯视图等高基线对齐金额显示栏 + 内置九宫格数字输入键盘（`0-9`、`.`、退格 `⌫`、`清零`）+ 快捷金额胶囊**。彻底消除原生输入框在动画/键盘弹起时的层级与坐标错位问题，实现 0 延迟点击输入。

---

## 2. 模块架构、文件路径与核心函数签名

### 2.1 版本清单文件
- **文件路径**：
  - `package.json`
  - `src/manifest.json`
- **变更定义**：
  - `package.json` → `"version": "1.0.1"`
  - `src/manifest.json` → `"versionName": "1.0.1"`, `"versionCode": "101"`

### 2.2 微信认证与会话模块（新增）
- **文件路径**：`src/utils/auth.js`
- **存储键**：`TENNIS_ARCHIVE_AUTH_V1`（保存 `currentUid` 与本机已授权账号索引 `accounts`）
- **数据结构与函数签名**：
  ```javascript
  // 响应式认证状态：{ isLoggedIn: boolean, currentUid: string, user: { uid, nickname, avatarUrl, wxCodeLast, lastLoginAt } | null, accounts: Array }
  export const authState = reactive(...)

  // 调用 uni.login({ provider: 'weixin' }) 获取微信登录凭证 code（H5 端优雅降级返回模拟凭证）
  export function requestWeChatCode() -> Promise<string>

  // 根据昵称（或指定 uid）生成确定性隔离用户 ID，避免同一用户重复登录产生碎片账号
  export function deriveWeChatUid(nickname: string) -> string

  // 执行微信登录：完成凭证校验、写入/更新账号索引并切换当前活跃 currentUid
  export async function loginWithWeChat(payload: { nickname: string, avatarUrl?: string, uid?: string }) -> Promise<{ uid: string, nickname: string, avatarUrl: string, isNewUser: boolean }>

  // 在已登录过的多个本地微信账号之间快速切换
  export function switchWeChatAccount(uid: string) -> boolean

  // 退出当前微信登录，切回游客模式（uid = 'guest'）
  export function logoutWeChat() -> void
  ```

### 2.3 用户级数据隔离存储引擎（改造）
- **文件路径**：`src/utils/store.js`
- **核心常量与函数签名**：
  ```javascript
  export const APP_VERSION = '1.0.1'

  // 根据 uid 返回物理隔离的本地存储 Key，例如 'TENNIS_ARCHIVE_USER_guest' 或 'TENNIS_ARCHIVE_USER_wx_a1b2c3'
  export function getStorageKeyForUser(uid: string) -> string

  // 创建初始状态：guest 模式加载演示样本数据；已登录真实用户（withSeed = false）初始化为 0 场空白个人档案并同步微信昵称与头像
  export function createDefaultState(options?: { withSeed?: boolean, nickname?: string, avatarUrl?: string }) -> Object

  // 当微信登录、切换账号或退出登录时调用：将响应式 store 热切换到目标 uid 的隔离存储数据（无跨账号残留）
  export function reloadStoreForUser(uid: string, userMeta?: { nickname?: string, avatarUrl?: string }) -> void

  // 可选辅助：将旧版 v1.0.0 单一存储或游客数据一键导入当前登录账号（仅在用户主动触发时执行）
  export function migrateLegacyDataToCurrentUser() -> number
  ```

### 2.4 微信登录授权弹窗组件（新增）
- **文件路径**：`src/components/WeChatLoginSheet.vue`
- **组件 Props / Emits / 核心方法**：
  - `props`: `{ visible: Boolean }`
  - `emits`: `['close', 'success']`
  - `onChooseAvatar(e)`: 接收微信小程序 `button[open-type="chooseAvatar"]` 返回的微信头像临时/本地路径
  - `onNicknameBlur(e)`: 兼容接收微信小程序 `input[type="nickname"]` 自动填充的微信昵称
  - `handleWeChatLogin()`: 调用 `loginWithWeChat` + `reloadStoreForUser`，完成登录与数据空间切换
  - `handleQuickSwitch(account)`: 一键切换到本机已登录过的其他微信账号（方便验证多用户数据隔离）

### 2.5 个人中心页登录与版本信息接入（改造）
- **文件路径**：`src/pages/profile/index.vue`
- **核心交互与方法签名**：
  - 顶部头像区：未登录显示 **「点击微信登录」** 徽章，点击打开 `<WeChatLoginSheet>`；已登录展示微信头像、微信昵称及 **「微信已登录」** 状态标签。
  - 「设置」弹窗与「更多」卡片：展示 **`网球档案 v1.0.1`**、当前数据空间标识（`游客演示空间` / `独立加密空间: <nickname>`），以及 **「切换账号 / 退出微信登录」** 按钮（`handleLogout()`）。

### 2.6 记录页支出金额错位修复（改造）
- **文件路径**：`src/pages/record/index.vue`
- **核心改动与函数签名**：
  - 移除「记录支出」弹窗内的 `<input v-model="amountDraft" type="digit" ... focus />`。
  - 替换为 `.amt-display-bar`（纯 `<view>` + `<text>` Flex 居中对齐展示 `¥`、金额数字与闪烁光标指示条）+ `.num-keypad`（内置 `1-9`、`.`、`0`、`⌫` 数字键盘与 `清零` 按钮），保留原有快捷金额胶囊。
  - 新增键盘输入处理函数：
    ```javascript
    // 处理内置数字键盘按键：支持 '0'-'9'、'.'（最多保留 2 位小数，上限 999999）、'del' 退格、'clear' 清零
    function onKeypadPress(key: string) -> void
    ```

---

## 3. 任务拆解（严格每次派发 1 个 Aider 子任务）

- **Task 1 [已完成 & QA 通过]**：升级 `package.json` 与 `src/manifest.json` 版本号至 `1.0.1`（`versionCode: "101"`）。
- **Task 2 [已完成 & QA 通过]**：通过 Aider 创建 `src/utils/auth.js`，实现微信登录 `uni.login` 凭证获取、确定性 `uid` 派生、账号注册表持久化、账号切换与退出登录。
- **Task 3 [已完成 & QA 通过]**：通过 Aider 改造 `src/utils/store.js`，实现按 `uid` 隔离读写 `TENNIS_ARCHIVE_USER_<uid>`、新微信用户默认空白档案初始化、`reloadStoreForUser` 响应式热切换，以及 `APP_VERSION = '1.0.1'`。
- **Task 4 [已完成 & QA 通过]**：通过 Aider 创建 `src/components/WeChatLoginSheet.vue`（含 QA 打回重修 `authState.user` 读取与 `.ta-mask` 层级），实现微信小程序原生头像昵称授权登录弹窗、H5 兼容登录与多账号快捷切换列表。
- **Task 5 [已完成 & QA 通过]**：通过 Aider 改造 `src/pages/profile/index.vue`（含 QA 打回重修退出确认框层级），接入 `<WeChatLoginSheet>`、微信头像展示、登录/切号/退出登录交互及 `v1.0.1` 版本状态展示。
- **Task 6 [已完成 & QA 通过]**：通过 Aider 改造 `src/pages/record/index.vue`，移除支出弹窗内导致错位的原生 `<input type="digit" focus>`，实现基线严格对齐（实测垂直中心偏差 `0 px`）的金额显示栏与 `onKeypadPress` 内置数字键盘。
- **Task 7 [已完成 & QA 通过]**：执行 `npm run build:mp-weixin`、全量 12 个 WXML/WXSS/JSON 静态语法扫描及 H5 浏览器端到端多账号隔离与记账回归验收。

---

## 4. QA 验收标准（Acceptance Criteria）

1. **版本一致性**：`package.json`、`src/manifest.json`、备份导出 JSON `version` 字段及「我的 → 设置」页面均准确显示 `1.0.1`。
2. **微信登录可用性**：
   - 未登录状态下在「我的」页点击登录可弹出微信授权登录面板；
   - 小程序端支持 `chooseAvatar` 与 `type="nickname"` 并调用 `uni.login`，H5 端可直接输入微信昵称完成登录；
   - 登录后头像与昵称实时更新，支持随时退出登录或切换其他账号。
3. **多用户数据严格隔离**：
   - 未登录游客模式下显示默认 93 场演示数据；
   - 登录新微信账号 `用户A` 后，数据空间自动切换为 `0 场 / 0 小时 / ¥0` 的全新个人档案；
   - 在 `用户A` 下新增 1 场网球记录（如花费 `¥260`），再登录新微信账号 `用户B`，`用户B` 仍为 `0 场`，看不到 `用户A` 的任何记录；
   - 切回 `用户A` 时，刚才记录的 `¥260` 场次完好保留；退出登录回到游客模式时，93 场演示数据完好无损。
4. **支出金额零错位**：
   - 在「记录」页点击任意本场支出分类（如「场地」），弹出的金额面板中 `¥` 符号、金额数字与清零按钮在同一水平中线严格对齐，无任何文字偏移、悬浮或软键盘顶飞现象；
   - 内置数字键盘（含数字、小数点、退格、清零）与快捷金额胶囊均可准确修改金额并同步更新「本场合计」。
5. **编译零报错**：`npm run build:mp-weixin` 编译退出码为 `0`，所有生成的 `.wxml`、`.wxss`、`.json` 通过语法校验，可直接导入微信开发者工具运行。
