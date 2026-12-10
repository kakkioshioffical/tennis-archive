<template>
  <view class="rec-page" :style="{ paddingTop: safeTopPx + 'px' }">
    <!-- Edit Mode Notice Banner -->
    <view v-if="editingId" class="edit-banner">
      <text>正在修改历史记录（{{ formatMonthDayCN(form.date) }}）</text>
      <text class="edit-cancel" @tap="resetForm">取消编辑</text>
    </view>

    <!-- Unified Date + Start Time + Duration Card -->
    <view class="ta-card time-dur-card">
      <view class="td-top-row">
        <view class="td-pill-group">
          <view class="td-time-pill" @tap="toggleTimeWheel">
            <text class="td-time-txt num">{{ startDateLabel }} {{ startTimeText }}</text>
            <text class="td-time-caret">{{ showTimeWheel ? '∧' : '∨' }}</text>
          </view>
          <text v-if="!form.isExpenseOnly" class="td-dur-dot num">· {{ durationDisplayText }}</text>
        </view>
        <view id="btn-reuse-last" class="reuse-btn" @tap="reuseLastSession">
          <image :src="UI_ICONS.reuseWhite" class="reuse-ico" mode="aspectFit" />
          <text>沿用上场</text>
        </view>
      </view>

      <view v-if="showTimeWheel && authState.isLoggedIn" class="td-wheel-box">
        <picker-view class="td-picker-view" :value="wheelIndices" indicator-class="td-wheel-indicator" @change="onWheelChange">
          <picker-view-column>
            <view v-for="d in dateOptions" :key="d.value" class="td-wheel-item">{{ d.label }}</view>
          </picker-view-column>
          <picker-view-column>
            <view v-for="h in HOUR_OPTIONS" :key="h" class="td-wheel-item num">{{ h }}</view>
          </picker-view-column>
          <picker-view-column>
            <view v-for="m in MINUTE_OPTIONS" :key="m" class="td-wheel-item num">{{ m }}</view>
          </picker-view-column>
        </picker-view>
      </view>

      <view v-if="!form.isExpenseOnly" class="td-slider-sec">
        <view class="td-slider-head">
          <text class="td-slider-lbl">打了多久</text>
          <text class="td-slider-val num">{{ authState.isLoggedIn ? durationDisplayText : '0 小时' }}</text>
        </view>
        <view
          class="td-ruler-wrap"
          @touchstart="onRulerTouchStart"
          @touchmove.stop.prevent="onRulerTouchMove"
          @touchend="onRulerTouchEnd"
          @touchcancel="onRulerTouchEnd"
          @mousedown="onRulerMouseDown"
        >
          <view class="td-ruler-visual">
            <view class="td-ruler-line"></view>
            <view class="td-ruler-fill" :style="{ width: displayBallPercent + '%' }"></view>
            <view class="td-ruler-ticks">
              <view
                v-for="i in 16"
                :key="i"
                class="td-tick"
                :class="{ 'is-major': (i - 1) % 4 === 0 }"
              ></view>
            </view>
            <view
              class="td-tennis-ball"
              :class="{ 'is-dragging': isRulerDragging }"
              :style="{ left: displayBallPercent + '%' }"
            ></view>
          </view>
        </view>
      </view>
    </view>

    <!-- 4-Column Metadata Card (Calories, Venue, Play Type, Slot) -->
    <view v-if="!form.isExpenseOnly" class="ta-card meta-card">
      <view class="meta-col" @tap="openCaloriesEdit">
        <image :src="UI_ICONS.flameOrange" class="meta-ico" mode="aspectFit" />
        <text class="meta-main num">{{ authState.isLoggedIn ? form.calories : 0 }}</text>
        <text class="meta-sub">预计消耗 / 千卡</text>
      </view>

      <view class="meta-sep"></view>

      <view class="meta-col" @tap="openVenueModal">
        <image :src="UI_ICONS.pinGreen" class="meta-ico" mode="aspectFit" />
        <text class="meta-main">地点</text>
        <text class="meta-sub" :class="{ 'is-filled': !!form.venue }">
          {{ form.venue ? shortText(form.venue, 5) : '添加球场 ›' }}
        </text>
      </view>

      <view class="meta-sep"></view>

      <view class="meta-col" @tap="openTypeModal">
        <image :src="UI_ICONS.ballYellow" class="meta-ico" mode="aspectFit" />
        <text class="meta-main">打球类型</text>
        <text class="meta-sub" :class="{ 'is-filled': !!form.playType }">
          {{ form.playType || '选择类型 ›' }}
        </text>
      </view>

    </view>

    <!-- Expense Categories Card -->
    <view class="ta-card exp-card">
      <view class="card-head">
        <view class="head-left">
          <image :src="UI_ICONS.walletGreen" class="sec-ico" mode="aspectFit" />
          <text class="card-title">{{ form.isExpenseOnly ? '单独记支出' : '本场支出' }}</text>
        </view>
        <view class="head-link" @tap="toggleExpenseOnlyMode">
          <text :class="{ 'is-green-link': form.isExpenseOnly }">
            {{ form.isExpenseOnly ? '返回记上场 ›' : '单独记支出 ›' }}
          </text>
        </view>
      </view>

      <scroll-view scroll-x class="cat-scroll" :show-scrollbar="false">
        <view class="cat-row">
          <view
            v-for="cat in store.categories"
            :key="cat.id"
            class="cat-item"
            @tap="openAmountModal(cat)"
          >
            <view class="cat-box" :class="{ 'has-val': Number(form.expenses[cat.id] || 0) > 0 }">
              <image :src="CATEGORY_ICONS[cat.iconKey] || CATEGORY_ICONS.other" class="cat-img" mode="aspectFit" />
            </view>
            <text class="cat-name">{{ cat.name }}</text>
            <text class="cat-amt num">¥{{ formatAmount(form.expenses[cat.id]) }}</text>
          </view>

          <!-- Manage / Add Category -->
          <view class="cat-item" @tap="openCategoryModal">
            <view class="cat-box is-add">
              <text class="plus-glyph">＋</text>
            </view>
            <text class="cat-name">管理</text>
            <text class="cat-sub-manage">添加分类</text>
          </view>
        </view>
      </scroll-view>

      <view class="cat-indicator">
        <view class="cat-dot"></view>
      </view>
    </view>

    <!-- Rackets Used Card -->
    <view v-if="!form.isExpenseOnly" class="ta-card racket-card">
      <view class="card-head">
        <view class="head-left">
          <image :src="UI_ICONS.racketGreen" class="sec-ico" mode="aspectFit" />
          <text class="card-title">本场球拍</text>
        </view>
        <view class="head-link" @tap="goEquipment">
          <text class="is-green-link">添加球拍 ›</text>
        </view>
      </view>

      <scroll-view scroll-x class="racket-scroll" :show-scrollbar="false">
        <view class="racket-row">
          <view
            v-for="rk in store.rackets"
            :key="rk.id"
            class="rk-box"
            :class="{ 'is-checked': form.racketIds.includes(rk.id) }"
            @tap="toggleRacket(rk.id)"
          >
            <view class="rk-check" :class="{ 'is-on': form.racketIds.includes(rk.id) }">
              <text v-if="form.racketIds.includes(rk.id)" class="rk-tick">✓</text>
            </view>
            <image :src="getRacketImage(rk)" class="rk-svg" mode="aspectFit" />
            <view class="rk-info">
              <text class="rk-name">{{ rk.name }}</text>
              <text v-if="rk.tension" class="rk-spec num">{{ rk.tension }}</text>
            </view>
          </view>

          <view class="rk-box rk-add-box" @tap="goEquipment">
            <text class="rk-add-plus">＋</text>
            <text class="rk-add-txt">添加新装备</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- Session Feeling & Notes Card -->
    <view class="ta-card feel-card" @tap="openFeelModal">
      <view class="feel-left">
        <text class="feel-emoji">{{ currentMoodObj ? currentMoodObj.emoji : '😏' }}</text>
        <view class="feel-texts">
          <view class="feel-title-row">
            <text class="card-title">{{ form.isExpenseOnly ? '支出备注' : '本场感受' }}</text>
            <text class="opt-badge">选填</text>
          </view>
          <text class="feel-sub" :class="{ 'has-content': !!feelPreview }">
            {{ feelPreview || '记录今天的表现与技术感受' }}
          </text>
        </view>
      </view>
      <text class="row-arr">›</text>
    </view>

    <!-- Total Summary Card -->
    <view class="ta-card total-card">
      <text class="card-title">本场合计</text>
      <text class="total-amt num">¥{{ formatAmount(totalAmount) }}</text>
    </view>

    <!-- Primary Save Button -->
    <view id="btn-save-session" class="ta-btn-primary save-btn" @tap="handleSave">
      {{ !authState.isLoggedIn ? '微信登录后保存记录' : (editingId ? '保存修改' : (form.isExpenseOnly ? '保存支出记录' : '保存本场记录')) }}
    </view>

    <!-- ====== Bottom Sheets ====== -->

    <!-- 1. Venue Map Sheet -->
    <VenueMapSheet
      :visible="showVenueSheet"
      :currentVenue="form.venue"
      :historyVenues="historyVenuesList"
      @close="showVenueSheet = false"
      @select="onSelectVenueFromMap"
    />

    <!-- 3. Play Type Sheet -->
    <BottomSheet
      :visible="showTypeSheet"
      title="选择打球类型"
      @close="showTypeSheet = false"
    >
      <view class="chip-grid">
        <view
          v-for="pt in PLAY_TYPES"
          :key="pt"
          class="opt-chip"
          :class="{ 'is-sel': form.playType === pt }"
          @tap="selectPlayType(pt)"
        >
          {{ pt }}
        </view>
      </view>
    </BottomSheet>

    <!-- 2. Expense Amount Input Sheet -->
    <BottomSheet
      :visible="!!activeCategory"
      :title="activeCategory ? '记录「' + activeCategory.name + '」支出' : ''"
      @close="activeCategory = null"
    >
      <view class="amt-display-bar">
        <view class="amt-display-left">
          <text class="amt-prefix num">¥</text>
          <text class="amt-value num" :class="{ 'is-placeholder': !amountDraft }">{{ amountDraft || '0' }}</text>
          <view class="amt-caret"></view>
        </view>
        <view v-if="amountDraft" class="amt-clear-btn" @tap="onKeypadPress('clear')">清零</view>
      </view>
      <view class="sh-sec-lbl">快捷金额</view>
      <view class="chip-grid">
        <view
          v-for="q in quickAmounts"
          :key="q"
          class="opt-chip num"
          :class="{ 'is-sel': amountDraft === String(q) }"
          @tap="amountDraft = String(q)"
        >
          ¥{{ q }}
        </view>
      </view>
      <view class="num-keypad">
        <view
          v-for="k in KEYPAD_KEYS"
          :key="k"
          class="kp-key num"
          @tap="onKeypadPress(k)"
        >
          {{ k === 'del' ? '⌫' : k }}
        </view>
      </view>
      <view class="ta-btn-primary sh-full-btn" @tap="confirmAmount">确定</view>
    </BottomSheet>

    <!-- 3. Category Manager Sheet -->
    <BottomSheet
      :visible="showCategorySheet"
      title="管理支出分类"
      @close="showCategorySheet = false"
    >
      <view class="input-box-row">
        <input
          v-model="newCatName"
          class="sh-input"
          maxlength="4"
          placeholder="新增分类（如：穿线、买球、装备）"
        />
        <view class="ta-btn-primary sh-mini-btn" @tap="handleAddCategory">添加</view>
      </view>
      <view class="sh-sec-lbl">当前分类</view>
      <view class="chip-wrap">
        <view v-for="c in store.categories" :key="c.id" class="cat-manage-chip">
          <text>{{ c.name }}</text>
          <text v-if="!c.builtin" class="cat-del-x" @tap="removeCategory(c.id)">✕</text>
        </view>
      </view>
    </BottomSheet>

    <!-- 4. Mood & Technical Feeling Sheet -->
    <BottomSheet
      :visible="showFeelSheet"
      :title="form.isExpenseOnly ? '支出备注' : '本场表现与技术感受'"
      @close="showFeelSheet = false"
    >
      <template v-if="!form.isExpenseOnly">
        <view class="sh-sec-lbl">今日状态</view>
        <view class="mood-row">
          <view
            v-for="m in MOOD_OPTIONS"
            :key="m.key"
            class="mood-pill"
            :class="{ 'is-sel': form.mood === m.key }"
            @tap="form.mood = form.mood === m.key ? '' : m.key"
          >
            <text class="mood-em">{{ m.emoji }}</text>
            <text class="mood-txt">{{ m.label }}</text>
          </view>
        </view>

        <view class="sh-sec-lbl">技术亮点标签</view>
        <view class="chip-wrap">
          <view
            v-for="tg in TECH_TAGS"
            :key="tg"
            class="opt-chip"
            :class="{ 'is-sel': form.tags.includes(tg) }"
            @tap="toggleTechTag(tg)"
          >
            {{ tg }}
          </view>
        </view>
      </template>

      <view class="sh-sec-lbl">手记心得</view>
      <textarea
        v-model="form.note"
        class="feel-textarea"
        maxlength="200"
        placeholder="写下今天的技术体会、比分或装备手感..."
      />

      <view class="ta-btn-primary sh-full-btn" @tap="showFeelSheet = false">完成</view>
    </BottomSheet>
  </view>
