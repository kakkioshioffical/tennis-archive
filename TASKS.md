# 网球档案小程序 v1.0.4（接入 10 大品牌 334 款球拍完整数据集）架构设计与任务拆解

> 需求目标：将球拍库数据源全面替换为上传的 `网球拍参数与实物图_10大品牌.xlsx`（10 大品牌共 **334 款** 官方/实测参数球拍与高清实物图），在「我的球拍」与「选择球拍」页完整展示图片与全部专业数据，完成后推送至 Git 仓库。

---

## 一、架构设计与关键决策

### 1.1 数据规模与微信小程序 2MB 主包体积控制
- Excel `全部球拍` 工作表共包含 **334 款** 球拍，覆盖 10 大品牌：
  - Head (63)、Wilson (58)、Babolat (35)、Prince (35)、Yonex (33)、Dunlop (28)、Volkl (24)、Tecnifibre (22)、Solinco (21)、ProKennex (15)。
- **图片加载策略（解决 2MB 主包限制）**：
  - 334 张本地图片约 4MB，会超出微信小程序主包 2MB 上限；
  - Excel 每条记录均自带官方 HTTPS 高清主图（`https://img.tennis-warehouse.com/watermark/rs.php?path=<CODE>-1.jpg&nw=...`），小程序 `<image>` 组件可直接加载 HTTPS 外链且无需配置 `downloadFile` 域名；
  - 列表页使用轻量 300px 缩略图（`&nw=300`），详情弹窗使用 600px 高清图（`&nw=600`），同时保留 SVG 拍图作为 `@error` 加载失败兜底；
  - 清理此前 42 张本地占位图（`src/static/rackets/`），确保小程序主包体积远低于 2MB。

### 1.2 完整字段映射（Excel → `RACKET_CATALOG`）
每条球拍对象保留原有兼容字段并补全 Excel 新增字段：
- `id`: 由图片代码小写生成（唯一，如 `wb9816` / `brnp15`）
- `brand`: 品牌（`Wilson` 等 10 大品牌）
- `model`: 纯型号名（如 `Blade 98 16x19 v9`）
- `year`: 年份（如 `2024` / `2026`）
- `name`: 展示全称（如 `Wilson Blade 98 16x19 v9 (2024)`）
- `image`: 列表高清图 HTTPS URL（`&nw=300`）
- `imageHd`: 详情高清图 HTTPS URL（`&nw=600`）
- `headSize`: 拍面（如 `98 sq.in / 632 cm²`）
- `length`: 长度（如 `27 in / 68.58 cm`）
- `weight`: 穿线重量（如 `323g / 11.4 oz`）
- `balance`: 平衡点（如 `4 HL / 33.02 cm`）
- `swingweight`: 挥重 RDC（如 `324`）
- `stiffness`: 硬度 RA（如 `62`）
- `beamWidth`: 拍框宽度与拍头/拍喉（如 `21mm (21 / 21)`）
- `stringPattern`: 线床（如 `16x19`）
- `recommendedTension`: 推荐磅数（如 `50-60 lbs`）
- `composition`: 材质（如 `Basalt/Braided Graphite`）
- `powerLevel`: 力量级别（如 `Low-Medium`）
- `weightLevel`: 重量级别（`轻量` / `中等` / `偏重` / `重`）
- `headSizeLevel`: 拍面级别（`小拍面` / `常规` / `大拍面`）
- `priceUsd`: 参考价 USD（如 `269`）
- `theme`: 兜底配色主题

### 1.3 性能与交互优化
- **分页懒加载**：`picker.vue` 面对 334 款球拍采用分批渲染（默认展示前 30 款，滚动到底部 `@scrolltolower` 或点击「加载更多」每次追加 30 款），保持小程序与 H5 丝滑滚动。
- **筛选增强**：支持「品牌胶囊 + 关键词实时搜索 + 重量级别筛选（全部/轻量/中等/偏重/重）」，可快速定位目标球拍。

---

## 二、任务拆解与验收标准

### Task 1：从 Excel 生成 334 款完整球拍数据模块并清理旧本地大图
- **涉及文件**：
  - `src/data/racketsData.json`（由 Excel 精准解析生成，334 条完整数据，避免手工转抄误差）
  - `src/data/racketsCatalog.js`（重构为导入 `racketsData.json` 并提供查询与图片辅助函数）
  - 删除 `src/static/rackets/*.jpg`（释放主包 524KB 空间）
