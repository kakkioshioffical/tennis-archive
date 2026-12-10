import { reactive } from 'vue'
import { authState, GUEST_UID } from './auth'
import { getRacketByCatalogId } from '../data/racketsCatalog.js'

export const APP_VERSION = '1.0.4.1'
export const LEGACY_STORAGE_KEY = 'TENNIS_ARCHIVE_STORE_V1'

export function getStorageKeyForUser(uid = authState.currentUid) {
  return 'TENNIS_ARCHIVE_USER_' + (uid || GUEST_UID)
}

export const PLAY_TYPES = ['对拉练习', '双打比赛', '单打比赛', '教练私教', '团练畅打', '发球机练习']
export const TIME_SLOTS = ['早晨 (06-09)', '上午 (09-12)', '下午 (12-18)', '晚上 (18-23)']
export const PRESET_VENUES = [
  '奥体中心网球馆',
  '滨江体育公园网球场',
  '绿城森林网球俱乐部',
  '朝阳公园网球中心',
  '黄龙体育中心室内网球馆',
  '社区阳光硬地球场'
]

export const MOOD_OPTIONS = [
  { key: 'great', emoji: '😄', label: '手感火热' },
  { key: 'steady', emoji: '😊', label: '发挥稳定' },
  { key: 'sweat', emoji: '💪', label: '酣畅淋漓' },
  { key: 'think', emoji: '🤔', label: '技术磨合' },
  { key: 'tired', emoji: '🥵', label: '体能拉满' }
]

export const TECH_TAGS = [
  '正手稳定', '反手发力顺畅', '一发在线', '二发旋转足',
  '脚步到位', '网前截击果断', '接发抢攻', '心态沉稳', '相持耐心'
]

export const TENNIS_PERSONALITIES = [
  {
    id: 'all_court',
    title: '全能六边形指挥官',
    badge: '智勇兼备 · 掌控全场',
    desc: '你既能在底线耐心周旋，也能抓住浅球果断随球上网。相比盲目发力，你更享受拆解对手套路、打出落点与节奏变化的快乐。',
    pro: '费德勒 / 阿尔卡拉斯'
  },
  {
    id: 'baseline_grinder',
    title: '底线永动磨王',
    badge: '超级上旋 · 铜墙铁壁',
    desc: '多拍相持是你的舒适区，只要球还没落地两次，你就绝不放弃。每一拍深区高弹跳上旋都在悄悄消磨对手的耐心。',
    pro: '纳达尔 / 德约科维奇'
  },
  {
    id: 'big_hitter',
    title: '暴力美学重炮手',
    badge: '一发制胜 · 正手制导',
    desc: '信奉进攻就是最好的防守！清脆的甜区炸响是你上场最大的多巴胺来源，追求干净利落的制胜分。',
    pro: '辛纳 / 萨巴伦卡'
  },
  {
    id: 'gear_connoisseur',
    title: '优雅学院装备派',
    badge: '颜值在线 · 细节控',
    desc: '从球拍涂装、聚酯线磅数手感到球场穿搭都一丝不苟。每一次挥拍不仅要赢球，动作也要足够舒展优雅。',
    pro: '迪米特洛夫 / 郑钦文'
  }
]

const DEFAULT_CATEGORIES = [
  { id: 'court', name: '场地', iconKey: 'court', builtin: true },
  { id: 'transport', name: '交通', iconKey: 'transport', builtin: true },
  { id: 'drink', name: '饮品', iconKey: 'drink', builtin: true },
  { id: 'coach', name: '教练', iconKey: 'coach', builtin: true },
  { id: 'match', name: '比赛', iconKey: 'match', builtin: true }
]

function buildDefaultRacket(id, catalogId, extra) {
  const catalog = getRacketByCatalogId(catalogId) || {}
  return {
    id,
    catalogId,
    name: catalog.name || '',
    brand: catalog.brand || '',
    image: catalog.image || '',
    headSize: catalog.headSize || '',
    length: catalog.length || '',
    weight: catalog.weight || '',
    balance: catalog.balance || '',
    swingweight: catalog.swingweight || '',
    stiffness: catalog.stiffness || '',
    beamWidth: catalog.beamWidth || '',
    stringPattern: catalog.stringPattern || '',
    powerLevel: catalog.powerLevel || '',
    composition: catalog.composition || '',
    year: catalog.year || '',
    imageHd: catalog.imageHd || '',
    recommendedTension: catalog.recommendedTension || '',
    weightLevel: catalog.weightLevel || '',
    headSizeLevel: catalog.headSizeLevel || '',
    priceUsd: catalog.priceUsd || '',
    theme: catalog.theme || 'blade',
    ...extra
  }
}