</template>

<script setup>
import { ref, reactive, computed, getCurrentInstance, onBeforeUnmount } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  store,
  PLAY_TYPES,
  TIME_SLOTS,
  PRESET_VENUES,
  MOOD_OPTIONS,
  TECH_TAGS,
  getTodayStr,
  formatMonthDayCN,
  getWeekdayLabel,
  formatMoney,
  addOrUpdateSession,
  addCustomCategory,
  removeCategory
} from '../../utils/store'
import { UI_ICONS, CATEGORY_ICONS, getRacketSvg } from '../../utils/icons'
import { getRacketImage } from '../../data/racketsCatalog.js'
import { authState, requireAuth } from '../../utils/auth'
import VenueMapSheet from '../../components/VenueMapSheet.vue'
import BottomSheet from '../../components/BottomSheet.vue'

const sys = uni.getSystemInfoSync ? uni.getSystemInfoSync() : { statusBarHeight: 20 }
const statusBarPx = Math.max(16, Number(sys.statusBarHeight || 20))

function calcSafeTopPaddingPx() {
  try {
    if (typeof uni.getMenuButtonBoundingClientRect === 'function') {
      const menuBtn = uni.getMenuButtonBoundingClientRect()
      if (menuBtn && Number(menuBtn.bottom) > 0) {
        return Math.max(statusBarPx + 48, Math.ceil(Number(menuBtn.bottom) + 12))
      }
    }
  } catch (e) {
    // 忽略：部分环境不支持胶囊按钮信息
  }
  // #ifdef MP-WEIXIN
  return statusBarPx + 52
  // #endif
  // #ifndef MP-WEIXIN
  return statusBarPx + 24
  // #endif
}

