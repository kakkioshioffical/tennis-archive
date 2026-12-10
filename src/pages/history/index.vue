<template>
  <view class="hist-page">
    <!-- Search & Filter Header -->
    <view class="search-wrap">
      <input
        v-model="keyword"
        class="search-input"
        placeholder="搜索球场、心得或技术标签..."
        confirm-type="search"
      />
      <scroll-view scroll-x class="type-scroll" :show-scrollbar="false">
        <view class="type-chips">
          <view
            v-for="f in FILTERS"
            :key="f"
            class="t-chip"
            :class="{ 'is-on': activeFilter === f }"
            @tap="activeFilter = f"
          >
            {{ f }}
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- Grouped Month Sections -->
    <view v-if="groupedMonths.length === 0" class="empty-state">
      暂无匹配的往期记录
    </view>

    <view v-for="grp in groupedMonths" :key="grp.ym" class="m-group">
      <view class="m-group-head">
        <text class="m-ym num">{{ grp.title }}</text>
        <text class="m-meta num">{{ grp.count }}场 · {{ grp.hours }}h · ¥{{ formatMoney(grp.cost) }}</text>
      </view>

      <view class="ta-card m-list-card">
        <view
          v-for="(item, idx) in grp.items"
          :key="item.id"
          class="h-row"
          :class="{ 'is-last': idx === grp.items.length - 1 }"
          @tap="activeSession = item"
        >
          <view class="h-left">
            <view class="h-date-row">
              <text class="h-date num">{{ formatMonthDayCN(item.date) }}</text>
              <text class="h-wk">{{ getWeekdayLabel(item.date) }}</text>
              <text class="h-badge" :class="{ 'is-exp': item.isExpenseOnly }">
                {{ item.isExpenseOnly ? '单独支出' : (item.playType || '对拉练习') }}
              </text>
            </view>
            <view class="h-sub">
              {{ item.venue || '网球场' }}
              <text v-if="!item.isExpenseOnly"> · {{ formatDurationVerbose(item.duration) }}</text>
            </view>
            <view v-if="item.note" class="h-note">{{ item.note }}</view>
          </view>

          <view class="h-right">
            <text class="h-cost num">¥{{ formatMoney(item.totalCost) }}</text>
            <text v-if="!item.isExpenseOnly" class="h-cal num">{{ item.calories || 0 }}千卡</text>
          </view>
        </view>
      </view>
    </view>

    <view class="bottom-dock fixed-within-phone">
      <view class="ta-btn-primary dock-btn" @tap="goAddPast">＋ 补充往期记录</view>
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
  formatMonthDayCN,
  getWeekdayLabel,
  formatDurationVerbose,
  formatMoney
} from '../../utils/store'
import SessionDetailSheet from '../../components/SessionDetailSheet.vue'

onShow(() => {
  requireAuth()
})

const FILTERS = ['全部', '对拉练习', '双打比赛', '单打比赛', '教练私教', '团练畅打', '发球机练习', '单独支出']
const keyword = ref('')
const activeFilter = ref('全部')
const activeSession = ref(null)

const filteredList = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return store.sessions.filter((s) => {
    if (activeFilter.value === '单独支出' && !s.isExpenseOnly) return false
    if (activeFilter.value !== '全部' && activeFilter.value !== '单独支出') {
      if (s.isExpenseOnly || s.playType !== activeFilter.value) return false
    }
    if (!kw) return true
    const hay = [s.venue, s.note, s.playType, ...(s.tags || [])].filter(Boolean).join(' ').toLowerCase()
    return hay.includes(kw)
  })
})

const groupedMonths = computed(() => {
  const map = new Map()
  filteredList.value.forEach((s) => {
    const ym = s.date.slice(0, 7)
    if (!map.has(ym)) {
      const [y, m] = ym.split('-').map(Number)
      map.set(ym, { ym, title: `${y}年${m}月`, count: 0, hours: 0, cost: 0, items: [] })
    }
    const g = map.get(ym)
    if (!s.isExpenseOnly) {
      g.count++
      g.hours = Math.round((g.hours + Number(s.duration || 0)) * 10) / 10
    }
    g.cost += Number(s.totalCost || 0)
    g.items.push(s)
  })
  return Array.from(map.values())
})

function goAddPast() {
  uni.switchTab({ url: '/pages/record/index' })
}
</script>

<style scoped>
.hist-page {
  min-height: 100vh;
  background: #F4F7F5;
  padding: 20rpx 24rpx 180rpx;
}

.search-wrap {
  margin-bottom: 24rpx;
}

.search-input {
  height: 80rpx;
  background: #FFFFFF;
  border-radius: 99rpx;
  padding: 0 30rpx;
  font-size: 26rpx;
  box-shadow: 0 4rpx 18rpx rgba(15, 58, 36, 0.04);
}

.type-scroll {
  width: 100%;
  white-space: nowrap;
  margin-top: 18rpx;
}

.type-chips {
  display: inline-flex;
  gap: 14rpx;
}

.t-chip {
  padding: 12rpx 26rpx;
  border-radius: 99rpx;
  background: #FFFFFF;
  color: #4E5B54;
  font-size: 24rpx;
  font-weight: 500;
}

.t-chip.is-on {
  background: #137347;
  color: #FFFFFF;
  font-weight: 700;
}

.empty-state {
  padding: 120rpx 0;
  text-align: center;
  color: #87948D;
  font-size: 27rpx;
}

.m-group {
  margin-bottom: 28rpx;
}

.m-group-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 0 8rpx 14rpx;
}

.m-ym {
  font-size: 31rpx;
  font-weight: 800;
  color: #16211B;
}

.m-meta {
  font-size: 24rpx;
  color: #6E7B74;
}

.m-list-card {
  padding: 6rpx 26rpx;
}

.h-row {
  padding: 24rpx 0;
  border-bottom: 1rpx solid #EEF3F0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.h-row.is-last {
  border-bottom: none;
}

.h-left {
  flex: 1;
  padding-right: 20rpx;
}

.h-date-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.h-date {
  font-size: 29rpx;
  font-weight: 700;
  color: #16211B;
}

.h-wk {
  font-size: 23rpx;
  color: #828F88;
}

.h-badge {
  background: #EAF6EE;
  color: #137347;
  font-size: 21rpx;
  padding: 4rpx 14rpx;
  border-radius: 99rpx;
  font-weight: 600;
}

.h-badge.is-exp {
  background: #FFF5E4;
  color: #A86B14;
}

.h-sub {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #5C6861;
}

.h-note {
  margin-top: 8rpx;
  font-size: 23rpx;
  color: #85928B;
}

.h-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6rpx;
}

.h-cost {
  font-size: 30rpx;
  font-weight: 700;
  color: #137347;
}

.h-cal {
  font-size: 22rpx;
  color: #88958E;
}

.bottom-dock {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 18rpx 30rpx calc(24rpx + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, rgba(244, 247, 245, 0) 0%, #F4F7F5 35%);
}

.dock-btn {
  height: 92rpx;
  font-size: 30rpx;
}
</style>