const DEFAULT_RACKETS = [
  buildDefaultRacket('racket_clash_v3', 'wb9816', {
    stringModel: 'Luxilon Element 125',
    tension: '51 / 49 lbs',
    stringDate: '2026-11-15',
    price: 1580
  }),
  buildDefaultRacket('racket_puredrive_team', 'ez10bb', {
    stringModel: 'Babolat RPM Blast 125',
    tension: '52 / 50 lbs',
    stringDate: '2026-10-28',
    price: 1490
  })
]

// Deterministic seed generator matching the screenshots:
// Start: 2026.04.12 -> Today: 2026.12.09 (242 days), 93 sessions, 177.5h, ¥40,868 total, Dec: 19 sessions, 34h, ¥6,501
function buildSeedSessions() {
  const list = []
  let idCounter = 1000

  // Helper to push session
  const pushSession = (date, duration, expenses, venue, playType, slot, racketIds, mood, tags, note = '') => {
    const totalCost = Object.values(expenses).reduce((a, b) => a + Number(b || 0), 0)
    const intensityFactor = playType.includes('单打') ? 480 : playType.includes('教练') ? 440 : 420
    const calories = Math.round(duration * intensityFactor)
    list.push({
      id: 'ses_' + (idCounter++),
      date,
      duration,
      calories,
      venue,
      playType,
      slot,
      expenses,
      totalCost,
      racketIds,
      mood,
      tags,
      note,
      isExpenseOnly: duration === 0,
      createdAt: date + 'T20:00:00'
    })
  }

  // December 2026: 19 sessions totaling 34.0 hours and ¥6,501 (matching IMG_0802!)
  const decSeed = [
    ['2026-12-09', 1.5, { court: 260, transport: 40, drink: 36 }, '奥体中心网球馆', '对拉练习', '晚上 (18-23)', ['racket_clash_v3'], 'great', ['正手稳定', '一发在线'], '今天深区底线节奏很稳，反手直线穿越成功率高！'],
    ['2026-12-08', 2.0, { court: 240, coach: 300, drink: 25 }, '滨江体育公园网球场', '教练私教', '晚上 (18-23)', ['racket_clash_v3'], 'sweat', ['二发旋转足', '脚步到位'], '重点调整了二发抛球位置和内旋发力'],
    ['2026-12-08', 1.5, { court: 180, drink: 20 }, '奥体中心网球馆', '双打比赛', '下午 (12-18)', ['racket_puredrive_team'], 'steady', ['网前截击果断'], '球搭子双打抢七险胜'],
    ['2026-12-07', 2.0, { court: 220, transport: 30 }, '绿城森林网球俱乐部', '团练畅打', '晚上 (18-23)', ['racket_clash_v3'], 'great', ['正手稳定'], '畅打局状态火热'],
    ['2026-12-06', 2.5, { court: 320, match: 160, drink: 35 }, '奥体中心网球馆', '单打比赛', '下午 (12-18)', ['racket_puredrive_team'], 'sweat', ['一发在线', '心态沉稳'], '周末分级单打赛小组出线！'],
    ['2026-12-06', 1.5, { court: 180, drink: 25 }, '滨江体育公园网球场', '对拉练习', '上午 (09-12)', ['racket_clash_v3'], 'steady', ['相持耐心'], '赛前热身对拉'],
    ['2026-12-05', 2.0, { court: 260, coach: 360, drink: 30 }, '黄龙体育中心室内网球馆', '教练私教', '下午 (12-18)', ['racket_clash_v3'], 'think', ['反手发力顺畅'], '双反引拍转体更加紧凑'],
    ['2026-12-05', 2.0, { court: 210, transport: 30 }, '奥体中心网球馆', '双打比赛', '晚上 (18-23)', ['racket_puredrive_team'], 'great', ['接发抢攻'], '晚场室内硬地双打'],
    ['2026-12-04', 2.0, { court: 240, drink: 30 }, '奥体中心网球馆', '对拉练习', '晚上 (18-23)', ['racket_clash_v3'], 'steady', ['正手稳定'], '周五固定约球日'],
    ['2026-12-04', 1.5, { court: 180, transport: 20 }, '社区阳光硬地球场', '发球机练习', '下午 (12-18)', ['racket_clash_v3'], 'sweat', ['脚步到位'], '200颗正反手交替多球'],
    ['2026-12-03', 2.0, { court: 240, coach: 360 }, '黄龙体育中心室内网球馆', '教练私教', '晚上 (18-23)', ['racket_clash_v3'], 'steady', ['一发在线'], '一发平击压线练习'],
    ['2026-12-03', 1.5, { court: 180, drink: 28 }, '滨江体育公园网球场', '对拉练习', '下午 (12-18)', ['racket_puredrive_team'], 'great', ['正手稳定'], '阳光正好'],
    ['2026-12-02', 2.0, { court: 240, transport: 35, drink: 25 }, '奥体中心网球馆', '双打比赛', '晚上 (18-23)', ['racket_puredrive_team'], 'great', ['网前截击果断'], '周三晚俱乐部双打积分赛'],
    ['2026-12-02', 2.0, { court: 200, coach: 340 }, '绿城森林网球俱乐部', '教练私教', '上午 (09-12)', ['racket_clash_v3'], 'think', ['反手发力顺畅'], '开放式站位正手救球'],
    ['2026-12-02', 1.5, { court: 160, drink: 22 }, '社区阳光硬地球场', '对拉练习', '下午 (12-18)', ['racket_clash_v3'], 'steady', ['相持耐心'], '底线深球控制'],
    ['2026-12-01', 2.0, { court: 240, transport: 30 }, '奥体中心网球馆', '单打比赛', '晚上 (18-23)', ['racket_puredrive_team'], 'sweat', ['心态沉稳'], '12月开门红 6-4 拿下'],
    ['2026-12-01', 1.5, { court: 180, drink: 20 }, '滨江体育公园网球场', '对拉练习', '下午 (12-18)', ['racket_clash_v3'], 'steady', ['脚步到位'], '交叉步回位顺畅'],
    ['2026-12-01', 1.5, { court: 190, transport: 30 }, '绿城森林网球俱乐部', '团练畅打', '上午 (09-12)', ['racket_clash_v3'], 'great', ['正手稳定'], '晨练神清气爽'],
    ['2026-12-01', 1.5, { court: 210, coach: 200 }, '奥体中心网球馆', '发球机练习', '早晨 (06-09)', ['racket_puredrive_team'], 'steady', ['一发在线'], '专项发球150颗']
  ]

  decSeed.forEach((row) => pushSession(...row))
  // Adjust exact Dec cost to 6,501
  const currentDecCost = list.reduce((s, x) => s + x.totalCost, 0)
  const diffDec = 6501 - currentDecCost
  if (diffDec !== 0 && list.length > 1) {
    list[1].expenses.court = Math.max(80, (list[1].expenses.court || 200) + diffDec)
    list[1].totalCost = Object.values(list[1].expenses).reduce((a, b) => a + Number(b || 0), 0)
  }

  // Generate 74 historical sessions across Apr 12 .. Nov 30, 2026
  // Total target: 93 sessions, 177.5 hours -> remaining: 74 sessions, 143.5 hours, remaining cost: 40868 - 6501 = 34367
  const monthPlans = [
    { ym: '2026-11', count: 13, days: [2, 4, 6, 7, 11, 13, 14, 18, 20, 21, 25, 27, 28] },
    { ym: '2026-10', count: 10, days: [2, 4, 7, 9, 14, 16, 17, 21, 24, 30] },
    { ym: '2026-09', count: 9, days: [2, 4, 9, 11, 16, 19, 23, 25, 30] },
    { ym: '2026-08', count: 10, days: [1, 5, 7, 8, 12, 14, 15, 21, 26, 28] },
    { ym: '2026-07', count: 11, days: [1, 3, 4, 8, 10, 15, 17, 18, 22, 24, 29] },
    { ym: '2026-06', count: 9, days: [3, 5, 6, 10, 12, 17, 19, 24, 26] },
    { ym: '2026-05', count: 7, days: [2, 6, 9, 15, 20, 23, 29] },
    { ym: '2026-04', count: 5, days: [12, 15, 18, 24, 29] }
  ]

  let remHours = 143.5
  let remSessions = 74
  let histIdx = 0

  monthPlans.forEach((mp) => {
    mp.days.forEach((d) => {
      remSessions--
      let dur = 2.0
      if (remSessions === 0) {
        dur = Math.round(remHours * 2) / 2
      } else {
        const candidates = [1.5, 2.0, 2.0, 2.5, 1.5, 2.0]
        dur = candidates[histIdx % candidates.length]
        if (remHours - dur < remSessions * 1.5) dur = 1.5
        if (remHours - dur > remSessions * 2.5) dur = 2.5
      }
      remHours -= dur

      const dd = String(d).padStart(2, '0')
      const dateStr = `${mp.ym}-${dd}`
      const hasCoach = histIdx % 3 === 0
      const hasMatch = !hasCoach && histIdx % 5 === 0
      const expenses = {
        court: 180 + (histIdx % 4) * 30,
        transport: 25 + (histIdx % 3) * 10,
        drink: 20 + (histIdx % 2) * 12
      }
      if (hasCoach) expenses.coach = 320 + (histIdx % 2) * 60
      if (hasMatch) expenses.match = 150

      const venue = PRESET_VENUES[histIdx % PRESET_VENUES.length]
      const playType = hasCoach ? '教练私教' : hasMatch ? '单打比赛' : PLAY_TYPES[histIdx % 3]
      const slot = TIME_SLOTS[(histIdx + 2) % TIME_SLOTS.length]
      const racketIds = histIdx % 3 === 1 ? ['racket_puredrive_team'] : ['racket_clash_v3']
      const mood = MOOD_OPTIONS[histIdx % MOOD_OPTIONS.length].key
      const tags = [TECH_TAGS[histIdx % TECH_TAGS.length], TECH_TAGS[(histIdx + 3) % TECH_TAGS.length]]
      const note = d === 12 && mp.ym === '2026-04' ? '人生第一场正式网球记录，从此开启网球生活！' : ''

      pushSession(dateStr, dur, expenses, venue, playType, slot, racketIds, mood, tags, note)
      histIdx++
    })
  })

  // Calibrate total historical spend so initial total matches ¥40,868 cleanly
  const totalSoFar = list.reduce((s, x) => s + x.totalCost, 0)
  const delta = 40868 - totalSoFar
  if (delta !== 0 && list.length > 25) {
    // Distribute evenly across a few historical coach/gear sessions
    const step = Math.trunc(delta / 10)
    for (let i = 20; i < 30; i++) {
      list[i].expenses.court = Math.max(100, (list[i].expenses.court || 200) + step)
      list[i].totalCost = Object.values(list[i].expenses).reduce((a, b) => a + Number(b || 0), 0)
    }
    const rem = 40868 - list.reduce((s, x) => s + x.totalCost, 0)
    list[20].expenses.court += rem
    list[20].totalCost = Object.values(list[20].expenses).reduce((a, b) => a + Number(b || 0), 0)
  }

  return list.sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)))
}

