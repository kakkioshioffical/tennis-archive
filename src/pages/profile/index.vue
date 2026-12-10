<template>
  <view class="prof-page">
    <!-- Top Courtside Bench Hero -->
    <view class="pf-hero" :style="{ paddingTop: (statusBarPx + 52) + 'px' }">
      <image class="pf-hero-bg" :src="profileVisuals.heroImage" mode="aspectFill" />
      <view class="pf-hero-mask"></view>

      <view class="pf-user-row">
        <view class="pf-avatar-wrap" @tap="onTapUserArea">
          <image class="pf-avatar" :src="displayAvatar" mode="aspectFill" />
        </view>

        <view class="pf-user-info">
          <view class="pf-name-row" @tap="onTapUserArea">
            <text class="pf-name">{{ store.profile.nickname || '未设置' }}</text>
            <text
              v-if="!authState.isLoggedIn"
              class="pf-auth-tag"
              @tap.stop="goLoginPage"
            >微信登录</text>
            <text
              v-else
              class="pf-auth-tag"
              @tap.stop="goLoginPage"
            >微信已登录</text>
            <text class="pf-name-arr">›</text>
          </view>
          <text class="pf-tip" @tap="onTapUserArea">
            {{ authState.isLoggedIn ? '独立数据空间已隔离保护 · 轻触定制网球档案' : '游客模式暂无数据 · 轻触跳转微信登录' }}
          </text>

          <view class="pf-badges">
            <view class="persona-pill" @tap="onOpenPersona">
              <image :src="UI_ICONS.trophyGold" class="p-trophy" mode="aspectFit" />
              <text>{{ authState.isLoggedIn ? currentPersona.title : '登录后解锁网球人格' }}</text>
              <text class="p-arr">›</text>
            </view>

            <view class="idcard-btn" @tap="onOpenCard">
              <image :src="UI_ICONS.idCardGreen" class="id-ico" mode="aspectFit" />
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- Main Container -->
    <view class="pf-body">
      <!-- 4-Column Player Attributes Strip -->
      <view class="ta-card spec-strip" @tap="openEditProfile">
        <view class="sp-col">
          <view class="sp-lbl">📅 开始打球时间</view>
          <view class="sp-val num">{{ formatDotDate(store.profile.startDate) }}</view>
        </view>
        <view class="sp-col">
          <view class="sp-lbl">🎾 水平</view>
          <view class="sp-val num">{{ store.profile.level }}</view>
        </view>
        <view class="sp-col">
          <view class="sp-lbl">🏸 单双反</view>
          <view class="sp-val">{{ store.profile.backhand }}</view>
        </view>
        <view class="sp-col">
          <view class="sp-lbl">✋ 惯用手</view>
          <view class="sp-val">{{ store.profile.hand }}</view>
        </view>
      </view>

      <!-- My Tennis 4-Grid (No VIP Paywall — clean & unlocked!) -->
      <view class="sec-h2">我的网球</view>
      <view class="module-grid">
        <view class="mod-tile" @tap="navTo('/pages/history/index')">
          <image :src="PROFILE_TILE_ICONS.history" class="mod-illust" mode="aspectFit" />
          <text class="mod-title">往期记录</text>
          <text class="mod-sub">补充往期</text>
        </view>

        <view class="mod-tile" @tap="navTo('/pages/equipment/index')">
          <image :src="PROFILE_TILE_ICONS.equipment" class="mod-illust" mode="aspectFit" />
          <text class="mod-title">我的装备</text>
          <text class="mod-sub">球拍管理</text>
        </view>

        <view class="mod-tile" @tap="navTo('/pages/milestones/index')">
          <image :src="PROFILE_TILE_ICONS.milestone" class="mod-illust" mode="aspectFit" />
          <text class="mod-title">我的里程碑</text>
          <text class="mod-sub">收藏进步</text>
        </view>

        <view class="mod-tile" @tap="navTo('/pages/review/index')">
          <image :src="PROFILE_TILE_ICONS.review" class="mod-illust" mode="aspectFit" />
          <text class="mod-title">成长回顾</text>
          <text class="mod-sub">感受分析</text>
        </view>
      </view>

      <!-- Inspirational Editorial Banner -->
      <view class="motto-banner">
        <image class="mb-bg" :src="profileVisuals.bannerImage" mode="aspectFill" />
        <view class="mb-mask"></view>
        <view class="mb-content">
          <view class="mb-quote">
            <text class="mb-q1">{{ profileVisuals.motto.line1 }}</text>
            <text class="mb-q2">{{ profileVisuals.motto.line2 }}</text>
            <view class="mb-lime-stroke"></view>
          </view>
          <view class="mb-en">
            <text>{{ profileVisuals.motto.en1 }}</text>
            <text>{{ profileVisuals.motto.en2 }}</text>
          </view>
        </view>
      </view>

      <!-- More Section -->
      <view class="sec-h2">更多</view>
      <view class="ta-card more-card">
        <view class="more-row" @tap="goLoginPage">
          <view class="more-left">
            <image :src="UI_ICONS.idCardGreen" class="more-ico" mode="aspectFit" />
            <view>
              <view class="more-title">{{ authState.isLoggedIn ? ('当前账号：' + (authState.user?.nickname || store.profile.nickname)) : '微信授权登录' }}</view>
              <view class="more-sub">{{ authState.isLoggedIn ? '独立本地存储已隔离 · 点击切换账号' : '当前为游客受限模式（无数据）· 点击跳转微信登录' }}</view>
            </view>
          </view>
          <text class="more-arr">›</text>
        </view>

        <view class="more-divider"></view>

        <view class="more-row" @tap="navTo('/pages/backup/index')">
          <view class="more-left">
            <image :src="UI_ICONS.databaseGreen" class="more-ico" mode="aspectFit" />
            <view>
              <view class="more-title">数据与备份</view>
              <view class="more-sub">导入 · 导出 · 备份与恢复</view>
            </view>
          </view>
          <text class="more-arr">›</text>
        </view>

        <view class="more-divider"></view>

        <view class="more-row" @tap="openSettings">
          <view class="more-left">
            <image :src="UI_ICONS.settingsGreen" class="more-ico" mode="aspectFit" />
            <view>
              <view class="more-title">设置</view>
              <view class="more-sub">体重燃脂参数 · 偏好与关于</view>
            </view>
          </view>
          <text class="more-arr">›</text>
        </view>
      </view>
    </view>

    <!-- 1. Edit Profile Sheet -->
    <view v-if="showEditSheet" class="ta-mask" @tap="showEditSheet = false">
      <view class="ta-sheet" @tap.stop>
        <view class="ta-sheet-handle"></view>
        <view class="sh-head">编辑个人网球档案</view>

        <view class="f-group">
          <text class="f-lbl">球友昵称</text>
          <input v-model="draft.nickname" class="f-input" maxlength="16" placeholder="输入你的昵称" />
        </view>

        <view class="f-group">
          <text class="f-lbl">开始打球时间</text>
          <picker mode="date" :value="draft.startDate" @change="(e) => (draft.startDate = e.detail.value)">
            <view class="f-input f-picker-val num">{{ draft.startDate }}</view>
          </picker>
        </view>

        <view class="f-group">
          <text class="f-lbl">NTRP 水平等级</text>
          <view class="pill-choices">
            <view
              v-for="lv in ['1.5', '2.0', '2.5', '3.0', '3.5', '4.0', '4.5+']"
              :key="lv"
              class="p-choice num"
              :class="{ 'is-on': draft.level === lv }"
              @tap="draft.level = lv"
            >
              {{ lv }}
            </view>
          </view>
        </view>

        <view class="f-row-2">
          <view class="f-group">
            <text class="f-lbl">正反手风格</text>
            <view class="pill-choices">
              <view
                v-for="bh in ['双手反拍', '单手反拍']"
                :key="bh"
                class="p-choice"
                :class="{ 'is-on': draft.backhand === bh }"
                @tap="draft.backhand = bh"
              >
                {{ bh }}
              </view>
            </view>
          </view>

          <view class="f-group">
            <text class="f-lbl">惯用手</text>
            <view class="pill-choices">
              <view
                v-for="hd in ['右手', '左手']"
                :key="hd"
                class="p-choice"
                :class="{ 'is-on': draft.hand === hd }"
                @tap="draft.hand = hd"
              >
                {{ hd }}
              </view>
            </view>
          </view>
        </view>

        <view class="ta-btn-primary sh-save-btn" @tap="saveProfileEdit">保存档案</view>
      </view>
    </view>

    <!-- 2. Tennis Personality Sheet -->
    <view v-if="showPersonaSheet" class="ta-mask" @tap="showPersonaSheet = false">
      <view class="ta-sheet" @tap.stop>
        <view class="ta-sheet-handle"></view>
        <view class="sh-head">🏆 我的网球人格</view>

        <view class="persona-hero-card">
          <view class="ph-tag">{{ currentPersona.badge }}</view>
          <view class="ph-title">{{ currentPersona.title }}</view>
          <view class="ph-desc">{{ currentPersona.desc }}</view>
          <view class="ph-pro">代表球星参考：{{ currentPersona.pro }}</view>
        </view>

        <view class="f-lbl" style="margin: 26rpx 0 14rpx;">切换契合你的球风人格</view>
        <view class="persona-list">
          <view
            v-for="p in TENNIS_PERSONALITIES"
            :key="p.id"
            class="p-card-opt"
            :class="{ 'is-sel': store.profile.personalityId === p.id }"
            @tap="selectPersona(p.id)"
          >
            <view class="p-opt-title">{{ p.title }}</view>
            <view class="p-opt-sub">{{ p.badge }}</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 3. Shareable Player ID Card Modal -->
    <view v-if="showCardModal" class="ta-mask" @tap="showCardModal = false">
      <view class="ta-sheet" @tap.stop>
        <view class="ta-sheet-handle"></view>
        <view class="player-id-card">
          <view class="pic-top">
            <image class="pic-av" :src="displayAvatar" mode="aspectFill" />
            <view>
              <view class="pic-name">{{ store.profile.nickname }}</view>
              <view class="pic-persona">{{ currentPersona.title }} · NTRP {{ store.profile.level }}</view>
            </view>
          </view>
          <view class="pic-tags">
            <text class="pic-tag">{{ store.profile.hand }}持拍</text>
            <text class="pic-tag">{{ store.profile.backhand }}</text>
            <text class="pic-tag num">球龄 {{ daysPlayed }} 天</text>
          </view>
          <view class="pic-stats">
            <view class="pic-st">
              <text class="pic-v num">{{ summaryStats.count }}</text>
              <text class="pic-l">累计上场(场)</text>
            </view>
            <view class="pic-st">
              <text class="pic-v num">{{ summaryStats.hours }}</text>
              <text class="pic-l">挥拍时长(h)</text>
            </view>
            <view class="pic-st">
              <text class="pic-v num">{{ store.rackets.length }}</text>
              <text class="pic-l">主力战拍</text>
            </view>
          </view>
        </view>
        <view class="ta-btn-primary sh-save-btn" @tap="showCardModal = false">收起球员名片</view>
      </view>
    </view>

    <!-- 4. Settings Sheet -->
    <view v-if="showSettingsSheet" class="ta-mask" @tap="showSettingsSheet = false">
      <view class="ta-sheet" @tap.stop>
        <view class="ta-sheet-handle"></view>
        <view class="sh-head">设置与关于</view>
        <view class="f-group">
          <text class="f-lbl">体重（kg，用于精确估算每小时燃脂千卡）</text>
          <input v-model="weightDraft" type="number" class="f-input num" placeholder="65" />
        </view>
        <view class="about-box">
          <view class="ab-title">网球档案 · 纯本地隐私版 v{{ APP_VERSION }}</view>
          <view class="ab-txt">所有打球记录、支出与球拍装备数据均保存在你的本地设备中，零广告、无付费墙，可随时在「数据与备份」导出 JSON 备份。</view>
          <view class="ab-bucket">数据隔离桶：{{ currentBucketKey }}</view>
        </view>
        <view class="ta-btn-primary sh-save-btn" @tap="saveSettings">保存设置</view>
        <view v-if="authState.isLoggedIn" class="logout-btn" @tap="handleLogout">退出微信登录（切回游客模式）</view>
      </view>
    </view>

    <WeChatLoginSheet :visible="showLoginSheet" @close="showLoginSheet = false" />
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  store,
  TENNIS_PERSONALITIES,
  formatDotDate,
  getDaysSinceStart,
  updateProfile,
  APP_VERSION,
  getStorageKeyForUser,
  reloadStoreForUser
} from '../../utils/store'
import { authState, GUEST_UID, logoutWeChat, requireAuth } from '../../utils/auth'
import { PROFILE_TILE_ICONS, UI_ICONS } from '../../utils/icons'
import { getProfileVisuals } from '../../utils/visualRotation.js'
import WeChatLoginSheet from '../../components/WeChatLoginSheet.vue'

