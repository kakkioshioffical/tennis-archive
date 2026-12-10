<template>
  <view class="lg-page">
    <!-- Hero -->
    <view class="lg-hero" :style="{ paddingTop: statusBarHeight + 'px' }">
      <image class="lg-hero-img" src="/static/images/hero-court.jpg" mode="aspectFill" />
      <view class="lg-hero-mask" />
      <view class="lg-hero-content">
        <view class="lg-back" @tap="handleBackToBrowse">‹</view>
        <view class="lg-hero-title-row">
          <text class="lg-hero-title">网球档案</text>
          <text class="lg-version-badge">v{{ APP_VERSION }}</text>
        </view>
        <text class="lg-hero-sub">微信登录后开启你的专属独立网球空间</text>
      </view>
    </view>

    <!-- Main card -->
    <view class="lg-card">
      <view class="lg-avatar-wrap">
        <!-- #ifdef MP-WEIXIN -->
        <button class="lg-avatar-btn" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
          <image class="lg-avatar-img" :src="avatarDraft" mode="aspectFill" />
        </button>
        <!-- #endif -->
        <!-- #ifndef MP-WEIXIN -->
        <view class="lg-avatar-btn" @tap="cycleAvatar">
          <image class="lg-avatar-img" :src="avatarDraft" mode="aspectFill" />
        </view>
        <!-- #endif -->
        <text class="lg-avatar-hint">点击选择头像</text>
      </view>

      <input
        v-model="nicknameDraft"
        type="nickname"
        class="lg-input"
        maxlength="20"
        cursor-spacing="24"
        placeholder="点击输入或选用微信昵称"
        @blur="onNicknameBlur"
      />

      <button class="lg-primary-btn" @tap="handleLoginSubmit">微信一键登录</button>

      <view class="lg-secondary-btn" @tap="handleBackToBrowse">暂不登录，返回浏览</view>

      <text class="lg-privacy">不同微信账号数据在本地独立隔离存储，游客模式不保存任何数据</text>
    </view>

    <!-- Quick switch -->
    <view v-if="authState.accounts.length > 0" class="lg-accounts">
      <text class="lg-accounts-title">已授权过的微信账号（点击一键切换登录）</text>
      <view
        v-for="acc in authState.accounts"
        :key="acc.uid"
        class="lg-account-item"
        @tap="handleQuickAccountLogin(acc)"
      >
        <image class="lg-account-avatar" :src="acc.avatarUrl || defaultAvatar" mode="aspectFill" />
        <text class="lg-account-name">{{ acc.nickname || '微信用户' }}</text>
        <text class="lg-account-arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { authState, loginWithWeChat, switchWeChatAccount } from '../../utils/auth'
import { reloadStoreForUser, APP_VERSION } from '../../utils/store'

const PRESET_AVATARS = [
  '/static/images/avatar-ball.jpg',
  '/static/images/hero-court.jpg',
  '/static/images/profile-bench.jpg'
]
const defaultAvatar = PRESET_AVATARS[0]

const TAB_ROUTES = ['pages/index/index', 'pages/record/index', 'pages/profile/index']

const statusBarHeight = ref(0)
try {
  const info = uni.getSystemInfoSync()
  statusBarHeight.value = (info && info.statusBarHeight) || 0
} catch (e) {
  statusBarHeight.value = 0
}

const nicknameDraft = ref('')
const avatarDraft = ref(defaultAvatar)
const avatarIndex = ref(0)

function onChooseAvatar(e) {
  const url = e && e.detail && e.detail.avatarUrl
  if (url) avatarDraft.value = url
}

function cycleAvatar() {
  avatarIndex.value = (avatarIndex.value + 1) % PRESET_AVATARS.length
  avatarDraft.value = PRESET_AVATARS[avatarIndex.value]
}

function onNicknameBlur(e) {
  const val = e && e.detail && e.detail.value
  if (typeof val === 'string') nicknameDraft.value = val
}

function navigateBackOrHome() {
  const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : []
  if (pages && pages.length > 1) {
    uni.navigateBack()
  } else {
    uni.switchTab({ url: '/pages/index/index' })
  }
}

function handleBackToBrowse() {
  const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : []
  const prev = pages && pages.length > 1 ? pages[pages.length - 2] : null
  const prevRoute = prev && prev.route
  if (prevRoute && TAB_ROUTES.indexOf(prevRoute) >= 0) {
    uni.navigateBack()
  } else {
    uni.switchTab({ url: '/pages/index/index' })
  }
}

