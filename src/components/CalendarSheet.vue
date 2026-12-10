<template>
  <view v-if="visible" class="ta-mask" @tap="close">
    <view class="ta-sheet cal-sheet" @tap.stop>
      <view class="ta-sheet-handle"></view>

      <!-- Header -->
      <view class="cal-header">
        <view class="cal-title-wrap">
          <view class="cal-icon-box">
            <image :src="UI_ICONS.calendarGreen" class="cal-icon-img" mode="aspectFit" />
          </view>
          <view>
            <view class="cal-title">打球日历</view>
            <view class="cal-sub">每一次上场，都留下印记。</view>
          </view>
        </view>
        <view class="cal-close-btn" @tap="close">✕</view>
      </view>

      <!-- Year Switcher -->
      <view class="year-nav">
        <view class="year-arrow" @tap="changeYear(-1)">‹</view>
        <view class="year-label num">{{ year }} 年 <text class="year-caret">⌄</text></view>
        <view class="year-arrow" @tap="changeYear(1)">›</view>
      </view>

      <!-- Heatmap Grid (Mon - Sun x 53 weeks, auto-scrolled to H2 Jun-Dec) -->
      <view class="heatmap-container">
        <view class="weekday-col">
          <view class="month-spacer"></view>
          <view v-for="w in ['一','二','三','四','五','六','日']" :key="w" class="weekday-txt">{{ w }}</view>
        </view>

        <scroll-view
          scroll-x
          class="heatmap-scroll"
          :scroll-left="scrollLeft"
          :show-scrollbar="false"
        >
          <view class="weeks-wrap">
            <view
              v-for="(col, cIdx) in weekColumns"
              :key="cIdx"
              class="week-col"
            >
              <view class="month-lbl">{{ col.monthLabel }}</view>
              <view
                v-for="(cell, rIdx) in col.days"
                :key="rIdx"
                class="heat-cell"
                :class="[
                  'lv-' + cell.level,
                  cell.outOfYear ? 'is-empty' : '',
                  selectedDate === cell.dateStr ? 'is-selected' : ''
                ]"
                @tap="onSelectCell(cell)"
              ></view>
            </view>
          </view>
        </scroll-view>
      </view>

      <!-- Selected Day Quick Info -->
      <view v-if="selectedDayInfo" class="day-spotlight">
        <view class="spot-left">
          <text class="spot-date num">{{ selectedDayInfo.label }}</text>
          <text class="spot-detail">{{ selectedDayInfo.summary }}</text>
        </view>
        <text v-if="selectedDayInfo.cost > 0" class="spot-cost num">¥{{ selectedDayInfo.cost }}</text>
      </view>

      <!-- Legend -->
      <view class="legend-row">
        <text class="legend-tip">颜色越深，当天打球越久。</text>
        <view class="legend-swatches">
          <view class="swatch lv-1"></view>
          <view class="swatch lv-2"></view>
          <view class="swatch lv-3"></view>
          <view class="swatch lv-4"></view>
        </view>
      </view>

      <view class="cal-divider"></view>

      <!-- Monthly Distribution Bar Chart -->
      <view class="dist-title">月度上场分布</view>
      <view class="month-chart">
        <view
          v-for="(m, idx) in monthlyCounts"
          :key="idx"
          class="m-bar-col"
          @tap="activeMonth = idx + 1"
        >
          <view class="m-bar-track">
            <view
              v-if="activeMonth === idx + 1"
              class="m-tooltip num"
            >
              {{ m.count }}场
              <view class="m-tooltip-arrow"></view>
            </view>
            <view
              class="m-bar-fill"
              :class="{ 'is-active': activeMonth === idx + 1, 'is-zero': m.count === 0 }"
              :style="{ height: m.heightRpx + 'rpx' }"
            ></view>
          </view>
          <text class="m-bar-lbl num" :class="{ 'is-active-txt': activeMonth === idx + 1 }">{{ idx + 1 }}月</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { store, formatMonthDayCN, getWeekdayLabel } from '../utils/store'
import { UI_ICONS } from '../utils/icons'

const props = defineProps({
  visible: { type: Boolean, default: false }
})
const emit = defineEmits(['close'])

const year = ref(2026)
const activeMonth = ref(12)
const selectedDate = ref('')
const scrollLeft = ref(420)

