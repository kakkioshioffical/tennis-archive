<template>
  <view class="home-page">
    <!-- Full-Bleed Hero Banner -->
    <view class="hero-wrap" :style="{ paddingTop: statusBarPx + 'px' }">
      <image class="hero-bg" :src="homeVisuals.heroImage" mode="aspectFill" />
      <view class="hero-overlay"></view>

      <view class="hero-content">
        <view class="hero-top-row">
          <image class="hero-wordmark" :src="WORDMARK_PLAY_TENNIS" mode="aspectFit" />
          <view class="hero-right-col">
            <text class="hero-slogan">{{ homeVisuals.slogan.line1 }}</text>
            <text class="hero-slogan">{{ homeVisuals.slogan.line2 }}</text>
            <view id="btn-open-calendar" class="calendar-pill" @tap="onOpenCalendar">
              <image :src="UI_ICONS.calendarWhite" class="pill-cal-ico" mode="aspectFit" />
              <text>打球日历</text>
              <text class="pill-arrow">›</text>
            </view>
          </view>
        </view>

        <view class="hero-life-block">
          <view class="life-label">我的网球生活</view>
          <view class="life-days-row">
            <text class="life-days num">{{ daysCount }}</text>
            <text class="life-days-unit">天</text>
          </view>
          <view class="life-since num">{{ authState.isLoggedIn && store.profile.startDate ? ('从 ' + formatDotDate(store.profile.startDate) + ' 开始') : '微信登录后开启你的专属网球生活' }}</view>
        </view>
      </view>
    </view>

    <!-- Main Body Container -->
    <view class="body-wrap">
      <!-- Floating Cumulative Summary Card -->
      <view class="ta-card summary-card">
        <view class="sum-grid">
          <view class="sum-item">
            <view class="sum-head">
              <image :src="UI_ICONS.courtBadge" class="sum-ico" mode="aspectFit" />
              <text>累计上场</text>
            </view>
            <view class="sum-val-row">
              <text class="sum-val num">{{ totalStats.count }}</text>
              <text class="sum-unit">场</text>
            </view>
          </view>

          <view class="sum-divider"></view>

          <view class="sum-item">
            <view class="sum-head">
              <image :src="UI_ICONS.clockGreen" class="sum-ico" mode="aspectFit" />
              <text>累计时长</text>
            </view>
            <view class="sum-val-row">
              <text class="sum-val num">{{ totalStats.hours }}</text>
              <text class="sum-unit">小时</text>
            </view>
          </view>

          <view class="sum-divider"></view>

          <view class="sum-item">
            <view class="sum-head">
              <image :src="UI_ICONS.walletGreen" class="sum-ico" mode="aspectFit" />
              <text>累计投入</text>
            </view>
            <view class="sum-val-row">
              <text class="sum-yen num">¥</text>
              <text class="sum-val num">{{ formatMoney(totalStats.cost) }}</text>
            </view>
          </view>
        </view>

        <view id="btn-view-stats" class="ta-btn-primary sum-cta" @tap="goStats">
          <text>查看我的网球数据</text>
          <text class="cta-arrow">›</text>
        </view>
      </view>

      <!-- Recent Activity -->
      <view class="sec-head">
        <text class="sec-title">最近动态</text>
        <view class="sec-more" @tap="goHistory">
          <text>查看全部</text>
          <text class="more-arr">›</text>
        </view>
      </view>

      <view
        v-if="latestSession"
        class="ta-card recent-card"
        @tap="activeSession = latestSession"
      >
        <view class="rec-top">
          <view class="rec-left">
            <view class="rec-ico-box">
              <image :src="UI_ICONS.calendarGreen" class="rec-ico" mode="aspectFit" />
            </view>
            <view class="rec-date-col">
              <view class="rec-date num">
                {{ formatMonthDayCN(latestSession.date) }}（{{ getWeekdayLabel(latestSession.date) }}）
              </view>
              <view v-if="latestSession.venue || latestSession.playType" class="rec-venue">
                {{ latestSession.venue || '网球场' }}
                <text v-if="latestSession.playType"> · {{ latestSession.playType }}</text>
              </view>
            </view>
          </view>

          <view class="rec-right">
            <view class="rec-dur num">
              {{ latestSession.isExpenseOnly ? '单独支出' : latestSession.duration + '小时' }}
            </view>
            <view class="rec-cost num">¥{{ formatMoney(latestSession.totalCost) }}</view>
          </view>
        </view>

        <view class="rec-foot">
          <view class="rec-cal">
            <image :src="UI_ICONS.flameDropGreen" class="rec-flame" mode="aspectFit" />
            <text class="num">消耗 {{ latestSession.calories || 0 }} 千卡</text>
          </view>
          <text class="rec-chevron">›</text>
        </view>
      </view>

      <view v-else class="ta-card empty-card" @tap="goRecord">
        <text class="empty-txt">{{ authState.isLoggedIn ? '还没有上场记录，点击记录你的第一场网球吧' : '游客模式暂无数据，微信登录后开启专属网球档案' }}</text>
        <view class="ta-btn-primary empty-btn">{{ authState.isLoggedIn ? '+ 记录一场' : '去微信登录' }}</view>
      </view>

      <!-- Monthly Overview -->
      <view class="sec-head">
        <text class="sec-title">本月概览</text>
        <view class="sec-more" @tap="goStats">
          <text class="num">{{ currentMonthInfo.month }}月</text>
          <text class="more-arr">›</text>
        </view>
      </view>

      <view class="month-card" @tap="onOpenCalendar">
        <!-- 3 Mini Bar Sparklines matching IMG_0802 -->
        <view class="spark-grid">
          <view class="spark-group">
            <view
              v-for="(h, i) in sparkBars.sessions"
              :key="'s' + i"
              class="spark-bar"
              :class="{ 'is-mid': h >= 50 }"
              :style="{ height: h + 'rpx' }"
            ></view>
          </view>
          <view class="spark-group">
            <view
              v-for="(h, i) in sparkBars.hours"
              :key="'h' + i"
              class="spark-bar"
              :class="{ 'is-peak': h >= 76, 'is-mid': h >= 48 && h < 76 }"
              :style="{ height: h + 'rpx' }"
            ></view>
          </view>
          <view class="spark-group">
            <view
              v-for="(h, i) in sparkBars.cost"
              :key="'c' + i"
              class="spark-bar"
              :class="{ 'is-mid': h >= 50 }"
              :style="{ height: h + 'rpx' }"
            ></view>
          </view>
        </view>

        <view class="m-stats-grid">
          <view class="m-stat">
            <view class="m-val-row">
              <text class="m-val num">{{ currentMonthInfo.count }}</text>
              <text class="m-unit">场</text>
            </view>
            <text class="m-lbl">本月上场</text>
          </view>

          <view class="m-div"></view>

          <view class="m-stat">
            <view class="m-val-row">
              <text class="m-val num">{{ currentMonthInfo.hours }}</text>
              <text class="m-unit">小时</text>
            </view>
            <text class="m-lbl">本月时长</text>
          </view>

          <view class="m-div"></view>

          <view class="m-stat">
            <view class="m-val-row">
              <text class="m-yen num">¥</text>
              <text class="m-val num">{{ formatMoney(currentMonthInfo.cost) }}</text>
            </view>
            <text class="m-lbl">本月花费</text>
          </view>
        </view>
      </view>

      <!-- Bottom Tennis Quote Card -->
      <view class="quote-card">
        <image class="quote-bg" :src="homeVisuals.quoteBg" mode="aspectFill" />
        <view class="quote-mask"></view>
        <view class="quote-inner">
          <text class="quote-mark">“</text>
          <view class="quote-texts">
            <text class="quote-line1">{{ homeVisuals.quote.text }}</text>
            <text class="quote-line2">{{ homeVisuals.quote.author }}</text>
          </view>
        </view>
      </view>

      <!-- #ifdef H5 -->
      <view v-if="hasCloudZip" class="ta-card mp-dl-card">
        <view class="mp-dl-info">
          <text class="mp-dl-title">📦 导入到微信开发者工具</text>
          <text class="mp-dl-sub">点击下载已编译好的小程序包，解压后在微信开发者工具点「导入」选择该文件夹即可直接运行</text>
        </view>
        <view class="mp-dl-btns">
          <view class="ta-btn-primary mp-dl-btn" @tap="downloadMpZip">下载微信小程序导入包 (.zip)</view>
          <view class="mp-dl-btn-sec" @tap="downloadSrcZip">下载完整 uni-app 源码包 (.zip)</view>
        </view>
      </view>
      <!-- #endif -->
    </view>

    <!-- Modals -->
    <CalendarSheet :visible="showCalendar" @close="showCalendar = false" />
    <SessionDetailSheet :session="activeSession" @close="activeSession = null" />
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  store,
  getDaysSinceStart,
  formatDotDate,
  formatMonthDayCN,
  getWeekdayLabel,
  formatMoney,
  getTodayStr
} from '../../utils/store'
import { authState, requireAuth } from '../../utils/auth'
import { WORDMARK_PLAY_TENNIS, UI_ICONS } from '../../utils/icons'
import { getHomeVisuals } from '../../utils/visualRotation.js'
import CalendarSheet from '../../components/CalendarSheet.vue'
import SessionDetailSheet from '../../components/SessionDetailSheet.vue'