async function handleLoginSubmit() {
  const nickname = String(nicknameDraft.value || '').trim()
  if (!nickname) {
    uni.showToast({ title: '请输入微信昵称', icon: 'none' })
    return
  }
  try {
    const res = await loginWithWeChat({ nickname, avatarUrl: avatarDraft.value })
    reloadStoreForUser(res.uid, res)
    uni.showToast({ title: '登录成功', icon: 'success' })
    setTimeout(() => {
      navigateBackOrHome()
    }, 300)
  } catch (err) {
    uni.showToast({ title: (err && err.message) || '登录失败', icon: 'none' })
  }
}

function handleQuickAccountLogin(acc) {
  if (!acc || !acc.uid) return
  const ok = switchWeChatAccount(acc.uid)
  if (!ok) {
    uni.showToast({ title: '账号不存在', icon: 'none' })
    return
  }
  reloadStoreForUser(acc.uid, acc)
  uni.showToast({ title: '登录成功', icon: 'success' })
  setTimeout(() => {
    navigateBackOrHome()
  }, 300)
}
</script>

<style scoped>
.lg-page {
  min-height: 100vh;
  background: #F4F7F5;
  padding-bottom: 60rpx;
}

.lg-hero {
  position: relative;
  height: 460rpx;
  overflow: hidden;
}

.lg-hero-img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.lg-hero-mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, rgba(9, 58, 36, 0.55) 0%, rgba(9, 58, 36, 0.85) 100%);
}

.lg-hero-content {
  position: relative;
  padding: 24rpx 40rpx 0;
}

.lg-back {
  width: 64rpx;
  height: 64rpx;
  line-height: 60rpx;
  text-align: center;
  font-size: 48rpx;
  color: #FFFFFF;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
}

.lg-hero-title-row {
  display: flex;
  align-items: center;
  margin-top: 40rpx;
}

.lg-hero-title {
  font-size: 52rpx;
  font-weight: 700;
  color: #FFFFFF;
  letter-spacing: 2rpx;
}

.lg-version-badge {
  margin-left: 16rpx;
  padding: 4rpx 14rpx;
  font-size: 22rpx;
  color: #FFFFFF;
  border-radius: 20rpx;
  background: rgba(255, 255, 255, 0.22);
}

.lg-hero-sub {
  display: block;
  margin-top: 16rpx;
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.85);
}

.lg-card {
  position: relative;
  margin: -60rpx 32rpx 0;
  padding: 48rpx 40rpx 40rpx;
  background: #FFFFFF;
  border-radius: 32rpx;
  box-shadow: 0 12rpx 40rpx rgba(19, 115, 71, 0.12);
}

.lg-avatar-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.lg-avatar-btn {
  width: 140rpx;
  height: 140rpx;
  padding: 0;
  margin: 0;
  border-radius: 50%;
  overflow: hidden;
  background: #F4F7F5;
  border: none;
  line-height: 1;
}

.lg-avatar-btn::after {
  border: none;
}

.lg-avatar-img {
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
}

.lg-avatar-hint {
  margin-top: 16rpx;
  font-size: 24rpx;
  color: #8C9690;
}

.lg-input {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  margin-top: 40rpx;
  padding: 0 28rpx;
  box-sizing: border-box;
  font-size: 30rpx;
  color: #1F2A24;
  background: #F4F7F5;
  border-radius: 20rpx;
}

.lg-primary-btn {
  width: 100%;
  height: 92rpx;
  line-height: 92rpx;
  margin-top: 40rpx;
  font-size: 32rpx;
  font-weight: 600;
  color: #FFFFFF;
  border-radius: 46rpx;
  background: linear-gradient(135deg, #07C160 0%, #05A852 100%);
  border: none;
}

.lg-primary-btn::after {
  border: none;
}

.lg-secondary-btn {
  margin-top: 28rpx;
  text-align: center;
  font-size: 28rpx;
  color: #137347;
}

.lg-privacy {
  display: block;
  margin-top: 32rpx;
  text-align: center;
  font-size: 22rpx;
  color: #A6B0AA;
  line-height: 1.6;
}

.lg-accounts {
  margin: 40rpx 32rpx 0;
  padding: 32rpx;
  background: #FFFFFF;
  border-radius: 28rpx;
}

.lg-accounts-title {
  display: block;
  font-size: 26rpx;
  color: #8C9690;
  margin-bottom: 16rpx;
}

.lg-account-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-top: 1rpx solid #EEF2EF;
}

.lg-account-avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: #F4F7F5;
}

.lg-account-name {
  flex: 1;
  margin-left: 20rpx;
  font-size: 30rpx;
  color: #1F2A24;
}

.lg-account-arrow {
  font-size: 36rpx;
  color: #C4CCC7;
}
</style>
