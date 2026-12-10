<template>
  <view class="pk-page">
    <!-- 搜索区 -->
    <view class="pk-search-wrap">
      <view class="pk-search">
        <text class="pk-search-icon">🔍</text>
        <input
          class="pk-search-input"
          v-model="keyword"
          placeholder="搜索品牌、型号、线床、材质（如 Blade / 18x20）"
          placeholder-class="pk-search-ph"
          confirm-type="search"
        />
        <view v-if="keyword" class="pk-search-clear" @tap="clearKeyword">✕</view>
      </view>

      <scroll-view class="pk-brands" scroll-x :show-scrollbar="false">
        <view class="pk-brands-inner">
          <view
            v-for="brand in brands"
            :key="brand"
            class="pk-brand-chip"
            :class="{ 'pk-brand-chip--active': brand === activeBrand }"
            @tap="selectBrand(brand)"
          >
            {{ brand }}
          </view>
        </view>
      </scroll-view>

      <scroll-view class="pk-weights" scroll-x :show-scrollbar="false">
        <view class="pk-weights-inner">
          <view
            v-for="w in weightLevels"
            :key="w"
            class="pk-weight-chip"
            :class="{ 'pk-weight-chip--active': w === activeWeight }"
            @tap="selectWeight(w)"
          >
            {{ w }}
          </view>
        </view>
      </scroll-view>

      <view class="pk-hint">
        共找到 {{ filteredRackets.length }} 款球拍 · 点击查看完整参数并添加
      </view>
    </view>

    <!-- 列表 -->
    <scroll-view class="pk-list" scroll-y @scrolltolower="loadMore">
      <view
        v-for="item in visibleRackets"
        :key="item.id"
        class="pk-card"
        @tap="openDetail(item)"
      >
        <view class="pk-card-left">
          <image
            :src="getCardImgSrc(item, false)"
            class="pk-img"
            mode="aspectFit"
            @error="handleImgError(item.id)"
          />
        </view>
        <view class="pk-card-right">
          <view class="pk-tag-row">
            <view class="pk-brand-tag">{{ item.brand }}</view>
            <view v-if="item.weightLevel" class="pk-mini-tag">{{ item.weightLevel }}</view>
            <view v-if="item.headSizeLevel" class="pk-mini-tag">{{ item.headSizeLevel }}</view>
            <view v-if="item.year" class="pk-mini-tag">{{ item.year }}</view>
          </view>
          <view class="pk-name">{{ item.name }}</view>
          <view class="pk-specs">
            <view class="pk-spec-row">
              <text class="pk-spec-label">拍面</text>
              <text class="pk-spec-value">{{ item.headSize }}</text>
            </view>
            <view class="pk-spec-row">
              <text class="pk-spec-label">穿线重</text>
              <text class="pk-spec-value">{{ item.weight }}</text>
            </view>
            <view class="pk-spec-row">
              <text class="pk-spec-label">线床</text>
              <text class="pk-spec-value">{{ item.stringPattern }}</text>
            </view>
            <view class="pk-spec-row">
              <text class="pk-spec-label">平衡点</text>
              <text class="pk-spec-value">{{ item.balance }}</text>
            </view>
            <view class="pk-spec-row">
              <text class="pk-spec-label">挥重</text>
              <text class="pk-spec-value">{{ item.swingweight }}</text>
            </view>
            <view class="pk-spec-row">
              <text class="pk-spec-label">硬度RA</text>
              <text class="pk-spec-value">{{ item.stiffness }}</text>
            </view>
            <view class="pk-spec-row">
              <text class="pk-spec-label">长度</text>
              <text class="pk-spec-value">{{ item.length }}</text>
            </view>
            <view class="pk-spec-row">
              <text class="pk-spec-label">拍框厚度</text>
              <text class="pk-spec-value">{{ item.beamWidth }}</text>
            </view>
            <view class="pk-spec-row">
              <text class="pk-spec-label">力量等级</text>
              <text class="pk-spec-value">{{ item.powerLevel }}</text>
            </view>
            <view class="pk-spec-row">
              <text class="pk-spec-label">材质</text>
              <text class="pk-spec-value">{{ item.composition }}</text>
            </view>
            <view v-if="item.recommendedTension" class="pk-spec-row">
              <text class="pk-spec-label">推荐磅数</text>
              <text class="pk-spec-value">{{ item.recommendedTension }}</text>
            </view>
            <view v-if="item.priceUsd" class="pk-spec-row">
              <text class="pk-spec-label">参考价</text>
              <text class="pk-spec-value">${{ item.priceUsd }}</text>
            </view>
          </view>
          <view class="pk-card-cta">选用此拍 ›</view>
        </view>
      </view>

      <view v-if="filteredRackets.length === 0" class="pk-empty">
        <text class="pk-empty-text">暂无匹配的球拍</text>
        <view class="pk-empty-btn" @tap="resetFilter">重置筛选</view>
      </view>

      <view v-if="hasMore" class="pk-more-wrap">
        <view class="pk-more-btn" @tap="loadMore">
          加载更多（已显示 {{ visibleRackets.length }} / {{ filteredRackets.length }} 款）
        </view>
      </view>
      <view v-else-if="filteredRackets.length > 0" class="pk-more-done">
        已显示全部 {{ filteredRackets.length }} 款球拍
      </view>

      <view class="pk-list-bottom"></view>
    </scroll-view>

    <!-- 详情弹窗 -->
    <view v-if="selectedRacket" class="ta-mask" @tap="closeDetail" @touchmove.stop.prevent>
      <view class="pk-sheet" @tap.stop>
        <view class="ta-sheet-head">
          <image
            :src="getCardImgSrc(selectedRacket, true)"
            class="ta-sheet-img"
            mode="aspectFit"
            @error="handleImgError(selectedRacket.id)"
          />
          <view class="ta-sheet-title-wrap">
            <view class="pk-brand-tag">{{ selectedRacket.brand }}</view>
            <view class="ta-sheet-title">{{ selectedRacket.name }}</view>
          </view>
          <text class="ta-sheet-close" @tap.stop="closeDetail">✕</text>
        </view>

        <scroll-view class="ta-sheet-body" scroll-y>
          <view class="ta-section-title">完整参数</view>
          <view class="ta-param-table">
            <view class="ta-param-row">
              <text class="ta-param-label">拍面</text>
              <text class="ta-param-value">{{ selectedRacket.headSize }}</text>
            </view>
            <view class="ta-param-row">
              <text class="ta-param-label">长度</text>
              <text class="ta-param-value">{{ selectedRacket.length }}</text>
            </view>
            <view class="ta-param-row">
              <text class="ta-param-label">穿线重量</text>
              <text class="ta-param-value">{{ selectedRacket.weight }}</text>
            </view>
            <view class="ta-param-row">
              <text class="ta-param-label">平衡点</text>
              <text class="ta-param-value">{{ selectedRacket.balance }}</text>
            </view>
            <view class="ta-param-row">
              <text class="ta-param-label">挥重</text>
              <text class="ta-param-value">{{ selectedRacket.swingweight }}</text>
            </view>
            <view class="ta-param-row">
              <text class="ta-param-label">硬度 RA</text>
              <text class="ta-param-value">{{ selectedRacket.stiffness }}</text>
            </view>
            <view class="ta-param-row">
              <text class="ta-param-label">线床</text>
              <text class="ta-param-value">{{ selectedRacket.stringPattern }}</text>
            </view>
            <view class="ta-param-row">
              <text class="ta-param-label">拍框厚度</text>
              <text class="ta-param-value">{{ selectedRacket.beamWidth }}</text>
            </view>
            <view class="ta-param-row">
              <text class="ta-param-label">力量等级</text>
              <text class="ta-param-value">{{ selectedRacket.powerLevel }}</text>
            </view>
            <view class="ta-param-row">
              <text class="ta-param-label">拍框材质</text>
              <text class="ta-param-value">{{ selectedRacket.composition }}</text>
            </view>
            <view v-if="selectedRacket.year" class="ta-param-row">
              <text class="ta-param-label">年份</text>
              <text class="ta-param-value">{{ selectedRacket.year }}</text>
            </view>
            <view v-if="selectedRacket.recommendedTension" class="ta-param-row">
              <text class="ta-param-label">推荐磅数</text>
              <text class="ta-param-value">{{ selectedRacket.recommendedTension }}</text>
            </view>
            <view v-if="selectedRacket.weightLevel" class="ta-param-row">
              <text class="ta-param-label">重量级别</text>
              <text class="ta-param-value">{{ selectedRacket.weightLevel }}</text>
            </view>
            <view v-if="selectedRacket.headSizeLevel" class="ta-param-row">
              <text class="ta-param-label">拍面级别</text>
              <text class="ta-param-value">{{ selectedRacket.headSizeLevel }}</text>
            </view>
            <view v-if="selectedRacket.priceUsd" class="ta-param-row">
              <text class="ta-param-label">参考价（USD）</text>
              <text class="ta-param-value">${{ selectedRacket.priceUsd }}</text>
            </view>
          </view>

          <view class="ta-section-title">个人配置（选填）</view>
          <view class="ta-form">
            <view class="ta-form-row">
              <text class="ta-form-label">当前球线型号</text>
              <input
                class="ta-form-input"
                v-model="form.stringModel"
                placeholder="如 Luxilon Element 125"
                placeholder-class="ta-form-ph"
              />
            </view>
            <view class="ta-form-row">
              <text class="ta-form-label">穿线磅数</text>
              <input
                class="ta-form-input"
                v-model="form.tension"
                placeholder="如 51 / 49 lbs"
                placeholder-class="ta-form-ph"
              />
            </view>
            <view class="ta-form-row">
              <text class="ta-form-label">穿线日期</text>
              <picker mode="date" :value="form.stringDate" @change="onStringDateChange">
                <view class="ta-form-picker">{{ form.stringDate || '请选择日期' }}</view>
              </picker>
            </view>
            <view class="ta-form-row">
              <text class="ta-form-label">购入价格 ¥</text>
              <input
                class="ta-form-input"
                type="number"
                v-model="form.price"
                placeholder="如 1580"
                placeholder-class="ta-form-ph"
              />
            </view>
          </view>
        </scroll-view>

        <view class="ta-sheet-foot">
          <view class="ta-confirm-btn" @tap="confirmAddRacket">确认添加到我的球拍</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { requireAuth } from '../../utils/auth'
