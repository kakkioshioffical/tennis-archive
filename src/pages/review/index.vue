<template>
  <view class="rev-page">
    <!-- Top Overview Strip -->
    <view class="ta-card rev-summary">
      <view class="rs-col">
        <text class="rs-v num">¥{{ avgPerHour }}</text>
        <text class="rs-l">平均每小时成本</text>
      </view>
      <view class="rs-sep"></view>
      <view class="rs-col">
        <text class="rs-v num">{{ avgHoursPerWeek }}h</text>
        <text class="rs-l">周均打球时长</text>
      </view>
      <view class="rs-sep"></view>
      <view class="rs-col">
        <text class="rs-v">{{ favPlayType }}</text>
        <text class="rs-l">最常打球方式</text>
      </view>
    </view>

    <!-- Play Type Breakdown -->
    <view class="ta-card rev-card">
      <view class="rc-title">🎾 打球类型分布</view>
      <view v-for="pt in playTypeStats" :key="pt.name" class="bar-item">
        <view class="bi-head">
          <text class="bi-name">{{ pt.name }}</text>
          <text class="bi-val num">{{ pt.count }} 场（{{ pt.percent }}%）</text>
        </view>
        <view class="bi-track">
          <view class="bi-fill" :style="{ width: pt.percent + '%' }"></view>
        </view>
      </view>
    </view>

    <!-- Expense Breakdown -->
    <view class="ta-card rev-card">
      <view class="rc-title">👛 网球投入构成</view>
      <view v-for="ex in expenseStats" :key="ex.name" class="bar-item">
        <view class="bi-head">
          <text class="bi-name">{{ ex.name }}</text>
          <text class="bi-val num">¥{{ formatMoney(ex.amount) }}（{{ ex.percent }}%）</text>
        </view>
        <view class="bi-track">
          <view class="bi-fill is-amber" :style="{ width: ex.percent + '%' }"></view>
        </view>
      </view>
    </view>

    <!-- Technical Highlight Tags Cloud -->
    <view class="ta-card rev-card">
      <view class="rc-title">✨ 高频手感与技术关键词</view>
      <view v-if="tagRanking.length === 0" class="empty-tip">记录本场感受后将在此生成你的技术画像</view>
      <view class="tag-cloud">
        <view v-for="tg in tagRanking" :key="tg.tag" class="tc-pill">
          <text>{{ tg.tag }}</text>
          <text class="tc-cnt num">×{{ tg.count }}</text>
        </view>
      </view>
    </view>

    <!-- Top Courts Visited -->
    <view class="ta-card rev-card">
      <view class="rc-title">📍 常去网球场 TOP 5</view>
      <view v-for="(ct, idx) in courtRanking" :key="ct.venue" class="court-row">
        <view class="cr-left">
          <text class="cr-rank num" :class="{ 'is-top': idx < 3 }">{{ idx + 1 }}</text>
          <text class="cr-name">{{ ct.venue }}</text>
        </view>
        <text class="cr-cnt num">{{ ct.count }} 场 · {{ ct.hours }}h</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { requireAuth } from '../../utils/auth'
import { store, getDaysSinceStart, formatMoney } from '../../utils/store'

onShow(() => {
  requireAuth()
})

const playSessions = computed(() => store.sessions.filter((s) => !s.isExpenseOnly))

const avgPerHour = computed(() => {
  const hrs = playSessions.value.reduce((a, s) => a + Number(s.duration || 0), 0)
  const cost = store.sessions.reduce((a, s) => a + Number(s.totalCost || 0), 0)
  return hrs > 0 ? Math.round(cost / hrs) : 0
})

const avgHoursPerWeek = computed(() => {
  const hrs = playSessions.value.reduce((a, s) => a + Number(s.duration || 0), 0)
  const weeks = Math.max(1, getDaysSinceStart() / 7)
  return Math.round((hrs / weeks) * 10) / 10
})

