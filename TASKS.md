# 网球档案小程序 v1.0.3.1（输入查询增强 + 高德/腾讯双通道真实 POI）架构设计与任务拆解

> 需求目标：修复输入查询栏搜索体验，接入高德地图 & 腾讯位置服务双通道真实 POI 接口（填入任一 Key 即可全国任意城市实时搜球场），支持输入实时防抖搜索，并补充贵阳等城市真实网球场内置兜底数据，完成后推送至 Git 仓库。

---

## 一、问题根因与架构设计

### 1.1 现状问题
1. 原在线接口使用海外 OpenStreetMap Overpass（`overpass-api.de`），国内网络受限/频繁 502，且几乎不包含国内商业网球馆数据（如贵阳昂湃网球学练馆、CT.Tennis、艾派网球馆等）。
2. 输入框仅在点击「搜索球场」或回车时触发检索，输入过程中不会实时联想过滤，缺少一键清空按钮。
3. 内置城市与球场兜底库仅覆盖 7 个城市，未包含贵阳等城市，用户真实定位在贵阳且未配地图 Key 时查询为空。

### 1.2 核心方案
1. **统一地图配置模块（新增 `src/config/map.js`）**
   - 支持环境变量（`VITE_AMAP_KEY` / `VITE_TENCENT_MAP_KEY`）、文件默认常量、以及本地运行时存储（`TENNIS_MAP_API_KEY_CONFIG`）三种方式提供高德或腾讯地图 Key。
   - 导出 `getMapKeyConfig()`、`saveMapKeyConfig({ amapKey, tencentKey })`、`getActiveMapProvider()`。
2. **双通道国内真实 POI + 逆地理编码 + 增强搜索（`src/utils/location.js`）**
   - 接入高德地图 Web 服务 API（`restapi.amap.com/v3/place/around` + `geocode/regeo`）与腾讯位置服务 API（`apis.map.qq.com/ws/place/v1/search` + `geocoder/v1`）。
   - 任一 Key 有效时，直接按「当前定位坐标 + 输入关键词 + 搜索半径」实时请求国内真实网球场 POI，并通过逆地理编码识别真实所在城市名。
   - 内置 `CITY_CENTERS` 与 `BUILTIN_TENNIS_VENUES` 补充**贵阳**真实网球场数据（含贵阳昂湃网球学练馆、CT.Tennis 网球学练馆、艾派网球馆、经典时代网球场、贵阳片刻(A.M)网球学练馆、智慧龙城网球场、贵州玉田体育运动村、植物园网球场、起凡网球俱乐部、云漫步网球俱乐部(甘平路店)、葳蕤网球场等）。
   - `queryVenuesByLocation` 返回增加 `provider`（`'amap' | 'tencent' | 'builtin'`）和 `hasMapKey` 字段，便于界面提示当前数据源。
3. **输入即搜与快捷 Key 配置（`src/components/VenueMapSheet.vue`）**
   - 搜索框绑定 `@input="handleKeywordInput"`（300ms 防抖自动查询）+ 一键清空按钮，输入即出符合条件的球场。
   - 顶部/操作栏展示当前数据源标识；未配置 Key 时提供轻量折叠面板「配置地图 Key 启用全国实时 POI」，填入高德或腾讯 Key 后立即刷新当前位置真实球场。

---

## 二、任务拆解与验收标准

### Task 1：新增地图 POI 服务配置模块
- **涉及文件**：
  - `src/config/map.js`（新建）
- **导出符号与函数签名**：
  - `export const MAP_KEY_STORAGE_KEY = 'TENNIS_MAP_API_KEY_CONFIG'`
  - `export function getMapKeyConfig(): { amapKey: string, tencentKey: string }`
  - `export function saveMapKeyConfig({ amapKey = '', tencentKey = '' } = {}): { amapKey: string, tencentKey: string }`
  - `export function getActiveMapProvider(): { provider: 'amap' | 'tencent' | 'none', key: string }`
