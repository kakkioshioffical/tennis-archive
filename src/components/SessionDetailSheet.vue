<template>
  <BottomSheet
    :visible="!!session"
    :title="session ? (session.isExpenseOnly ? '单独支出详情' : '上场记录详情') : ''"
    @close="emit('close')"
  >
    <view v-if="session">
      <view class="sd-head">
        <view>
          <view class="sd-date num">{{ formatMonthDayCN(session.date) }} ({{ getWeekdayLabel(session.date) }})</view>
          <view class="sd-meta">
            {{ session.isExpenseOnly ? '单独支出记录' : (session.playType || '网球练习') }}
            <text v-if="session.slot"> · {{ session.slot }}</text>
          </view>
        </view>
      </view>

      <view class="sd-kpi-grid">
        <view class="sd-kpi">
          <text class="sd-kpi-val num">{{ session.isExpenseOnly ? '—' : session.duration + 'h' }}</text>
          <text class="sd-kpi-lbl">上场时长</text>
        </view>
        <view class="sd-kpi">
          <text class="sd-kpi-val is-green num">¥{{ formatMoney(session.totalCost) }}</text>
          <text class="sd-kpi-lbl">本场支出</text>
        </view>
        <view class="sd-kpi">
          <text class="sd-kpi-val num">{{ session.calories || 0 }}</text>
          <text class="sd-kpi-lbl">消耗千卡</text>
        </view>
      </view>

      <view v-if="session.venue" class="sd-row">
        <text class="sd-row-lbl">球场地点</text>
        <view class="sd-venue-right">
          <view class="sd-venue-texts">
            <text class="sd-row-val">{{ session.venue }}</text>
            <text v-if="session.venueAddress" class="sd-venue-addr">{{ session.venueAddress }}</text>
          </view>
          <view v-if="hasCoords" class="sd-map-badge" @tap="openVenueInMap">查看地图 ›</view>
        </view>
      </view>

      <view v-if="expenseItems.length" class="sd-block">
        <view class="sd-block-title">支出明细</view>
        <view class="sd-chips">
          <view v-for="item in expenseItems" :key="item.name" class="sd-chip">
            <text>{{ item.name }}</text>
            <text class="sd-chip-amt num">¥{{ item.amount }}</text>
          </view>
        </view>
      </view>

      <view v-if="racketNames.length" class="sd-block">
        <view class="sd-block-title">使用球拍</view>
        <view class="sd-chips">
          <view v-for="rName in racketNames" :key="rName" class="sd-chip">
            🎾 {{ rName }}
          </view>
        </view>
      </view>

      <view v-if="moodInfo || (session.tags && session.tags.length) || session.note" class="sd-block">
        <view class="sd-block-title">本场感受</view>
        <view class="sd-tags">
          <view v-if="moodInfo" class="sd-tag is-mood">{{ moodInfo.emoji }} {{ moodInfo.label }}</view>
          <view v-for="t in (session.tags || [])" :key="t" class="sd-tag">{{ t }}</view>
        </view>
        <view v-if="session.note" class="sd-note">{{ session.note }}</view>
      </view>

      <view class="sd-actions">
        <view class="sd-btn sd-btn-del" @tap="onDelete">删除记录</view>
        <view class="sd-btn ta-btn-primary" @tap="onEdit">编辑本场</view>
      </view>
    </view>
  </BottomSheet>
</template>

<script setup>
import { computed } from 'vue'
import {
  store,
  MOOD_OPTIONS,
  formatMonthDayCN,
  getWeekdayLabel,
  formatMoney,
  deleteSessionById
} from '../utils/store'
import BottomSheet from './BottomSheet.vue'

const props = defineProps({
  session: { type: Object, default: null }
})
const emit = defineEmits(['close', 'deleted'])

const expenseItems = computed(() => {
  if (!props.session || !props.session.expenses) return []
  return Object.entries(props.session.expenses)
    .filter(([, amt]) => Number(amt) > 0)
    .map(([catId, amt]) => {
      const cat = store.categories.find((c) => c.id === catId)
      return { name: cat ? cat.name : catId, amount: Number(amt) }
    })
})

const racketNames = computed(() => {
  if (!props.session || !Array.isArray(props.session.racketIds)) return []
  return props.session.racketIds
    .map((id) => store.rackets.find((r) => r.id === id)?.name)
    .filter(Boolean)
})