const showCalendar = ref(false)
const activeSession = ref(null)
const hasCloudZip = ref(false)
const homeVisuals = ref(getHomeVisuals())
let hasShownOnce = false

onShow(() => {
  if (!hasShownOnce) {
    hasShownOnce = true
    return
  }
  homeVisuals.value = getHomeVisuals()
})

onMounted(() => {
  // #ifdef H5
  if (typeof fetch === 'function') {
    fetch('/download/tennis-archive-mp-weixin.zip', { method: 'HEAD' })
      .then((r) => {
        if (r.ok && (r.headers.get('content-type') || '').includes('zip')) {
          hasCloudZip.value = true
        }
      })
      .catch(() => {})
  }
  // #endif
})

const sys = uni.getSystemInfoSync ? uni.getSystemInfoSync() : { statusBarHeight: 20 }
const statusBarPx = Math.max(18, sys.statusBarHeight || 20)

const daysCount = computed(() => getDaysSinceStart())

const totalStats = computed(() => {
  let count = 0
  let hours = 0
  let cost = 0
  store.sessions.forEach((s) => {
    if (!s.isExpenseOnly) {
      count++
      hours += Number(s.duration || 0)
    }
    cost += Number(s.totalCost || 0)
  })
  return {
    count,
    hours: Math.round(hours * 10) / 10,
    cost: Math.round(cost)
  }
})

