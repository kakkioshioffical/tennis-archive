// 地理位置与网球场 POI 抓取服务
// 纯 uni API 实现，零 DOM 依赖，兼容微信小程序与 H5

export const DEFAULT_COORDS = {
  latitude: 30.2302,
  longitude: 120.2289,
  city: '杭州'
}

// 主要城市中心坐标，用于关键词定位与最近城市推断
export const CITY_CENTERS = [
  { name: '杭州', latitude: 30.2302, longitude: 120.2289 },
  { name: '北京', latitude: 39.9791, longitude: 116.4347 },
  { name: '上海', latitude: 31.17, longitude: 121.44 },
  { name: '深圳', latitude: 22.5402, longitude: 114.0152 },
  { name: '广州', latitude: 23.1589, longitude: 113.3672 },
  { name: '成都', latitude: 30.5639, longitude: 104.065 },
  { name: '武汉', latitude: 30.5389, longitude: 114.38 }
]

// 搜索半径选项
export const RADIUS_OPTIONS = [
  { label: '3km', meters: 3000 },
  { label: '5km', meters: 5000 },
  { label: '10km', meters: 10000 },
  { label: '20km', meters: 20000 },
  { label: '50km', meters: 50000 }
]

// 内置真实网球场地理坐标库
export const BUILTIN_TENNIS_VENUES = [
  // 杭州
  {
    id: 'hz_olympic_tennis',
    name: '杭州奥体中心网球馆',
    city: '杭州',
    address: '杭州市萧山区博奥路2657号',
    latitude: 30.2286,
    longitude: 120.2288
  },
  {
    id: 'hz_huanglong_tennis',
    name: '黄龙体育中心室内网球馆',
    city: '杭州',
    address: '杭州市西湖区曙光路151号',
    latitude: 30.2648,
    longitude: 120.1352
  },
  {
    id: 'hz_binjiang_sports_park',
    name: '滨江体育公园网球场',
    city: '杭州',
    address: '杭州市滨江区江南大道与江虹路交叉口',
    latitude: 30.2085,
    longitude: 120.2118
  },
  {
    id: 'hz_chengbei_sports_park',
    name: '城北体育公园网球中心',
    city: '杭州',
    address: '杭州市拱墅区上塘路与石祥路交叉口',
    latitude: 30.3286,
    longitude: 120.1489
  },
  {
    id: 'hz_greentown_forest_tennis',
    name: '绿城森林网球俱乐部',
    city: '杭州',
    address: '杭州市西湖区之江路与留泗路交叉口',
    latitude: 30.1902,
    longitude: 120.1085
  },
  // 北京
  {
    id: 'bj_national_tennis_center',
    name: '国家网球中心',
    city: '北京',
    address: '北京市朝阳区林萃路2号',
    latitude: 40.0158,
    longitude: 116.3906
  },
  {
    id: 'bj_chaoyang_park_tennis',
    name: '朝阳公园网球中心',
    city: '北京',
    address: '北京市朝阳区农展南路1号朝阳公园内',
    latitude: 39.9425,
    longitude: 116.4789
  },
  // 上海
  {
    id: 'sh_qizhong_tennis',
    name: '久事旗忠网球中心',
    city: '上海',
    address: '上海市闵行区元江路5500号',
    latitude: 31.0389,
    longitude: 121.3612
  },
  {
    id: 'sh_xianxia_tennis',
    name: '仙霞网球中心',
    city: '上海',
    address: '上海市长宁区虹桥路1885号',
    latitude: 31.2058,
    longitude: 121.3906
  },
  {
    id: 'sh_yuanshen_tennis',
    name: '源深体育中心网球场',
    city: '上海',
    address: '上海市浦东新区源深路655号',
    latitude: 31.2389,
    longitude: 121.5406
  },
  {
    id: 'sh_luwan_tennis',
    name: '卢湾体育中心网球场',
    city: '上海',
    address: '上海市黄浦区瞿溪路555号',
    latitude: 31.2058,
    longitude: 121.4789
  },
  // 深圳
  {
    id: 'sz_shenzhen_bay_tennis',
    name: '深圳湾体育中心网球场',
    city: '深圳',
    address: '深圳市南山区滨海大道3001号',
    latitude: 22.5158,
    longitude: 113.9456
  },
  {
    id: 'sz_xiangmi_tennis',
    name: '香蜜体育中心网球场',
    city: '深圳',
    address: '深圳市福田区香蜜湖路与红荔路交叉口',
    latitude: 22.5489,
    longitude: 114.0389
  },
  {
    id: 'sz_lianhua_tennis',
    name: '莲花体育中心网球场',
    city: '深圳',
    address: '深圳市福田区红荔路6030号',
    latitude: 22.5558,
    longitude: 114.0612
  },
  // 广州
  {
    id: 'gz_tianhe_tennis_school',
    name: '天河体育中心网球学校',
    city: '广州',
    address: '广州市天河区天河路299号',
    latitude: 23.1389,
    longitude: 113.3289
  },
  {
    id: 'gz_guangdong_olympic_tennis',
    name: '广东奥体网球中心',
    city: '广州',
    address: '广州市天河区黄村路广东奥林匹克体育中心',
    latitude: 23.1789,
    longitude: 113.4056
  },
  // 成都
  {
    id: 'cd_chuantou_tennis',
    name: '川投国际网球中心',
    city: '成都',
    address: '成都市武侯区天府大道北段1700号',
    latitude: 30.5789,
    longitude: 104.0612
  },
  {
    id: 'cd_gaoxin_tennis',
    name: '高新网球中心',
    city: '成都',
    address: '成都市高新区天府二街与益州大道交叉口',
    latitude: 30.5489,
    longitude: 104.0689
  },
  // 武汉
  {
    id: 'wh_guanggu_tennis',
    name: '光谷国际网球中心',
    city: '武汉',
    address: '武汉市东湖新技术开发区高新大道与光谷三路交叉口',
    latitude: 30.4789,
    longitude: 114.4612
  },
  {
    id: 'wh_hankou_tennis',
    name: '汉口江滩网球场',
    city: '武汉',
    address: '武汉市江岸区沿江大道汉口江滩公园内',
    latitude: 30.5989,
    longitude: 114.2989
  }
]

