<template>
  <view v-if="visible" class="ta-mask" @tap="handleMaskTap">
    <view class="vm-sheet" @tap.stop>
      <view class="vm-header">
        <text class="vm-title">选择网球场</text>
        <text class="vm-close" @tap="emit('close')">✕</text>
      </view>

      <!-- 地图可视化区 -->
      <view class="vm-map-wrap">
        <!-- #ifdef MP-WEIXIN -->
        <map
          class="vm-native-map"
          :latitude="centerLat"
          :longitude="centerLng"
          :scale="13"
          :markers="wxMarkers"
          show-location
          @markertap="handleMarkerTap"
        />
        <!-- #endif -->

        <!-- #ifndef MP-WEIXIN -->
        <view class="vm-radar-map">
          <view class="vm-radar-grid"></view>
          <view class="vm-radar-center">
            <view class="vm-pulse"></view>
            <text class="vm-coord-text">{{ centerLat.toFixed(4) }}, {{ centerLng.toFixed(4) }}</text>
          </view>
          <view
            v-for="pin in radarPins"
            :key="pin.venue.id"
            class="vm-radar-pin"
            :class="{ 'vm-radar-pin-active': activeVenueId === pin.venue.id }"
            :style="{ left: pin.left + '%', top: pin.top + '%' }"
            @tap="handleRadarPinTap(pin)"
          >
            <text class="vm-radar-pin-label">{{ pin.venue.name }}</text>
          </view>
        </view>
        <!-- #endif -->
      </view>

      <!-- 地图下方操作栏 -->
      <view class="vm-map-actions">
        <text class="vm-status">{{ statusMsg }}</text>
        <view class="vm-action-btns">
          <text class="vm-action-btn" @tap="initLocationAndFetch">重新定位</text>
          <!-- #ifdef MP-WEIXIN -->
          <text class="vm-action-btn vm-action-btn-primary" @tap="handleOpenNativeMap">微信地图选点</text>
          <!-- #endif -->
        </view>
      </view>

      <!-- 关键词检索栏 -->
      <view class="vm-search-row">
        <input
          v-model="searchKeyword"
          class="vm-input"
          confirm-type="search"
          placeholder="搜索网球场关键词（如：奥体、室内、朝阳）"
          @confirm="handleKeywordSearch()"
        />
        <text class="vm-search-btn" @tap="handleKeywordSearch()">搜索球场</text>
      </view>

      <!-- 快捷关键词胶囊 -->
      <view class="vm-quick-tags">
        <text
          v-for="kw in quickKeywords"
          :key="kw"
          class="vm-quick-tag"
          @tap="handleKeywordSearch(kw)"
        >{{ kw }}</text>
      </view>

      <!-- 候选列表 -->
      <scroll-view scroll-y class="vm-list">
        <view
          v-if="searchKeyword.trim()"
          class="vm-custom-row"
          @tap="handleConfirmCustom"
        >
          <text class="vm-custom-text">直接选用输入名称：{{ searchKeyword.trim() }}</text>
        </view>

        <view v-if="loading" class="vm-loading">
          <text class="vm-loading-text">正在搜索网球场...</text>
        </view>

        <view
          v-for="v in venues"
          :key="v.id"
          class="vm-venue-row"
          :class="{ 'vm-venue-row-active': activeVenueId === v.id }"
          @tap="handlePickVenue(v)"
        >
          <view class="vm-venue-info">
            <text class="vm-venue-name">{{ v.name }}</text>
            <text class="vm-venue-address">{{ v.address }}</text>
          </view>
          <view class="vm-venue-right">
            <text class="vm-venue-distance">{{ v.distanceText }}</text>
            <text class="vm-venue-pick">选用</text>
          </view>
        </view>

        <view v-if="!loading && venues.length === 0" class="vm-empty">
          <text class="vm-empty-text">暂无匹配的网球场，试试其他关键词</text>
        </view>

        <view v-if="historyVenues.length > 0" class="vm-history">
          <text class="vm-history-title">历史常用球场</text>
          <view class="vm-history-tags">
            <text
              v-for="(hv, idx) in historyVenues"
              :key="idx"
              class="vm-history-tag"
              @tap="handlePickHistory(hv)"
            >{{ hv }}</text>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { DEFAULT_COORDS, getUserLocation, searchTennisVenues } from '../utils/location'

const props = defineProps({
  visible: { type: Boolean, default: false },
  currentVenue: { type: String, default: '' },
  historyVenues: { type: Array, default: () => [] }
})

const emit = defineEmits(['close', 'select'])

const centerLat = ref(DEFAULT_COORDS.latitude)
const centerLng = ref(DEFAULT_COORDS.longitude)
const searchKeyword = ref('')
const venues = ref([])
const loading = ref(false)
const statusMsg = ref('正在定位附近网球场...')
const activeVenueId = ref('')