const latestSession = computed(() => {
  return store.sessions.length ? store.sessions[0] : null
})

const currentMonthInfo = computed(() => {
  // Anchor on today's year-month (or latest session's year-month if user has sessions in current month)
  const todayYm = getTodayStr().slice(0, 7)
  const ym = store.sessions.some((s) => s.date.startsWith(todayYm))
    ? todayYm
    : (store.sessions[0]?.date.slice(0, 7) || todayYm)
  const monthNum = Number(ym.slice(5, 7))

  let count = 0
  let hours = 0
  let cost = 0
  const buckets = [0, 0, 0, 0, 0, 0]
  const hourBuckets = [0, 0, 0, 0, 0, 0]
  const costBuckets = [0, 0, 0, 0, 0, 0]

  store.sessions.forEach((s) => {
    if (!s.date.startsWith(ym)) return
    const day = Number(s.date.slice(8, 10))
    const bIdx = Math.min(5, Math.floor((day - 1) / 5))
    if (!s.isExpenseOnly) {
      count++
      hours += Number(s.duration || 0)
      buckets[bIdx]++
      hourBuckets[bIdx] += Number(s.duration || 0)
    }
    cost += Number(s.totalCost || 0)
    costBuckets[bIdx] += Number(s.totalCost || 0)
  })

  return {
    ym,
    month: monthNum,
    count,
    hours: Math.round(hours * 10) / 10,
    cost: Math.round(cost),
    buckets,
    hourBuckets,
    costBuckets
  }
})