export function createDefaultState({ withSeed = true, nickname = '', avatarUrl = '' } = {}) {
  if (withSeed) {
    return {
      profile: {
        nickname: '网球爱好者',
        startDate: '2026-04-12',
        level: '3.0',
        backhand: '双手反拍',
        hand: '右手',
        weightKg: 65,
        personalityId: 'all_court',
        motto: '每一次上场，都是更好的自己'
      },
      categories: JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)),
      rackets: JSON.parse(JSON.stringify(DEFAULT_RACKETS)),
      sessions: buildSeedSessions(),
      editingSessionId: null
    }
  }
  return {
    profile: {
      nickname: nickname || '微信球友',
      avatarUrl: avatarUrl || '/static/images/avatar-ball.jpg',
      startDate: getTodayStr(),
      level: '3.0',
      backhand: '双手反拍',
      hand: '右手',
      weightKg: 65,
      personalityId: 'all_court',
      motto: '每一次上场，都是更好的自己'
    },
    categories: JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)),
    rackets: [],
    sessions: [],
    editingSessionId: null
  }
}

export function createGuestEmptyState() {
  return {
    profile: {
      nickname: '未登录',
      avatarUrl: '/static/images/avatar-ball.jpg',
      startDate: '',
      level: '--',
      backhand: '--',
      hand: '--',
      weightKg: 65,
      personalityId: 'all_court',
      motto: '微信登录后开启你的专属网球档案'
    },
    categories: JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)),
    rackets: [],
    sessions: [],
    editingSessionId: null
  }
}

