# 网球档案小程序 v1.0.4.2 架构设计与任务拆解

> 需求目标：新建 `1.0.4.2` 版本，为「首页」和「我的」页面的头图、标语及 Banner 生成多张高质量替换图与精选标语池，并通过去重轮换机制保证**每次访问展示的图片与标语均与上次不同**，完成后推送至 Git 仓库（含 `v1.0.4.2` 标签）。

---

## 一、架构设计

### 1.1 视觉资源池与主包体积控制
- 当前微信小程序主包总大小约 `0.81 MB`（距离 2MB 上限还有约 `1.19 MB` 余量）。
- 为 3 类图片位各新增 **3 张 AI 生成的高质感网球摄影替换图**（与原图组成每组 **4 张** 的视觉图库，共 9 张新图），并通过 JPEG 压缩优化单张控制在 `40–60 KB`，预计新增总体积 ~`450 KB`，构建后主包约 `1.25 MB`（稳居 2MB 安全线内）：
  1. **首页头图池（4 张）**：
     - `/static/images/hero-court.jpg`（原有）
     - `/static/images/hero-court-2.jpg`（蓝天阳光硬地网球场）
     - `/static/images/hero-court-3.jpg`（日落金色红土网球场）
     - `/static/images/hero-court-4.jpg`（清晨绿茵草地网球场）
  2. **我的页面头图池（4 张）**：
     - `/static/images/profile-bench.jpg`（原有）
     - `/static/images/profile-bench-2.jpg`（场边球拍与网球静物特写）
     - `/static/images/profile-bench-3.jpg`（晨光球网与球包氛围）
     - `/static/images/profile-bench-4.jpg`（夜场灯光网球场氛围）
  3. **Banner 背景图池（4 张，供「我的」激励 Banner 与「首页」底部语录卡使用）**：
     - `/static/images/quote-banner.jpg`（原有）
     - `/static/images/quote-banner-2.jpg`（网球与球场白线极简特写）
     - `/static/images/quote-banner-3.jpg`（阳光挥拍剪影光影）
     - `/static/images/quote-banner-4.jpg`（网球场绿茵俯拍几何线条）

### 1.2 「保证每次访问都不一样」去重轮换引擎（新增 `src/utils/visualRotation.js`）
- 纯 `Math.random()` 存在连续两次随机到同一张图/同一句标语的概率（4 选 1 重复率高达 25%）。
- 解决方案：基于 `uni.getStorageSync('TENNIS_VISUAL_ROTATION_STATE')` 记录每个槽位上次展示的索引 `lastIndex`，每次调用 `pickNextVariant(slotKey, pool)` 时从**排除 `lastIndex` 后的候选集合**中随机抽取并立即持久化新索引：
  - 保证同一槽位连续两次访问（包括页面 `onShow` 切换回来、刷新或重新打开小程序）**100% 不重复**；
  - 首页顶部头图与底部语录卡背景也通过不同槽位独立轮换，确保同屏画面富有层次不单调。

### 1.3 版本号同步
- `package.json`：`version: "1.0.4-2"`
- `src/manifest.json`：`versionName: "1.0.4.2"`、`versionCode: "1042"`
- `src/utils/store.js`：`APP_VERSION = '1.0.4.2'`

---

## 二、任务拆解与验收标准

### Task 1：升级版本号至 v1.0.4.2 并生成压缩 9 张网球视觉替换图
- **涉及文件**：
  - `package.json`、`src/manifest.json`、`src/utils/store.js`
  - `src/static/images/hero-court-{2,3,4}.jpg`
  - `src/static/images/profile-bench-{2,3,4}.jpg`
  - `src/static/images/quote-banner-{2,3,4}.jpg`
- **验收标准**：
  - 版本号全部更新为 `1.0.4.2` / `1042` / `1.0.4-2`；
  - 9 张新图风格统一、无文字水印、清晰美观，且压缩后总增量控制在 ~500KB 以内。
- **状态**：`[x] 已完成`