const safeTopPx = calcSafeTopPaddingPx()

const editingId = ref(null)
const customCaloriesOverride = ref(false)

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del']

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))

const WEEKDAY_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function buildDateOptions() {
  const list = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  for (let offset = -30; offset <= 7; offset++) {
    const d = new Date(today)
    d.setDate(today.getDate() + offset)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    const value = `${y}-${m}-${day}`
    const label = offset === 0
      ? '今天'
      : `${d.getMonth() + 1}月${d.getDate()}日 ${WEEKDAY_CN[d.getDay()]}`
    list.push({ value, label })
  }
  return list
}

const dateOptions = buildDateOptions()

function clampDurationMinutes(minutes) {
  const rounded = Math.round(Number(minutes || 0) / 15) * 15
  return Math.min(240, Math.max(15, rounded))
}

function parseTimeToMinutes(timeStr) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(timeStr || '').trim())
  if (!m) return null
  const h = Number(m[1])
  const min = Number(m[2])
  if (h < 0 || h > 23 || min < 0 || min > 59) return null
  return h * 60 + min
}

function formatMinutesToTime(totalMinutes) {
  const clamped = Math.min(23 * 60 + 59, Math.max(0, Math.round(Number(totalMinutes) || 0)))
  const h = Math.floor(clamped / 60)
  const m = clamped % 60
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0')
}

function parseSlotRange(slotStr) {
  const m = /^(\d{1,2}:\d{2})-(\d{1,2}:\d{2})$/.exec(String(slotStr || '').trim())
  if (!m) return null
  return { start: m[1], end: m[2] }
}

function calcRangeDurationHours(startStr, endStr) {
  const startMin = parseTimeToMinutes(startStr)
  const endMin = parseTimeToMinutes(endStr)
  if (startMin === null || endMin === null) return 0
  const diff = endMin - startMin
  if (diff <= 0) return 0
  const h = diff / 60
  return Math.round(h * 10) / 10
}

const form = reactive({
  date: getTodayStr(),
  duration: 2,
  calories: 1029,
  venue: '',
  venueAddress: '',
  venueLat: null,
  venueLng: null,
  playType: '',
  slot: '',
  expenses: {},
  racketIds: store.rackets[0] ? [store.rackets[0].id] : [],
  mood: '',
  tags: [],
  note: '',
  isExpenseOnly: false
})

function calcDefaultCalories(dur, playType) {
  if (!dur || dur <= 0) return 0
  const weightRatio = Number(store.profile.weightKg || 65) / 65
  const basePerHour = playType && playType.includes('单打')
    ? 560
    : playType && playType.includes('教练')
      ? 525
      : 514.5
  return Math.round(dur * basePerHour * weightRatio)
}