const sys = uni.getSystemInfoSync ? uni.getSystemInfoSync() : { statusBarHeight: 20 }
const statusBarPx = Math.max(18, sys.statusBarHeight || 20)

const showEditSheet = ref(false)
const showPersonaSheet = ref(false)
const showCardModal = ref(false)
const showSettingsSheet = ref(false)
const showLoginSheet = ref(false)

const profileVisuals = ref(getProfileVisuals())
let hasProfileShownOnce = false

onShow(() => {
  if (!hasProfileShownOnce) {
    hasProfileShownOnce = true
    return
  }
  profileVisuals.value = getProfileVisuals()
})

const displayAvatar = computed(() => {
  return store.profile.avatarUrl || authState.user?.avatarUrl || '/static/images/avatar-ball.jpg'
})

const currentBucketKey = computed(() => getStorageKeyForUser(authState.currentUid))

const draft = reactive({
  nickname: '',
  startDate: '',
  level: '3.0',
  backhand: '双手反拍',
  hand: '右手'
})

const weightDraft = ref('65')

const currentPersona = computed(() => {
  return TENNIS_PERSONALITIES.find((p) => p.id === store.profile.personalityId) || TENNIS_PERSONALITIES[0]
})

const daysPlayed = computed(() => getDaysSinceStart())

