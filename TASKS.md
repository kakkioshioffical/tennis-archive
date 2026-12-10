# 网球档案小程序 v1.0.4 架构设计与任务拆解

> 需求目标：新建 `1.0.4` 版本，引入来自 `racquetfinder.com` 的真实球拍数据与高清球拍图片作为「我的球拍」数据源，并新增「添加球拍选择页面」完整展示每支球拍的实物图片与全套专业参数，完成后推送至 Git 仓库（含 `v1.0.4` 标签）。

---

## 一、架构设计

### 1.1 数据与图片本地化策略
- 数据来源：从用户提供的 `racquetfinder.com` 页面抓取的 **42 款当前在售主流网球拍**，覆盖 10 大品牌（Wilson、Babolat、Head、Yonex、Tecnifibre、Dunlop、Prince、Solinco、Volkl、ProKennex）。
- 图片策略：将 42 款球拍的高清产品图（`https://img.tennis-warehouse.com/watermark/rs.php?path=<CODE>-1.jpg&nw=240`）批量下载到本地静态目录 `src/static/rackets/<code_lower>.jpg`，随小程序打包分发：
  - 规避微信小程序外部 `http://` 限制与海外图床加载失败/超时问题；
  - 42 张 240px 压缩 JPEG 总体积控制在 ~450KB 以内，满足微信小程序主包体积约束。

### 1.2 数据模型扩展
- 球拍对象新增专业参数字段（向后兼容旧版 `store.rackets` 数据）：
  - `catalogId`: 目录唯一标识（如 `wb9816`）
  - `brand`: 品牌（如 `Wilson`）
  - `image`: 本地静态图片路径（如 `/static/rackets/wb9816.jpg`）
  - `headSize`: 拍面（如 `98 sq. in. / 632 sq. cm.`）
  - `length`: 长度（如 `27.00 inches / 68.58 cm`）
  - `weight`: 穿线重量（如 `11.40 oz / 323 g`）
  - `balance`: 平衡点（如 `4pts HL`）
  - `swingweight`: 挥重（如 `324`）
  - `stiffness`: 硬度 RA（如 `62`）
  - `beamWidth`: 拍框厚度（如 `21.0mm (Tip/Shaft: 21.0mm / 21.0mm)`）
  - `stringPattern`: 线床（如 `16 Mains/19 Crosses`）
  - `powerLevel`: 力量等级（如 `Low-Medium`）
  - `composition`: 拍框材质（如 `Basalt/Braided Graphite`）

### 1.3 页面与交互设计
1. **球拍目录数据层（新增 `src/data/racketsCatalog.js`）**：集中管理 42 款真实球拍数据、品牌列表、检索过滤函数及图片解析兜底函数 `getRacketImage(racket)`。
2. **添加球拍选择页（新增 `src/pages/equipment/picker.vue`，注册至 `src/pages.json`）**：
   - 游客权限守卫（`requireAuth()`）；
   - 关键词实时搜索 + 品牌筛选胶囊 + 数量统计；
   - 卡片清晰展示完整高清球拍图 + 品牌/型号 + 全套专业参数（拍面、长度、穿线重、平衡点、挥重、硬度 RA、线床、拍框厚度、力量等级、材质）；
   - 点击球拍弹出详情确认弹窗（展示大图与完整参数，可顺手填写当前球线/磅数/购入价），点击「添加到我的球拍」写入 `store.rackets` 并返回装备页；同时保留「自定义手动录入」入口。
3. **我的装备页 & 记录页升级**：
   - `src/pages/equipment/index.vue`：「＋ 添加新球拍」跳转至 `/pages/equipment/picker`；我的球拍卡片使用真实球拍图并展示关键专业参数（拍面、重量、线床、平衡点、挥重、硬度 RA、材质等）。
   - `src/pages/record/index.vue`：本场球拍横向选择列表同步渲染真实球拍图（`getRacketImage(rk)`）。

---

## 二、任务拆解与验收标准

### Task 1：版本号升级至 v1.0.4 与下载 42 张球拍本地高清图
- **涉及文件**：
  - `package.json`（`version: "1.0.4"`）
  - `src/manifest.json`（`versionName: "1.0.4"`，`versionCode: "104"`）
  - `src/utils/store.js`（`APP_VERSION = '1.0.4'`）
  - `src/static/rackets/*.jpg`（42 张高清产品图）
- **验收标准**：
  - 3 处版本号一致更新为 `1.0.4` / `104`；
  - `src/static/rackets/` 下 42 张球拍图片全部下载成功且为有效非空 JPEG 文件，总体积合理。
- **状态**：`[x] 已完成`