const sparkBars = computed(() => {
  // Guest mode or empty month: flat low baseline, no fake highs
  if (!authState.isLoggedIn) {
    const flat = [22, 22, 22, 22, 22, 22]
    return { sessions: flat, hours: flat, cost: flat }
  }
  const info = currentMonthInfo.value
  if (info.count === 0 && info.cost === 0) {
    const flat = [22, 22, 22, 22, 22, 22]
    return { sessions: flat, hours: flat, cost: flat }
  }
  // Decorative + data-driven 6-capsule sparklines styled like IMG_0802
  const norm = (arr, minH, maxH, fallback) => {
    const total = arr.reduce((a, b) => a + b, 0)
    if (total === 0) return fallback
    const mx = Math.max(1, ...arr)
    return arr.map((v, idx) => {
      if (v === 0) return minH + (idx % 2) * 4
      return Math.round(minH + (v / mx) * (maxH - minH))
    })
  }
  return {
    sessions: norm(currentMonthInfo.value.buckets, 34, 58, [34, 34, 52, 42, 54, 44]),
    hours: norm(currentMonthInfo.value.hourBuckets, 34, 84, [42, 34, 42, 84, 34, 34]),
    cost: norm(currentMonthInfo.value.costBuckets, 34, 54, [36, 36, 46, 38, 36, 48])
  }
})

function onOpenCalendar() {
  if (!requireAuth()) return
  showCalendar.value = true
}

function goStats() {
  if (!requireAuth()) return
  uni.navigateTo({ url: '/pages/stats/index' })
}

function goHistory() {
  if (!requireAuth()) return
  uni.navigateTo({ url: '/pages/history/index' })
}

function goRecord() {
  if (!requireAuth()) return
  uni.switchTab({ url: '/pages/record/index' })
}

function downloadMpZip() {
  // #ifdef H5
  window.open('/download/tennis-archive-mp-weixin.zip', '_blank')
  // #endif
}

function downloadSrcZip() {
  // #ifdef H5
  window.open('/download/tennis-life-full-project.zip', '_blank')
  // #endif
}
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  background: #F4F7F5;
  padding-bottom: 40rpx;
}

.hero-wrap {
  position: relative;
  width: 100%;
  min-height: 590rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.hero-bg {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.hero-overlay {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  background: linear-gradient(
    180deg,
    rgba(9, 28, 18, 0.42) 0%,
    rgba(11, 37, 23, 0.25) 48%,
    rgba(14, 45, 28, 0.58) 100%
  );
}

.hero-content {
  position: relative;
  z-index: 3;
  padding: 56rpx 36rpx 92rpx;
}

.hero-top-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.hero-wordmark {
  width: 256rpx;
  height: 140rpx;
  margin-left: -4rpx;
}

.hero-right-col {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding-top: 24rpx;
}

.hero-slogan {
  color: rgba(255, 255, 255, 0.92);
  font-size: 26rpx;
  line-height: 1.55;
  letter-spacing: 1rpx;
  text-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.28);
}

.calendar-pill {
  margin-top: 18rpx;
  padding: 12rpx 24rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.2);
  border: 1rpx solid rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  gap: 10rpx;
  color: #FFFFFF;
  font-size: 24rpx;
  font-weight: 500;
}