const summaryStats = computed(() => {
  let count = 0
  let hours = 0
  store.sessions.forEach((s) => {
    if (!s.isExpenseOnly) {
      count++
      hours += Number(s.duration || 0)
    }
  })
  return { count, hours: Math.round(hours * 10) / 10 }
})

function goLoginPage() {
  uni.navigateTo({ url: '/pages/login/index' })
}

function onOpenPersona() {
  if (!requireAuth()) return
  showPersonaSheet.value = true
}

function onOpenCard() {
  if (!requireAuth()) return
  showCardModal.value = true
}

function onTapUserArea() {
  if (!authState.isLoggedIn) {
    requireAuth()
  } else {
    openEditProfile()
  }
}

function handleLogout() {
  showSettingsSheet.value = false
  uni.showModal({
    title: '退出微信登录',
    content: '退出后将切回游客演示空间，你的微信账号数据仍会保留在本地，可随时重新登录恢复。',
    confirmText: '退出登录',
    confirmColor: '#D64545',
    success: (res) => {
      if (!res.confirm) return
      logoutWeChat()
      reloadStoreForUser(GUEST_UID)
      showSettingsSheet.value = false
      uni.showToast({ title: '已退出登录，切回游客受限模式', icon: 'none' })
    }
  })
}

function openEditProfile() {
  if (!requireAuth()) return
  draft.nickname = store.profile.nickname
  draft.startDate = store.profile.startDate
  draft.level = store.profile.level
  draft.backhand = store.profile.backhand
  draft.hand = store.profile.hand
  showEditSheet.value = true
}

