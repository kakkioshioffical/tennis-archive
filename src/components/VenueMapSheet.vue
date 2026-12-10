<template>
  <view v-if="visible" class="ta-mask" @tap="handleMaskTap" @touchmove.stop.prevent>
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
        <view class="vm-status-wrap">
          <text class="vm-status">{{ summaryText }}</text>
          <text class="vm-status-hint">{{ locationHint }}</text>
          <view class="vm-source-row">
            <text class="vm-source-badge">{{ providerBadgeText }}</text>
            <text class="vm-key-link" @tap="toggleKeyConfig">{{ showKeyConfig ? '收起配置' : '配置实时地图Key' }}</text>
          </view>
        </view>
        <view class="vm-action-btns">
          <text class="vm-action-btn" @tap="initLocationAndFetch">重新定位</text>
          <!-- #ifdef MP-WEIXIN -->
          <text class="vm-action-btn vm-action-btn-primary" @tap="handleOpenNativeMap">微信地图选点</text>
          <!-- #endif -->
        </view>
      </view>

      <!-- 地图 Key 快捷配置面板 -->
      <view v-if="showKeyConfig" class="vm-key-panel">
        <view class="vm-key-field">
          <text class="vm-key-label">高德 Web服务 Key</text>
          <input
            v-model="amapKeyInput"
            class="vm-key-input"
            placeholder="粘贴高德 Web服务 Key"
          />
        </view>
        <view class="vm-key-field">
          <text class="vm-key-label">腾讯位置服务 Key</text>
          <input
            v-model="tencentKeyInput"
            class="vm-key-input"
            placeholder="粘贴腾讯位置服务 Key"
          />
        </view>
        <text class="vm-key-tip">填入任一免费 Key 即可启用全国实时网球场搜索</text>
        <text class="vm-key-save" @tap="handleSaveMapKeys">保存并刷新</text>
      </view>

      <!-- 距离范围筛选栏 -->
      <view class="vm-radius-row">
        <text class="vm-radius-label">范围</text>
        <view class="vm-radius-tags">
          <text
            v-for="opt in radiusOptions"
            :key="opt.meters"
            class="vm-radius-tag"
            :class="{ 'vm-radius-tag-active': selectedRadius === opt.meters }"
            @tap="handleSelectRadius(opt.meters)"
          >{{ opt.label }}</text>
        </view>
      </view>

      <!-- 关键词检索栏 -->
      <view class="vm-search-row">
        <view class="vm-input-wrap">
          <input
            v-model="searchKeyword"
            class="vm-input"
            confirm-type="search"
            placeholder="搜索网球场关键词（如：奥体、室内、朝阳）"
            @input="handleKeywordInput"
            @confirm="handleKeywordSearch()"
          />
          <text
            v-if="searchKeyword.trim()"
            class="vm-clear-btn"
            @tap="handleClearKeyword"
          >✕</text>
        </view>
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
          <text class="vm-empty-text">当前 {{ activeCity }} {{ radiusLabel }} 范围内暂无符合条件的网球场</text>
          <text
            v-if="selectedRadius < 50000"
            class="vm-empty-expand"
            @tap="handleExpandRadius"
          >扩大范围至 50km</text>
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
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import {
  DEFAULT_COORDS,
  RADIUS_OPTIONS,
  getUserLocation,
  queryVenuesByLocation,
  resolveNearestCity
} from '../utils/location'
import { getMapKeyConfig, saveMapKeyConfig } from '../config/map'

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
const selectedRadius = ref(20000)
const activeCity = ref(DEFAULT_COORDS.city || '杭州')
const totalNearbyCount = ref(0)
const locationHint = ref('正在定位附近网球场...')
const dataProvider = ref('builtin')
const hasMapKey = ref(false)
const showKeyConfig = ref(false)
const amapKeyInput = ref('')
const tencentKeyInput = ref('')

let searchDebounceTimer = null

const radiusOptions = RADIUS_OPTIONS

const quickKeywords = ['附近全部', '贵阳', '奥体', '室内', '杭州', '北京', '上海', '深圳']

const providerBadgeText = computed(() => {
  if (dataProvider.value === 'amap') return '高德实时'
  if (dataProvider.value === 'tencent') return '腾讯实时'
  return '内置球场库'
})

const radiusLabel = computed(() => {
  const matched = RADIUS_OPTIONS.find((opt) => opt.meters === selectedRadius.value)
  if (matched) return matched.label
  return Math.round(selectedRadius.value / 1000) + 'km'
})

const summaryText = computed(() => {
  return (
    '当前位置：' +
    activeCity.value +
    ' · ' +
    radiusLabel.value +
    '内找到 ' +
    venues.value.length +
    ' 家球场'
  )
})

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
    } else {
      clearDebounceTimer()
    }
  }
)

onBeforeUnmount(() => {
  clearDebounceTimer()
})

function clearDebounceTimer() {
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer)
    searchDebounceTimer = null
  }
}

function handleKeywordInput() {
  clearDebounceTimer()
  searchDebounceTimer = setTimeout(() => {
    searchDebounceTimer = null
    fetchVenuesForCurrentState()
  }, 280)
}

function handleClearKeyword() {
  clearDebounceTimer()
  searchKeyword.value = ''
  fetchVenuesForCurrentState()
}

