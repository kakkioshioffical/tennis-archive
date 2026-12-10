// 地图 Key 配置模块
// 纯 uni API 实现，零 DOM 依赖，兼容 H5 / 小程序 / Node 编译环境

export const MAP_KEY_STORAGE_KEY = 'TENNIS_MAP_API_KEY_CONFIG'

// 安全读取 Vite 环境变量（兼容 Node 与小程序编译环境）
function readEnv(key) {
  try {
    if (typeof import.meta !== 'undefined' && import.meta && import.meta.env) {
      const value = import.meta.env[key]
      if (typeof value === 'string') return value.trim()
    }
  } catch (e) {
    // 忽略：某些编译环境不支持 import.meta
  }
  return ''
}

export const DEFAULT_AMAP_KEY = readEnv('VITE_AMAP_KEY')
export const DEFAULT_TENCENT_MAP_KEY = readEnv('VITE_TENCENT_MAP_KEY')

function normalizeKey(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function readStoredConfig() {
  try {
    if (typeof uni === 'undefined' || typeof uni.getStorageSync !== 'function') {
      return null
    }
    const raw = uni.getStorageSync(MAP_KEY_STORAGE_KEY)
    if (!raw) return null
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!parsed || typeof parsed !== 'object') return null
    return parsed
  } catch (e) {
    return null
  }
}

export function getMapKeyConfig() {
  const stored = readStoredConfig() || {}
  const amapKey = normalizeKey(stored.amapKey) || DEFAULT_AMAP_KEY
  const tencentKey = normalizeKey(stored.tencentKey) || DEFAULT_TENCENT_MAP_KEY
  return { amapKey, tencentKey }
}

export function saveMapKeyConfig({ amapKey = '', tencentKey = '' } = {}) {
  const data = {
    amapKey: normalizeKey(amapKey),
    tencentKey: normalizeKey(tencentKey)
  }
  try {
    if (typeof uni !== 'undefined' && typeof uni.setStorageSync === 'function') {
      uni.setStorageSync(MAP_KEY_STORAGE_KEY, data)
    }
  } catch (e) {
    // 忽略存储异常，仍返回规范化后的配置
  }
  return data
}

export function getActiveMapProvider() {
  const { amapKey, tencentKey } = getMapKeyConfig()
  if (amapKey) {
    return { provider: 'amap', key: amapKey }
  }
  if (tencentKey) {
    return { provider: 'tencent', key: tencentKey }
  }
  return { provider: 'none', key: '' }
}