- **导出符号与函数签名（`src/data/racketsCatalog.js`）**：
  - `export const RACKET_BRANDS`: `string[]`（`全部` + 10 大品牌）
  - `export const WEIGHT_LEVELS`: `string[]`（`['全部', '轻量', '中等', '偏重', '重']`）
  - `export const RACKET_CATALOG`: `Array<RacketCatalogItem>`（共 334 条）
  - `export function getRacketByCatalogId(catalogId): RacketCatalogItem | null`
  - `export function searchRacketCatalog({ brand = '全部', weightLevel = '全部', keyword = '' } = {}): Array<RacketCatalogItem>`
  - `export function getRacketImage(racket, hd = false): string`
- **验收标准**：
  - `RACKET_CATALOG.length === 334`，10 大品牌数量与 Excel 完全一致；
  - 所有 334 条均含有效 `https://` 图片地址与核心参数，无 `undefined` / `NaN` / 浮点尾数脏数据（如 `9.800000000000001` 自动格式化为 `9.8`）。
- **状态**：`[x] 已完成`

### Task 2：升级「选择球拍」页面支持 334 款分页展示与完整新增参数
- **涉及文件**：
  - `src/pages/equipment/picker.vue`
- **核心改动**：
  - 引入 `WEIGHT_LEVELS` 与更新后的 `searchRacketCatalog`、`getRacketImage`；
  - 增加重量级别快捷筛选行（`全部 / 轻量 / 中等 / 偏重 / 重`）；
  - 分页渲染（`pageSize = 30`，`@scrolltolower="loadMore"` + 底部「加载更多 / 已显示全部」提示）；
  - 列表卡片与详情确认弹窗完整展示 Excel 全部字段（含新增的年份、推荐磅数、重量级别、拍面级别、参考价 USD、平衡点 cm），详情弹窗加载高清 `imageHd`，并为图片绑定 `@error` 回退 SVG 兜底；
  - 添加球拍时将完整字段（含 `year / recommendedTension / weightLevel / headSizeLevel / priceUsd / imageHd`）写入 `store.rackets`。
- **验收标准**：
  - 打开选择页默认提示 `共找到 334 款球拍`，滚动到底部自动加载更多无卡顿；
  - 品牌、重量级别、关键词组合筛选准确；
  - 详情弹窗展示完整参数与高清图，确认添加后正确写入「我的球拍」。
- **状态**：`[x] 已完成`

### Task 3：同步更新 `store.js` 与 `equipment/index.vue` 展示新增参数与图片兜底
- **涉及文件**：
  - `src/utils/store.js`
  - `src/pages/equipment/index.vue`
- **核心改动**：
  - `store.js`：`buildDefaultRacket` 同步映射新字段（`year / imageHd / recommendedTension / weightLevel / headSizeLevel / priceUsd`），并验证默认示例球拍 ID 在 334 款新目录中命中；
  - `equipment/index.vue`：我的球拍卡片补充展示推荐磅数、重量级别/拍面级别等字段，编辑保存时完整保留所有新字段。
- **验收标准**：
  - 「我的装备」页正常展示新数据集球拍图片与完整参数，编辑已有球拍不丢失字段。
- **状态**：`[x] 已完成`

### Task 4：单元测试、微信小程序构建与主包体积检查、浏览器端到端 QA
- **验证项**：
  1. Node 单元测试验证 334 条数据完整性、10 品牌数量分布、组合筛选与浮点格式清洗；
  2. `npm run build:mp-weixin` + 静态校验 + 确认 `dist/build/mp-weixin` 总体积远小于 2MB；
  3. 浏览器端到端 QA：验证 334 款球拍展示、品牌/重量级别/关键词筛选、滚动加载更多、详情高清图与完整参数展示、添加到我的装备并在装备页与记录页正常展示。
- **状态**：`[x] 已完成`

### Task 5：Git 提交、更新 `v1.0.4` 标签并推送至远程仓库
- **执行内容**：
  - 更新 `TASKS.md` 任务状态；
  - 提交代码、更新 `v1.0.4` 标签并推送至 `origin main`，同步更新发布包与关联仓库目录。
- **状态**：`[x] 已完成`