function resetForm() {
  editingId.value = null
  store.editingSessionId = null
  customCaloriesOverride.value = false
  form.date = getTodayStr()
  form.duration = 2
  form.venue = ''
  form.venueAddress = ''
  form.venueLat = null
  form.venueLng = null
  form.playType = ''
  form.slot = ''
  form.expenses = {}
  form.racketIds = store.rackets[0] ? [store.rackets[0].id] : []
  form.mood = ''
  form.tags = []
  form.note = ''
  form.isExpenseOnly = false
  form.calories = calcDefaultCalories(2, '')
  durationMinutes.value = 120
  startHour.value = 19
  startMinute.value = 0
  showTimeWheel.value = false
  syncWheelIndices()
}

onShow(() => {
  if (!authState.isLoggedIn) {
    resetForm()
    form.racketIds = []
    return
  }

  // Cross-account racket isolation: drop IDs that no longer exist for this user
  form.racketIds = form.racketIds.filter((id) => store.rackets.some((r) => r.id === id))
  if (!form.racketIds.length && !editingId.value && store.rackets[0]) {
    form.racketIds = [store.rackets[0].id]
  }

  if (store.editingSessionId) {
    const target = store.sessions.find((s) => s.id === store.editingSessionId)
    if (target) {
      editingId.value = target.id
      form.date = target.date
      form.duration = target.isExpenseOnly ? 0 : Number(target.duration || 2)
      form.calories = Number(target.calories || 0)
      form.venue = target.venue || ''
      form.venueAddress = target.venueAddress || ''
      form.venueLat = typeof target.venueLat === 'number' ? target.venueLat : null
      form.venueLng = typeof target.venueLng === 'number' ? target.venueLng : null
      form.playType = target.playType || ''
      form.slot = target.slot || ''
      form.expenses = JSON.parse(JSON.stringify(target.expenses || {}))
      form.racketIds = [...(target.racketIds || [])]
      form.mood = target.mood || ''
      form.tags = [...(target.tags || [])]
      form.note = target.note || ''
      form.isExpenseOnly = !!target.isExpenseOnly
      customCaloriesOverride.value = true
      // Re-validate racket IDs after loading the edited session
      form.racketIds = form.racketIds.filter((id) => store.rackets.some((r) => r.id === id))
      // Restore duration + start time from the edited session
      durationMinutes.value = clampDurationMinutes((Number(target.duration) || 2) * 60)
      const range = parseSlotRange(target.slot)
      if (range) {
        const startMin = parseTimeToMinutes(range.start)
        if (startMin !== null) {
          startHour.value = Math.floor(startMin / 60)
          startMinute.value = startMin % 60
        } else {
          startHour.value = 19
          startMinute.value = 0
        }
      } else {
        startHour.value = 19
        startMinute.value = 0
      }
      syncWheelIndices()
    }
    store.editingSessionId = null
  }
})

// UI Sheet Visibility
const showVenueSheet = ref(false)
const showTypeSheet = ref(false)
const showCategorySheet = ref(false)
const showFeelSheet = ref(false)
const activeCategory = ref(null)

const showTimeWheel = ref(false)
const durationMinutes = ref(120)
const startHour = ref(19)
const startMinute = ref(0)
const wheelIndices = ref([30, 19, 0])

const instance = getCurrentInstance()
const isRulerDragging = ref(false)
const dragPercent = ref(null)
let rulerRect = { left: 0, width: 0 }
let mouseMoveHandler = null
let mouseUpHandler = null

const displayBallPercent = computed(() =>
  isRulerDragging.value && dragPercent.value !== null ? dragPercent.value : ballLeftPercent.value
)

const venueDraft = ref('')
const amountDraft = ref('')
const newCatName = ref('')

const isToday = computed(() => form.date === getTodayStr())

const startDateLabel = computed(() => {
  const found = dateOptions.find((d) => d.value === form.date)
  return found ? found.label : '今天'
})

const startTimeText = computed(() =>
  String(startHour.value).padStart(2, '0') + ':' + String(startMinute.value).padStart(2, '0')
)

const durationDisplayText = computed(() => {
  const total = Number(durationMinutes.value || 0)
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h > 0 && m > 0) return `${h} 小时 ${m} 分钟`
  if (h > 0) return `${h} 小时`
  return `${m} 分钟`
})

const ballLeftPercent = computed(() =>
  Math.max(0, Math.min(100, ((durationMinutes.value - 15) / 225) * 100))
)

const historyVenuesList = computed(() =>
  [...new Set(store.sessions.map((s) => s.venue).filter(Boolean))].slice(0, 8)
)

const quickAmounts = computed(() => {
  if (!activeCategory.value) return [50, 100, 180, 240, 300, 400]
  const id = activeCategory.value.id
  if (id === 'court') return [80, 120, 160, 200, 240, 320]
  if (id === 'coach') return [200, 260, 300, 360, 400, 500]
  if (id === 'drink') return [10, 18, 25, 35, 50, 80]
  if (id === 'transport') return [15, 25, 35, 50, 80, 120]
  return [50, 100, 150, 200, 300, 500]
})

const totalAmount = computed(() => {
  const sum = Object.values(form.expenses).reduce((acc, v) => acc + Number(v || 0), 0)
  return Math.round(sum * 100) / 100
})

function formatAmount(val) {
  const num = Math.round(Number(val || 0) * 100) / 100
  if (Number.isInteger(num)) return String(num)
  return num.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
}

const currentMoodObj = computed(() => MOOD_OPTIONS.find((m) => m.key === form.mood))

const feelPreview = computed(() => {
  const parts = []
  if (currentMoodObj.value) parts.push(currentMoodObj.value.label)
  if (form.tags.length) parts.push(form.tags.join(' · '))
  if (form.note) parts.push(form.note)
  return parts.join(' | ')
})

function shortText(str, len) {
  if (!str) return ''
  return str.length > len ? str.slice(0, len) + '…' : str
}

function onGuestTap() {
  requireAuth()
}

function syncDurationAndSlot() {
  form.duration = Math.round((durationMinutes.value / 60) * 100) / 100
  const startMin = startHour.value * 60 + startMinute.value
  const endText = formatMinutesToTime(startMin + durationMinutes.value)
  form.slot = startTimeText.value + '-' + endText
  if (!customCaloriesOverride.value) {
    form.calories = calcDefaultCalories(form.duration, form.playType)
  }
}

