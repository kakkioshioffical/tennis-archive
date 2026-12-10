<template>
  <view v-if="visible" class="wx-sheet-mask" @tap="handleMaskTap" @touchmove.stop.prevent>
    <view class="wx-sheet" @tap.stop>
      <view class="wx-sheet-header">
        <text class="wx-sheet-title">微信登录</text>
        <view class="wx-sheet-close" @tap="handleClose">
          <text class="wx-sheet-close-icon">×</text>
        </view>
      </view>

      <view class="wx-sheet-body">
        <!-- 头像选择区 -->
        <!-- #ifdef MP-WEIXIN -->
        <button
          class="wx-avatar-btn"
          open-type="chooseAvatar"
          @chooseavatar="onChooseAvatar"
        >
          <image class="wx-avatar-img" :src="avatarDraft" mode="aspectFill" />
          <text class="wx-avatar-hint">点击选用微信头像</text>
        </button>
        <!-- #endif -->
        <!-- #ifndef MP-WEIXIN -->
        <view class="wx-avatar-btn" @tap="cycleAvatar">
          <image class="wx-avatar-img" :src="avatarDraft" mode="aspectFill" />
          <text class="wx-avatar-hint">点击切换头像</text>
        </view>
        <!-- #endif -->

        <!-- 昵称输入区 -->
        <view class="wx-nick-wrap">
          <input
            v-model="nicknameDraft"
            type="nickname"
            class="wx-nick-input"
            maxlength="20"
            cursor-spacing="24"
            placeholder="点击输入或选用微信昵称"
            @blur="onNicknameBlur"
          />
        </view>

        <!-- 主按钮 -->
        <button class="wx-login-btn" :disabled="submitting" @tap="handleWeChatLogin">
          <text class="wx-login-btn-text">微信一键登录（独立档案空间）</text>
        </button>

        <!-- 本机多账号快捷切换 -->
        <view v-if="authState.accounts.length > 0" class="wx-accounts">
          <text class="wx-accounts-title">已登录过的微信账号（点击切换独立数据）</text>
          <view
            v-for="acc in authState.accounts"
            :key="acc.uid"
            class="wx-account-item"
            @tap="handleQuickSwitch(acc)"
          >
            <image class="wx-account-avatar" :src="acc.avatarUrl || '/static/images/avatar-ball.jpg'" mode="aspectFill" />
            <text class="wx-account-name">{{ acc.nickname || '微信用户' }}</text>
            <text
              v-if="authState.isLoggedIn && authState.currentUid === acc.uid"
              class="wx-account-status wx-account-status-current"
            >当前账号</text>
            <text v-else class="wx-account-status">切换 ›</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue'
import { authState, loginWithWeChat, switchWeChatAccount } from '../utils/auth'
import { reloadStoreForUser } from '../utils/store'

const props = defineProps({
  visible: { type: Boolean, default: false }
})

const emit = defineEmits(['close', 'success'])

const PRESET_AVATARS = [
  '/static/images/avatar-ball.jpg',
  '/static/images/hero-court.jpg',
  '/static/images/profile-bench.jpg'
]

const nicknameDraft = ref('')
const avatarDraft = ref('/static/images/avatar-ball.jpg')
const submitting = ref(false)

watch(
  () => props.visible,
  (val) => {
    if (!val) return
    submitting.value = false
    if (authState.isLoggedIn) {
      nicknameDraft.value = authState.nickname || ''
      avatarDraft.value = authState.avatarUrl || '/static/images/avatar-ball.jpg'
    } else {
      nicknameDraft.value = ''
    }
  }
)

function onChooseAvatar(e) {
  const url = e && e.detail && e.detail.avatarUrl
  if (url) {
    avatarDraft.value = url
  }
}

function cycleAvatar() {
  const idx = PRESET_AVATARS.indexOf(avatarDraft.value)
  const next = (idx + 1) % PRESET_AVATARS.length
  avatarDraft.value = PRESET_AVATARS[next]
}

function onNicknameBlur(e) {
  const val = e && e.detail && e.detail.value
  if (val) {
    nicknameDraft.value = val
  }
}

async function handleWeChatLogin() {
  if (submitting.value) return
  const nick = (nicknameDraft.value || '').trim()
  if (!nick) {
    uni.showToast({ title: '请先输入微信昵称', icon: 'none' })
    return
  }
  submitting.value = true
  try {
    const res = await loginWithWeChat({
      nickname: nick,
      avatarUrl: avatarDraft.value
    })
    reloadStoreForUser(res.uid, res)
    uni.showToast({ title: '微信登录成功', icon: 'success' })
    emit('success', res)
    emit('close')
  } catch (err) {
    uni.showToast({ title: '登录失败，请重试', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

function handleQuickSwitch(acc) {
  if (authState.isLoggedIn && authState.currentUid === acc.uid) {
    emit('close')
    return
  }
  switchWeChatAccount(acc.uid)
  reloadStoreForUser(acc.uid, acc)
  uni.showToast({ title: '已切换账号', icon: 'success' })
  emit('success', acc)
  emit('close')
}

function handleClose() {
  emit('close')
}

function handleMaskTap() {
  emit('close')
}
</script>

<style scoped>
.wx-sheet-mask {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 999;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.wx-sheet {
  width: 100%;
  background: #ffffff;
  border-top-left-radius: 32rpx;
  border-top-right-radius: 32rpx;
  padding-bottom: env(safe-area-inset-bottom);
  max-height: 88vh;
  overflow-y: auto;
}

.wx-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 32rpx 16rpx;
}

.wx-sheet-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1a1a1a;
}

.wx-sheet-close {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.wx-sheet-close-icon {
  font-size: 44rpx;
  color: #999999;
  line-height: 1;
}

.wx-sheet-body {
  padding: 16rpx 32rpx 40rpx;
}

.wx-avatar-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  padding: 16rpx 0 24rpx;
  margin: 0;
  line-height: 1.4;
}

.wx-avatar-btn::after {
  border: none;
}

.wx-avatar-img {
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
  background: #f2f2f2;
}

.wx-avatar-hint {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #07c160;
}

.wx-nick-wrap {
  margin-top: 8rpx;
  background: #f7f7f7;
  border-radius: 16rpx;
  padding: 0 24rpx;
}

.wx-nick-input {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  font-size: 30rpx;
  color: #1a1a1a;
}

.wx-login-btn {
  margin-top: 32rpx;
  width: 100%;
  height: 92rpx;
  line-height: 92rpx;
  border-radius: 46rpx;
  background: linear-gradient(135deg, #07c160 0%, #05a852 100%);
  border: none;
  padding: 0;
}

.wx-login-btn::after {
  border: none;
}

.wx-login-btn-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
}

.wx-accounts {
  margin-top: 40rpx;
}

.wx-accounts-title {
  display: block;
  font-size: 24rpx;
  color: #999999;
  margin-bottom: 16rpx;
}

.wx-account-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.wx-account-avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: #f2f2f2;
}

.wx-account-name {
  flex: 1;
  margin-left: 20rpx;
  font-size: 28rpx;
  color: #1a1a1a;
}

.wx-account-status {
  font-size: 24rpx;
  color: #999999;
}

.wx-account-status-current {
  color: #07c160;
  font-weight: 600;
}
</style>
