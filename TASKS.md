# 网球档案 v1.0.3 架构设计与任务拆解（TASKS.md）

## 1. 需求目标与技术架构设计

### 1.1 版本核心目标（v1.0.3）
1. **新建 `1.0.3` 版本**：同步升级 `package.json`、`src/manifest.json`（`versionName: "1.0.3"`, `versionCode: "103"`）及 `src/utils/store.js`（`APP_VERSION = '1.0.3'`）。
2. **微信小程序定位与地图权限合规接入**：
   - 在 `src/manifest.json` 的 `mp-weixin` 配置中声明 `permission["scope.userLocation"]` 与 `requiredPrivateInfos: ["getLocation", "chooseLocation"]`，确保编译生成的 `app.json` 具备合法调用 `uni.getLocation`、原生 `<map>` 组件及 `uni.chooseLocation` 微信原生地图选点的权限。
3. **实时定位 + 抓取「网球场」关键词候选列表（双引擎弹性检索）**：
   - 新增地理位置与网球场检索服务 `src/utils/location.js`：
     - **定位能力**：调用 `uni.getLocation({ type: 'gcj02' })` 获取用户当前经纬度（若用户未授权定位或处于无 GPS 桌面环境，平滑回退至默认城市中心坐标并给出状态提示）；
     - **「网球场」关键词 POI 抓取能力**：基于当前经纬度与用户输入的附加关键词（默认自动抓取 `网球场` / `sport=tennis`），通过公开地理 POI 检索接口（OpenStreetMap Overpass / Nominatim）在线抓取周边真实网球场名称、地址与经纬度，并结合内置全国主流城市真实网球场坐标库进行去重合并与离线兜底，按 Haversine 球面距离由近到远排序（如 `320m`、`1.4km`）供用户一键点选。
4. **交互式地图可视化与微信原生地图选点**：
   - 新增组件 `src/components/VenueMapSheet.vue` 替换记录页原有纯文本地点输入框：
     - **小程序端（`#ifdef MP-WEIXIN`）**：内嵌原生 `<map>` 组件（`show-location` + 周边网球场 `markers` 气泡点位，点击地图点位直接选中对应网球场），并提供 **「打开微信地图选点」** 按钮（调用 `uni.chooseLocation` 直接唤起微信内置腾讯地图搜索选择任意网球场）；
     - **H5 预览端（`#ifndef MP-WEIXIN`）**：内嵌交互式球场相对坐标雷达地图（无需第三方付费地图 SDK Key，即可可视化周边网球场方位点位并支持点击图钉选场）；
     - **选场列表与自定义兜底**：支持输入关键词（如 `奥体`、`室内`、`网球中心`）实时抓取/过滤网球场列表，保留历史常用球场快捷标签与手动输入确认能力。
5. **场次记录坐标持久化与地图查看**：
   - 在场次对象中扩展可选字段 `venueAddress`、`venueLat`、`venueLng`（完全向后兼容历史记录）；
   - 在场次详情弹窗 `src/components/SessionDetailSheet.vue` 中展示球场详细地址，带坐标的记录支持点击调用 `uni.openLocation` 打开地图查看位置。
6. **保留 v1.0.2 游客权限约束**：游客在记录页点击「地点」依然由 `requireAuth()` 拦截跳转 `/pages/login/index` 登录页。

---

## 2. 涉及文件路径与核心函数签名

### 2.1 版本与微信小程序定位权限配置
- **文件路径**：
  - `package.json`（`"version": "1.0.3"`）
  - `src/manifest.json`（`"versionName": "1.0.3"`, `"versionCode": "103"`，新增 `mp-weixin.permission` 与 `mp-weixin.requiredPrivateInfos`）
  - `src/utils/store.js`（`APP_VERSION = '1.0.3'`）

### 2.2 定位与网球场 POI 抓取服务（新增）
- **文件路径**：`src/utils/location.js`
- **核心常量与函数签名**：
  ```javascript
  // 默认回退中心坐标（杭州奥体中心网球馆 GCJ-02 坐标）
  export const DEFAULT_COORDS = { latitude: 30.2302, longitude: 120.2289, city: '杭州' }

  // 计算两点经纬度之间的球面距离（单位：米，Haversine 公式）
  export function calculateDistanceMeters(lat1: number, lng1: number, lat2: number, lng2: number) -> number

  // 格式化距离展示：小于 1000m 返回 '350m'，大于等于 1000m 返回 '1.4km'
  export function formatDistance(meters: number) -> string

  // 获取用户当前定位坐标：封装 uni.getLocation({ type: 'gcj02' })，返回 { latitude, longitude, isFallback: boolean, message: string }
  export function getUserLocation() -> Promise<{ latitude: number, longitude: number, isFallback: boolean, message: string }>

  // 围绕指定经纬度抓取并检索「网球场」关键词 POI 列表：
  // 在线请求公开地理 POI 接口抓取网球场数据（含超时控制），并与内置真实网球场地理库合并去重、计算距离后按距离升序返回
  // 返回项结构：{ id, name, address, latitude, longitude, distanceMeters, distanceText, source }
  export async function searchTennisVenues(options?: {
    latitude?: number,
    longitude?: number,
    keyword?: string,
    radiusMeters?: number
  }) -> Promise<Array<Object>>
  ```