### Task 2：创建防重复视觉与标语轮换引擎 `src/utils/visualRotation.js`
- **涉及文件**：
  - `src/utils/visualRotation.js`（新建）
- **导出符号与函数签名**：
  - `export const HOME_HERO_IMAGES`: `string[]`（4 张）
  - `export const HOME_SLOGANS`: `Array<{ line1: string, line2: string }>`（6 组）
  - `export const HOME_QUOTE_BANNERS`: `Array<{ image: string, title: string, subtitle: string }>`（结合 4 张 Banner 图 + 6 组语录）
  - `export const PROFILE_HERO_IMAGES`: `string[]`（4 张）
  - `export const PROFILE_MOTTO_BANNERS`: `Array<{ image: string, line1: string, line2: string, en1: string, en2: string }>`（结合 4 张 Banner 图 + 6 组中英文标语）
  - `export function pickNextVariant(slotKey, pool): any`（读取并更新本地存储，严格排除 `lastIndex`）
  - `export function getHomeVisuals(): { heroImage, slogan, quoteBg, quote }`
  - `export function getProfileVisuals(): { heroImage, bannerImage, motto }`
- **验收标准**：
  - 连续调用 20 次 `getHomeVisuals()` 和 `getProfileVisuals()`，相邻两次的 `heroImage`、`slogan`、`bannerImage`、`motto` 零重复。
- **状态**：`[x] 已完成`

### Task 3：接入「首页」动态头图、标语与底部 Banner
- **涉及文件**：
  - `src/pages/index/index.vue`
- **核心改动**：
  - 导入 `getHomeVisuals` from `'../../utils/visualRotation.js'`；
  - 新增响应式状态 `homeVisuals = ref(getHomeVisuals())`，并在 `onShow()` 中刷新 `homeVisuals.value = getHomeVisuals()`；
  - 将顶部头图 `:src="homeVisuals.heroImage"`、顶部双行标语 `homeVisuals.slogan.line1 / line2`、底部语录卡背景 `:src="homeVisuals.quoteBg"` 及语录文案动态绑定。
- **验收标准**：
  - 每次进入或切换回首页，头图、标语与底部 Banner 自动替换为与上次不同的组合，图片无破图、无布局抖动。
- **状态**：`[x] 已完成`

### Task 4：接入「我的」页面动态头图与激励 Banner
- **涉及文件**：
  - `src/pages/profile/index.vue`
- **核心改动**：
  - 导入 `getProfileVisuals` from `'../../utils/visualRotation.js'`；
  - 新增响应式状态 `profileVisuals = ref(getProfileVisuals())`，并在 `onShow()` 中刷新 `profileVisuals.value = getProfileVisuals()`；
  - 将顶部头图 `:src="profileVisuals.heroImage"`、中间激励 Banner 背景 `:src="profileVisuals.bannerImage"` 与标语 `profileVisuals.motto.line1 / line2 / en1 / en2` 动态绑定。
- **验收标准**：
  - 每次进入或切换回「我的」页面，头图、Banner 图与中英文标语自动替换为与上次不同的组合。
- **状态**：`[x] 已完成`

### Task 5：单元测试、微信小程序构建与主包体积校验、浏览器端到端 QA 与 Git 推送
- **验证项**：
  1. Node 单元测试：连续 20 次调用 `getHomeVisuals()` / `getProfileVisuals()`，断言相邻两次零重复且所有图片文件均存在于 `src/static/images/`；
  2. `npm run build:mp-weixin` + 静态校验 + 确认主包总体积 < `1.8 MB`；
  3. 浏览器端到端 QA：连续两次访问 `#/` 与 `#/pages/profile/index`，核对每次访问的头图/标语/Banner 图片 src 与文案确实发生变化，且所有图片正常加载无破图、0 JS 报错；
  4. 更新 `TASKS.md`、提交代码、打标签 `v1.0.4.2` 并推送至 `origin main --tags`。
- **状态**：`[x] 已完成`
