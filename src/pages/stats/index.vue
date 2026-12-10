<template>
  <view class="stats-page">
    <!-- Top Court Hero Header -->
    <view class="st-hero" :style="{ paddingTop: statusBarPx + 'px' }">
      <image class="st-hero-bg" src="/static/images/hero-court.jpg" mode="aspectFill" />
      <view class="st-hero-mask"></view>

      <view class="st-nav">
        <view class="st-back" @tap="goBack">‹</view>
        <text class="st-nav-title">我的网球数据</text>
      </view>

      <view class="st-hero-copy">
        <view class="st-copy-left">
          <text>每一次上场，</text>
          <text>都是更好的自己。</text>
        </view>
        <view class="st-copy-right">
          <text class="st-en">Better Tennis</text>
          <text class="st-en">Better Me</text>
          <view class="st-en-line"></view>
        </view>
      </view>
    </view>

    <!-- Main Content -->
    <view class="st-body">
      <!-- Period Filter Bar -->
      <view class="filter-bar">
        <view class="range-tabs ta-card">
          <view
            v-for="t in RANGE_TABS"
            :key="t.key"
            class="r-tab"
            :class="{ 'is-active': rangeMode === t.key }"
            @tap="setRangeMode(t.key)"
          >
            {{ t.label }}
          </view>
        </view>

        <picker
          v-if="rangeMode === 'month'"
          mode="date"
          fields="month"
          :value="selectedYm"
          @change="onMonthPick"
        >
          <view class="period-pill ta-card">
            <image :src="UI_ICONS.calendarGreen" class="p-cal-ico" mode="aspectFit" />
            <text class="p-txt num">{{ periodLabel }}</text>
            <text class="p-caret">⌄</text>
          </view>
        </picker>

        <picker
          v-else-if="rangeMode === 'year'"
          mode="date"
          fields="year"
          :value="String(selectedYear)"
          @change="onYearPick"
        >
          <view class="period-pill ta-card">
            <image :src="UI_ICONS.calendarGreen" class="p-cal-ico" mode="aspectFit" />
            <text class="p-txt num">{{ selectedYear }}年</text>
            <text class="p-caret">⌄</text>
          </view>
        </picker>

        <view v-else class="period-pill ta-card">
          <image :src="UI_ICONS.calendarGreen" class="p-cal-ico" mode="aspectFit" />
          <text class="p-txt num">{{ periodLabel }}</text>
        </view>
      </view>

      <!-- 2x2 KPI Cards -->
      <view class="kpi-top-grid">
        <view class="ta-card big-kpi">
          <view class="kpi-watermark"></view>
          <view class="kpi-badge">
            <image :src="UI_ICONS.ballGreenSolid" class="kpi-badge-ico" mode="aspectFit" />
          </view>
          <view class="big-val-row">
            <text class="big-val num">{{ metrics.count }}</text>
            <text class="big-unit">场</text>
          </view>
          <text class="big-lbl">上场次数</text>
        </view>

        <view class="ta-card big-kpi">
          <view class="kpi-watermark"></view>
          <view class="kpi-badge">
            <image :src="UI_ICONS.clockGreen" class="kpi-badge-ico" mode="aspectFit" />
          </view>
          <view class="big-val-row">
            <text class="big-val num">{{ metrics.hours }}</text>
            <text class="big-unit">小时</text>
          </view>
          <text class="big-lbl">上场时长</text>
        </view>
      </view>

      <view class="kpi-sub-grid">
        <view class="ta-card sub-kpi" @tap="showExpenseModal = true">
          <view class="sub-left">
            <image :src="UI_ICONS.walletGreen" class="sub-ico" mode="aspectFit" />
            <view>
              <view class="sub-val num">¥{{ formatMoney(metrics.cost) }}</view>
              <view class="sub-lbl">{{ costTitle }}</view>
            </view>
          </view>
          <text class="sub-arr">›</text>
        </view>

        <view class="ta-card sub-kpi" @tap="goReview">
          <view class="sub-left">
            <image :src="UI_ICONS.flameOrange" class="sub-ico" mode="aspectFit" />
            <view>
              <view class="sub-val-row">
                <text class="sub-val num">{{ metrics.calories }}</text>
                <text class="sub-kcal">千卡</text>
              </view>
              <view class="sub-lbl">累积消耗</view>
            </view>
          </view>
          <text class="sub-arr">›</text>
        </view>
      </view>

      <!-- Trend Bar Chart Card -->
      <view class="ta-card trend-card">
        <view class="trend-head">
          <text class="card-h2">上场趋势</text>
          <view class="metric-switch">
            <view
              class="ms-item"
              :class="{ 'is-on': trendMetric === 'count' }"
              @tap="trendMetric = 'count'"
            >
              场次
            </view>
            <view
              class="ms-item"
              :class="{ 'is-on': trendMetric === 'hours' }"
              @tap="trendMetric = 'hours'"
            >
              时长
            </view>
          </view>
        </view>

        <view class="bars-area">
          <view v-for="(b, idx) in trendBuckets" :key="idx" class="t-col">
            <text class="t-num num">{{ b.displayVal }}</text>
            <view class="t-track">
              <view
                class="t-fill"
                :class="{ 'is-zero': b.rawVal <= 0 }"
                :style="{ height: b.heightRpx + 'rpx' }"
              ></view>
            </view>
            <text class="t-lbl num">{{ b.label }}</text>
          </view>
        </view>
      </view>

      <!-- Session Details List Card -->
      <view class="ta-card detail-card">
        <view class="detail-head">
          <text class="card-h2">场次明细</text>
          <view class="detail-more" @tap="goHistory">
            <text>查看全部</text>
            <text>›</text>
          </view>
        </view>

        <view v-if="filteredSessions.length === 0" class="empty-box">
          该时间段暂无网球记录
        </view>

        <view
          v-for="(item, idx) in filteredSessions.slice(0, 10)"
          :key="item.id"
          class="s-row"
          :class="{ 'no-border': idx === Math.min(filteredSessions.length, 10) - 1 }"
          @tap="activeSession = item"
        >
          <view class="s-col-date">
            <text class="s-date num">{{ formatMonthDayCN(item.date) }}</text>
            <text class="s-week">{{ getWeekdayLabel(item.date) }}</text>
          </view>

          <view class="s-col-mid">
            <text class="s-dur num">{{ formatDurationVerbose(item.duration) }}</text>
            <text class="s-venue">{{ item.venue || item.playType || '网球练习' }}</text>
          </view>

          <view class="s-col-right">
            <view class="s-right-nums">
              <text class="s-cost num">¥{{ formatMoney(item.totalCost) }}</text>
              <text class="s-cal num">{{ item.calories || 0 }} 千卡</text>
            </view>
            <text class="s-arr">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- Bottom Sticky CTA -->
    <view class="bottom-dock fixed-within-phone">
      <view class="ta-btn-primary dock-btn" @tap="goRecord">
        <text class="dock-plus">＋</text>
        <text>记录一场</text>
      </view>
    </view>

    <!-- Expense Breakdown Modal -->
    <view v-if="showExpenseModal" class="ta-mask" @tap="showExpenseModal = false">
      <view class="ta-sheet" @tap.stop>
        <view class="ta-sheet-handle"></view>
        <view class="eb-head">
          <text class="eb-title">{{ costTitle }}构成（¥{{ formatMoney(metrics.cost) }}）</text>
          <text class="eb-close" @tap="showExpenseModal = false">✕</text>
        </view>
        <view v-if="expenseBreakdown.length === 0" class="empty-box">暂无支出数据</view>
        <view v-for="eb in expenseBreakdown" :key="eb.id" class="eb-row">
          <view class="eb-top">
            <text class="eb-name">{{ eb.name }}</text>
            <text class="eb-val num">¥{{ formatMoney(eb.amount) }}（{{ eb.percent }}%）</text>
          </view>
          <view class="eb-bar-bg">
            <view class="eb-bar-fill" :style="{ width: eb.percent + '%' }"></view>
          </view>
        </view>
      </view>
    </view>

    <SessionDetailSheet :session="activeSession" @close="activeSession = null" />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { requireAuth } from '../../utils/auth'