// Haversine 球面距离公式，返回四舍五入整数米
export function calculateDistanceMeters(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (Number(deg) * Math.PI) / 180
  const R = 6371000 // 地球半径（米）
  const dLat = toRad(lat2) - toRad(lat1)
  const dLng = toRad(lng2) - toRad(lng1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(R * c)
}

// 根据坐标推断最近城市，超出阈值返回“当前位置”
export function resolveNearestCity(latitude, longitude, maxDistanceMeters = 80000) {
  const lat = Number(latitude)
  const lng = Number(longitude)
  if (!isFinite(lat) || !isFinite(lng)) return '当前位置'

  let nearest = null
  let nearestDistance = Infinity
  CITY_CENTERS.forEach((city) => {
    const d = calculateDistanceMeters(lat, lng, city.latitude, city.longitude)
    if (d < nearestDistance) {
      nearestDistance = d
      nearest = city
    }
  })

  if (nearest && nearestDistance <= Number(maxDistanceMeters)) {
    return nearest.name
  }
  return '当前位置'
}

// 根据关键词解析城市，命中返回城市对象，否则返回 null
export function resolveCityByKeyword(keyword) {
  const kw = String(keyword || '').trim()
  if (!kw) return null

  for (let i = 0; i < CITY_CENTERS.length; i++) {
    const city = CITY_CENTERS[i]
    const name = city.name
    const nameWithSuffix = name + '市'
    if (kw.includes(name) || kw.includes(nameWithSuffix)) {
      return { name: city.name, latitude: city.latitude, longitude: city.longitude }
    }
  }
  return null
}

// 距离格式化
export function formatDistance(meters) {
  const m = Number(meters || 0)
  if (m < 1000) return Math.round(m) + 'm'
  if (m < 100000) return (m / 1000).toFixed(1) + 'km'
  return Math.round(m / 1000) + 'km'
}

// 获取用户定位，带 4000ms 超时保护
export function getUserLocation() {
  return new Promise((resolve) => {
    let settled = false
    const fallback = () => ({
      latitude: DEFAULT_COORDS.latitude,
      longitude: DEFAULT_COORDS.longitude,
      isFallback: true,
      message: '未获取实时定位，展示默认城市附近网球场'
    })

    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      resolve(fallback())
    }, 4000)

    const done = (result) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(result)
    }

    try {
      if (typeof uni === 'undefined' || typeof uni.getLocation !== 'function') {
        done(fallback())
        return
      }
      uni.getLocation({
        type: 'gcj02',
        isHighAccuracy: true,
        success: (res) => {
          const lat = Number(res && res.latitude)
          const lng = Number(res && res.longitude)
          if (!isFinite(lat) || !isFinite(lng)) {
            done(fallback())
            return
          }
          done({
            latitude: lat,
            longitude: lng,
            isFallback: false,
            message: '已定位当前位置，抓取周边网球场'
          })
        },
        fail: () => done(fallback())
      })
    } catch (e) {
      done(fallback())
    }
  })
}