function saveProfileEdit() {
  updateProfile({
    nickname: draft.nickname.trim() || '网球爱好者',
    startDate: draft.startDate,
    level: draft.level,
    backhand: draft.backhand,
    hand: draft.hand
  })
  showEditSheet.value = false
  uni.showToast({ title: '档案已更新', icon: 'success' })
}

function selectPersona(id) {
  updateProfile({ personalityId: id })
  uni.showToast({ title: '已更新网球人格', icon: 'none' })
}

function openSettings() {
  if (!requireAuth()) return
  weightDraft.value = String(store.profile.weightKg || 65)
  showSettingsSheet.value = true
}

function saveSettings() {
  const w = Math.min(180, Math.max(35, Number(weightDraft.value) || 65))
  updateProfile({ weightKg: w })
  showSettingsSheet.value = false
  uni.showToast({ title: '设置已保存', icon: 'success' })
}

function navTo(url) {
  if (!requireAuth()) return
  uni.navigateTo({ url })
}
</script>

<style scoped>
.prof-page {
  min-height: 100vh;
  background: #F4F7F5;
  padding-bottom: 44rpx;
}

.pf-hero {
  position: relative;
  min-height: 410rpx;
  overflow: hidden;
  padding-left: 32rpx;
  padding-right: 32rpx;
  padding-bottom: 92rpx;
}

.pf-hero-bg {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
}

.pf-hero-mask {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    180deg,
    rgba(9, 28, 18, 0.42) 0%,
    rgba(11, 36, 22, 0.34) 60%,
    rgba(244, 247, 245, 0.92) 100%
  );
}