### 2.3 地图定位与网球场选择弹窗组件（新增）
- **文件路径**：`src/components/VenueMapSheet.vue`
- **Props / Emits / 核心方法签名**：
  - `props`: `{ visible: Boolean, currentVenue: String, historyVenues: Array }`
  - `emits`: `['close', 'select']`（`select` 事件载荷：`{ name: string, address?: string, latitude?: number, longitude?: number }`）
  - 核心方法：
    ```javascript
    async function initLocationAndFetch() -> Promise<void> // 自动定位并抓取周边「网球场」列表与地图 markers
    async function handleKeywordSearch() -> Promise<void>  // 按用户输入的网球场关键词重新抓取/过滤候选球场
    function handleMarkerTap(e: Object) -> void            // 点击地图图钉高亮并预览对应网球场
    function handleOpenNativeMap() -> void                 // 调用 uni.chooseLocation 打开微信原生地图选点
    function handlePickVenue(poi: Object) -> void          // 选中候选网球场并 emit('select', poi)
    function handleConfirmCustom() -> void                 // 手动输入球场名称兜底确认
    ```

### 2.4 记录页与详情弹窗接入（改造）
- **文件路径**：
  - `src/pages/record/index.vue`
  - `src/components/SessionDetailSheet.vue`
- **核心改动签名**：
  - `record/index.vue`：
    - `form` 扩展字段 `venueAddress: ''`、`venueLat: null`、`venueLng: null`（在编辑加载、`reuseLastSession`、`resetForm`、`handleSave` 中同步维护）；
    - 新增 `onSelectVenueFromMap(poi)` 接收 `<VenueMapSheet>` 选中的球场名称与经纬度；
  - `SessionDetailSheet.vue`：
    - 展示 `session.venueAddress` 副标题；若存在有效 `venueLat` / `venueLng`，提供「地图 ›」点击触发 `openVenueInMap()`（小程序端调用 `uni.openLocation`）。

---

## 3. 原子任务拆解（严格每次派发 1 个 Aider 子任务）

- **Task 1 [已完成 & QA 通过]**：升级 `package.json`、`src/manifest.json` 至 `1.0.3`（`versionCode: "103"`），并在 `src/manifest.json` 的 `mp-weixin` 节点写入 `permission.scope.userLocation` 与 `requiredPrivateInfos: ["getLocation", "chooseLocation"]`。
- **Task 2 [已完成 & QA 通过]**：更新 `src/utils/store.js` 中的 `APP_VERSION` 为 `'1.0.3'`。
- **Task 3 [已完成 & QA 通过]**：新建 `src/utils/location.js`，实现定位封装 `getUserLocation`、距离计算 `calculateDistanceMeters` / `formatDistance`，以及在线抓取 + 离线坐标库融合的 `searchTennisVenues` 网球场关键词检索服务。
- **Task 4 [已完成 & QA 通过]**：新建 `src/components/VenueMapSheet.vue`（含 QA 代码审查打回修复字段对齐与清理重复模板块），实现小程序原生 `<map>` / H5 交互坐标图、重新定位、微信原生地图选点 `uni.chooseLocation`、「网球场」关键词搜索抓取与按距离排序的候选球场列表。
- **Task 5 [已完成 & QA 通过]**：改造 `src/pages/record/index.vue` 与 `src/components/SessionDetailSheet.vue`，挂载 `<VenueMapSheet>`、持久化球场地址与经纬度，并支持在场次详情中查看球场位置。
- **Task 6 [已完成 & QA 通过]**：执行 `npm run build:mp-weixin` 校验 `dist/build/mp-weixin/app.json` 权限字段及全部 14 个 `.wxml`/`.wxss`/`.json` 语法；在浏览器进行端到端验收（游客拦截、登录后打开地点自动定位抓取网球场列表与地图点位、关键词搜索筛选、选场保存及详情展示）；提交并打 `v1.0.3` Tag 推送至 GitHub。

---

## 4. QA 验收标准（Acceptance Criteria）

1. **版本与小程序权限合规**：
   - 全项目版本号更新为 `1.0.3`；
   - 编译产物 `dist/build/mp-weixin/app.json` 包含 `permission.scope.userLocation` 和 `requiredPrivateInfos: ["getLocation", "chooseLocation"]`。
2. **定位与「网球场」关键词抓取可用**：
   - 已登录用户在「记录」页点击「地点」，自动触发定位并抓取展示附近带「网球场/网球中心/网球馆」的候选球场列表，每项包含球场名、地址与距离标签（如 `km` / `m`）；
   - 输入关键词（如 `奥体`、`滨江`、`国家网球` 等）点击搜索可精准抓取并过滤匹配的网球场。
3. **地图可视化与选点回填**：
   - 地点弹窗顶部正常渲染地图视图与网球场位置标记点，点击地图标记点或列表项均可回填至记录页「地点」字段；
   - 小程序端额外提供「微信地图选点」入口调用 `uni.chooseLocation`；
   - 保存记录后，场次详情弹窗正确显示所选网球场名称与地址信息。
4. **游客权限不退化**：未登录游客在记录页点击「地点」仍被 `requireAuth()` 拦截并跳转至 `/pages/login/index`。
5. **构建与 Git 交付**：`npm run build:mp-weixin` 零报错，全量 `.wxml`/`.wxss`/`.json` 语法校验通过，成功推送至 `kakkioshioffical/tennis-archive` 并打上 `v1.0.3` 标签。