const moodInfo = computed(() => {
  if (!props.session || !props.session.mood) return null
  return MOOD_OPTIONS.find((m) => m.key === props.session.mood) || null
})

const hasCoords = computed(
  () =>
    !!props.session &&
    typeof props.session.venueLat === 'number' &&
    typeof props.session.venueLng === 'number'
)

function openVenueInMap() {
  if (!hasCoords.value) return
  if (typeof uni.openLocation !== 'function') return
  uni.openLocation({
    latitude: Number(props.session.venueLat),
    longitude: Number(props.session.venueLng),
    name: props.session.venue || '网球场',
    address: props.session.venueAddress || '',
    fail: () =>
      uni.showToast({
        title: props.session.venueAddress || props.session.venue,
        icon: 'none'
      })
  })
}

function onEdit() {
  if (!props.session) return
  store.editingSessionId = props.session.id
  emit('close')
  uni.switchTab({ url: '/pages/record/index' })
}

function onDelete() {
  if (!props.session) return
  uni.showModal({
    title: '删除记录',
    content: '确定要删除这条网球记录吗？删除后统计数据将同步更新。',
    confirmColor: '#D64545',
    success: (res) => {
      if (res.confirm) {
        deleteSessionById(props.session.id)
        emit('deleted')
        emit('close')
        uni.showToast({ title: '已删除', icon: 'none' })
      }
    }
  })
}
</script>

<style scoped>
.sd-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 26rpx;
}

.sd-date {
  font-size: 36rpx;
  font-weight: 700;
  color: #16211B;
}

.sd-meta {
  font-size: 25rpx;
  color: #6B7871;
  margin-top: 6rpx;
}

.sd-close {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: #F2F5F3;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  color: #4E5B54;
}

.sd-kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
  background: #F4F9F6;
  padding: 24rpx 18rpx;
  border-radius: 24rpx;
  margin-bottom: 24rpx;
}

.sd-kpi {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
}

.sd-kpi-val {
  font-size: 34rpx;
  font-weight: 700;
  color: #16211B;
}

.sd-kpi-val.is-green {
  color: #137347;
}

.sd-kpi-lbl {
  font-size: 22rpx;
  color: #7D8A83;
}

.sd-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #EEF3F0;
}

.sd-row-lbl {
  font-size: 26rpx;
  color: #7A8780;
}

.sd-row-val {
  font-size: 27rpx;
  font-weight: 600;
  color: #16211B;
}

.sd-venue-right {
  display: flex;
  align-items: center;
  gap: 16rpx;
  max-width: 70%;
}

.sd-venue-texts {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4rpx;
}

.sd-venue-addr {
  font-size: 22rpx;
  color: #7D8A83;
  text-align: right;
}

.sd-map-badge {
  background: #EAF5EE;
  color: #137347;
  font-size: 22rpx;
  font-weight: 600;
  padding: 8rpx 18rpx;
  border-radius: 99rpx;
  flex-shrink: 0;
}

.sd-block {
  margin-top: 22rpx;
}

.sd-block-title {
  font-size: 25rpx;
  color: #7A8780;
  margin-bottom: 14rpx;
}

.sd-chips, .sd-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.sd-chip {
  background: #F3F7F4;
  padding: 12rpx 22rpx;
  border-radius: 16rpx;
  font-size: 25rpx;
  color: #24332B;
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.sd-chip-amt {
  color: #137347;
  font-weight: 700;
}

.sd-tag {
  background: #EAF5EE;
  color: #137347;
  font-size: 24rpx;
  padding: 10rpx 20rpx;
  border-radius: 99rpx;
  font-weight: 500;
}

.sd-tag.is-mood {
  background: #FFF6E3;
  color: #9F6B12;
}

.sd-note {
  margin-top: 16rpx;
  padding: 20rpx 22rpx;
  background: #F8FAF9;
  border-radius: 18rpx;
  font-size: 26rpx;
  color: #36433C;
  line-height: 1.55;
}

.sd-actions {
  margin-top: 34rpx;
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 20rpx;
}

.sd-btn {
  height: 88rpx;
  border-radius: 99rpx;
  font-size: 29rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sd-btn-del {
  background: #FDF1F1;
  color: #D14343;
}
</style>