function syncWheelIndices() {
  const dIdx = dateOptions.findIndex((d) => d.value === form.date)
  wheelIndices.value = [
    dIdx >= 0 ? dIdx : 30,
    startHour.value,
    startMinute.value
  ]
}

function toggleTimeWheel() {
  if (!requireAuth()) return
  if (!showTimeWheel.value) {
    syncWheelIndices()
  }
  showTimeWheel.value = !showTimeWheel.value
}

function onWheelChange(e) {
  const val = (e && e.detail && e.detail.value) || []
  const dIdx = Number(val[0] || 0)
  const hIdx = Number(val[1] || 0)
  const mIdx = Number(val[2] || 0)
  wheelIndices.value = [dIdx, hIdx, mIdx]
  const picked = dateOptions[dIdx]
  if (picked) form.date = picked.value
  startHour.value = hIdx
  startMinute.value = mIdx
  syncDurationAndSlot()
}

function getTouchClientX(e) {
  if (!e) return 0
  if (e.touches && e.touches[0] && typeof e.touches[0].clientX === 'number') {
    return e.touches[0].clientX
  }
  if (e.changedTouches && e.changedTouches[0] && typeof e.changedTouches[0].clientX === 'number') {
    return e.changedTouches[0].clientX
  }
  if (typeof e.clientX === 'number') return e.clientX
  return 0
}

function measureRulerRect(cb) {
  const proxy = instance && instance.proxy ? instance.proxy : instance
  uni.createSelectorQuery()
    .in(proxy)
    .select('.td-ruler-visual')
    .boundingClientRect((rect) => {
      if (rect && rect.width > 0) {
        rulerRect = { left: rect.left, width: rect.width }
        if (cb) cb(rulerRect)
      }
    })
    .exec()
}

function updateDurationByClientX(clientX) {
  if (!rulerRect.width) return
  const ratio = Math.max(0, Math.min(1, (clientX - rulerRect.left) / rulerRect.width))
  dragPercent.value = ratio * 100
  const snapped = clampDurationMinutes(15 + Math.round(ratio * 15) * 15)
  if (snapped !== durationMinutes.value) {
    durationMinutes.value = snapped
    syncDurationAndSlot()
  }
}

function onRulerTouchStart(e) {
  if (!requireAuth()) return
  isRulerDragging.value = true
  const x = getTouchClientX(e)
  if (rulerRect.width > 0) {
    updateDurationByClientX(x)
  }
  measureRulerRect(() => updateDurationByClientX(x))
}

function onRulerTouchMove(e) {
  if (!isRulerDragging.value) return
  updateDurationByClientX(getTouchClientX(e))
}

function onRulerTouchEnd() {
  if (!isRulerDragging.value) return
  isRulerDragging.value = false
  dragPercent.value = null
  removeRulerMouseListeners()
}

function removeRulerMouseListeners() {
  if (typeof window === 'undefined') return
  if (mouseMoveHandler) {
    window.removeEventListener('mousemove', mouseMoveHandler)
    mouseMoveHandler = null
  }
  if (mouseUpHandler) {
    window.removeEventListener('mouseup', mouseUpHandler)
    mouseUpHandler = null
  }
}

function onRulerMouseDown(e) {
  if (!requireAuth()) return
  isRulerDragging.value = true
  const x = getTouchClientX(e)
  measureRulerRect(() => updateDurationByClientX(x))
  if (typeof window !== 'undefined') {
    removeRulerMouseListeners()
    mouseMoveHandler = (ev) => updateDurationByClientX(ev.clientX)
    mouseUpHandler = () => onRulerTouchEnd()
    window.addEventListener('mousemove', mouseMoveHandler)
    window.addEventListener('mouseup', mouseUpHandler)
  }
}

onBeforeUnmount(() => removeRulerMouseListeners())

function openVenueModal() {
  if (!requireAuth()) return
  showVenueSheet.value = true
}

function openTypeModal() {
  if (!requireAuth()) return
  showTypeSheet.value = true
}

function openCategoryModal() {
  if (!requireAuth()) return
  showCategorySheet.value = true
}

function openFeelModal() {
  if (!requireAuth()) return
  showFeelSheet.value = true
}

function openCaloriesEdit() {
  if (!requireAuth()) return
  uni.showModal({
    title: '调整预计消耗（千卡）',
    editable: true,
    placeholderText: String(form.calories),
    success: (res) => {
      if (res.confirm && res.content) {
        const val = parseInt(res.content, 10)
        if (!isNaN(val) && val >= 0) {
          form.calories = val
          customCaloriesOverride.value = true
        }
      }
    }
  })
}

function onSelectVenueFromMap(poi) {
  if (!poi) return
  form.venue = poi.name || ''
  form.venueAddress = poi.address || ''
  form.venueLat = typeof poi.latitude === 'number' && !isNaN(poi.latitude) ? poi.latitude : null
  form.venueLng = typeof poi.longitude === 'number' && !isNaN(poi.longitude) ? poi.longitude : null
  showVenueSheet.value = false
}

function selectPlayType(pt) {
  form.playType = pt
  if (!customCaloriesOverride.value) {
    form.calories = calcDefaultCalories(form.duration, pt)
  }
  showTypeSheet.value = false
}

function toggleExpenseOnlyMode() {
  if (!requireAuth()) return
  form.isExpenseOnly = !form.isExpenseOnly
  uni.showToast({
    title: form.isExpenseOnly ? '已切换为单独记支出' : '已切换为上场记录',
    icon: 'none'
  })
}

function openAmountModal(cat) {
  if (!requireAuth()) return
  activeCategory.value = cat
  const cur = Number(form.expenses[cat.id] || 0)
  amountDraft.value = cur > 0 ? String(cur) : ''
}