import {
  store,
  getTodayStr,
  parseLocalDate,
  formatMonthDayCN,
  getWeekdayLabel,
  formatDurationVerbose,
  formatMoney
} from '../../utils/store'
import { UI_ICONS } from '../../utils/icons'
import SessionDetailSheet from '../../components/SessionDetailSheet.vue'

onShow(() => {
  requireAuth()
})

const sys = uni.getSystemInfoSync ? uni.getSystemInfoSync() : { statusBarHeight: 20 }
const statusBarPx = Math.max(18, sys.statusBarHeight || 20)

const RANGE_TABS = [
  { key: 'week', label: '周' },
  { key: 'month', label: '月' },
  { key: 'year', label: '年' },
  { key: 'all', label: '全部' }
]

const latestDate = store.sessions[0]?.date || getTodayStr()
const rangeMode = ref('month')
const selectedYm = ref(latestDate.slice(0, 7))
const selectedYear = ref(Number(latestDate.slice(0, 4)))
const trendMetric = ref('count')
const activeSession = ref(null)
const showExpenseModal = ref(false)

function setRangeMode(key) {
  rangeMode.value = key
}

function onMonthPick(e) {
  selectedYm.value = e.detail.value.slice(0, 7)
}

function onYearPick(e) {
  selectedYear.value = Number(String(e.detail.value).slice(0, 4))
}