import { saveRacket, getTodayStr } from '../../utils/store'
import {
  RACKET_BRANDS,
  WEIGHT_LEVELS,
  searchRacketCatalog,
  getRacketImage
} from '../../data/racketsCatalog.js'
import { getRacketSvg } from '../../utils/icons'

const brands = RACKET_BRANDS
const weightLevels = WEIGHT_LEVELS
const keyword = ref('')
const activeBrand = ref('全部')
const activeWeight = ref('全部')
const displayCount = ref(30)
const failedImgIds = ref({})
const selectedRacket = ref(null)

const form = ref({
  stringModel: '',
  tension: '',
  stringDate: '',
  price: ''
})

const filteredRackets = computed(() =>
  searchRacketCatalog({
    brand: activeBrand.value,
    weightLevel: activeWeight.value,
    keyword: keyword.value
  })
)

const visibleRackets = computed(() => filteredRackets.value.slice(0, displayCount.value))
const hasMore = computed(() => displayCount.value < filteredRackets.value.length)

watch([activeBrand, activeWeight, keyword], () => {
  displayCount.value = 30
})

onShow(() => {
  requireAuth()
})

function selectBrand(brand) {
  activeBrand.value = brand
}

function selectWeight(weight) {
  activeWeight.value = weight
}

function clearKeyword() {
  keyword.value = ''
}