// 通过 Overpass 接口抓取周边网球场 POI
function fetchOnlineTennisPois({ latitude, longitude, radiusMeters = 12000 }) {
  return new Promise((resolve) => {
    try {
      if (typeof uni === 'undefined' || typeof uni.request !== 'function') {
        resolve([])
        return
      }
      const radius = Math.max(1, Math.round(Number(radiusMeters) || 12000))
      const lat = Number(latitude)
      const lng = Number(longitude)
      const query =
        '[out:json][timeout:3];(' +
        `nwr["sport"="tennis"]["name"](around:${radius},${lat},${lng});` +
        `nwr["name"~"网球"](around:${radius},${lat},${lng});` +
        ');out center 20;'

      uni.request({
        url: 'https://overpass-api.de/api/interpreter',
        method: 'POST',
        timeout: 3200,
        header: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        data: 'data=' + encodeURIComponent(query),
        success: (res) => {
          try {
            const body = res && res.data
            const parsed = typeof body === 'string' ? JSON.parse(body) : body
            const elements = (parsed && parsed.elements) || []
            const list = []
            elements.forEach((el) => {
              if (!el) return
              const tags = el.tags || {}
              const name = tags.name || tags['name:zh'] || ''
              if (!name) return
              const center = el.center || {}
              const elLat = Number(el.lat != null ? el.lat : center.lat)
              const elLng = Number(el.lon != null ? el.lon : center.lon)
              if (!isFinite(elLat) || !isFinite(elLng)) return
              const address =
                tags['addr:full'] ||
                [tags['addr:city'], tags['addr:district'], tags['addr:street']]
                  .filter(Boolean)
                  .join('') ||
                ''
              list.push({
                id: 'osm_' + (el.type || 'node') + '_' + el.id,
                name,
                address,
                latitude: elLat,
                longitude: elLng,
                source: 'online'
              })
            })
            resolve(list)
          } catch (e) {
            resolve([])
          }
        },
        fail: () => resolve([])
      })
    } catch (e) {
      resolve([])
    }
  })
}

// 按位置与关键词查询网球场，返回完整结果对象
export async function queryVenuesByLocation({
  latitude = DEFAULT_COORDS.latitude,
  longitude = DEFAULT_COORDS.longitude,
  keyword = '',
  radiusMeters = 20000
} = {}) {
  const rawKw = String(keyword || '').trim()
  const radius = Math.max(1000, Number(radiusMeters) || 20000)

  let queryLat = Number(latitude)
  let queryLng = Number(longitude)
  let city = ''
  let effectiveKw = rawKw

  const matchedCity = resolveCityByKeyword(rawKw)
  if (matchedCity) {
    queryLat = matchedCity.latitude
    queryLng = matchedCity.longitude
    city = matchedCity.name
    const nameWithSuffix = matchedCity.name + '市'
    const stripped = rawKw.replace(nameWithSuffix, '').replace(matchedCity.name, '').trim()
    if (rawKw === matchedCity.name || rawKw === nameWithSuffix) {
      effectiveKw = ''
    } else {
      effectiveKw = stripped
    }
  } else {
    city = resolveNearestCity(queryLat, queryLng)
    effectiveKw = rawKw
  }

  let online = []
  try {
    online = await fetchOnlineTennisPois({
      latitude: queryLat,
      longitude: queryLng,
      radiusMeters: radius
    })
  } catch (e) {
    online = []
  }

  const builtin = BUILTIN_TENNIS_VENUES.map((v) => ({ ...v, source: 'builtin' }))

  // 按名称去重合并（在线优先）
  const seen = new Set()
  const merged = []
  const pushUnique = (item) => {
    const key = String(item.name || '').trim().toLowerCase()
    if (!key || seen.has(key)) return
    seen.add(key)
    merged.push(item)
  }
  online.forEach(pushUnique)
  builtin.forEach(pushUnique)

  // 计算距离
  const withDistance = merged.map((item) => {
    const distanceMeters = calculateDistanceMeters(
      queryLat,
      queryLng,
      item.latitude,
      item.longitude
    )
    return {
      ...item,
      distanceMeters,
      distanceText: formatDistance(distanceMeters)
    }
  })

  // 严格按半径过滤
  const nearby = withDistance.filter((item) => item.distanceMeters <= radius)
  const totalNearbyCount = nearby.length

  // 关键词过滤
  const genericKeywords = ['网球场', '网球', '附近网球场', '附近全部']
  const isGeneric = !effectiveKw || genericKeywords.indexOf(effectiveKw) >= 0
  const filtered = isGeneric
    ? nearby
    : nearby.filter((item) => {
        const target = effectiveKw.toLowerCase()
        return (
          String(item.name || '').toLowerCase().includes(target) ||
          String(item.address || '').toLowerCase().includes(target) ||
          String(item.city || '').toLowerCase().includes(target)
        )
      })

  // 按距离升序，返回前 16 条
  filtered.sort((a, b) => a.distanceMeters - b.distanceMeters)
  const venues = filtered.slice(0, 16)

  return {
    venues,
    center: { latitude: queryLat, longitude: queryLng },
    city,
    radiusMeters: radius,
    keyword: rawKw,
    totalNearbyCount
  }
}

// 向后兼容：仅返回场馆列表
export async function searchTennisVenues(options = {}) {
  const result = await queryVenuesByLocation(options)
  return result.venues
}