const periodLabel = computed(() => {
  if (rangeMode.value === 'month') {
    const [y, m] = selectedYm.value.split('-').map(Number)
    return `${y}年${m}月`
  }
  if (rangeMode.value === 'year') {
    return `${selectedYear.value}年`
  }
  if (rangeMode.value === 'week') {
    return '最近7天'
  }
  return '全部记录'
})

const costTitle = computed(() => {
  if (rangeMode.value === 'month') return '本月花费'
  if (rangeMode.value === 'week') return '本周花费'
  if (rangeMode.value === 'year') return '本年花费'
  return '累计花费'
})

const filteredSessions = computed(() => {
  if (rangeMode.value === 'month') {
    return store.sessions.filter((s) => s.date.startsWith(selectedYm.value))
  }
  if (rangeMode.value === 'year') {
    const prefix = String(selectedYear.value) + '-'
    return store.sessions.filter((s) => s.date.startsWith(prefix))
  }
  if (rangeMode.value === 'week') {
    const anchor = parseLocalDate(store.sessions[0]?.date || getTodayStr())
    const minTs = anchor.getTime() - 6 * 86400000
    return store.sessions.filter((s) => {
      const ts = parseLocalDate(s.date).getTime()
      return ts >= minTs && ts <= anchor.getTime()
    })
  }
  return store.sessions
})

const metrics = computed(() => {
  let count = 0
  let hours = 0
  let cost = 0
  let calories = 0
  filteredSessions.value.forEach((s) => {
    if (!s.isExpenseOnly) {
      count++
      hours += Number(s.duration || 0)
    }
    cost += Number(s.totalCost || 0)
    calories += Number(s.calories || 0)
  })
  return {
    count,
    hours: Math.round(hours * 10) / 10,
    cost: Math.round(cost),
    calories: Math.round(calories)
  }
})