.pf-user-row {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 26rpx;
}

.pf-avatar-wrap {
  width: 144rpx;
  height: 144rpx;
  border-radius: 50%;
  border: 5rpx solid #FFFFFF;
  overflow: hidden;
  box-shadow: 0 8rpx 22rpx rgba(0, 0, 0, 0.18);
  flex-shrink: 0;
}

.pf-avatar {
  width: 100%;
  height: 100%;
}

.pf-user-info {
  display: flex;
  flex-direction: column;
}

.pf-name-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.pf-name {
  font-size: 42rpx;
  font-weight: 800;
  color: #FFFFFF;
  text-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.32);
}

.pf-name-arr {
  font-size: 38rpx;
  color: #FFFFFF;
}

.pf-auth-tag {
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
  background: #137347;
  color: #FFFFFF;
  font-size: 20rpx;
  font-weight: 600;
  line-height: 1.5;
}

.pf-tip {
  margin-top: 6rpx;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.28);
}

.pf-badges {
  margin-top: 18rpx;
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.persona-pill {
  background: rgba(235, 247, 239, 0.95);
  padding: 10rpx 24rpx;
  border-radius: 999rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
  font-size: 25rpx;
  font-weight: 600;
  color: #1D3528;
}

.p-trophy {
  width: 32rpx;
  height: 32rpx;
}

.p-arr {
  color: #546E5F;
  font-size: 28rpx;
}

.idcard-btn {
  width: 58rpx;
  height: 54rpx;
  border-radius: 16rpx;
  background: rgba(235, 247, 239, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
}

.id-ico {
  width: 34rpx;
  height: 34rpx;
}

/* Body */
.pf-body {
  position: relative;
  z-index: 5;
  margin-top: -58rpx;
  padding: 0 24rpx;
}

.spec-strip {
  padding: 28rpx 16rpx;
  background: rgba(255, 255, 255, 0.96);
  display: grid;
  grid-template-columns: 1.25fr 0.8fr 1fr 0.85fr;
  text-align: center;
}

.sp-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.sp-lbl {
  font-size: 22rpx;
  color: #6B7871;
}

.sp-val {
  font-size: 28rpx;
  font-weight: 700;
  color: #15201A;
}

.sec-h2 {
  font-size: 34rpx;
  font-weight: 700;
  color: #141E18;
  margin: 34rpx 6rpx 20rpx;
}

.module-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
}

.mod-tile {
  background: #EDF6F0;
  border-radius: 26rpx;
  padding: 24rpx 10rpx 22rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: transform 0.14s ease;
}

.mod-tile:active {
  transform: scale(0.97);
}

.mod-illust {
  width: 96rpx;
  height: 96rpx;
  margin-bottom: 14rpx;
}

.mod-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #15201A;
}

.mod-sub {
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #7E8C84;
}

/* Motto Banner */
.motto-banner {
  margin-top: 28rpx;
  position: relative;
  height: 178rpx;
  border-radius: 28rpx;
  overflow: hidden;
}

.mb-bg {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
}

.mb-mask {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, rgba(10, 42, 26, 0.35) 0%, rgba(9, 46, 28, 0.78) 48%, rgba(7, 36, 22, 0.88) 100%);
}