function readStateForUser(uid = authState.currentUid, userMeta = {}) {
  if (!uid || uid === GUEST_UID) {
    return createGuestEmptyState()
  }
  const storageKey = getStorageKeyForUser(uid)
  try {
    const raw = uni.getStorageSync(storageKey)
    if (raw) {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
      if (parsed && parsed.profile && Array.isArray(parsed.sessions)) {
        if (userMeta.avatarUrl) {
          parsed.profile.avatarUrl = userMeta.avatarUrl
        }
        return {
          ...createDefaultState({ withSeed: uid === GUEST_UID }),
          ...parsed,
          editingSessionId: null
        }
      }
    }
  } catch (e) {
    console.warn('Failed to read local tennis archive store:', e)
  }

  const fresh = createDefaultState({
    withSeed: false,
    nickname: userMeta.nickname,
    avatarUrl: userMeta.avatarUrl
  })
  try {
    uni.setStorageSync(storageKey, JSON.stringify(fresh))
  } catch (e) {}
  return fresh
}

export const store = reactive(readStateForUser(authState.currentUid, authState.user || {}))

export function persistStore() {
  if (!authState.isLoggedIn || !authState.currentUid || authState.currentUid === GUEST_UID) return
  try {
    const payload = {
      profile: store.profile,
      categories: store.categories,
      rackets: store.rackets,
      sessions: store.sessions
    }
    uni.setStorageSync(getStorageKeyForUser(authState.currentUid), JSON.stringify(payload))
  } catch (e) {
    console.warn('Failed to persist store:', e)
  }
}

