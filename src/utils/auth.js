import { reactive } from 'vue'

export const AUTH_STORAGE_KEY = 'TENNIS_ARCHIVE_AUTH_V1'
export const GUEST_UID = 'guest'

export const authState = reactive({
  isLoggedIn: false,
  currentUid: GUEST_UID,
  user: null,
  accounts: []
})

function persistAuth() {
  try {
    uni.setStorageSync(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        currentUid: authState.currentUid,
        accounts: authState.accounts
      })
    )
  } catch (e) {
    // ignore storage errors
  }
}

function restoreAuth() {
  try {
    const raw = uni.getStorageSync(AUTH_STORAGE_KEY)
    if (!raw) return
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!parsed) return
    if (Array.isArray(parsed.accounts)) {
      authState.accounts = parsed.accounts
    }
    const uid = parsed.currentUid || GUEST_UID
    authState.currentUid = uid
    if (uid !== GUEST_UID) {
      const existing = authState.accounts.find((a) => a && a.uid === uid)
      if (existing) {
        authState.isLoggedIn = true
        authState.user = existing
      }
    }
  } catch (e) {
    // ignore restore errors
  }
}

restoreAuth()

export function requestWeChatCode() {
  return new Promise((resolve) => {
    if (typeof uni !== 'undefined' && typeof uni.login === 'function') {
      uni.login({
        provider: 'weixin',
        success: (res) => resolve((res && res.code) || 'wx_code_ok'),
        fail: () => resolve('wx_fallback_' + Date.now())
      })
    } else {
      resolve('h5_code_' + Date.now())
    }
  })
}

export function deriveWeChatUid(nickname) {
  const input = String(nickname || '').trim().toLowerCase()
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return 'wx_' + (hash >>> 0).toString(16).padStart(8, '0')
}

export async function loginWithWeChat({ nickname, avatarUrl = '', uid = '' } = {}) {
  const cleanName = String(nickname || '').trim()
  if (!cleanName) {
    throw new Error('请输入微信昵称')
  }

  const code = await requestWeChatCode()
  const targetUid = uid || deriveWeChatUid(cleanName)

  const existing = authState.accounts.find((a) => a && a.uid === targetUid)
  const isNewUser = !existing

  const account = {
    uid: targetUid,
    nickname: cleanName,
    avatarUrl: avatarUrl || (existing && existing.avatarUrl) || '/static/images/avatar-ball.jpg',
    wxCodeLast: code,
    lastLoginAt: new Date().toISOString()
  }

  const idx = authState.accounts.findIndex((a) => a && a.uid === targetUid)
  if (idx >= 0) {
    authState.accounts.splice(idx, 1, account)
  } else {
    authState.accounts.unshift(account)
  }

  authState.currentUid = targetUid
  authState.isLoggedIn = true
  authState.user = account
  persistAuth()

  return { ...account, isNewUser }
}

export function switchWeChatAccount(uid) {
  const existing = authState.accounts.find((a) => a && a.uid === uid)
  if (!existing) return false

  existing.lastLoginAt = new Date().toISOString()
  authState.currentUid = existing.uid
  authState.isLoggedIn = true
  authState.user = existing
  persistAuth()
  return true
}

export function logoutWeChat() {
  authState.currentUid = GUEST_UID
  authState.isLoggedIn = false
  authState.user = null
  persistAuth()
}

let loginNavLock = false

export function requireAuth(toastMsg = '请先登录微信账号') {
  if (authState.isLoggedIn && authState.currentUid !== GUEST_UID) {
    return true
  }

  if (typeof getCurrentPages === 'function') {
    const pages = getCurrentPages()
    const top = pages && pages.length ? pages[pages.length - 1] : null
    if (top && top.route === 'pages/login/index') {
      return false
    }
  }

  if (loginNavLock) {
    return false
  }
  loginNavLock = true

  if (toastMsg) {
    uni.showToast({ title: toastMsg, icon: 'none', duration: 1400 })
  }

  uni.navigateTo({
    url: '/pages/login/index',
    complete: () => {
      setTimeout(() => {
        loginNavLock = false
      }, 450)
    }
  })

  return false
}