.calendar-pill:active {
  background: rgba(255, 255, 255, 0.32);
}

.pill-cal-ico {
  width: 26rpx;
  height: 26rpx;
}

.pill-arrow {
  font-size: 28rpx;
  line-height: 1;
  margin-left: 2rpx;
}

.hero-life-block {
  margin-top: 6rpx;
}

.life-label {
  font-size: 36rpx;
  font-weight: 700;
  color: #FFFFFF;
  letter-spacing: 1rpx;
  text-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.3);
}

.life-days-row {
  display: flex;
  align-items: baseline;
  margin-top: 4rpx;
}

.life-days {
  font-size: 112rpx;
  font-weight: 800;
  color: #FFFFFF;
  line-height: 1.05;
  letter-spacing: -2rpx;
  text-shadow: 0 6rpx 24rpx rgba(0, 0, 0, 0.28);
}

.life-days-unit {
  font-size: 32rpx;
  color: rgba(255, 255, 255, 0.92);
  margin-left: 14rpx;
  font-weight: 500;
}

.life-since {
  margin-top: 10rpx;
  font-size: 27rpx;
  color: rgba(255, 255, 255, 0.86);
  letter-spacing: 0.5rpx;
}

.body-wrap {
  position: relative;
  z-index: 5;
  padding: 0 26rpx;
  margin-top: -64rpx;
}

.summary-card {
  padding: 36rpx 28rpx 30rpx;
  border-radius: 34rpx;
}

.sum-grid {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sum-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.sum-divider {
  width: 1rpx;
  height: 76rpx;
  background: #E8EEEA;
}

.sum-head {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 24rpx;
  color: #4A5750;
  margin-bottom: 18rpx;
}

.sum-ico {
  width: 28rpx;
  height: 28rpx;
}

.sum-val-row {
  display: flex;
  align-items: baseline;
}

.sum-val {
  font-size: 40rpx;
  font-weight: 800;
  color: #111A15;
}

.sum-yen {
  font-size: 26rpx;
  font-weight: 700;
  color: #111A15;
  margin-right: 4rpx;
}

.sum-unit {
  font-size: 23rpx;
  color: #5C6861;
  margin-left: 6rpx;
}

.sum-cta {
  margin-top: 32rpx;
  height: 88rpx;
  font-size: 29rpx;
  letter-spacing: 1rpx;
}

.cta-arrow {
  font-size: 34rpx;
  margin-left: 12rpx;
  font-weight: 400;
}

/* Section Heading */
.sec-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 36rpx 6rpx 20rpx;
}

.sec-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #141E18;
}

.sec-more {
  display: flex;
  align-items: center;
  gap: 6rpx;
  font-size: 26rpx;
  color: #7D8982;
}

.more-arr {
  font-size: 30rpx;
}

/* Recent Card */
.recent-card {
  padding: 28rpx 30rpx 22rpx;
}

.rec-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 22rpx;
  border-bottom: 1rpx solid #EFF3F0;
}

.rec-left {
  display: flex;
  align-items: center;
  gap: 22rpx;
  flex: 1;
}

.rec-ico-box {
  width: 74rpx;
  height: 74rpx;
  border-radius: 20rpx;
  background: #EAF6EE;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rec-ico {
  width: 38rpx;
  height: 38rpx;
}

.rec-date {
  font-size: 31rpx;
  font-weight: 700;
  color: #16211B;
}

.rec-venue {
  font-size: 23rpx;
  color: #7D8982;
  margin-top: 6rpx;
}

.rec-right {
  padding-left: 26rpx;
  border-left: 1rpx solid #EEF2EF;
  text-align: right;
}

.rec-dur {
  font-size: 30rpx;
  font-weight: 700;
  color: #16211B;
}