.mb-content {
  position: relative;
  z-index: 2;
  height: 100%;
  padding: 0 30rpx 0 180rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.mb-quote {
  display: flex;
  flex-direction: column;
  color: #FFFFFF;
  font-style: italic;
}

.mb-q1 {
  font-size: 28rpx;
  font-weight: 600;
}

.mb-q2 {
  font-size: 28rpx;
  font-weight: 600;
  margin-top: 6rpx;
  margin-left: 24rpx;
}

.mb-lime-stroke {
  margin-top: 10rpx;
  margin-left: 44rpx;
  width: 240rpx;
  height: 6rpx;
  border-radius: 99rpx;
  background: linear-gradient(90deg, #B8E635 0%, rgba(184, 230, 53, 0.1) 100%);
  transform: rotate(-2deg);
}

.mb-en {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  font-size: 18rpx;
  letter-spacing: 2rpx;
  color: rgba(255, 255, 255, 0.68);
  gap: 4rpx;
}

/* More Card */
.more-card {
  padding: 8rpx 28rpx;
}

.more-row {
  padding: 28rpx 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.more-divider {
  height: 1rpx;
  background: #EFF3F0;
}

.more-left {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.more-ico {
  width: 48rpx;
  height: 48rpx;
}

.more-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #15201A;
}

.more-sub {
  margin-top: 6rpx;
  font-size: 24rpx;
  color: #828F88;
}

.more-arr {
  font-size: 32rpx;
  color: #96A29B;
}

/* Sheets */
.sh-head {
  font-size: 34rpx;
  font-weight: 700;
  color: #15201A;
  margin-bottom: 24rpx;
}

.f-group {
  margin-bottom: 22rpx;
}

.f-row-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18rpx;
}

.f-lbl {
  display: block;
  font-size: 24rpx;
  color: #6E7B74;
  margin-bottom: 12rpx;
}

.f-input {
  height: 82rpx;
  background: #F3F7F4;
  border-radius: 18rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  color: #15201A;
}

.f-picker-val {
  display: flex;
  align-items: center;
}

.pill-choices {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.p-choice {
  padding: 14rpx 22rpx;
  border-radius: 16rpx;
  background: #F3F7F4;
  font-size: 25rpx;
  color: #2A3830;
}

.p-choice.is-on {
  background: #137347;
  color: #FFFFFF;
  font-weight: 700;
}

.sh-save-btn {
  margin-top: 26rpx;
  height: 90rpx;
  font-size: 30rpx;
}

/* Persona Sheet */
.persona-hero-card {
  background: linear-gradient(135deg, #126C42 0%, #0C4B2D 100%);
  color: #FFFFFF;
  border-radius: 26rpx;
  padding: 30rpx;
}

.ph-tag {
  display: inline-block;
  background: rgba(255, 255, 255, 0.18);
  padding: 6rpx 18rpx;
  border-radius: 99rpx;
  font-size: 22rpx;
}

.ph-title {
  font-size: 38rpx;
  font-weight: 800;
  margin-top: 14rpx;
}

.ph-desc {
  margin-top: 12rpx;
  font-size: 25rpx;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.9);
}

.ph-pro {
  margin-top: 16rpx;
  font-size: 23rpx;
  color: #C8EC68;
}

.persona-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14rpx;
}

.p-card-opt {
  padding: 20rpx;
  border-radius: 20rpx;
  background: #F3F7F4;
  border: 2rpx solid transparent;
}

.p-card-opt.is-sel {
  background: #EAF6EF;
  border-color: #137347;
}

.p-opt-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #16211B;
}

.p-opt-sub {
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #74827B;
}

/* Player ID Card */
.player-id-card {
  background: linear-gradient(145deg, #136B42 0%, #0D4A2D 100%);
  border-radius: 30rpx;
  padding: 34rpx 30rpx;
  color: #FFFFFF;
}

.pic-top {
  display: flex;
  align-items: center;
  gap: 22rpx;
}

.pic-av {
  width: 104rpx;
  height: 104rpx;
  border-radius: 50%;
  border: 3rpx solid #FFFFFF;
}

.pic-name {
  font-size: 36rpx;
  font-weight: 800;
}

.pic-persona {
  font-size: 24rpx;
  color: #CBEB82;
  margin-top: 6rpx;
}

.pic-tags {
  display: flex;
  gap: 14rpx;
  margin: 24rpx 0;
}

.pic-tag {
  background: rgba(255, 255, 255, 0.16);
  padding: 8rpx 20rpx;
  border-radius: 99rpx;
  font-size: 23rpx;
}

.pic-stats {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 22rpx;
  padding: 24rpx 12rpx;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  text-align: center;
}

.pic-st {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.pic-v {
  font-size: 36rpx;
  font-weight: 800;
}

.pic-l {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.76);
}

.about-box {
  background: #F3F8F5;
  border-radius: 20rpx;
  padding: 24rpx;
}

.ab-title {
  font-size: 27rpx;
  font-weight: 700;
  color: #137347;
  margin-bottom: 8rpx;
}

.ab-txt {
  font-size: 24rpx;
  color: #54635B;
  line-height: 1.55;
}

.ab-bucket {
  margin-top: 12rpx;
  font-size: 22rpx;
  color: #7E8C84;
  word-break: break-all;
}

.logout-btn {
  margin-top: 20rpx;
  height: 84rpx;
  border-radius: 18rpx;
  background: #FDEEEE;
  color: #D64545;
  font-size: 27rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