const quickKeywords = ['附近网球场', '奥体', '室内', '北京', '上海', '深圳']

const wxMarkers = computed(() => {
  return venues.value.slice(0, 10).map((v, idx) => ({
    id: idx + 1,
    latitude: v.latitude,
    longitude: v.longitude,
    width: 28,
    height: 28,
    iconPath: '/static/tabbar/record-active.png',
    callout: {
      content: v.name,
      color: '#16211B',
      fontSize: 12,
      borderRadius: 8,
      bgColor: '#FFFFFF',
      padding: 6,
      display: activeVenueId.value === v.id ? 'ALWAYS' : 'BYCLICK'
    }
  }))
})

const radarPins = computed(() => {
  const list = venues.value.slice(0, 6)
  const total = list.length || 1
  return list.map((venue, idx) => {
    const angle = (idx / total) * Math.PI * 2 - Math.PI / 2
    const radius = 32
    const left = 50 + Math.cos(angle) * radius
    const top = 50 + Math.sin(angle) * radius
    return { venue, left, top }
  })
})

watch(
  () => props.visible,
  (val) => {
    if (val) {
      initLocationAndFetch()
    }
  }
)

async function initLocationAndFetch() {
  loading.value = true
  statusMsg.value = '正在定位附近网球场...'
  try {
    const loc = await getUserLocation()
    if (loc) {
      centerLat.value = loc.latitude
      centerLng.value = loc.longitude
      statusMsg.value = loc.message || '已定位当前位置'
    }
    const list = await searchTennisVenues({
      latitude: centerLat.value,
      longitude: centerLng.value,
      keyword: searchKeyword.value
    })
    venues.value = Array.isArray(list) ? list : []
    if (venues.value.length > 0) {
      activeVenueId.value = venues.value[0].id
    } else {
      activeVenueId.value = ''
    }
  } catch (e) {
    statusMsg.value = '定位失败，请重试'
    venues.value = []
  } finally {
    loading.value = false
  }
}

async function handleKeywordSearch(presetKw) {
  if (typeof presetKw === 'string') {
    searchKeyword.value = presetKw === '附近网球场' ? '' : presetKw
  }
  loading.value = true
  try {
    const list = await searchTennisVenues({
      latitude: centerLat.value,
      longitude: centerLng.value,
      keyword: searchKeyword.value
    })
    venues.value = Array.isArray(list) ? list : []
    if (venues.value.length > 0) {
      activeVenueId.value = venues.value[0].id
      const first = venues.value[0]
      if (Number(first.distanceMeters) > 30000) {
        centerLat.value = first.latitude
        centerLng.value = first.longitude
      }
    } else {
      activeVenueId.value = ''
    }
  } catch (e) {
    venues.value = []
  } finally {
    loading.value = false
  }
}

function handleMarkerTap(e) {
  const markerId = e && e.detail ? e.detail.markerId : (e && e.markerId)
  const idx = Number(markerId) - 1
  const target = venues.value[idx]
  if (target) {
    activeVenueId.value = target.id
    centerLat.value = target.latitude
    centerLng.value = target.longitude
    uni.showToast({ title: target.name, icon: 'none' })
  }
}

function handleRadarPinTap(pin) {
  activeVenueId.value = pin.venue.id
  handlePickVenue(pin.venue)
}

function handleOpenNativeMap() {
  uni.chooseLocation({
    latitude: centerLat.value,
    longitude: centerLng.value,
    success: (res) => {
      if (res && (res.name || res.address)) {
        emit('select', {
          name: res.name || res.address,
          address: res.address || '',
          latitude: Number(res.latitude),
          longitude: Number(res.longitude)
        })
        emit('close')
      }
    }
  })
}

function handlePickVenue(v) {
  emit('select', {
    name: v.name,
    address: v.address || '',
    latitude: v.latitude,
    longitude: v.longitude
  })
  emit('close')
}

function handleConfirmCustom() {
  const name = searchKeyword.value.trim()
  if (!name) return
  emit('select', {
    name,
    address: '',
    latitude: centerLat.value,
    longitude: centerLng.value
  })
  emit('close')
}

function handlePickHistory(name) {
  emit('select', {
    name,
    address: '',
    latitude: centerLat.value,
    longitude: centerLng.value
  })
  emit('close')
}

function handleMaskTap() {
  emit('close')
}
</script>

<style scoped>
.vm-sheet {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  padding: 24rpx 28rpx 40rpx;
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -8rpx 32rpx rgba(0, 0, 0, 0.12);
}

.vm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 16rpx;
}

.vm-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #16211b;
}