const trendBuckets = computed(() => {
  const isCount = trendMetric.value === 'count'
  let buckets = []

  if (rangeMode.value === 'month') {
    const [, m] = selectedYm.value.split('-').map(Number)
    const starts = [1, 6, 11, 16, 21, 26, 31]
    buckets = starts.map((d) => ({ label: `${m}/${d}`, rawVal: 0 }))
    filteredSessions.value.forEach((s) => {
      if (s.isExpenseOnly) return
      const day = Number(s.date.slice(8, 10))
      const idx = Math.min(6, Math.floor((day - 1) / 5))
      buckets[idx].rawVal += isCount ? 1 : Number(s.duration || 0)
    })
  } else if (rangeMode.value === 'week') {
    const anchor = parseLocalDate(store.sessions[0]?.date || getTodayStr())
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(anchor.getTime() - i * 86400000)
      const mm = dt.getMonth() + 1
      const dd = dt.getDate()
      const ds = `${dt.getFullYear()}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`
      buckets.push({ label: `${mm}/${dd}`, dateStr: ds, rawVal: 0 })
    }
    filteredSessions.value.forEach((s) => {
      if (s.isExpenseOnly) return
      const b = buckets.find((x) => x.dateStr === s.date)
      if (b) b.rawVal += isCount ? 1 : Number(s.duration || 0)
    })
  } else if (rangeMode.value === 'year') {
    for (let m = 1; m <= 12; m += 2) {
      buckets.push({ label: `${m}-${m + 1}月`, mStart: m, rawVal: 0 })
    }
    filteredSessions.value.forEach((s) => {
      if (s.isExpenseOnly) return
      const m = Number(s.date.slice(5, 7))
      const idx = Math.min(5, Math.floor((m - 1) / 2))
      buckets[idx].rawVal += isCount ? 1 : Number(s.duration || 0)
    })
  } else {
    // All time: group by recent 6 months
    const anchorYm = store.sessions[0]?.date.slice(0, 7) || getTodayStr().slice(0, 7)
    const [ay, am] = anchorYm.split('-').map(Number)
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(ay, am - 1 - i, 1)
      const ym = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`
      buckets.push({ label: `${dt.getMonth() + 1}月`, ym, rawVal: 0 })
    }
    store.sessions.forEach((s) => {
      if (s.isExpenseOnly) return
      const b = buckets.find((x) => s.date.startsWith(x.ym))
      if (b) b.rawVal += isCount ? 1 : Number(s.duration || 0)
    })
  }

  const max = Math.max(1, ...buckets.map((b) => b.rawVal))
  return buckets.map((b) => {
    const clean = Math.round(b.rawVal * 10) / 10
    return {
      label: b.label,
      rawVal: clean,
      displayVal: clean,
      heightRpx: clean <= 0 ? 6 : Math.max(22, Math.round((clean / max) * 150))
    }
  })
})

const expenseBreakdown = computed(() => {
  const map = {}
  let total = 0
  filteredSessions.value.forEach((s) => {
    Object.entries(s.expenses || {}).forEach(([cid, amt]) => {
      const v = Number(amt || 0)
      if (v > 0) {
        map[cid] = (map[cid] || 0) + v
        total += v
      }
    })
  })
  if (total <= 0) return []
  return Object.entries(map)
    .map(([cid, amount]) => {
      const cat = store.categories.find((c) => c.id === cid)
      return {
        id: cid,
        name: cat ? cat.name : cid,
        amount,
        percent: Math.round((amount / total) * 100)
      }
    })
    .sort((a, b) => b.amount - a.amount)
})

function goBack() {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
  } else {
    uni.switchTab({ url: '/pages/index/index' })
  }
}

function goHistory() {
  uni.navigateTo({ url: '/pages/history/index' })
}

function goReview() {
  uni.navigateTo({ url: '/pages/review/index' })
}

function goRecord() {
  uni.switchTab({ url: '/pages/record/index' })
}
</script>

<style scoped>
.stats-page {
  min-height: 100vh;
  background: #F4F7F5;
  padding-bottom: 180rpx;
}

.st-hero {
  position: relative;
  min-height: 360rpx;
  overflow: hidden;
  padding-left: 30rpx;
  padding-right: 30rpx;
  padding-bottom: 70rpx;
}

.st-hero-bg {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
}

.st-hero-mask {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, rgba(10, 32, 20, 0.48) 0%, rgba(12, 42, 26, 0.42) 100%);
}

.st-nav {
  position: relative;
  z-index: 3;
  height: 88rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.st-back {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
  color: #FFFFFF;
  font-size: 44rpx;
  line-height: 58rpx;
  text-align: center;
}

.st-nav-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #FFFFFF;
}

.st-hero-copy {
  position: relative;
  z-index: 3;
  margin-top: 26rpx;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.st-copy-left {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  color: rgba(255, 255, 255, 0.93);
  font-size: 27rpx;
  text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.25);
}

.st-copy-right {
  transform: rotate(-11deg);
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.st-en {
  color: rgba(255, 255, 255, 0.9);
  font-size: 28rpx;
  font-weight: 500;
  letter-spacing: 1rpx;
  line-height: 1.3;
}

.st-en-line {
  margin-top: 6rpx;
  width: 170rpx;
  height: 3rpx;
  background: rgba(255, 255, 255, 0.72);
}

/* Body */
.st-body {
  position: relative;
  z-index: 5;
  margin-top: -42rpx;
  padding: 0 24rpx;
}

.filter-bar {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 22rpx;
}

.range-tabs {
  flex: 1.25;
  padding: 10rpx;
  border-radius: 999rpx;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8rpx;
}

.r-tab {
  height: 68rpx;
  border-radius: 999rpx;
  background: #F1F5F3;
  color: #46534C;
  font-size: 26rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.r-tab.is-active {
  background: #137347;
  color: #FFFFFF;
}

.period-pill {
  height: 88rpx;
  padding: 0 26rpx;
  border-radius: 999rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.p-cal-ico {
  width: 30rpx;
  height: 30rpx;
}

.p-txt {
  font-size: 26rpx;
  font-weight: 700;
  color: #1A2620;
}

.p-caret {
  font-size: 24rpx;
  color: #6B7871;
}

/* 2x2 KPI Grid */
.kpi-top-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18rpx;
  margin-bottom: 18rpx;
}

.big-kpi {
  position: relative;
  overflow: hidden;
  padding: 30rpx 30rpx 28rpx;
}

.kpi-watermark {
  position: absolute;
  right: -36rpx;
  top: 24rpx;
  width: 170rpx;
  height: 170rpx;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(232, 245, 237, 0.72) 0%, rgba(232, 245, 237, 0) 75%);
}

.kpi-badge {
  width: 82rpx;
  height: 82rpx;
  border-radius: 50%;
  background: #EAF6EF;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24rpx;
}

.kpi-badge-ico {
  width: 44rpx;
  height: 44rpx;
}

.big-val-row {
  display: flex;
  align-items: baseline;
}

.big-val {
  font-size: 68rpx;
  font-weight: 800;
  color: #111A15;
  line-height: 1.05;
}

.big-unit {
  font-size: 28rpx;
  color: #5C6861;
  margin-left: 10rpx;
  font-weight: 600;
}

.big-lbl {
  margin-top: 14rpx;
  font-size: 27rpx;
  color: #7D8A83;
  display: block;
}

.kpi-sub-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18rpx;
  margin-bottom: 22rpx;
}

.sub-kpi {
  padding: 26rpx 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sub-left {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.sub-ico {
  width: 48rpx;
  height: 48rpx;
  flex-shrink: 0;
}

.sub-val-row {
  display: flex;
  align-items: baseline;
  gap: 6rpx;
}

.sub-val {
  font-size: 36rpx;
  font-weight: 800;
  color: #111A15;
}

.sub-kcal {
  font-size: 21rpx;
  color: #7D8A83;
}

.sub-lbl {
  margin-top: 6rpx;
  font-size: 24rpx;
  color: #7D8A83;
}

.sub-arr {
  font-size: 32rpx;
  color: #268256;
}

/* Trend Card */
.trend-card {
  padding: 30rpx 28rpx 28rpx;
  margin-bottom: 22rpx;
}

.trend-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28rpx;
}

.card-h2 {
  font-size: 34rpx;
  font-weight: 700;
  color: #141E18;
}

.metric-switch {
  background: #F1F5F3;
  border-radius: 999rpx;
  padding: 6rpx;
  display: flex;
  align-items: center;
}

.ms-item {
  padding: 10rpx 28rpx;
  border-radius: 999rpx;
  font-size: 25rpx;
  color: #5A665F;
  font-weight: 600;
}

.ms-item.is-on {
  background: #137347;
  color: #FFFFFF;
}

.bars-area {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 10rpx 6rpx 0;
}

.t-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.t-num {
  font-size: 24rpx;
  color: #36433C;
  font-weight: 600;
  margin-bottom: 10rpx;
}

.t-track {
  height: 156rpx;
  display: flex;
  align-items: flex-end;
}

.t-fill {
  width: 54rpx;
  border-radius: 12rpx 12rpx 4rpx 4rpx;
  background: linear-gradient(180deg, #32A36B 0%, #A9DFC1 100%);
  transition: height 0.24s ease;
}

.t-fill.is-zero {
  background: #3CA370;
  opacity: 0.65;
}

.t-lbl {
  margin-top: 16rpx;
  font-size: 23rpx;
  color: #5D6A62;
}

/* Detail List Card */
.detail-card {
  padding: 30rpx 28rpx 16rpx;
}

.detail-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.detail-more {
  display: flex;
  align-items: center;
  gap: 6rpx;
  font-size: 26rpx;
  color: #1A7F50;
  font-weight: 500;
}

.empty-box {
  padding: 48rpx 0;
  text-align: center;
  font-size: 26rpx;
  color: #88958E;
}

.s-row {
  padding: 26rpx 0;
  border-bottom: 1rpx solid #EFF3F0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.s-row.no-border {
  border-bottom: none;
}

.s-col-date {
  width: 158rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.s-date {
  font-size: 30rpx;
  font-weight: 700;
  color: #141E18;
}

.s-week {
  font-size: 24rpx;
  color: #88958E;
}

.s-col-mid {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  padding: 0 12rpx;
}

.s-dur {
  font-size: 30rpx;
  font-weight: 700;
  color: #141E18;
}

.s-venue {
  font-size: 25rpx;
  color: #828F88;
}

.s-col-right {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.s-right-nums {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8rpx;
}

.s-cost {
  font-size: 30rpx;
  font-weight: 700;
  color: #49564F;
}

.s-cal {
  font-size: 24rpx;
  color: #828F88;
}

.s-arr {
  font-size: 32rpx;
  color: #8F9B94;
}

/* Bottom Sticky CTA */
.bottom-dock {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 18rpx 30rpx calc(24rpx + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, rgba(244, 247, 245, 0) 0%, #F4F7F5 35%);
  z-index: 90;
}

.dock-btn {
  height: 98rpx;
  font-size: 32rpx;
  gap: 12rpx;
}

.dock-plus {
  font-size: 40rpx;
  font-weight: 400;
}

/* Expense Breakdown Modal */
.eb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 26rpx;
}

.eb-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #15201A;
}

.eb-close {
  font-size: 28rpx;
  color: #6B7871;
  padding: 8rpx;
}

.eb-row {
  margin-bottom: 24rpx;
}

.eb-top {
  display: flex;
  justify-content: space-between;
  font-size: 26rpx;
  color: #24332B;
  margin-bottom: 10rpx;
}

.eb-val {
  font-weight: 700;
  color: #137347;
}

.eb-bar-bg {
  height: 16rpx;
  border-radius: 99rpx;
  background: #EAF2ED;
  overflow: hidden;
}

.eb-bar-fill {
  height: 100%;
  border-radius: 99rpx;
  background: linear-gradient(90deg, #279660 0%, #137347 100%);
}
</style>
