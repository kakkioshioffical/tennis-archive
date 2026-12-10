export const VISUAL_ROTATION_STORAGE_KEY = 'TENNIS_VISUAL_ROTATION_STATE'

export const HOME_HERO_IMAGES = [
  '/static/images/hero-court.jpg',
  '/static/images/hero-court-2.jpg',
  '/static/images/quote-banner-3.jpg',
  '/static/images/hero-court-4.jpg'
]

export const HOME_SLOGANS = [
  { line1: '每一次上场', line2: '都是更好的自己' },
  { line1: '迎风挥拍', line2: '把热爱打进每一分' },
  { line1: '日复一日的专注', line2: '终会在底线开花' },
  { line1: '不负阳光与球场', line2: '全力以赴每一局' },
  { line1: '听见甜区清脆回响', line2: '感受此刻的自由' },
  { line1: '步履不停', line2: '下一拍永远更精彩' }
]

export const PROFILE_HERO_IMAGES = [
  '/static/images/profile-bench.jpg',
  '/static/images/profile-bench-2.jpg',
  '/static/images/profile-bench-3.jpg',
  '/static/images/hero-court-2.jpg'
]

export const BANNER_IMAGES = [
  '/static/images/quote-banner.jpg',
  '/static/images/quote-banner-2.jpg',
  '/static/images/quote-banner-3.jpg',
  '/static/images/quote-banner-4.jpg'
]

export const HOME_QUOTES = [
  { text: '网球是一场与自己的对话，每一拍都在雕刻更沉稳的内心。', author: 'TENNIS ARCHIVE' },
  { text: '真正的进步藏在每一次多拍相持与不轻言放弃的救球里。', author: 'ON COURT DAILY' },
  { text: '不必等待完美的状态，踏上球场的那一刻就已经赢了一半。', author: 'PLAY WITH PASSION' },
  { text: '把注意力留在下一分，优雅与力量自会在挥拍中生长。', author: 'MATCH POINT' },
  { text: '汗水会风干，但每一次酣畅淋漓的对拉都会留在你的档案里。', author: 'COURT MEMORIES' },
  { text: '慢一点引拍，稳一点随挥，让节奏成为你的底线武器。', author: 'BASELINE RHYTHM' }
]

export const PROFILE_MOTTOS = [
  { line1: '“ 每一次挥拍，', line2: '都是向更好的自己靠近。”', en1: 'TENNIS', en2: 'A BETTER ME' },
  { line1: '“ 热爱可抵岁月漫长，', line2: '球场见证每一次蜕变。”', en1: 'PURE LOVE', en2: 'EVERY SWING' },
  { line1: '“ 专注当下这一分，', line2: '把节奏握在自己手中。”', en1: 'STAY SHARP', en2: 'NEXT POINT' },
  { line1: '“ 阳光、球网与脚步声，', line2: '是生活里最好的疗愈。”', en1: 'COURT LIFE', en2: 'GOOD VIBES' },
  { line1: '“ 输赢只是片刻风景，', line2: '持续上场才是终极答案。”', en1: 'KEEP GOING', en2: 'ON THE COURT' },
  { line1: '“ 握紧球拍的那一刻，', line2: '风和自由都在你这边。”', en1: 'FIND YOUR', en2: 'SWEET SPOT' }
]

const memoryState = {}

function readRotationState() {
  try {
    if (typeof uni !== 'undefined' && typeof uni.getStorageSync === 'function') {
      const raw = uni.getStorageSync(VISUAL_ROTATION_STORAGE_KEY)
      if (raw) {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
        if (parsed && typeof parsed === 'object') {
          return parsed
        }
      }
    }
  } catch (e) {
    // 忽略：读取失败时回退到内存状态
  }
  return memoryState
}

function writeRotationState(state) {
  try {
    if (typeof uni !== 'undefined' && typeof uni.setStorageSync === 'function') {
      uni.setStorageSync(VISUAL_ROTATION_STORAGE_KEY, JSON.stringify(state))
      return
    }
  } catch (e) {
    // 忽略：写入失败时回退到内存状态
  }
  Object.assign(memoryState, state)
}

export function pickNextVariant(slotKey, pool) {
  if (!Array.isArray(pool) || pool.length === 0) return null
  if (pool.length === 1) return pool[0]

  const state = readRotationState()
  const lastIndex = state[slotKey]

  const candidates = []
  for (let i = 0; i < pool.length; i++) {
    if (i !== lastIndex) candidates.push(i)
  }

  const nextIndex = candidates[Math.floor(Math.random() * candidates.length)]

  state[slotKey] = nextIndex
  writeRotationState(state)

  return pool[nextIndex]
}

export function getHomeVisuals() {
  return {
    heroImage: pickNextVariant('homeHero', HOME_HERO_IMAGES),
    slogan: pickNextVariant('homeSlogan', HOME_SLOGANS),
    quoteBg: pickNextVariant('homeQuoteBg', BANNER_IMAGES),
    quote: pickNextVariant('homeQuote', HOME_QUOTES)
  }
}

export function getProfileVisuals() {
  return {
    heroImage: pickNextVariant('profileHero', PROFILE_HERO_IMAGES),
    bannerImage: pickNextVariant('profileBannerBg', BANNER_IMAGES),
    motto: pickNextVariant('profileMotto', PROFILE_MOTTOS)
  }
}
