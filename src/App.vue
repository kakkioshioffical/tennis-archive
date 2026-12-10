<script>
export default {
  onLaunch() {
    console.log('网球档案 App Launch')
  }
}
</script>

<style>
/* ====== 网球档案 · Global Design System ====== */
page {
  --c-primary: #137347;
  --c-primary-dark: #0C5432;
  --c-primary-mid: #27945F;
  --c-primary-soft: #E9F5EE;
  --c-primary-tint: #F1FAF4;
  --c-lime: #C5E84C;
  --c-amber: #D89B28;
  --c-coral: #F26B3A;
  --c-bg: #F4F7F5;
  --c-card: #FFFFFF;
  --c-text: #16211B;
  --c-text-2: #4E5B54;
  --c-text-3: #8A968F;
  --c-border: #E7EEE9;
  --shadow-card: 0 8rpx 28rpx rgba(15, 58, 36, 0.045);
  --shadow-float: 0 14rpx 40rpx rgba(15, 58, 36, 0.09);

  background-color: #F4F7F5;
  color: #16211B;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'HarmonyOS Sans SC', 'Microsoft YaHei', sans-serif;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}

view, text, scroll-view, input, textarea, button, image {
  box-sizing: border-box;
}

/* Tabular numbers for clean metrics alignment */
.num {
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum";
}

/* Common Card */
.ta-card {
  background: #FFFFFF;
  border-radius: 28rpx;
  box-shadow: 0 8rpx 28rpx rgba(15, 58, 36, 0.045);
}

/* Primary Pill Button */
.ta-btn-primary {
  background: linear-gradient(135deg, #167D4E 0%, #10683F 100%);
  color: #FFFFFF;
  border-radius: 999rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10rpx 24rpx rgba(19, 115, 71, 0.22);
  transition: transform 0.14s ease, opacity 0.14s ease;
}

.ta-btn-primary:active {
  transform: scale(0.985);
  opacity: 0.93;
}

/* Bottom Sheet Backdrop & Panel */
.ta-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(12, 26, 19, 0.48);
  backdrop-filter: blur(3px);
  z-index: 2000;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  animation: taFadeIn 0.2s ease-out;
}

/* Ensure any mask also using a component-scoped class still covers the TabBar */
.ta-mask.wx-sheet-mask {
  z-index: 2000;
}

.ta-sheet {
  background: #FFFFFF;
  border-top-left-radius: 40rpx;
  border-top-right-radius: 40rpx;
  padding: 20rpx 32rpx calc(36rpx + env(safe-area-inset-bottom));
  max-height: 88vh;
  overflow-y: auto;
  animation: taSlideUp 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.ta-sheet-handle {
  width: 76rpx;
  height: 8rpx;
  border-radius: 99rpx;
  background: #DCE3DF;
  margin: 4rpx auto 24rpx;
}

@keyframes taFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes taSlideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}

/* Desktop Browser Preview Frame (H5 only: centers as sleek mobile frame on wide monitors) */
/* #ifdef H5 */
@media screen and (min-width: 520px) {
  html {
    background: radial-gradient(circle at 20% 15%, #DCECE2 0%, #E7EFEA 55%, #DDE7E1 100%);
    min-height: 100%;
  }
  body {
    max-width: 430px;
    margin: 0 auto !important;
    min-height: 100vh;
    background: #F4F7F5;
    box-shadow: 0 20px 60px rgba(12, 52, 32, 0.14);
    position: relative;
  }
  .uni-tabbar,
  .uni-app--showtabbar uni-page-wrapper::after,
  .ta-mask,
  .fixed-within-phone {
    max-width: 430px;
    left: 50% !important;
    right: auto !important;
    width: 100% !important;
    transform: translateX(-50%);
  }
}

/* Keep native modal & toast above bottom sheets (z-index: 2000) */
uni-modal,
.uni-modal {
  z-index: 3000 !important;
}

uni-toast,
.uni-toast {
  z-index: 3100 !important;
}
/* #endif */
</style>
