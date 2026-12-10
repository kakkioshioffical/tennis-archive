# 网球档案小程序 v1.0.3.1 架构设计与任务拆解

> 需求目标：新建 `1.0.3.1` 版本，将可选的网球场与当前位置严格关联，按位置范围与检索条件查询出符合条件的球场供选择，完成后推送至 Git 仓库（含 `v1.0.3.1` 标签）。

---

## 一、架构设计

### 1.1 问题根因（v1.0.3 现状）
- `src/utils/location.js` 中 `searchTennisVenues` 仅把 `radiusMeters` 透传给在线 Overpass 接口，未对合并后的候选列表按距离做范围过滤，导致默认定位杭州时，列表仍出现 141km（上海）、1132km（北京）等远距离球场。
- `src/components/VenueMapSheet.vue` 缺少距离范围筛选条件、当前位置城市标识与空结果扩大范围引导。

### 1.2 v1.0.3.1 核心方案
1. **位置中心与城市识别（`src/utils/location.js`）**
   - 建立 `CITY_CENTERS` 城市中心坐标表与 `RADIUS_OPTIONS`（3km / 5km / 10km / 20km / 50km）。
   - 提供 `resolveNearestCity(latitude, longitude, maxDistanceMeters = 80000)`，根据当前坐标推导所属城市。
   - 提供 `resolveCityByKeyword(keyword)`，识别用户输入的城市关键词并支持自动切换定位中心。
   - 新增结构化查询函数 `queryVenuesByLocation({ latitude, longitude, keyword, radiusMeters })`：
     - 若关键词命中目标城市，则以该城市中心作为本次查询位置；
     - 合并在线 POI 与内置网球场库，统一计算距当前中心点的 `distanceMeters`；
     - **严格执行位置关联过滤**：仅保留 `distanceMeters <= radiusMeters` 的球场；
     - 在位置过滤后的集合内，再按非城市、非泛词的关键词匹配 `name / address / city`；
     - 返回 `{ venues, center, city, radiusMeters, keyword, totalNearbyCount }`。
   - 保留 `searchTennisVenues(...)` 导出并复用 `queryVenuesByLocation` 返回 `venues` 数组，保持向后兼容。

2. **位置联动选场交互（`src/components/VenueMapSheet.vue`）**
   - 顶部状态条明确展示当前关联位置、范围与命中数量（如 `当前位置：杭州 · 20km 内 5 家球场`）。
   - 新增距离条件胶囊（`3km` / `5km` / `10km` / `20km` / `50km`，默认 `20km`），点击即时重新查询。
   - 快捷关键词支持两类交互：特征筛选（`附近全部`、`奥体`、`室内`、`体育公园`）与城市定位切换（`杭州`、`北京`、`上海`、`深圳`）。
   - 地图标记（微信小程序 `<map>` 与 H5 雷达图）仅渲染符合当前位置与条件的球场；若当前范围内 0 命中，展示空状态并提供「扩大至 50km」一键扩展按钮。
   - 保留自定义输入名称与历史常用球场兜底，且不破坏 v1.0.2 游客权限拦截逻辑。

3. **版本号同步**
   - `src/manifest.json`：`versionName: "1.0.3.1"`、`versionCode: "1031"`
   - `src/utils/store.js`：`APP_VERSION = '1.0.3.1'`
   - `package.json`：`version: "1.0.3-1"`（兼容 npm semver 校验）

---

## 二、任务拆解与验收标准

### Task 1：升级版本号至 v1.0.3.1
- **涉及文件**：
  - `package.json`
  - `src/manifest.json`
  - `src/utils/store.js`
- **修改内容**：
  - `package.json` 的 `version` 更新为 `"1.0.3-1"`
  - `src/manifest.json` 的 `versionName` 更新为 `"1.0.3.1"`、`versionCode` 更新为 `"1031"`
  - `src/utils/store.js` 的 `APP_VERSION` 更新为 `'1.0.3.1'`
- **验收标准**：
  - 三个文件版本号准确更新，`manifest.json` 与 `package.json` 均为合法 JSON。
- **状态**：`[x] 已完成`

### Task 2：实现位置关联与条件查询引擎
- **涉及文件**：
  - `src/utils/location.js`