export function reloadStoreForUser(uid = authState.currentUid, userMeta = {}) {
  const next = readStateForUser(uid, userMeta)
  store.profile = next.profile
  store.categories = next.categories
  store.rackets = next.rackets
  store.sessions = next.sessions
  store.editingSessionId = null
  persistStore()
  return next
}

export function migrateLegacyDataToCurrentUser() {
  if (authState.currentUid === GUEST_UID) return 0
  let source = null
  try {
    const guestRaw = uni.getStorageSync(getStorageKeyForUser(GUEST_UID))
    if (guestRaw) {
      source = typeof guestRaw === 'string' ? JSON.parse(guestRaw) : guestRaw
    }
  } catch (e) {}
  if (!source) {
    try {
      const legacyRaw = uni.getStorageSync(LEGACY_STORAGE_KEY)
      if (legacyRaw) {
        source = typeof legacyRaw === 'string' ? JSON.parse(legacyRaw) : legacyRaw
      }
    } catch (e) {}
  }
  if (!source || !Array.isArray(source.sessions)) return 0

  if (Array.isArray(source.sessions)) {
    store.sessions = JSON.parse(JSON.stringify(source.sessions))
  }
  if (Array.isArray(source.rackets)) {
    store.rackets = JSON.parse(JSON.stringify(source.rackets))
  }
  if (Array.isArray(source.categories) && source.categories.length) {
    store.categories = JSON.parse(JSON.stringify(source.categories))
  }
  persistStore()
  return store.sessions.length
}

// ====== Date & Formatting Helpers ======
const WEEKDAY_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

export function getTodayStr() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseLocalDate(dateStr) {
  const [y, m, d] = (dateStr || '2026-12-09').split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function getWeekdayLabel(dateStr) {
  const dt = parseLocalDate(dateStr)
  return WEEKDAY_CN[dt.getDay()]
}

export function formatMonthDayCN(dateStr) {
  const [, m, d] = (dateStr || '').split('-').map(Number)
  return `${m}月${d}日`
}

export function formatDotDate(dateStr) {
  if (!dateStr) return '--'
  return dateStr.replace(/-/g, '.')
}

export function formatMoney(val) {
  const num = Math.round(Number(val || 0))
  return num.toLocaleString('en-US')
}

export function formatDurationVerbose(hours) {
  const h = Number(hours || 0)
  if (h <= 0) return '仅记支出'
  const whole = Math.floor(h)
  const mins = Math.round((h - whole) * 60)
  if (whole > 0 && mins > 0) return `${whole}小时${mins}分钟`
  if (whole > 0) return `${whole}小时`
  return `${mins}分钟`
}

export function getDaysSinceStart() {
  if (!authState.isLoggedIn || authState.currentUid === GUEST_UID || !store.profile.startDate) return 0
  const start = parseLocalDate(store.profile.startDate)
  const today = parseLocalDate(getTodayStr())
  const diff = Math.floor((today.getTime() - start.getTime()) / 86400000) + 1
  return Math.max(1, diff)
}

// ====== CRUD Actions ======
export function addOrUpdateSession(sessionInput) {
  if (!authState.isLoggedIn || authState.currentUid === GUEST_UID) return null
  const totalCost = Object.values(sessionInput.expenses || {}).reduce((a, b) => a + Number(b || 0), 0)
  const record = {
    ...sessionInput,
    id: sessionInput.id || 'ses_' + Date.now(),
    totalCost,
    isExpenseOnly: Number(sessionInput.duration || 0) <= 0,
    createdAt: sessionInput.createdAt || new Date().toISOString()
  }
  const idx = store.sessions.findIndex((s) => s.id === record.id)
  if (idx >= 0) {
    store.sessions.splice(idx, 1, record)
  } else {
    store.sessions.unshift(record)
  }
  store.sessions.sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)))
  persistStore()
  return record
}

