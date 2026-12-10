<template>
  <view class="bk-page">
    <!-- Local Storage Status Card -->
    <view class="bk-status">
      <view class="bks-title">纯本地离线数据引擎</view>
      <view class="bks-sub">无需注册账号，数据保存在本机存储中，支持随时导出迁移</view>
      <view class="bks-metrics num">
        <text>当前共有 {{ store.sessions.length }} 条记录</text>
        <text> · </text>
        <text>{{ store.rackets.length }} 支球拍</text>
        <text> · </text>
        <text>{{ store.categories.length }} 个支出分类</text>
      </view>
    </view>

    <!-- Export Card -->
    <view class="ta-card bk-card">
      <view class="bk-h2">📤 导出备份数据</view>
      <view class="bk-desc">将全部打球记录、球拍档案与个人设置导出为标准 JSON 数据，可粘贴到备忘录或微信收藏保存。</view>
      <view class="bk-btn-row">
        <view class="ta-btn-primary bk-btn" @tap="handleCopyBackup">复制 JSON 备份到剪贴板</view>
        <!-- #ifdef H5 -->
        <view class="bk-btn-outline" @tap="handleDownloadH5">下载 .json 备份文件</view>
        <!-- #endif -->
      </view>
    </view>

    <!-- Import Card -->
    <view class="ta-card bk-card">
      <view class="bk-h2">📥 导入与恢复备份</view>
      <view class="bk-desc">将之前导出的 JSON 备份内容粘贴在下方，即可一键恢复全部网球档案。</view>
      <textarea
        v-model="importText"
        class="bk-textarea"
        maxlength="-1"
        placeholder="在此粘贴之前导出的 JSON 备份内容..."
      />
      <view class="ta-btn-primary bk-btn" @tap="handleImport">确认导入并恢复</view>
    </view>

    <!-- Reset / Clean Start Card -->
    <view class="ta-card bk-card">
      <view class="bk-h2">🛠️ 初始化与演示数据管理</view>
      <view class="bk-desc">如果你想清空内置的示例数据、从零开始记录自己的网球生活，或重新载入示例数据，可在下方操作：</view>
      <view class="danger-row">
        <view class="soft-btn" @tap="handleReloadDemo">重新载入演示数据</view>
        <view class="danger-btn" @tap="handleClearAll">清空记录从零开始</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { requireAuth } from '../../utils/auth'
import {
  store,
  exportBackupJson,
  importBackupJson,
  resetToSeedData,
  clearAllSessions
} from '../../utils/store'

onShow(() => {
  requireAuth()
})

const importText = ref('')

function handleCopyBackup() {
  const json = exportBackupJson()
  uni.setClipboardData({
    data: json,
    success: () => {
      uni.showToast({ title: '备份已复制到剪贴板', icon: 'success' })
    }
  })
}

function handleDownloadH5() {
  // #ifdef H5
  const json = exportBackupJson()
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `tennis-archive-backup-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  uni.showToast({ title: '备份文件已下载', icon: 'success' })
  // #endif
}

function handleImport() {
  if (!importText.value.trim()) {
    uni.showToast({ title: '请先粘贴 JSON 备份文本', icon: 'none' })
    return
  }
  try {
    importBackupJson(importText.value.trim())
    importText.value = ''
    uni.showToast({ title: '数据恢复成功！', icon: 'success' })
  } catch (err) {
    uni.showModal({
      title: '导入失败',
      content: err.message || 'JSON 格式不正确，请检查粘贴内容是否完整。',
      showCancel: false
    })
  }
}

function handleReloadDemo() {
  uni.showModal({
    title: '恢复演示数据',
    content: '将覆盖当前本地记录并载入 93 场完整示例数据，确定继续吗？',
    success: (res) => {
      if (res.confirm) {
        resetToSeedData()
        uni.showToast({ title: '已载入演示数据', icon: 'success' })
      }
    }
  })
}

function handleClearAll() {
  uni.showModal({
    title: '清空所有场次记录',
    content: '清空后累计场次与花费将归零（球拍装备与个人资料保留），建议先复制备份。确定清空吗？',
    confirmColor: '#D64545',
    success: (res) => {
      if (res.confirm) {
        clearAllSessions()
        uni.showToast({ title: '已清空记录，开启新档案', icon: 'none' })
      }
    }
  })
}
</script>

<style scoped>
.bk-page {
  min-height: 100vh;
  background: #F4F7F5;
  padding: 24rpx;
}

.bk-status {
  background: linear-gradient(135deg, #137347 0%, #0E5534 100%);
  border-radius: 28rpx;
  padding: 32rpx 30rpx;
  color: #FFFFFF;
  margin-bottom: 24rpx;
}

.bks-title {
  font-size: 34rpx;
  font-weight: 800;
}

.bks-sub {
  margin-top: 8rpx;
  font-size: 23rpx;
  color: rgba(255, 255, 255, 0.84);
}

.bks-metrics {
  margin-top: 20rpx;
  background: rgba(0, 0, 0, 0.18);
  padding: 12rpx 20rpx;
  border-radius: 14rpx;
  font-size: 23rpx;
  color: #D9F27E;
}

.bk-card {
  padding: 30rpx 28rpx;
  margin-bottom: 22rpx;
}

.bk-h2 {
  font-size: 30rpx;
  font-weight: 800;
  color: #15201A;
}

.bk-desc {
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #6E7B74;
  line-height: 1.55;
}

.bk-btn-row {
  margin-top: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.bk-btn {
  height: 86rpx;
  font-size: 28rpx;
}

.bk-btn-outline {
  height: 84rpx;
  border-radius: 999rpx;
  border: 2rpx solid #137347;
  color: #137347;
  font-size: 28rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bk-textarea {
  margin: 20rpx 0;
  width: 100%;
  height: 200rpx;
  background: #F4F7F5;
  border-radius: 18rpx;
  padding: 20rpx;
  font-size: 24rpx;
  font-family: monospace;
}

.danger-row {
  margin-top: 24rpx;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18rpx;
}

.soft-btn {
  height: 84rpx;
  border-radius: 99rpx;
  background: #EAF6EF;
  color: #137347;
  font-size: 26rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.danger-btn {
  height: 84rpx;
  border-radius: 99rpx;
  background: #FDF1F1;
  color: #D14343;
  font-size: 26rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
