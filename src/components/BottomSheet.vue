<template>
  <view
    v-if="visible"
    class="bs-mask"
    @tap="handleClose"
    @touchmove.stop.prevent
  >
    <view
      class="bs-sheet"
      :class="{ 'bs-sheet-dragging': isDragging }"
      :style="sheetStyle"
      @tap.stop
    >
      <view
        class="bs-drag-zone"
        @touchstart="onDragStart"
        @touchmove.stop.prevent="onDragMove"
        @touchend="onDragEnd"
        @touchcancel="onDragEnd"
        @mousedown="onMouseDown"
      >
        <view class="bs-handle"></view>
        <view v-if="title || showClose" class="bs-header">
          <text v-if="title" class="bs-title">{{ title }}</text>
          <text v-if="showClose" class="bs-close" @tap.stop="handleClose">✕</text>
        </view>
      </view>
      <scroll-view
        scroll-y
        class="bs-body"
        @scroll="onBodyScroll"
        @touchstart="onBodyTouchStart"
        @touchmove="onBodyTouchMove"
        @touchend="onDragEnd"
        @touchcancel="onDragEnd"
      >
        <view class="bs-body-inner">
          <slot></slot>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  title: { type: String, default: '' },
  showClose: { type: Boolean, default: true },
  maxHeight: { type: String, default: '86vh' }
})

const emit = defineEmits(['close'])

const isDragging = ref(false)
const dragOffsetY = ref(0)
const startY = ref(0)
const startTime = ref(0)
const bodyScrollTop = ref(0)
const bodyStartY = ref(0)

const sheetStyle = computed(() => {
  const base = 'max-height: ' + props.maxHeight + ';'
  if (dragOffsetY.value > 0) {
    return base + ' transform: translateY(' + dragOffsetY.value + 'px);'
  }
  return base
})

function getClientY(e) {
  if (!e) return 0
  if (e.touches && e.touches.length) return e.touches[0].clientY
  if (e.changedTouches && e.changedTouches.length) return e.changedTouches[0].clientY
  if (typeof e.clientY === 'number') return e.clientY
  return 0
}

function handleClose() {
  emit('close')
}

function onDragStart(e) {
  startY.value = getClientY(e)
  startTime.value = Date.now()
  isDragging.value = true
}

function onDragMove(e) {
  if (!isDragging.value) return
  const delta = getClientY(e) - startY.value
  dragOffsetY.value = delta > 0 ? delta : 0
}

function onBodyScroll(e) {
  const detail = e && e.detail ? e.detail : {}
  bodyScrollTop.value = Number(detail.scrollTop) || 0
}

function onBodyTouchStart(e) {
  if (bodyScrollTop.value <= 2) {
    bodyStartY.value = getClientY(e)
    startTime.value = Date.now()
  }
}

function onBodyTouchMove(e) {
  if (bodyScrollTop.value > 2) return
  const delta = getClientY(e) - bodyStartY.value
  if (delta > 8) {
    isDragging.value = true
    dragOffsetY.value = delta
  }
}

function onDragEnd() {
  if (!isDragging.value) return
  const elapsed = Date.now() - startTime.value
  if (dragOffsetY.value >= 70 || (dragOffsetY.value >= 35 && elapsed < 220)) {
    isDragging.value = false
    dragOffsetY.value = 0
    emit('close')
  } else {
    isDragging.value = false
    dragOffsetY.value = 0
  }
}

function onMouseMove(e) {
  onDragMove(e)
}

function onMouseUp() {
  onDragEnd()
  removeMouseListeners()
}

function removeMouseListeners() {
  if (typeof window !== 'undefined') {
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', onMouseUp)
  }
}

function onMouseDown(e) {
  if (typeof window === 'undefined') return
  startY.value = getClientY(e)
  startTime.value = Date.now()
  isDragging.value = true
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)
}

watch(
  () => props.visible,
  (val) => {
    if (val) {
      dragOffsetY.value = 0
      isDragging.value = false
      bodyScrollTop.value = 0
    }
  }
)

onBeforeUnmount(() => {
  removeMouseListeners()
})
</script>

<style scoped>
.bs-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 2500;
  background: rgba(12, 26, 19, 0.58);
  backdrop-filter: blur(4px);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  touch-action: none;
}

.bs-sheet {
  width: 100%;
  background: #FFFFFF;
  border-top-left-radius: 36rpx;
  border-top-right-radius: 36rpx;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: transform 0.22s ease-out;
}

.bs-sheet-dragging {
  transition: none;
}

.bs-drag-zone {
  flex-shrink: 0;
  padding: 16rpx 28rpx 12rpx;
  position: relative;
}

.bs-handle {
  width: 76rpx;
  height: 8rpx;
  border-radius: 99rpx;
  background: #CFD8D3;
  margin: 0 auto 12rpx;
}

.bs-header {
  position: relative;
  min-height: 52rpx;
  display: flex;
  align-items: center;
}

.bs-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #1F2D26;
  padding-right: 72rpx;
}

.bs-close {
  position: absolute;
  top: 0;
  right: 0;
  width: 52rpx;
  height: 52rpx;
  line-height: 52rpx;
  text-align: center;
  border-radius: 50%;
  background: #F1F4F2;
  color: #5C6B63;
  font-size: 26rpx;
  z-index: 20;
  cursor: pointer;
}

.bs-body {
  width: 100%;
  max-height: 74vh;
}

.bs-body-inner {
  padding: 8rpx 32rpx calc(40rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}
</style>