.vm-close {
  font-size: 32rpx;
  color: #8a938d;
  padding: 8rpx 12rpx;
}

.vm-map-wrap {
  width: 100%;
  border-radius: 20rpx;
  overflow: hidden;
  margin-bottom: 16rpx;
}

.vm-native-map {
  width: 100%;
  height: 280rpx;
}

.vm-radar-map {
  position: relative;
  width: 100%;
  height: 280rpx;
  border-radius: 20rpx;
  background: linear-gradient(135deg, #0f3d2e 0%, #1a5c43 100%);
  overflow: hidden;
}

.vm-radar-grid {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background-image: linear-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.08) 1px, transparent 1px);
  background-size: 40rpx 40rpx;
}

.vm-radar-center {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.vm-pulse {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background: #4a9eff;
  box-shadow: 0 0 0 8rpx rgba(74, 158, 255, 0.3);
}

.vm-coord-text {
  margin-top: 8rpx;
  font-size: 18rpx;
  color: rgba(255, 255, 255, 0.7);
}

.vm-radar-pin {
  position: absolute;
  transform: translate(-50%, -50%);
  background: rgba(255, 255, 255, 0.92);
  border-radius: 12rpx;
  padding: 6rpx 10rpx;
  max-width: 160rpx;
}

.vm-radar-pin-active {
  background: #4a9eff;
}

.vm-radar-pin-label {
  font-size: 18rpx;
  color: #16211b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
}

.vm-radar-pin-active .vm-radar-pin-label {
  color: #ffffff;
}

.vm-map-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.vm-status {
  font-size: 22rpx;
  color: #8a938d;
  flex: 1;
  margin-right: 12rpx;
}

.vm-action-btns {
  display: flex;
  align-items: center;
}

.vm-action-btn {
  font-size: 22rpx;
  color: #1a5c43;
  padding: 8rpx 16rpx;
  border: 1rpx solid #1a5c43;
  border-radius: 24rpx;
  margin-left: 12rpx;
}

.vm-action-btn-primary {
  background: #1a5c43;
  color: #ffffff;
}

.vm-search-row {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
}

.vm-input {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  background: #f4f6f5;
  border-radius: 16rpx;
  padding: 0 20rpx;
  font-size: 26rpx;
  color: #16211b;
}

.vm-search-btn {
  margin-left: 16rpx;
  height: 80rpx;
  line-height: 80rpx;
  padding: 0 24rpx;
  background: #1a5c43;
  color: #ffffff;
  font-size: 26rpx;
  border-radius: 16rpx;
}

.vm-quick-tags {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 16rpx;
}

.vm-quick-tag {
  font-size: 22rpx;
  color: #1a5c43;
  background: #e8f2ed;
  border-radius: 24rpx;
  padding: 8rpx 20rpx;
  margin-right: 12rpx;
  margin-bottom: 12rpx;
}

.vm-list {
  max-height: 420rpx;
}

.vm-custom-row {
  padding: 20rpx;
  background: #f4f6f5;
  border-radius: 16rpx;
  margin-bottom: 12rpx;
}

.vm-custom-text {
  font-size: 26rpx;
  color: #1a5c43;
}

.vm-loading {
  padding: 32rpx;
  text-align: center;
}

.vm-loading-text {
  font-size: 24rpx;
  color: #8a938d;
}

.vm-venue-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx;
  border-radius: 16rpx;
  margin-bottom: 12rpx;
  background: #f9faf9;
}

.vm-venue-row-active {
  background: #e8f2ed;
}

.vm-venue-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-right: 16rpx;
}

.vm-venue-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #16211b;
  margin-bottom: 6rpx;
}

.vm-venue-address {
  font-size: 22rpx;
  color: #8a938d;
}

.vm-venue-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.vm-venue-distance {
  font-size: 22rpx;
  color: #8a938d;
  margin-bottom: 8rpx;
}

.vm-venue-pick {
  font-size: 22rpx;
  color: #ffffff;
  background: #1a5c43;
  border-radius: 20rpx;
  padding: 6rpx 20rpx;
}

.vm-empty {
  padding: 40rpx;
  text-align: center;
}

.vm-empty-text {
  font-size: 24rpx;
  color: #8a938d;
}

.vm-history {
  margin-top: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #eef1ef;
}

.vm-history-title {
  font-size: 24rpx;
  color: #8a938d;
  margin-bottom: 12rpx;
  display: block;
}

.vm-history-tags {
  display: flex;
  flex-wrap: wrap;
}

.vm-history-tag {
  font-size: 22rpx;
  color: #1a5c43;
  background: #e8f2ed;
  border-radius: 24rpx;
  padding: 8rpx 20rpx;
  margin-right: 12rpx;
  margin-bottom: 12rpx;
}
</style>