function toggleKeyConfig() {
  if (!showKeyConfig.value) {
    const cfg = getMapKeyConfig()
    amapKeyInput.value = cfg.amapKey || ''
    tencentKeyInput.value = cfg.tencentKey || ''
  }
  showKeyConfig.value = !showKeyConfig.value
}

async function handleSaveMapKeys() {
  saveMapKeyConfig({
    amapKey: amapKeyInput.value,
    tencentKey: tencentKeyInput.value
  })
  showKeyConfig.value = false
  uni.showToast({ title: '地图配置已保存', icon: 'none' })
  await fetchVenuesForCurrentState()
}

async function fetchVenuesForCurrentState(presetKw) {
  if (typeof presetKw === 'string') {
    searchKeyword.value = presetKw === '附近全部' ? '' : presetKw
  }
  loading.value = true
  try {
    const res = await queryVenuesByLocation({
      latitude: centerLat.value,
      longitude: centerLng.value,
      keyword: searchKeyword.value,
      radiusMeters: selectedRadius.value
    })
    centerLat.value = res.center.latitude
    centerLng.value = res.center.longitude
    activeCity.value = res.city
    venues.value = Array.isArray(res.venues) ? res.venues : []
    totalNearbyCount.value = res.totalNearbyCount || 0
    dataProvider.value = res.provider || 'builtin'
    hasMapKey.value = !!res.hasMapKey
    activeVenueId.value = venues.value.length > 0 ? venues.value[0].id : ''
    statusMsg.value = summaryText.value
  } catch (e) {
    venues.value = []
    activeVenueId.value = ''
    statusMsg.value = '查询失败，请重试'
  } finally {
    loading.value = false
  }
}

async function initLocationAndFetch() {
  loading.value = true
  statusMsg.value = '正在定位附近网球场...'
  locationHint.value = '正在定位附近网球场...'
  try {
    const loc = await getUserLocation()
    if (loc) {
      centerLat.value = loc.latitude
      centerLng.value = loc.longitude
      activeCity.value = resolveNearestCity(loc.latitude, loc.longitude)
      locationHint.value = loc.message || '已定位当前位置'
    }
    searchKeyword.value = ''
    await fetchVenuesForCurrentState()
  } catch (e) {
    statusMsg.value = '定位失败，请重试'
    venues.value = []
  } finally {
    loading.value = false
  }
}

async function handleKeywordSearch(presetKw) {
  await fetchVenuesForCurrentState(presetKw)
}

async function handleSelectRadius(meters) {
  selectedRadius.value = meters
  await fetchVenuesForCurrentState()
}

async function handleExpandRadius() {
  selectedRadius.value = 50000
  await fetchVenuesForCurrentState()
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

.vm-status-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-right: 12rpx;
}

.vm-status {
  font-size: 22rpx;
  color: #16211b;
  font-weight: 500;
}

.vm-status-hint {
  font-size: 20rpx;
  color: #8a938d;
  margin-top: 4rpx;
}

.vm-source-row {
  display: flex;
  align-items: center;
  margin-top: 8rpx;
}

.vm-source-badge {
  font-size: 18rpx;
  color: #1a5c43;
  background: #e8f2ed;
  border-radius: 16rpx;
  padding: 4rpx 12rpx;
  margin-right: 12rpx;
}

.vm-key-link {
  font-size: 18rpx;
  color: #4a9eff;
}

.vm-key-panel {
  background: #f4f6f5;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 16rpx;
}

.vm-key-field {
  margin-bottom: 12rpx;
}

.vm-key-label {
  font-size: 22rpx;
  color: #16211b;
  margin-bottom: 8rpx;
  display: block;
}

.vm-key-input {
  height: 68rpx;
  line-height: 68rpx;
  background: #ffffff;
  border-radius: 12rpx;
  padding: 0 16rpx;
  font-size: 24rpx;
  color: #16211b;
}

.vm-key-tip {
  font-size: 20rpx;
  color: #8a938d;
  display: block;
  margin-bottom: 12rpx;
}

.vm-key-save {
  display: inline-block;
  font-size: 24rpx;
  color: #ffffff;
  background: #1a5c43;
  border-radius: 16rpx;
  padding: 10rpx 28rpx;
}

.vm-radius-row {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
}

.vm-radius-label {
  font-size: 22rpx;
  color: #8a938d;
  margin-right: 12rpx;
}

.vm-radius-tags {
  display: flex;
  flex-wrap: wrap;
  flex: 1;
}

.vm-radius-tag {
  font-size: 22rpx;
  color: #1a5c43;
  background: #e8f2ed;
  border-radius: 24rpx;
  padding: 8rpx 20rpx;
  margin-right: 12rpx;
  margin-bottom: 8rpx;
}

.vm-radius-tag-active {
  background: #1a5c43;
  color: #ffffff;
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

.vm-input-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  background: #f4f6f5;
  border-radius: 16rpx;
  padding: 0 20rpx;
}

.vm-input {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  background: transparent;
  font-size: 26rpx;
  color: #16211b;
}

.vm-clear-btn {
  font-size: 26rpx;
  color: #8a938d;
  padding: 8rpx 12rpx;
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
  display: block;
  font-size: 24rpx;
  color: #8a938d;
}

.vm-empty-expand {
  display: inline-block;
  margin-top: 20rpx;
  font-size: 24rpx;
  color: #ffffff;
  background: #1a5c43;
  border-radius: 24rpx;
  padding: 10rpx 28rpx;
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
