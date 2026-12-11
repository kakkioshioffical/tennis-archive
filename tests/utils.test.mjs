import { describe, test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

let server
let location
let auth
let store

before(async () => {
  // Minimal uni mock required by auth.js / store.js at module load time.
  globalThis.uni = {
    getStorageSync: () => '',
    setStorageSync: () => {},
    removeStorageSync: () => {}
  }

  server = await createServer({
    configFile: false,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent'
  })

  location = await server.ssrLoadModule('/src/utils/location.js')
  auth = await server.ssrLoadModule('/src/utils/auth.js')
  store = await server.ssrLoadModule('/src/utils/store.js')
})

after(async () => {
  if (server) {
    await server.close()
  }
})

// ====== location.js ======

describe('location.calculateDistanceMeters', () => {
  test('returns 0 for identical coordinates', () => {
    assert.equal(location.calculateDistanceMeters(30.2302, 120.2289, 30.2302, 120.2289), 0)
  })

  test('returns an integer (rounded meters)', () => {
    const d = location.calculateDistanceMeters(30.2302, 120.2289, 30.2648, 120.1352)
    assert.equal(typeof d, 'number')
    assert.ok(Number.isInteger(d))
    assert.ok(d > 0)
  })

  test('is symmetric', () => {
    const a = location.calculateDistanceMeters(30.2302, 120.2289, 39.9791, 116.4347)
    const b = location.calculateDistanceMeters(39.9791, 116.4347, 30.2302, 120.2289)
    assert.equal(a, b)
  })

  test('approximates known distance between Hangzhou and Beijing (~1100km)', () => {
    const d = location.calculateDistanceMeters(30.2302, 120.2289, 39.9791, 116.4347)
    // Roughly 1100-1200 km
    assert.ok(d > 1000000 && d < 1300000, `unexpected distance: ${d}`)
  })

  test('handles small offsets (1 degree latitude ~111km)', () => {
    const d = location.calculateDistanceMeters(0, 0, 1, 0)
    assert.ok(d > 110000 && d < 112000, `unexpected distance: ${d}`)
  })
})

describe('location.resolveNearestCity', () => {
  test('returns Hangzhou for Hangzhou center coords', () => {
    assert.equal(location.resolveNearestCity(30.2302, 120.2289), '杭州')
  })

  test('returns Beijing for Beijing center coords', () => {
    assert.equal(location.resolveNearestCity(39.9791, 116.4347), '北京')
  })

  test('returns 当前位置 when far from any city center', () => {
    // Middle of the Pacific Ocean
    assert.equal(location.resolveNearestCity(0, -160), '当前位置')
  })

  test('returns 当前位置 for invalid input', () => {
    assert.equal(location.resolveNearestCity(NaN, 120), '当前位置')
    assert.equal(location.resolveNearestCity(undefined, undefined), '当前位置')
  })

  test('respects custom maxDistanceMeters threshold', () => {
    // A point ~1.1km north of Hangzhou center: excluded by a 100m threshold,
    // included by a 5000m threshold.
    assert.equal(location.resolveNearestCity(30.2402, 120.2289, 100), '当前位置')
    assert.equal(location.resolveNearestCity(30.2402, 120.2289, 5000), '杭州')
  })
})

describe('location.resolveCityByKeyword', () => {
  test('matches exact city name', () => {
    const r = location.resolveCityByKeyword('杭州')
    assert.ok(r)
    assert.equal(r.name, '杭州')
    assert.equal(typeof r.latitude, 'number')
    assert.equal(typeof r.longitude, 'number')
  })

  test('matches city name with 市 suffix', () => {
    const r = location.resolveCityByKeyword('北京市')
    assert.ok(r)
    assert.equal(r.name, '北京')
  })

  test('matches city name embedded in a longer keyword', () => {
    const r = location.resolveCityByKeyword('上海网球场')
    assert.ok(r)
    assert.equal(r.name, '上海')
  })

  test('returns null for unknown keyword', () => {
    assert.equal(location.resolveCityByKeyword('火星'), null)
  })

  test('returns null for empty / whitespace keyword', () => {
    assert.equal(location.resolveCityByKeyword(''), null)
    assert.equal(location.resolveCityByKeyword('   '), null)
    assert.equal(location.resolveCityByKeyword(null), null)
    assert.equal(location.resolveCityByKeyword(undefined), null)
  })
})

describe('location.formatDistance', () => {
  test('formats sub-kilometer distances as meters', () => {
    assert.equal(location.formatDistance(0), '0m')
    assert.equal(location.formatDistance(1), '1m')
    assert.equal(location.formatDistance(999), '999m')
  })

  test('formats kilometer distances with one decimal', () => {
    assert.equal(location.formatDistance(1000), '1.0km')
    assert.equal(location.formatDistance(1500), '1.5km')
    assert.equal(location.formatDistance(99999), '100.0km')
  })

  test('formats very large distances as whole kilometers', () => {
    assert.equal(location.formatDistance(100000), '100km')
    assert.equal(location.formatDistance(123456), '123km')
  })

  test('handles invalid / missing input as 0m', () => {
    assert.equal(location.formatDistance(undefined), '0m')
    assert.equal(location.formatDistance(null), '0m')
    assert.equal(location.formatDistance(NaN), '0m')
  })
})

// ====== auth.js ======

describe('auth.deriveWeChatUid', () => {
  test('returns a wx_ prefixed 8-hex-char uid', () => {
    const uid = auth.deriveWeChatUid('网球爱好者')
    assert.match(uid, /^wx_[0-9a-f]{8}$/)
  })

  test('is deterministic for the same input', () => {
    assert.equal(auth.deriveWeChatUid('Alice'), auth.deriveWeChatUid('Alice'))
  })

  test('is case-insensitive and trims whitespace', () => {
    assert.equal(auth.deriveWeChatUid('Alice'), auth.deriveWeChatUid('  alice  '))
  })

  test('produces different uids for different inputs', () => {
    assert.notEqual(auth.deriveWeChatUid('Alice'), auth.deriveWeChatUid('Bob'))
  })

  test('handles empty input without throwing', () => {
    const uid = auth.deriveWeChatUid('')
    assert.match(uid, /^wx_[0-9a-f]{8}$/)
  })

  test('handles null / undefined input without throwing', () => {
    assert.match(auth.deriveWeChatUid(null), /^wx_[0-9a-f]{8}$/)
    assert.match(auth.deriveWeChatUid(undefined), /^wx_[0-9a-f]{8}$/)
  })
})

// ====== store.js ======

describe('store.formatMonthDayCN', () => {
  test('formats a standard date', () => {
    assert.equal(store.formatMonthDayCN('2026-12-09'), '12月9日')
  })

  test('strips leading zeros from month and day', () => {
    assert.equal(store.formatMonthDayCN('2026-01-05'), '1月5日')
  })

  test('handles empty string', () => {
    // ''.split('-') -> [''] -> destructuring [, m, d] yields m=undefined, d=undefined
    assert.equal(store.formatMonthDayCN(''), 'undefined月undefined日')
  })
})

describe('store.formatDotDate', () => {
  test('replaces dashes with dots', () => {
    assert.equal(store.formatDotDate('2026-12-09'), '2026.12.09')
  })

  test('returns -- for empty / falsy input', () => {
    assert.equal(store.formatDotDate(''), '--')
    assert.equal(store.formatDotDate(null), '--')
    assert.equal(store.formatDotDate(undefined), '--')
  })
})

describe('store.formatMoney', () => {
  test('formats integers with thousands separators', () => {
    assert.equal(store.formatMoney(0), '0')
    assert.equal(store.formatMoney(999), '999')
    assert.equal(store.formatMoney(1000), '1,000')
    assert.equal(store.formatMoney(40868), '40,868')
    assert.equal(store.formatMoney(1234567), '1,234,567')
  })

  test('rounds to nearest integer', () => {
    assert.equal(store.formatMoney(1234.4), '1,234')
    assert.equal(store.formatMoney(1234.5), '1,235')
  })

  test('handles negative values', () => {
    assert.equal(store.formatMoney(-1500), '-1,500')
  })

  test('handles invalid / missing input as 0', () => {
    assert.equal(store.formatMoney(undefined), '0')
    assert.equal(store.formatMoney(null), '0')
  })

  test('returns NaN string for non-numeric input', () => {
    // Number('abc') is NaN, Math.round(NaN) is NaN
    assert.equal(store.formatMoney('abc'), 'NaN')
  })
})

describe('store.formatDurationVerbose', () => {
  test('returns 仅记支出 for zero or negative hours', () => {
    assert.equal(store.formatDurationVerbose(0), '仅记支出')
    assert.equal(store.formatDurationVerbose(-1), '仅记支出')
    assert.equal(store.formatDurationVerbose(undefined), '仅记支出')
  })

  test('formats whole hours', () => {
    assert.equal(store.formatDurationVerbose(1), '1小时')
    assert.equal(store.formatDurationVerbose(2), '2小时')
    assert.equal(store.formatDurationVerbose(10), '10小时')
  })

  test('formats whole minutes (less than 1 hour)', () => {
    assert.equal(store.formatDurationVerbose(0.5), '30分钟')
    assert.equal(store.formatDurationVerbose(0.25), '15分钟')
  })

  test('formats mixed hours and minutes', () => {
    assert.equal(store.formatDurationVerbose(1.5), '1小时30分钟')
    assert.equal(store.formatDurationVerbose(2.25), '2小时15分钟')
  })

  test('rounds fractional minutes', () => {
    // 1.51h -> 1h + 0.51*60 = 30.6 -> 31 min
    assert.equal(store.formatDurationVerbose(1.51), '1小时31分钟')
  })
})