.rec-cost {
  font-size: 29rpx;
  font-weight: 700;
  color: #137347;
  margin-top: 6rpx;
}

.rec-foot {
  padding-top: 18rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.rec-cal {
  display: flex;
  align-items: center;
  gap: 10rpx;
  font-size: 25rpx;
  color: #637068;
}

.rec-flame {
  width: 28rpx;
  height: 28rpx;
}

.rec-chevron {
  font-size: 30rpx;
  color: #9AA59F;
}

.empty-card {
  padding: 44rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
}

.empty-txt {
  font-size: 26rpx;
  color: #7A8780;
}

.empty-btn {
  padding: 16rpx 44rpx;
  font-size: 27rpx;
}

/* Monthly Overview Card */
.month-card {
  background: linear-gradient(180deg, #ECF7F0 0%, #F4FAF6 100%);
  border: 1rpx solid #E0F0E6;
  border-radius: 30rpx;
  padding: 32rpx 24rpx 30rpx;
}

.spark-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24rpx;
  align-items: end;
  height: 92rpx;
  padding: 0 8rpx;
  margin-bottom: 24rpx;
}

.spark-group {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 8rpx;
  height: 100%;
}

.spark-bar {
  width: 26rpx;
  border-radius: 8rpx;
  background: linear-gradient(180deg, #96D3AC 0%, #B4E2C4 100%);
}

.spark-bar.is-mid {
  background: linear-gradient(180deg, #52AF79 0%, #80CA9D 100%);
}

.spark-bar.is-peak {
  background: linear-gradient(180deg, #1E7E4D 0%, #369B66 100%);
}

.m-stats-grid {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.m-stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.m-div {
  width: 1rpx;
  height: 58rpx;
  background: #DCECE2;
}

.m-val-row {
  display: flex;
  align-items: baseline;
  color: #137347;
}

.m-val {
  font-size: 36rpx;
  font-weight: 800;
  color: #137347;
}

.m-yen {
  font-size: 24rpx;
  font-weight: 700;
  margin-right: 2rpx;
}

.m-unit {
  font-size: 23rpx;
  font-weight: 600;
  margin-left: 4rpx;
}

.m-lbl {
  margin-top: 8rpx;
  font-size: 23rpx;
  color: #7D8C84;
}

/* Bottom Quote Card */
.quote-card {
  margin-top: 30rpx;
  position: relative;
  height: 152rpx;
  border-radius: 28rpx;
  overflow: hidden;
}

.quote-bg {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
}

.quote-mask {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, rgba(226, 243, 232, 0.96) 0%, rgba(226, 243, 232, 0.84) 62%, rgba(19, 78, 48, 0.25) 100%);
}

.quote-inner {
  position: relative;
  z-index: 2;
  height: 100%;
  padding: 0 32rpx;
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.quote-mark {
  font-size: 72rpx;
  font-family: Georgia, serif;
  color: #7FBF99;
  line-height: 0.8;
  margin-top: 14rpx;
}

.quote-texts {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.quote-line1 {
  font-size: 28rpx;
  font-weight: 700;
  color: #1F4732;
}

.quote-line2 {
  font-size: 23rpx;
  color: #496E5A;
}

.mp-dl-card {
  margin-top: 26rpx;
  padding: 28rpx 28rpx;
  border: 2rpx solid #CDE6D8;
  background: #F7FCF9;
}

.mp-dl-info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.mp-dl-title {
  font-size: 29rpx;
  font-weight: 800;
  color: #137347;
}

.mp-dl-sub {
  font-size: 23rpx;
  color: #55685E;
  line-height: 1.5;
}

.mp-dl-btns {
  margin-top: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.mp-dl-btn {
  height: 82rpx;
  font-size: 27rpx;
}

.mp-dl-btn-sec {
  height: 76rpx;
  border-radius: 999rpx;
  border: 2rpx solid #137347;
  color: #137347;
  font-size: 25rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