function loadMore() {
  if (!hasMore.value) return
  displayCount.value += 30
}

function resetFilter() {
  keyword.value = ''
  activeBrand.value = '全部'
  activeWeight.value = '全部'
  displayCount.value = 30
}

function getCardImgSrc(item, hd = false) {
  if (!item) return getRacketSvg('blade')
  if (failedImgIds.value[item.id]) return getRacketSvg(item.theme || 'blade')
  return getRacketImage(item, hd)
}

function handleImgError(id) {
  if (!id) return
  failedImgIds.value = { ...failedImgIds.value, [id]: true }
}

function openDetail(item) {
  selectedRacket.value = item
  form.value = {
    stringModel: '',
    tension: '',
    stringDate: getTodayStr(),
    price: ''
  }
}

function closeDetail() {
  selectedRacket.value = null
}

function onStringDateChange(e) {
  form.value.stringDate = e.detail.value
}

function confirmAddRacket() {
  const item = selectedRacket.value
  if (!item) return
  const priceNum = Number(form.value.price)
  saveRacket({
    catalogId: item.id,
    name: item.name,
    brand: item.brand,
    image: item.image,
    headSize: item.headSize,
    length: item.length,
    weight: item.weight,
    balance: item.balance,
    swingweight: item.swingweight,
    stiffness: item.stiffness,
    beamWidth: item.beamWidth,
    stringPattern: item.stringPattern,
    powerLevel: item.powerLevel,
    composition: item.composition,
    theme: item.theme,
    stringModel: form.value.stringModel,
    tension: form.value.tension,
    stringDate: form.value.stringDate,
    price: isFinite(priceNum) && priceNum > 0 ? priceNum : 0,
    year: item.year,
    imageHd: item.imageHd,
    recommendedTension: item.recommendedTension,
    weightLevel: item.weightLevel,
    headSizeLevel: item.headSizeLevel,
    priceUsd: item.priceUsd
  })
  uni.showToast({ title: '已添加到我的球拍', icon: 'success' })
  setTimeout(() => {
    uni.navigateBack()
  }, 400)
}
</script>