const playTypeStats = computed(() => {
  const map = {}
  const total = playSessions.value.length || 1
  playSessions.value.forEach((s) => {
    const k = s.playType || '对拉练习'
    map[k] = (map[k] || 0) + 1
  })
  return Object.entries(map)
    .map(([name, count]) => ({ name, count, percent: Math.round((count / total) * 100) }))
    .sort((a, b) => b.count - a.count)
})

const favPlayType = computed(() => playTypeStats.value[0]?.name || '对拉练习')

const expenseStats = computed(() => {
  const map = {}
  let total = 0
  store.sessions.forEach((s) => {
    Object.entries(s.expenses || {}).forEach(([cid, amt]) => {
      const v = Number(amt || 0)
      if (v > 0) {
        map[cid] = (map[cid] || 0) + v
        total += v
      }
    })
  })
  if (total === 0) return []
  return Object.entries(map)
    .map(([cid, amount]) => {
      const cat = store.categories.find((c) => c.id === cid)
      return {
        name: cat ? cat.name : cid,
        amount,
        percent: Math.round((amount / total) * 100)
      }
    })
    .sort((a, b) => b.amount - a.amount)
})

const tagRanking = computed(() => {
  const map = {}
  playSessions.value.forEach((s) => {
    ;(s.tags || []).forEach((t) => {
      map[t] = (map[t] || 0) + 1
    })
  })
  return Object.entries(map)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
})

const courtRanking = computed(() => {
  const map = {}
  playSessions.value.forEach((s) => {
    const v = s.venue || '默认网球场'
    if (!map[v]) map[v] = { venue: v, count: 0, hours: 0 }
    map[v].count++
    map[v].hours = Math.round((map[v].hours + Number(s.duration || 0)) * 10) / 10
  })
  return Object.values(map)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
})
</script>

<style scoped>
.rev-page {
  min-height: 100vh;
  background: #F4F7F5;
  padding: 24rpx;
}

.rev-summary {
  padding: 28rpx 16rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22rpx;
}

.rs-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.rs-sep {
  width: 1rpx;
  height: 58rpx;
  background: #E8EEEA;
}

.rs-v {
  font-size: 32rpx;
  font-weight: 800;
  color: #137347;
}

.rs-l {
  font-size: 22rpx;
  color: #7D8A83;
}

.rev-card {
  padding: 28rpx 28rpx 22rpx;
  margin-bottom: 22rpx;
}

.rc-title {
  font-size: 30rpx;
  font-weight: 800;
  color: #15201A;
  margin-bottom: 22rpx;
}

.bar-item {
  margin-bottom: 20rpx;
}

.bi-head {
  display: flex;
  justify-content: space-between;
  font-size: 25rpx;
  color: #24332B;
  margin-bottom: 8rpx;
}

.bi-val {
  color: #5C6861;
  font-weight: 600;
}

.bi-track {
  height: 14rpx;
  border-radius: 99rpx;
  background: #EBF2EE;
  overflow: hidden;
}

.bi-fill {
  height: 100%;
  border-radius: 99rpx;
  background: linear-gradient(90deg, #32A36A 0%, #137347 100%);
}

.bi-fill.is-amber {
  background: linear-gradient(90deg, #E8B143 0%, #C88819 100%);
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.tc-pill {
  background: #ECF7F0;
  color: #137347;
  padding: 12rpx 22rpx;
  border-radius: 99rpx;
  font-size: 25rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.tc-cnt {
  font-size: 22rpx;
  opacity: 0.8;
}

.empty-tip {
  font-size: 25rpx;
  color: #88958E;
  padding: 16rpx 0;
}

.court-row {
  padding: 18rpx 0;
  border-bottom: 1rpx solid #EFF3F0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.court-row:last-child {
  border-bottom: none;
}

.cr-left {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.cr-rank {
  width: 42rpx;
  height: 42rpx;
  border-radius: 12rpx;
  background: #EEF3F0;
  color: #5C6861;
  font-size: 23rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cr-rank.is-top {
  background: #137347;
  color: #FFFFFF;
}

.cr-name {
  font-size: 27rpx;
  font-weight: 600;
  color: #16211B;
}

.cr-cnt {
  font-size: 25rpx;
  color: #6B7871;
}
</style>
