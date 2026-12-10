<template>
  <view class="eq-page">
    <!-- Top Summary Banner -->
    <view class="eq-banner">
      <view>
        <view class="eq-b-title">我的球拍装备库</view>
        <view class="eq-b-sub">自动追踪每支球拍的上场时长与穿线周期</view>
      </view>
      <view class="eq-b-count num">{{ store.rackets.length }} 支</view>
    </view>

    <!-- Racket Cards -->
    <view v-for="rk in racketListWithStats" :key="rk.id" class="ta-card rk-card" @tap="openEditor(rk)">
      <view class="rk-main">
        <view class="rk-art">
          <image :src="getRacketSvg(rk.theme)" class="rk-img" mode="aspectFit" />
        </view>

        <view class="rk-body">
          <view class="rk-title-row">
            <text class="rk-title">{{ rk.name }}</text>
            <text v-if="rk.hours >= 35" class="restring-tag">建议换线</text>
          </view>

          <view class="rk-specs">
            <text v-if="rk.weight">{{ rk.weight }}</text>
            <text v-if="rk.headSize"> · {{ rk.headSize }}</text>
            <text v-if="rk.price"> · ¥{{ rk.price }}</text>
          </view>

          <view class="rk-string-box">
            <view class="rs-line">
              <text class="rs-lbl">球线：</text>
              <text class="rs-val">{{ rk.stringModel || '未填写球线型号' }}</text>
            </view>
            <view class="rs-line">
              <text class="rs-lbl">磅数：</text>
              <text class="rs-val num">{{ rk.tension || '52 lbs' }}</text>
              <text v-if="rk.stringDate" class="rs-date num">（{{ rk.stringDate }} 穿线）</text>
            </view>
          </view>

          <view class="rk-usage-row">
            <view class="ru-item">
              <text class="ru-val num">{{ rk.sessions }}</text>
              <text class="ru-lbl">上场场次</text>
            </view>
            <view class="ru-item">
              <text class="ru-val num">{{ rk.hours }}h</text>
              <text class="ru-lbl">累计挥拍</text>
            </view>
            <view class="ru-edit">编辑 ›</view>
          </view>
        </view>
      </view>
    </view>

    <view class="bottom-dock fixed-within-phone">
      <view class="ta-btn-primary dock-btn" @tap="openEditor(null)">＋ 添加新球拍</view>
    </view>

    <!-- Add / Edit Racket Sheet -->
    <view v-if="showSheet" class="ta-mask" @tap="showSheet = false">
      <view class="ta-sheet" @tap.stop>
        <view class="ta-sheet-handle"></view>
        <view class="sh-head">{{ draft.id ? '编辑球拍档案' : '添加新球拍' }}</view>

        <view class="f-group">
          <text class="f-lbl">球拍型号名称</text>
          <input v-model="draft.name" class="f-input" placeholder="如：Wilson Blade 98 V9" />
        </view>

        <view class="f-group">
          <text class="f-lbl">球拍涂装配色</text>
          <view class="theme-row">
            <view
              v-for="th in THEMES"
              :key="th.key"
              class="th-pill"
              :class="{ 'is-on': draft.theme === th.key }"
              @tap="draft.theme = th.key"
            >
              {{ th.label }}
            </view>
          </view>
        </view>

        <view class="f-grid-2">
          <view class="f-group">
            <text class="f-lbl">空拍重量</text>
            <input v-model="draft.weight" class="f-input" placeholder="如：285g / 300g" />
          </view>
          <view class="f-group">
            <text class="f-lbl">拍面大小</text>
            <input v-model="draft.headSize" class="f-input" placeholder="如：98 / 100 sq.in" />
          </view>
        </view>

        <view class="f-grid-2">
          <view class="f-group">
            <text class="f-lbl">当前球线型号</text>
            <input v-model="draft.stringModel" class="f-input" placeholder="如：ALU Power 125" />
          </view>
          <view class="f-group">
            <text class="f-lbl">穿线磅数</text>
            <input v-model="draft.tension" class="f-input" placeholder="如：52 / 50 lbs" />
          </view>
        </view>

        <view class="f-grid-2">
          <view class="f-group">
            <text class="f-lbl">最近穿线日期</text>
            <picker mode="date" :value="draft.stringDate" @change="(e) => (draft.stringDate = e.detail.value)">
              <view class="f-input f-picker num">{{ draft.stringDate }}</view>
            </picker>
          </view>
          <view class="f-group">
            <text class="f-lbl">购入价格 (¥)</text>
            <input v-model="draft.price" type="number" class="f-input num" placeholder="1500" />
          </view>
        </view>

        <view class="sh-actions">
          <view v-if="draft.id" class="del-btn" @tap="handleDelete">删除</view>
          <view class="ta-btn-primary save-btn-flex" @tap="handleSave">保存球拍</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { requireAuth } from '../../utils/auth'
import { store, getTodayStr, saveRacket, deleteRacket } from '../../utils/store'
import { getRacketSvg } from '../../utils/icons'

onShow(() => {
  requireAuth()
})

const THEMES = [
  { key: 'clash', label: '红黑古铜' },
  { key: 'puredrive', label: '电光蓝绿' },
  { key: 'blade', label: '极光翠绿' },
  { key: 'speed', label: '经典黑白' },
  { key: 'ezone', label: '深海冰蓝' }
]

const showSheet = ref(false)
const draft = reactive({
  id: '',
  name: '',
  theme: 'blade',
  weight: '300g',
  headSize: '100 sq.in',
  stringModel: '',
  tension: '52 / 50 lbs',
  stringDate: getTodayStr(),
  price: ''
})