watch(
  () => props.visible,
  (val) => {
    if (val) {
      // Auto focus latest session year/month
      const latest = store.sessions.find((s) => !s.isExpenseOnly)
      if (latest) {
        const [y, m] = latest.date.split('-').map(Number)
        year.value = y
        activeMonth.value = m
        selectedDate.value = latest.date
      }
      scrollLeft.value = 415
      setTimeout(() => {
        scrollLeft.value = 420
      }, 40)
    }
  }
)

function close() {
  emit('close')
}

function changeYear(delta) {
  year.value += delta
  selectedDate.value = ''
}

const dayHoursMap = computed(() => {
  const map = {}
  store.sessions.forEach((s) => {
    if (s.isExpenseOnly) return
    if (!s.date.startsWith(String(year.value))) return
    map[s.date] = (map[s.date] || 0) + Number(s.duration || 0)
  })
  return map
})

function hoursToLevel(h) {
  if (!h || h <= 0) return 0
  if (h <= 1) return 1
  if (h <= 2) return 2
  if (h <= 3) return 3
  return 4
}

const weekColumns = computed(() => {
  const y = year.value
  const jan1 = new Date(y, 0, 1)
  // Monday = 0 .. Sunday = 6
  const jan1Dow = (jan1.getDay() + 6) % 7
  const start = new Date(y, 0, 1 - jan1Dow)
  const dec31 = new Date(y, 11, 31)

  const cols = []
  let cur = new Date(start)
  let lastLabeledMonth = -1

  while (cur <= dec31) {
    const days = []
    let monthLabel = ''
    for (let r = 0; r < 7; r++) {
      const cy = cur.getFullYear()
      const cm = cur.getMonth() + 1
      const cd = cur.getDate()
      const dateStr = `${cy}-${String(cm).padStart(2, '0')}-${String(cd).padStart(2, '0')}`
      const outOfYear = cy !== y
      if (!outOfYear && cd <= 7 && cm !== lastLabeledMonth) {
        monthLabel = `${cm}月`
        lastLabeledMonth = cm
      }
      const hrs = outOfYear ? 0 : dayHoursMap.value[dateStr] || 0
      days.push({
        dateStr,
        outOfYear,
        hours: hrs,
        level: outOfYear ? 0 : hoursToLevel(hrs)
      })
      cur.setDate(cur.getDate() + 1)
    }
    cols.push({ monthLabel, days })
  }
  return cols
})

function onSelectCell(cell) {
  if (cell.outOfYear) return
  selectedDate.value = cell.dateStr
  const [, m] = cell.dateStr.split('-').map(Number)
  activeMonth.value = m
}

const selectedDayInfo = computed(() => {
  if (!selectedDate.value) return null
  const list = store.sessions.filter((s) => s.date === selectedDate.value && !s.isExpenseOnly)
  const label = `${formatMonthDayCN(selectedDate.value)} (${getWeekdayLabel(selectedDate.value)})`
  if (!list.length) {
    return { label, summary: '当日休息，未记录上场', cost: 0 }
  }
  const hrs = list.reduce((a, b) => a + Number(b.duration || 0), 0)
  const cost = list.reduce((a, b) => a + Number(b.totalCost || 0), 0)
  const venues = [...new Set(list.map((s) => s.venue).filter(Boolean))].join(' / ')
  return {
    label,
    summary: `上场 ${list.length} 场 · 共 ${hrs} 小时${venues ? ' · ' + venues : ''}`,
    cost
  }
})

const monthlyCounts = computed(() => {
  const counts = Array(12).fill(0)
  const prefix = String(year.value) + '-'
  store.sessions.forEach((s) => {
    if (s.isExpenseOnly || !s.date.startsWith(prefix)) return
    const m = Number(s.date.slice(5, 7))
    if (m >= 1 && m <= 12) counts[m - 1]++
  })
  const max = Math.max(1, ...counts)
  return counts.map((count) => ({
    count,
    heightRpx: count === 0 ? 8 : Math.max(24, Math.round((count / max) * 140))
  }))
})
</script>

<style scoped>
.cal-sheet {
  padding-left: 34rpx;
  padding-right: 34rpx;
}

.cal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30rpx;
}

.cal-title-wrap {
  display: flex;
  align-items: center;
  gap: 22rpx;
}

.cal-icon-box {
  width: 72rpx;
  height: 72rpx;
  border-radius: 20rpx;
  background: #EDF7F1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cal-icon-img {
  width: 44rpx;
  height: 44rpx;
}

.cal-title {
  font-size: 38rpx;
  font-weight: 700;
  color: #15201A;
  line-height: 1.25;
}