- **验收标准**：
  - 优先读取运行时存储 Key，其次读取 `import.meta.env.VITE_AMAP_KEY` / `VITE_TENCENT_MAP_KEY`；零 DOM 依赖，兼容小程序与 H5。
- **状态**：`[x] 已完成`

### Task 2：升级位置与真实 POI 检索引擎
- **涉及文件**：
  - `src/utils/location.js`
- **新增/更新导出与逻辑**：
  - `CITY_CENTERS` 新增贵阳 `{ name: '贵阳', latitude: 26.5982, longitude: 106.7135 }`；
  - `BUILTIN_TENNIS_VENUES` 新增贵阳 11 家真实网球场数据；
  - 新增内部适配器 `fetchAmapTennisPois`、`reverseGeocodeAmap`、`fetchTencentTennisPois`、`reverseGeocodeTencent`；
  - 升级 `queryVenuesByLocation({ latitude, longitude, keyword, radiusMeters })`：
    - 若 `getActiveMapProvider()` 返回 `amap` 或 `tencent`，调用对应真实 POI 接口（传入实时经纬度、关键词、半径）和逆地理编码，并与本地数据按名称去重合并；
    - 严格保持 `distanceMeters <= radiusMeters` 位置关联与关键词条件过滤；
    - 返回 `{ venues, center, city, radiusMeters, keyword, totalNearbyCount, provider, hasMapKey }`。
- **验收标准**：
  - 搜索 `贵阳` 或坐标位于贵阳时，20km 内可查出贵阳昂湃网球学练馆、CT.Tennis 网球学练馆、艾派网球馆等全部贵阳球场；
  - 在贵阳输入 `昂湃` / `艾派` / `网球场` / `学练馆` 均可准确查出符合条件的球场；
  - 配置高德或腾讯 Key 时自动走真实在线 POI 接口（通过模拟 `uni.request` 单元测试验证解析与拼参正确）。
- **状态**：`[x] 已完成`

### Task 3：升级选场弹窗支持输入实时查询与地图 Key 快捷配置
- **涉及文件**：
  - `src/components/VenueMapSheet.vue`
- **核心改动**：
  - 搜索框支持 `@input="handleKeywordInput"`（300ms 防抖实时查询，组件卸载/关闭时清理定时器）与输入清空按钮 `✕`；
  - 快捷胶囊增加 `'贵阳'`；
  - 状态区显示当前数据源徽标（`高德实时` / `腾讯实时` / `内置球场库`）；
  - 新增轻量折叠配置面板（点击「配置实时地图Key」展开），允许填入高德 Key 或腾讯 Key 并保存，保存后自动重新执行 `fetchVenuesForCurrentState()`；
  - 遵守 WXML 规范（禁止属性嵌套英文双引号、禁止 `*` 选择器）。
- **验收标准**：
  - 在搜索框输入 `贵阳`、`艾派`、`室内` 等关键词后，无需点击搜索按钮，300ms 内自动刷新并展示符合条件的球场列表；
  - 点击清空按钮立即恢复当前位置全部球场；
  - 折叠面板可正常展开/保存 Key 并更新数据源状态。
- **状态**：`[x] 已完成`

### Task 4：单元测试、微信小程序构建校验与浏览器端到端 QA
- **验证项**：
  1. Node 单元测试：覆盖贵阳坐标与关键词查询、高德/腾讯 POI 响应解析（mock `uni.request`）、半径过滤与城市联动；
  2. `npm run build:mp-weixin` + WXML/JSON/WXSS 静态校验；
  3. 浏览器端到端 QA：在搜索栏直接键入 `贵阳`、`艾派`、`室内` 验证输入即搜、清空恢复、范围切换、选场保存及游客拦截不回归。
- **状态**：`[x] 已完成`

### Task 5：Git 提交、更新 `v1.0.3.1` 标签并推送远程仓库
- **执行内容**：
  - 更新 `TASKS.md` 任务状态；
  - 提交代码并推送至 `origin main` 及 `v1.0.3.1` 标签，同步更新发布包与关联目录。
- **状态**：`[x] 已完成`