const racketListWithStats = computed(() => {
  return store.rackets.map((r) => {
    let sessions = 0
    let hours = 0
    store.sessions.forEach((s) => {
      if (!s.isExpenseOnly && Array.isArray(s.racketIds) && s.racketIds.includes(r.id)) {
        sessions++
        hours += Number(s.duration || 0)
      }
    })
    return {
      ...r,
      sessions,
      hours: Math.round(hours * 10) / 10
    }
  })
})

function openEditor(rk) {
  if (rk) {
    draft.id = rk.id
    draft.name = rk.name
    draft.theme = rk.theme || 'clash'
    draft.weight = rk.weight || ''
    draft.headSize = rk.headSize || ''
    draft.stringModel = rk.stringModel || ''
    draft.tension = rk.tension || ''
    draft.stringDate = rk.stringDate || getTodayStr()
    draft.price = rk.price ? String(rk.price) : ''
  } else {
    draft.id = ''
    draft.name = ''
    draft.theme = 'blade'
    draft.weight = '285g'
    draft.headSize = '100 sq.in'
    draft.stringModel = 'Luxilon ALU Power 125'
    draft.tension = '52 / 50 lbs'
    draft.stringDate = getTodayStr()
    draft.price = ''
  }
  showSheet.value = true
}

function handleSave() {
  if (!draft.name.trim()) {
    uni.showToast({ title: '请输入球拍型号名称', icon: 'none' })
    return
  }
  saveRacket({
    id: draft.id || undefined,
    name: draft.name.trim(),
    theme: draft.theme,
    weight: draft.weight,
    headSize: draft.headSize,
    stringModel: draft.stringModel,
    tension: draft.tension,
    stringDate: draft.stringDate,
    price: draft.price ? Number(draft.price) : 0
  })
  showSheet.value = false
  uni.showToast({ title: '球拍已保存', icon: 'success' })
}

function handleDelete() {
  uni.showModal({
    title: '移除球拍',
    content: '确定要从装备库删除这支球拍吗？',
    confirmColor: '#D64545',
    success: (res) => {
      if (res.confirm) {
        deleteRacket(draft.id)
        showSheet.value = false
        uni.showToast({ title: '已删除', icon: 'none' })
      }
    }
  })
}
</script>

<style scoped>
.eq-page {
  min-height: 100vh;
  background: #F4F7F5;
  padding: 24rpx 24rpx 180rpx;
}

.eq-banner {
  background: linear-gradient(135deg, #137347 0%, #0E5836 100%);
  border-radius: 28rpx;
  padding: 32rpx 30rpx;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.eq-b-title {
  font-size: 34rpx;
  font-weight: 800;
}

.eq-b-sub {
  margin-top: 8rpx;
  font-size: 23rpx;
  color: rgba(255, 255, 255, 0.84);
}

.eq-b-count {
  font-size: 44rpx;
  font-weight: 800;
  color: #D2EF68;
}

.rk-card {
  padding: 28rpx 26rpx;
  margin-bottom: 22rpx;
}

.rk-main {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.rk-art {
  width: 130rpx;
  height: 224rpx;
  border-radius: 22rpx;
  background: #F3F8F5;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rk-img {
  width: 108rpx;
  height: 196rpx;
}

.rk-body {
  flex: 1;
  min-width: 0;
}

.rk-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.rk-title {
  font-size: 31rpx;
  font-weight: 800;
  color: #15201A;
}

.restring-tag {
  font-size: 20rpx;
  background: #FFF3E0;
  color: #C77711;
  padding: 4rpx 14rpx;
  border-radius: 99rpx;
  font-weight: 600;
  flex-shrink: 0;
}

.rk-specs {
  margin-top: 6rpx;
  font-size: 23rpx;
  color: #7D8A83;
}

.rk-string-box {
  margin-top: 16rpx;
  background: #F6F9F7;
  border-radius: 16rpx;
  padding: 14rpx 18rpx;
}

.rs-line {
  font-size: 23rpx;
  line-height: 1.6;
}

.rs-lbl {
  color: #7D8A83;
}

.rs-val {
  color: #1F2E26;
  font-weight: 600;
}

.rs-date {
  color: #8A968F;
  font-size: 21rpx;
}

.rk-usage-row {
  margin-top: 18rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ru-item {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}

.ru-val {
  font-size: 30rpx;
  font-weight: 800;
  color: #137347;
}

.ru-lbl {
  font-size: 22rpx;
  color: #7D8A83;
}

.ru-edit {
  font-size: 24rpx;
  color: #137347;
  font-weight: 600;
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

/* Sheet Form */
.sh-head {
  font-size: 34rpx;
  font-weight: 700;
  margin-bottom: 24rpx;
}

.f-group {
  margin-bottom: 20rpx;
}

.f-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
}

.f-lbl {
  display: block;
  font-size: 23rpx;
  color: #6E7B74;
  margin-bottom: 10rpx;
}

.f-input {
  height: 78rpx;
  background: #F3F7F4;
  border-radius: 16rpx;
  padding: 0 22rpx;
  font-size: 26rpx;
}

.f-picker {
  display: flex;
  align-items: center;
}

.theme-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.th-pill {
  padding: 12rpx 22rpx;
  border-radius: 99rpx;
  background: #F3F7F4;
  font-size: 24rpx;
  color: #36433C;
}

.th-pill.is-on {
  background: #137347;
  color: #FFFFFF;
  font-weight: 700;
}

.sh-actions {
  margin-top: 26rpx;
  display: flex;
  gap: 18rpx;
}

.del-btn {
  width: 160rpx;
  height: 88rpx;
  border-radius: 99rpx;
  background: #FDF1F1;
  color: #D14343;
  font-size: 28rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.save-btn-flex {
  flex: 1;
  height: 88rpx;
  font-size: 29rpx;
}
</style>