### Task 2：创建球拍目录数据模块并升级 store 默认球拍数据
- **涉及文件**：
  - `src/data/racketsCatalog.js`（新建）
  - `src/utils/store.js`
- **新增导出符号与函数签名（`src/data/racketsCatalog.js`）**：
  - `export const RACKET_BRANDS`: `string[]`
  - `export const RACKET_CATALOG`: `Array<RacketCatalogItem>`（42 款完整数据）
  - `export function searchRacketCatalog({ brand = '全部', keyword = '' } = {}): Array<RacketCatalogItem>`
  - `export function getRacketByCatalogId(catalogId): RacketCatalogItem | null`
  - `export function getRacketImage(racket): string`（优先返回 `racket.image`，其次按 `catalogId` 查找，最后回退 `getRacketSvg(racket.theme)`）
- **store.js 更新**：
  - `INITIAL_RACKETS` 更新为来自 `RACKET_CATALOG` 的真实球拍（含完整图片与专业参数，同时保留默认 ID 以兼容历史示例场次关联）。
- **验收标准**：
  - `RACKET_CATALOG.length === 42`，每条记录的 `image` 文件均存在于 `src/static/rackets/`；
  - `searchRacketCatalog` 按品牌和关键词过滤准确；`getRacketImage` 兼容新旧球拍对象。
- **状态**：`[x] 已完成`

### Task 3：新建「添加球拍选择页面」并注册路由
- **涉及文件**：
  - `src/pages/equipment/picker.vue`（新建）
  - `src/pages.json`（注册 `pages/equipment/picker`）
- **核心功能**：
  - 顶部搜索框（支持按型号/品牌/线床/材质实时过滤，带清空按钮）+ 品牌横向滚动筛选胶囊；
  - 球拍卡片列表展示完整球拍图片（`mode="aspectFit"`）与全部核心数据（拍面、长度、穿线重、平衡点、挥重、硬度 RA、线床、拍框厚度、力量等级、材质）；
  - 点击球拍卡片弹出确认与个人配置弹窗（展示完整大图 + 全套参数表 + 可选填球线型号、磅数、穿线日期、购入价格），确认后调用 `saveRacket(...)` 写入「我的球拍」并提示成功；
  - 遵守 WXML 约束（无属性嵌套双引号、无 `*` 选择器），并执行 `requireAuth()` 游客守卫。
- **验收标准**：
  - 页面可从「我的装备」正常进入，42 支球拍图片与参数清晰展示无变形裁切；
  - 按品牌（如 Wilson / Yonex / Head）和关键词（如 `Blade` / `18x20` / `EZONE`）筛选准确；
  - 选择球拍确认添加后，数据完整写入 `store.rackets` 并在「我的装备」页立即可见。
- **状态**：`[x] 已完成`

### Task 4：升级「我的装备」页与「记录一场」页展示真实球拍图与完整参数
- **涉及文件**：
  - `src/pages/equipment/index.vue`
  - `src/pages/record/index.vue`
- **核心改动**：
  - `src/pages/equipment/index.vue`：
    - 球拍卡片改用 `getRacketImage(rk)` 渲染真实球拍图，并展示品牌、拍面、重量、线床、平衡点、挥重、硬度 RA、拍框厚度、材质等完整参数；
    - 底部「＋ 添加新球拍」按钮跳转至 `/pages/equipment/picker`，同时保留「手动自定义添加」入口与点击卡片编辑已有球拍能力。
  - `src/pages/record/index.vue`：
    - 本场球拍卡片改用 `getRacketImage(rk)` 展示真实球拍图片。
- **验收标准**：
  - 「我的装备」页与「记录一场」页均正常渲染真实球拍图片，旧球拍数据不报错不丢图；
  - 编辑已有球拍可正常保存个人穿线信息，不丢失原有专业参数字段。
- **状态**：`[x] 已完成`

### Task 5：构建校验、端到端 QA 验收与 Git 推送发布
- **验证项**：
  1. 校验 42 张球拍图片完整性与包体积；
  2. Node 单元测试验证 `racketsCatalog.js` 检索与图片映射逻辑；
  3. `npm run build:mp-weixin` + WXML/JSON/WXSS 静态校验；
  4. 浏览器端到端 QA：验证「我的装备」真实图片展示 → 点击「＋ 添加新球拍」进入选择页 → 品牌/关键词筛选 → 查看完整图片与参数 → 添加球拍到我的装备 → 返回装备页与记录页均正常展示新球拍真实图片与数据（以及游客守卫不回归）；
  5. 提交代码、打标签 `v1.0.4` 并推送至 `origin main --tags`，同步更新发布包与关联仓库目录。
- **状态**：`[x] 已完成`