- **新增/更新导出符号与函数签名**：
  - `export const CITY_CENTERS`: `Array<{ name: string, latitude: number, longitude: number }>`
  - `export const RADIUS_OPTIONS`: `Array<{ label: string, meters: number }>`（3km / 5km / 10km / 20km / 50km）
  - `export function resolveNearestCity(latitude, longitude, maxDistanceMeters = 80000): string`
  - `export function resolveCityByKeyword(keyword): { name: string, latitude: number, longitude: number } | null`
  - `export async function queryVenuesByLocation({ latitude = DEFAULT_COORDS.latitude, longitude = DEFAULT_COORDS.longitude, keyword = '', radiusMeters = 20000 } = {}): Promise<{ venues: Array<object>, center: { latitude: number, longitude: number }, city: string, radiusMeters: number, keyword: string, totalNearbyCount: number }>`
  - `export async function searchTennisVenues(options): Promise<Array<object>>`（内部调用 `queryVenuesByLocation(options)` 并返回 `result.venues`）
- **验收标准**：
  - 默认杭州坐标 + 20km 半径，返回结果全部满足 `distanceMeters <= 20000`，不包含上海/北京/深圳等跨城远距离球场。
  - 半径切换为 3km 时，仅返回 3km 内球场（如杭州奥体中心网球馆、滨江体育公园网球场）。
  - 输入/传入城市名（如 `'北京'`）时，`center` 自动切换至北京，`city === '北京'`，且 `venues` 仅包含北京 20km 内球场。
  - 输入关键词 `'室内'` + 杭州 20km，仅返回杭州 20km 内名称/地址包含“室内”的球场。
- **状态**：`[x] 已完成`

### Task 3：升级地图选场弹窗为位置联动条件筛选
- **涉及文件**：
  - `src/components/VenueMapSheet.vue`
- **核心改动**：
  - 引入 `RADIUS_OPTIONS`、`queryVenuesByLocation`、`resolveNearestCity`。
  - 新增响应式状态：`selectedRadius`（默认 `20000`）、`activeCity`（默认 `'杭州'`）、`totalNearbyCount`。
  - 新增方法：
    - `fetchVenuesForCurrentState(presetKw)`：统一调用 `queryVenuesByLocation`，同步更新 `centerLat / centerLng / activeCity / venues / totalNearbyCount / activeVenueId / statusMsg`。
    - `handleSelectRadius(meters)`：切换距离范围并重新查询。
    - `handleExpandRadius()`：空结果时一键扩大至 `50000`（50km）并重新查询。
  - 模板新增：
    - 位置与命中摘要文案（展示当前城市 + 范围 + 符合条件球场数）；
    - 距离范围筛选胶囊行（`3km` / `5km` / `10km` / `20km` / `50km`）；
    - 空状态增加「扩大至 50km」操作按钮；
    - 快捷关键词调整为 `['附近全部', '奥体', '室内', '体育公园', '杭州', '北京', '上海', '深圳']`。
  - 遵守 WXML 约束：模板属性禁止嵌套英文双引号，样式禁止通配符 `*`。
- **验收标准**：
  - 打开选场弹窗后，默认只显示当前定位（杭州）20km 内的网球场，无跨城远距离球场混入。
  - 切换 `3km / 5km / 20km / 50km` 时，列表数量和地图标记同步变化。
  - 点击「北京」或搜索「北京」，中心坐标和当前城市切换为北京，列表只显示北京范围内球场。
  - 输入不存在关键词或极小范围无匹配时，展示空状态与「扩大至 50km」按钮。
  - 选中球场后正常回填至记录表单并可保存，详情页可正常展示地点与地址。
- **状态**：`[x] 已完成`

### Task 4：构建校验、单元测试与浏览器端到端 QA 验收
- **验证项**：
  1. 执行 `npm run build:mp-weixin`，运行 WXML / JSON / WXSS 静态校验脚本确保零语法错误。
  2. 运行 Node 校验脚本验证 `location.js` 的位置半径过滤、城市切换、关键词过滤逻辑。
  3. 通过浏览器 QA 代理在 H5 预览页完整验证：
     - 游客模式下点击地点仍拦截跳转登录（不回归 v1.0.2）；
     - 登录后打开选场弹窗，默认仅展示当前位置（杭州）20km 内球场（无 141km/1132km）；
     - 切换 `3km` 范围，列表收敛；
     - 切换/搜索「北京」，中心与列表切换为北京球场；
     - 选用球场并保存记录，验证首页/详情正常展示。
- **状态**：`[x] 已完成`

### Task 5：Git 提交、打标签并推送至远程仓库
- **执行内容**：
  - 更新 `TASKS.md` 全部任务状态为已完成；
  - `git add` & `git commit -m "feat(v1.0.3.1): associate selectable tennis venues with location and radius/keyword filters"`；
  - `git tag v1.0.3.1`；
  - `git push origin main --tags`，同步更新本地发布包与关联目录。
- **状态**：`[x] 已完成`