export function deleteSessionById(id) {
  if (!authState.isLoggedIn || authState.currentUid === GUEST_UID) return null
  const idx = store.sessions.findIndex((s) => s.id === id)
  if (idx >= 0) {
    store.sessions.splice(idx, 1)
    persistStore()
  }
}

export function addCustomCategory(name, iconKey = 'other') {
  if (!authState.isLoggedIn || authState.currentUid === GUEST_UID) return null
  const clean = (name || '').trim()
  if (!clean) return null
  const cat = {
    id: 'cat_' + Date.now(),
    name: clean.slice(0, 4),
    iconKey,
    builtin: false
  }
  store.categories.push(cat)
  persistStore()
  return cat
}

export function removeCategory(id) {
  if (!authState.isLoggedIn || authState.currentUid === GUEST_UID) return null
  const idx = store.categories.findIndex((c) => c.id === id && !c.builtin)
  if (idx >= 0) {
    store.categories.splice(idx, 1)
    persistStore()
  }
}

export function saveRacket(racketInput) {
  if (!authState.isLoggedIn || authState.currentUid === GUEST_UID) return null
  const item = {
    ...racketInput,
    id: racketInput.id || 'racket_' + Date.now()
  }
  const idx = store.rackets.findIndex((r) => r.id === item.id)
  if (idx >= 0) {
    store.rackets.splice(idx, 1, item)
  } else {
    store.rackets.push(item)
  }
  persistStore()
  return item
}

export function deleteRacket(id) {
  if (!authState.isLoggedIn || authState.currentUid === GUEST_UID) return null
  const idx = store.rackets.findIndex((r) => r.id === id)
  if (idx >= 0) {
    store.rackets.splice(idx, 1)
    persistStore()
  }
}

export function updateProfile(patch) {
  if (!authState.isLoggedIn || authState.currentUid === GUEST_UID) return null
  Object.assign(store.profile, patch)
  persistStore()
}

export function exportBackupJson() {
  return JSON.stringify(
    {
      app: '网球档案',
      version: APP_VERSION,
      userUid: authState.currentUid,
      exportedAt: new Date().toISOString(),
      data: {
        profile: store.profile,
        categories: store.categories,
        rackets: store.rackets,
        sessions: store.sessions
      }
    },
    null,
    2
  )
}

export function importBackupJson(rawText) {
  if (!authState.isLoggedIn || authState.currentUid === GUEST_UID) {
    throw new Error('请先登录微信账号')
  }
  const parsed = JSON.parse(rawText)
  const payload = parsed.data || parsed
  if (!payload || !Array.isArray(payload.sessions)) {
    throw new Error('备份文件格式无效：缺少场次记录数组')
  }
  if (payload.profile) Object.assign(store.profile, payload.profile)
  if (Array.isArray(payload.categories) && payload.categories.length) {
    store.categories = payload.categories
  }
  if (Array.isArray(payload.rackets)) {
    store.rackets = payload.rackets
  }
  store.sessions = payload.sessions
  persistStore()
}

export function resetToSeedData() {
  if (!authState.isLoggedIn || authState.currentUid === GUEST_UID) return null
  const fresh = createDefaultState()
  store.profile = fresh.profile
  store.categories = fresh.categories
  store.rackets = fresh.rackets
  store.sessions = fresh.sessions
  persistStore()
}

export function clearAllSessions() {
  if (!authState.isLoggedIn || authState.currentUid === GUEST_UID) return null
  store.sessions = []
  persistStore()
}