function onKeypadPress(key) {
  if (key === 'clear') {
    amountDraft.value = ''
    return
  }
  if (key === 'del') {
    amountDraft.value = amountDraft.value.slice(0, -1)
    return
  }
  if (key === '.') {
    if (!amountDraft.value.includes('.')) {
      amountDraft.value = amountDraft.value === '' ? '0.' : amountDraft.value + '.'
    }
    return
  }
  // digit keys
  const cur = amountDraft.value
  if (cur === '0') {
    amountDraft.value = key
    return
  }
  if (cur.includes('.')) {
    const decimals = cur.split('.')[1] || ''
    if (decimals.length >= 2) return
  }
  const next = cur + key
  if (Number(next) > 999999) return
  amountDraft.value = next
}

function confirmAmount() {
  if (!activeCategory.value) return
  const num = Math.max(0, Math.round(Number(amountDraft.value || 0) * 100) / 100)
  if (num > 0) {
    form.expenses[activeCategory.value.id] = num
  } else {
    delete form.expenses[activeCategory.value.id]
  }
  activeCategory.value = null
}

function handleAddCategory() {
  if (!newCatName.value.trim()) return
  const name = newCatName.value.trim()
  const iconKey = name.includes('线') ? 'string' : (name.includes('球') || name.includes('拍')) ? 'gear' : 'other'
  addCustomCategory(name, iconKey)
  newCatName.value = ''
  uni.showToast({ title: '已添加分类', icon: 'none' })
}

function toggleRacket(id) {
  if (!requireAuth()) return
  const idx = form.racketIds.indexOf(id)
  if (idx >= 0) {
    form.racketIds.splice(idx, 1)
  } else {
    form.racketIds.push(id)
  }
}

function toggleTechTag(tg) {
  const idx = form.tags.indexOf(tg)
  if (idx >= 0) {
    form.tags.splice(idx, 1)
  } else {
    form.tags.push(tg)
  }
}

function reuseLastSession() {
  if (!requireAuth()) return
  const last = store.sessions.find((s) => !s.isExpenseOnly)
  if (!last) {
    uni.showToast({ title: '暂无可沿用的历史场次', icon: 'none' })
    return
  }
  form.isExpenseOnly = false
  form.duration = Number(last.duration || 2)
  form.venue = last.venue || ''
  form.venueAddress = last.venueAddress || ''
  form.venueLat = typeof last.venueLat === 'number' ? last.venueLat : null
  form.venueLng = typeof last.venueLng === 'number' ? last.venueLng : null
  form.playType = last.playType || ''
  form.slot = last.slot || ''
  form.expenses = JSON.parse(JSON.stringify(last.expenses || {}))
  form.racketIds = [...(last.racketIds || [])]
  form.calories = calcDefaultCalories(form.duration, form.playType)
  durationMinutes.value = clampDurationMinutes((Number(last.duration) || 2) * 60)
  const range = parseSlotRange(last.slot)
  if (range) {
    const startMin = parseTimeToMinutes(range.start)
    if (startMin !== null) {
      startHour.value = Math.floor(startMin / 60)
      startMinute.value = startMin % 60
    } else {
      startHour.value = 19
      startMinute.value = 0
    }
  } else {
    startHour.value = 19
    startMinute.value = 0
  }
  syncWheelIndices()
  uni.showToast({ title: '已沿用上场配置', icon: 'success' })
}

function goEquipment() {
  if (!requireAuth()) return
  uni.navigateTo({ url: '/pages/equipment/index' })
}

function handleSave() {
  if (!requireAuth()) return
  if (form.isExpenseOnly && totalAmount.value <= 0) {
    uni.showToast({ title: '请先输入至少一项支出金额', icon: 'none' })
    return
  }
  addOrUpdateSession({
    id: editingId.value || undefined,
    date: form.date,
    duration: form.isExpenseOnly ? 0 : form.duration,
    calories: form.isExpenseOnly ? 0 : form.calories,
    venue: form.venue || (form.isExpenseOnly ? '装备/日常网球支出' : '网球场'),
    venueAddress: form.isExpenseOnly ? '' : form.venueAddress,
    venueLat: form.isExpenseOnly ? null : form.venueLat,
    venueLng: form.isExpenseOnly ? null : form.venueLng,
    playType: form.isExpenseOnly ? '单独支出' : (form.playType || '对拉练习'),
    slot: form.isExpenseOnly ? '' : form.slot,
    expenses: JSON.parse(JSON.stringify(form.expenses)),
    racketIds: form.isExpenseOnly ? [] : [...form.racketIds],
    mood: form.mood,
    tags: [...form.tags],
    note: form.note
  })
  const wasEdit = !!editingId.value
  resetForm()
  uni.showToast({ title: wasEdit ? '修改已保存' : '已计入网球档案', icon: 'success' })
  setTimeout(() => {
    uni.switchTab({ url: '/pages/index/index' })
  }, 550)
}
</script>

<style scoped>
.rec-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #EBF4EE 0%, #F4F7F5 240rpx);
  padding-left: 24rpx;
  padding-right: 24rpx;
  padding-bottom: 56rpx;
}

.edit-banner {
  background: #FFF6E3;
  color: #9A6611;
  border-radius: 20rpx;
  padding: 16rpx 24rpx;
  margin-bottom: 18rpx;
  font-size: 25rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.edit-cancel {
  font-weight: 700;
  color: #137347;
}

/* Unified Time + Duration Card */
.time-dur-card {
  padding: 26rpx 26rpx 22rpx;
  margin-bottom: 22rpx;
}

.td-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.td-pill-group {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex: 1;
  min-width: 0;
}

.td-time-pill {
  display: inline-flex;
  align-items: center;
  gap: 10rpx;
  padding: 14rpx 24rpx;
  border-radius: 999rpx;
  background: #EEF6F1;
  border: 2rpx solid #DCE7E0;
}

.td-time-txt {
  font-size: 27rpx;
  font-weight: 700;
  color: #15201A;
}

.td-time-caret {
  font-size: 22rpx;
  color: #1A7A4C;
  font-weight: 700;
}

.td-dur-dot {
  font-size: 25rpx;
  color: #137347;
  font-weight: 600;
  white-space: nowrap;
}

.reuse-btn {
  height: 76rpx;
  padding: 0 24rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #167E4E 0%, #116940 100%);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  font-size: 26rpx;
  font-weight: 700;
  box-shadow: 0 8rpx 22rpx rgba(19, 115, 71, 0.22);
  flex-shrink: 0;
}

.reuse-btn:active {
  opacity: 0.9;
  transform: scale(0.98);
}

.reuse-ico {
  width: 36rpx;
  height: 36rpx;
}

.td-wheel-box {
  margin-top: 20rpx;
  background: #F4F7F5;
  border-radius: 22rpx;
  padding: 8rpx 0;
}

.td-picker-view {
  width: 100%;
  height: 320rpx;
}

.td-wheel-item {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 64rpx;
  font-size: 28rpx;
  color: #1C2721;
}

.td-wheel-indicator {
  height: 64rpx;
  border-top: 2rpx solid #DCE7E0;
  border-bottom: 2rpx solid #DCE7E0;
}

.td-slider-sec {
  margin-top: 24rpx;
  padding-top: 22rpx;
  border-top: 1rpx solid #EDF2EF;
}

.td-slider-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18rpx;
}