<style scoped>
.pk-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #F4F7F5;
  overflow: hidden;
  box-sizing: border-box;
}

.pk-search-wrap {
  padding: 20rpx 24rpx 12rpx;
  background-color: #F4F7F5;
  flex-shrink: 0;
}

.pk-search {
  display: flex;
  align-items: center;
  background-color: #FFFFFF;
  border-radius: 20rpx;
  padding: 0 20rpx;
  height: 76rpx;
}

.pk-search-icon {
  font-size: 28rpx;
  margin-right: 12rpx;
  color: #8C9690;
}

.pk-search-input {
  flex: 1;
  font-size: 26rpx;
  color: #1F2A24;
}

.pk-search-ph {
  color: #A6B0AA;
  font-size: 24rpx;
}

.pk-search-clear {
  width: 40rpx;
  height: 40rpx;
  line-height: 40rpx;
  text-align: center;
  border-radius: 50%;
  background-color: #E6EBE8;
  color: #6B756F;
  font-size: 22rpx;
}

.pk-brands {
  margin-top: 16rpx;
  white-space: nowrap;
}

.pk-brands-inner {
  display: inline-flex;
  align-items: center;
}

.pk-brand-chip {
  display: inline-block;
  padding: 10rpx 24rpx;
  margin-right: 14rpx;
  border-radius: 999rpx;
  background-color: #FFFFFF;
  color: #4A554E;
  font-size: 24rpx;
  border: 1rpx solid #E2E8E4;
}

.pk-brand-chip--active {
  background-color: #137347;
  color: #FFFFFF;
  border-color: #137347;
}

.pk-weights {
  margin-top: 14rpx;
  white-space: nowrap;
}

.pk-weights-inner {
  display: inline-flex;
  align-items: center;
}

.pk-weight-chip {
  display: inline-block;
  padding: 8rpx 22rpx;
  margin-right: 14rpx;
  border-radius: 999rpx;
  background-color: #FFFFFF;
  color: #4A554E;
  font-size: 22rpx;
  border: 1rpx solid #E2E8E4;
}

.pk-weight-chip--active {
  background-color: #E8F3EC;
  color: #137347;
  border-color: #137347;
  font-weight: 600;
}

.pk-hint {
  margin-top: 16rpx;
  font-size: 22rpx;
  color: #8C9690;
}

.pk-list {
  flex: 1;
  height: 0;
  min-height: 0;
  overflow: hidden;
  padding: 8rpx 24rpx 0;
  box-sizing: border-box;
}

.pk-card {
  display: flex;
  background-color: #FFFFFF;
  border-radius: 24rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.pk-card-left {
  width: 136rpx;
  height: 220rpx;
  border-radius: 16rpx;
  background-color: #F4F7F5;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.pk-img {
  width: 120rpx;
  height: 200rpx;
}

.pk-card-right {
  flex: 1;
  margin-left: 20rpx;
  display: flex;
  flex-direction: column;
}

.pk-tag-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.pk-brand-tag {
  display: inline-block;
  padding: 4rpx 14rpx;
  margin-right: 8rpx;
  border-radius: 8rpx;
  background-color: #E8F3EC;
  color: #137347;
  font-size: 20rpx;
  font-weight: 600;
}

.pk-mini-tag {
  display: inline-block;
  padding: 4rpx 12rpx;
  margin-right: 8rpx;
  margin-top: 4rpx;
  border-radius: 8rpx;
  background-color: #F1F4F2;
  color: #6B756F;
  font-size: 18rpx;
}

.pk-name {
  margin-top: 8rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: #1F2A24;
  line-height: 1.4;
}

.pk-specs {
  margin-top: 10rpx;
}

.pk-spec-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 4rpx;
}

.pk-spec-label {
  width: 110rpx;
  flex-shrink: 0;
  font-size: 20rpx;
  color: #8C9690;
}