.cal-sub {
  font-size: 24rpx;
  color: #8A968F;
  margin-top: 4rpx;
}

.cal-close-btn {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  background: #F2F5F3;
  color: #3A463F;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.year-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 10rpx 0 28rpx;
  padding: 0 8rpx;
}

.year-arrow {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background: #F5F7F6;
  color: #7D8982;
  font-size: 38rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.year-label {
  font-size: 34rpx;
  font-weight: 700;
  color: #16211B;
}

.year-caret {
  font-size: 26rpx;
  color: #5A665F;
  margin-left: 8rpx;
}

.heatmap-container {
  display: flex;
  align-items: flex-start;
}

.weekday-col {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-right: 14rpx;
  flex-shrink: 0;
}

.month-spacer {
  height: 34rpx;
  margin-bottom: 6rpx;
}

.weekday-txt {
  height: 24rpx;
  line-height: 24rpx;
  font-size: 21rpx;
  color: #8D9892;
}

.heatmap-scroll {
  width: calc(100% - 44rpx);
  white-space: nowrap;
}

.weeks-wrap {
  display: inline-flex;
  gap: 8rpx;
  padding-bottom: 6rpx;
}

.week-col {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.month-lbl {
  height: 34rpx;
  line-height: 34rpx;
  font-size: 22rpx;
  color: #7D8982;
  margin-bottom: 6rpx;
  overflow: visible;
}

.heat-cell {
  width: 24rpx;
  height: 24rpx;
  border-radius: 6rpx;
  background: #E8F4EB;
  transition: transform 0.12s ease;
}

.heat-cell.is-empty {
  opacity: 0.25;
}

.heat-cell.is-selected {
  outline: 3rpx solid #125E3A;
  transform: scale(1.12);
}

.lv-0 { background: #E7F4EA; }
.lv-1 { background: #BDE5B2; }
.lv-2 { background: #7BC86E; }
.lv-3 { background: #3A9E56; }
.lv-4 { background: #0E6E3C; }

.day-spotlight {
  margin-top: 20rpx;
  padding: 18rpx 22rpx;
  background: #F2F9F4;
  border-radius: 18rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.spot-left {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.spot-date {
  font-size: 25rpx;
  font-weight: 700;
  color: #163022;
}

.spot-detail {
  font-size: 23rpx;
  color: #4D6658;
}

.spot-cost {
  font-size: 28rpx;
  font-weight: 700;
  color: #137347;
}

.legend-row {
  margin-top: 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.legend-tip {
  font-size: 23rpx;
  color: #8A968F;
}

.legend-swatches {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.swatch {
  width: 32rpx;
  height: 32rpx;
  border-radius: 8rpx;
}

.cal-divider {
  height: 1rpx;
  background: #ECF1EE;
  margin: 30rpx 0 28rpx;
}

.dist-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #16211B;
  margin-bottom: 18rpx;
}

.month-chart {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 10rpx;
  align-items: end;
  padding-top: 64rpx;
}

.m-bar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.m-bar-track {
  height: 150rpx;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  position: relative;
}

.m-bar-fill {
  width: 38rpx;
  border-radius: 10rpx 10rpx 6rpx 6rpx;
  background: linear-gradient(180deg, #C9EC9E 0%, #9FD984 100%);
  transition: height 0.25s ease, background 0.2s ease;
}

.m-bar-fill.is-active {
  background: linear-gradient(180deg, #6DC166 0%, #24864B 100%);
}

.m-bar-fill.is-zero {
  background: #D6ECC0;
}

.m-tooltip {
  position: absolute;
  bottom: calc(100% - 6rpx);
  transform: translateY(10rpx);
  background: #0F6D3E;
  color: #FFFFFF;
  font-size: 22rpx;
  font-weight: 700;
  padding: 8rpx 16rpx;
  border-radius: 14rpx;
  white-space: nowrap;
  z-index: 5;
  margin-bottom: 14rpx;
}

.m-bar-track .m-tooltip {
  position: relative;
  bottom: auto;
  transform: none;
  margin-bottom: 12rpx;
}

.m-tooltip-arrow {
  position: absolute;
  left: 50%;
  bottom: -8rpx;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 8rpx solid transparent;
  border-right: 8rpx solid transparent;
  border-top: 9rpx solid #0F6D3E;
}

.m-bar-lbl {
  margin-top: 14rpx;
  font-size: 21rpx;
  color: #5C6861;
}

.m-bar-lbl.is-active-txt {
  color: #137347;
  font-weight: 700;
}
</style>