.td-slider-lbl {
  font-size: 27rpx;
  font-weight: 700;
  color: #15201A;
}

.td-slider-val {
  font-size: 27rpx;
  font-weight: 700;
  color: #137347;
}

.td-ruler-wrap {
  position: relative;
  height: 112rpx;
  padding: 0 14rpx;
  touch-action: none;
  user-select: none;
  cursor: pointer;
}

.td-ruler-visual {
  position: absolute;
  left: 14rpx;
  right: 14rpx;
  top: 52rpx;
  height: 40rpx;
}

.td-ruler-line {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 4rpx;
  background: #1C2721;
  border-radius: 4rpx;
}

.td-ruler-fill {
  position: absolute;
  left: 0;
  top: 0;
  height: 6rpx;
  margin-top: -1rpx;
  background: #137347;
  border-radius: 99rpx;
  transition: width 0.14s ease-out;
}

.td-ruler-ticks {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.td-tick {
  width: 2rpx;
  height: 14rpx;
  background: #B7C2BC;
  border-radius: 2rpx;
}

.td-tick.is-major {
  width: 4rpx;
  height: 26rpx;
  background: #1C2721;
}

.td-tennis-ball {
  position: absolute;
  top: -22rpx;
  width: 44rpx;
  height: 44rpx;
  margin-left: -22rpx;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #EAFB8A 0%, #D8F255 55%, #B9D63A 100%);
  box-shadow: 0 4rpx 10rpx rgba(120, 150, 30, 0.35);
  overflow: hidden;
  transition: left 0.14s ease-out, transform 0.14s ease-out;
}

.td-tennis-ball.is-dragging {
  transition: none;
  transform: scale(1.14);
}

.td-tennis-ball::before,
.td-tennis-ball::after {
  content: '';
  position: absolute;
  width: 60rpx;
  height: 60rpx;
  border: 3rpx solid #FFFFFF;
  border-radius: 50%;
  opacity: 0.9;
}

.td-tennis-ball::before {
  left: -34rpx;
  top: -8rpx;
}

.td-tennis-ball::after {
  right: -34rpx;
  top: -8rpx;
}

.sec-ico {
  width: 40rpx;
  height: 40rpx;
}

.card-title {
  font-size: 31rpx;
  font-weight: 700;
  color: #15201A;
}

/* 4-Col Metadata Card */
.meta-card {
  padding: 30rpx 12rpx;
  margin-bottom: 22rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.meta-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.meta-sep {
  width: 1rpx;
  height: 90rpx;
  background: #EDF2EF;
}

.meta-ico {
  width: 46rpx;
  height: 46rpx;
  margin-bottom: 14rpx;
}

.meta-main {
  font-size: 31rpx;
  font-weight: 700;
  color: #15201A;
}

.meta-sub {
  margin-top: 10rpx;
  font-size: 22rpx;
  color: #87948D;
  max-width: 156rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meta-sub.is-filled {
  color: #137347;
  font-weight: 600;
}

/* Expense Card */
.exp-card {
  padding: 28rpx 26rpx 22rpx;
  margin-bottom: 22rpx;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 26rpx;
}

.head-left {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.head-link {
  font-size: 25rpx;
  color: #7D8A83;
}

.is-green-link {
  color: #1A7A4C;
  font-weight: 500;
}

.cat-scroll {
  width: 100%;
  white-space: nowrap;
}

.cat-row {
  display: inline-flex;
  gap: 18rpx;
  padding-bottom: 8rpx;
}

.cat-item {
  width: 100rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.cat-box {
  width: 96rpx;
  height: 96rpx;
  border-radius: 24rpx;
  background: #EEF6F1;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14rpx;
  border: 2rpx solid transparent;
  transition: all 0.15s ease;
}

.cat-box.has-val {
  background: #E3F3E9;
  border-color: #137347;
}

.cat-box.is-add {
  background: #EEF6F1;
}

.plus-glyph {
  font-size: 46rpx;
  color: #1A7E4E;
  font-weight: 300;
}

.cat-img {
  width: 62rpx;
  height: 62rpx;
}

.cat-name {
  font-size: 25rpx;
  font-weight: 600;
  color: #1C2721;
}

.cat-amt {
  margin-top: 8rpx;
  font-size: 26rpx;
  font-weight: 700;
  color: #137347;
}

.cat-sub-manage {
  margin-top: 10rpx;
  font-size: 21rpx;
  color: #6B7871;
}

.cat-indicator {
  display: flex;
  justify-content: center;
  margin-top: 16rpx;
}

.cat-dot {
  width: 30rpx;
  height: 8rpx;
  border-radius: 99rpx;
  background: #137347;
}

/* Racket Card */
.racket-card {
  padding: 28rpx 26rpx;
  margin-bottom: 22rpx;
}

.racket-scroll {
  width: 100%;
  white-space: nowrap;
}

.racket-row {
  display: inline-flex;
  gap: 20rpx;
}

.rk-box {
  position: relative;
  width: 310rpx;
  height: 196rpx;
  border-radius: 22rpx;
  background: #F6F8F7;
  border: 2rpx solid transparent;
  padding: 20rpx 22rpx;
  display: inline-flex;
  align-items: center;
  gap: 16rpx;
  white-space: normal;
}

.rk-box.is-checked {
  background: #EFF8F3;
  border-color: #82C6A1;
}

.rk-check {
  position: absolute;
  top: 16rpx;
  right: 16rpx;
  width: 36rpx;
  height: 36rpx;
  border-radius: 10rpx;
  border: 2rpx solid #CFD7D3;
  background: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rk-check.is-on {
  background: #137347;
  border-color: #137347;
}

.rk-tick {
  color: #FFFFFF;
  font-size: 23rpx;
  font-weight: 700;
}

.rk-svg {
  width: 82rpx;
  height: 152rpx;
  flex-shrink: 0;
}

.rk-info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  padding-right: 18rpx;
}

.rk-name {
  font-size: 27rpx;
  font-weight: 700;
  color: #1D2922;
  line-height: 1.35;
}

.rk-spec {
  font-size: 22rpx;
  color: #7B8881;
}

.rk-add-box {
  width: 210rpx;
  flex-direction: column;
  justify-content: center;
  gap: 10rpx;
  border: 2rpx dashed #CEDAD3;
  background: #FAFBF9;
}

.rk-add-plus {
  font-size: 44rpx;
  color: #137347;
}

.rk-add-txt {
  font-size: 24rpx;
  color: #6B7871;
}

/* Feeling Card */
.feel-card {
  padding: 28rpx 28rpx;
  margin-bottom: 22rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.feel-left {
  display: flex;
  align-items: center;
  gap: 22rpx;
  flex: 1;
  min-width: 0;
}

.feel-emoji {
  font-size: 52rpx;
  flex-shrink: 0;
}

.feel-texts {
  flex: 1;
  min-width: 0;
}

.feel-title-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.opt-badge {
  font-size: 21rpx;
  color: #7D8982;
  background: #F0F4F2;
  padding: 4rpx 14rpx;
  border-radius: 99rpx;
}

.feel-sub {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #88958E;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.feel-sub.has-content {
  color: #137347;
  font-weight: 500;
}

.row-arr {
  font-size: 34rpx;
  color: #96A29B;
  margin-left: 12rpx;
}

/* Total Card */
.total-card {
  padding: 28rpx 30rpx;
  margin-bottom: 30rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.total-amt {
  font-size: 44rpx;
  font-weight: 800;
  color: #137347;
}

.save-btn {
  height: 96rpx;
  font-size: 31rpx;
  letter-spacing: 1rpx;
}

/* Sheets Styling */
.sh-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #16211B;
  margin-bottom: 26rpx;
}

.sh-sec-lbl {
  font-size: 24rpx;
  color: #7E8B84;
  margin: 24rpx 0 16rpx;
}

.chip-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
}

.chip-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.opt-chip {
  padding: 20rpx 22rpx;
  border-radius: 18rpx;
  background: #F3F7F4;
  color: #233029;
  font-size: 26rpx;
  text-align: center;
  font-weight: 500;
}

.opt-chip.is-sel {
  background: #137347;
  color: #FFFFFF;
  font-weight: 700;
}

.input-box-row {
  display: flex;
  gap: 16rpx;
  align-items: center;
}

.sh-input {
  flex: 1;
  height: 82rpx;
  line-height: 82rpx;
  background: #F3F7F4;
  border-radius: 18rpx;
  padding: 0 24rpx;
  font-size: 27rpx;
}

.sh-mini-btn {
  height: 82rpx;
  padding: 0 34rpx;
  font-size: 27rpx;
}

.amt-display-bar {
  height: 104rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28rpx;
  background: #F3F8F5;
  border: 2rpx solid #137347;
  border-radius: 22rpx;
}

.amt-display-left {
  display: flex;
  align-items: center;
  justify-content: center;
}

.amt-prefix {
  font-size: 46rpx;
  line-height: 56rpx;
  height: 56rpx;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  color: #137347;
  margin-right: 12rpx;
}

.amt-value {
  font-size: 46rpx;
  line-height: 56rpx;
  height: 56rpx;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  color: #16211B;
}

.amt-value.is-placeholder {
  color: #B4C2BA;
}

.amt-caret {
  width: 4rpx;
  height: 44rpx;
  background: #137347;
  margin-left: 6rpx;
  animation: amt-blink 1s steps(1) infinite;
}

@keyframes amt-blink {
  0%, 50% { opacity: 1; }
  50.01%, 100% { opacity: 0; }
}

.amt-clear-btn {
  font-size: 25rpx;
  color: #7D8982;
  padding: 8rpx 14rpx;
}

.num-keypad {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14rpx;
  margin-top: 22rpx;
}

.kp-key {
  height: 88rpx;
  border-radius: 18rpx;
  background: #F4F7F5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  font-weight: 700;
  color: #16211B;
}

.kp-key:active {
  background: #E3EFE8;
}

.sh-full-btn {
  margin-top: 32rpx;
  height: 90rpx;
  font-size: 30rpx;
}

.cat-manage-chip {
  background: #EFF6F2;
  padding: 14rpx 24rpx;
  border-radius: 99rpx;
  font-size: 26rpx;
  color: #1F2E26;
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.cat-del-x {
  color: #D64545;
  font-size: 24rpx;
  font-weight: 700;
}

.mood-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12rpx;
}

.mood-pill {
  background: #F4F7F5;
  border-radius: 20rpx;
  padding: 18rpx 6rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  border: 2rpx solid transparent;
}

.mood-pill.is-sel {
  background: #EAF6EE;
  border-color: #137347;
}

.mood-em {
  font-size: 38rpx;
}

.mood-txt {
  font-size: 21rpx;
  color: #36433C;
}

.feel-textarea {
  width: 100%;
  height: 168rpx;
  background: #F4F7F5;
  border-radius: 20rpx;
  padding: 20rpx 24rpx;
  font-size: 27rpx;
  color: #16211B;
}

</style>