.pk-spec-value {
  flex: 1;
  font-size: 20rpx;
  color: #4A554E;
  line-height: 1.4;
}

.pk-card-cta {
  margin-top: 10rpx;
  align-self: flex-end;
  font-size: 22rpx;
  color: #137347;
  font-weight: 600;
}

.pk-empty {
  padding: 80rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pk-empty-text {
  font-size: 26rpx;
  color: #8C9690;
}

.pk-empty-btn {
  margin-top: 24rpx;
  padding: 14rpx 40rpx;
  border-radius: 999rpx;
  background-color: #137347;
  color: #FFFFFF;
  font-size: 24rpx;
}

.pk-more-wrap {
  display: flex;
  justify-content: center;
  padding: 12rpx 0 8rpx;
}

.pk-more-btn {
  padding: 16rpx 44rpx;
  border-radius: 999rpx;
  background-color: #FFFFFF;
  border: 1rpx solid #137347;
  color: #137347;
  font-size: 24rpx;
  font-weight: 600;
}

.pk-more-done {
  text-align: center;
  padding: 20rpx 0 8rpx;
  font-size: 22rpx;
  color: #A6B0AA;
}

.pk-list-bottom {
  height: 40rpx;
}

.ta-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: flex-end;
  z-index: 2000;
}

.pk-sheet {
  width: 100%;
  height: 86vh;
  max-height: 86vh;
  background-color: #FFFFFF;
  border-top-left-radius: 32rpx;
  border-top-right-radius: 32rpx;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0;
}

.ta-sheet-head {
  display: flex;
  align-items: center;
  padding: 28rpx 28rpx 20rpx;
  border-bottom: 1rpx solid #EEF2EF;
  flex-shrink: 0;
  position: relative;
}

.ta-sheet-close {
  position: absolute;
  top: 16rpx;
  right: 20rpx;
  width: 52rpx;
  height: 52rpx;
  line-height: 52rpx;
  text-align: center;
  border-radius: 50%;
  background-color: #F1F4F2;
  color: #6B756F;
  font-size: 26rpx;
  z-index: 30;
  cursor: pointer;
}

.ta-sheet-img {
  width: 180rpx;
  height: 260rpx;
  flex-shrink: 0;
  background-color: #F4F7F5;
  border-radius: 16rpx;
}

.ta-sheet-title-wrap {
  flex: 1;
  margin-left: 24rpx;
  padding-right: 64rpx;
}

.ta-sheet-title {
  margin-top: 12rpx;
  font-size: 30rpx;
  font-weight: 700;
  color: #1F2A24;
  line-height: 1.4;
}

.ta-sheet-body {
  flex: 1;
  height: 0;
  min-height: 0;
  overflow: hidden;
  padding: 20rpx 28rpx;
  box-sizing: border-box;
}

.ta-section-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #1F2A24;
  margin: 12rpx 0 16rpx;
}

.ta-param-table {
  background-color: #F7FAF8;
  border-radius: 16rpx;
  padding: 8rpx 20rpx;
}

.ta-param-row {
  display: flex;
  align-items: flex-start;
  padding: 12rpx 0;
  border-bottom: 1rpx solid #EEF2EF;
}

.ta-param-label {
  width: 150rpx;
  flex-shrink: 0;
  font-size: 24rpx;
  color: #8C9690;
}

.ta-param-value {
  flex: 1;
  font-size: 24rpx;
  color: #1F2A24;
  line-height: 1.4;
}

.ta-form {
  background-color: #F7FAF8;
  border-radius: 16rpx;
  padding: 8rpx 20rpx;
}

.ta-form-row {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #EEF2EF;
}

.ta-form-label {
  width: 180rpx;
  flex-shrink: 0;
  font-size: 24rpx;
  color: #4A554E;
}

.ta-form-input {
  flex: 1;
  font-size: 24rpx;
  color: #1F2A24;
  text-align: right;
}

.ta-form-ph {
  color: #A6B0AA;
  font-size: 22rpx;
}

.ta-form-picker {
  flex: 1;
  font-size: 24rpx;
  color: #1F2A24;
  text-align: right;
}

.ta-sheet-foot {
  padding: 20rpx 28rpx 36rpx;
  border-top: 1rpx solid #EEF2EF;
  flex-shrink: 0;
}

.ta-confirm-btn {
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  border-radius: 999rpx;
  background-color: #137347;
  color: #FFFFFF;
  font-size: 28rpx;
  font-weight: 600;
}
</style>
