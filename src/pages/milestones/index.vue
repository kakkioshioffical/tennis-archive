<template>
  <view class="ms-page">
    <view class="ms-hero">
      <view class="ms-h-left">
        <view class="ms-h-title">网球生涯里程碑</view>
        <view class="ms-h-sub">每一次踏上球场，都在点亮新的荣誉印记</view>
      </view>
      <view class="ms-score num">{{ unlockedCount }}<text class="ms-total"> / {{ badges.length }}</text></view>
    </view>

    <view class="badge-grid">
      <view
        v-for="b in badges"
        :key="b.id"
        class="ta-card b-card"
        :class="{ 'is-locked': !b.unlocked }"
      >
        <view class="b-icon-ring" :class="{ 'is-gold': b.unlocked }">
          <text class="b-emoji">{{ b.icon }}</text>
        </view>
        <text class="b-name">{{ b.title }}</text>
        <text class="b-desc">{{ b.desc }}</text>

        <view class="b-prog-bar">
          <view class="b-prog-fill" :style="{ width: b.percent + '%' }"></view>
        </view>
        <text class="b-prog-txt num">
          {{ b.unlocked ? '已达成' : `${b.current} / ${b.target}` }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { requireAuth } from '../../utils/auth'
import { store } from '../../utils/store'

onShow(() => {
  requireAuth()
})

const badges = computed(() => {
  const playSessions = store.sessions.filter((s) => !s.isExpenseOnly)
  const count = playSessions.length
  const hours = Math.round(playSessions.reduce((a, s) => a + Number(s.duration || 0), 0) * 10) / 10
  const kcal = Math.round(playSessions.reduce((a, s) => a + Number(s.calories || 0), 0))
  const uniqueCourts = new Set(playSessions.map((s) => s.venue).filter(Boolean)).size
  const matchCount = playSessions.filter((s) => (s.playType || '').includes('比赛')).length
  const racketCount = store.rackets.length

  const defs = [
    { id: 'first', icon: '🎾', title: '初识网球', desc: '完成人生第 1 场上场记录', current: count, target: 1 },
    { id: 's25', icon: '🌱', title: '球场常客', desc: '累计上场达到 25 场', current: count, target: 25 },
    { id: 's50', icon: '⚡', title: '半百热爱', desc: '累计上场达到 50 场', current: count, target: 50 },
    { id: 's100', icon: '🏆', title: '百场俱乐部', desc: '累计上场突破 100 场', current: count, target: 100 },
    { id: 'h100', icon: '⏱️', title: '百小时挥拍', desc: '累计在场时长达 100 小时', current: hours, target: 100 },
    { id: 'h200', icon: '🔥', title: '两百小时铁人', desc: '累计在场时长达 200 小时', current: hours, target: 200 },
    { id: 'kcal30k', icon: '💪', title: '燃脂暴汗王', desc: '网球累计消耗 30,000 千卡', current: kcal, target: 30000 },
    { id: 'courts5', icon: '🗺️', title: '球馆探索家', desc: '打卡解锁 5 座不同网球场', current: uniqueCourts, target: 5 },
    { id: 'match15', icon: '🥇', title: '赛场实战派', desc: '参与单打或双打比赛 15 场', current: matchCount, target: 15 },
    { id: 'racket2', icon: '🎒', title: '双拍武库', desc: '装备库拥有 2 支及以上球拍', current: racketCount, target: 2 }
  ]

  return defs.map((d) => {
    const unlocked = d.current >= d.target
    const percent = Math.min(100, Math.round((d.current / d.target) * 100))
    return { ...d, unlocked, percent }
  })
})

const unlockedCount = computed(() => badges.value.filter((b) => b.unlocked).length)
</script>

<style scoped>
.ms-page {
  min-height: 100vh;
  background: #F4F7F5;
  padding: 24rpx;
}

.ms-hero {
  background: linear-gradient(135deg, #136F44 0%, #0D4B2E 100%);
  border-radius: 30rpx;
  padding: 34rpx 32rpx;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.ms-h-title {
  font-size: 36rpx;
  font-weight: 800;
}

.ms-h-sub {
  margin-top: 8rpx;
  font-size: 23rpx;
  color: rgba(255, 255, 255, 0.82);
}

.ms-score {
  font-size: 52rpx;
  font-weight: 800;
  color: #D7F26B;
}

.ms-total {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.72);
}

.badge-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18rpx;
}

.b-card {
  padding: 30rpx 22rpx 26rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.b-card.is-locked {
  opacity: 0.68;
}

.b-icon-ring {
  width: 108rpx;
  height: 108rpx;
  border-radius: 50%;
  background: #EEF3F0;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18rpx;
}

.b-icon-ring.is-gold {
  background: radial-gradient(circle, #FFF8E1 0%, #F5DFA0 100%);
  box-shadow: 0 8rpx 20rpx rgba(216, 155, 40, 0.22);
}

.b-emoji {
  font-size: 50rpx;
}

.b-name {
  font-size: 29rpx;
  font-weight: 800;
  color: #15201A;
}

.b-desc {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #7B8881;
  min-height: 62rpx;
  line-height: 1.4;
}

.b-prog-bar {
  margin-top: 16rpx;
  width: 100%;
  height: 12rpx;
  border-radius: 99rpx;
  background: #EAF1ED;
  overflow: hidden;
}

.b-prog-fill {
  height: 100%;
  border-radius: 99rpx;
  background: linear-gradient(90deg, #35A86C 0%, #137347 100%);
}

.b-prog-txt {
  margin-top: 10rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: #137347;
}
</style>
