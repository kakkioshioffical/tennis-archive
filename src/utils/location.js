// 地理位置与网球场 POI 抓取服务
// 纯 uni API 实现，零 DOM 依赖，兼容微信小程序与 H5

import { getActiveMapProvider } from '../config/map.js'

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
  { name: '武汉', latitude: 30.5389, longitude: 114.38 },
  { name: '贵阳', latitude: 26.5982, longitude: 106.7135 }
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
  },
  // 贵阳
  {
    id: 'gy_angpai_tennis',
    name: '贵阳昂湃网球学练馆',
    city: '贵阳',
    address: '贵阳市云岩区贵阳国贸新印1950',
    latitude: 26.588,
    longitude: 106.7185
  },
  {
    id: 'gy_ct_tennis',
    name: 'CT.Tennis 网球学练馆',
    city: '贵阳',
    address: '贵阳市云岩区宝山北路附近',
    latitude: 26.5965,
    longitude: 106.715
  },
  {
    id: 'gy_aipai_tennis',
    name: '艾派网球馆',
    city: '贵阳',
    address: '贵阳市云岩区东山路附近',
    latitude: 26.6012,
    longitude: 106.726
  },
  {
    id: 'gy_qifan_tennis',
    name: '起凡网球俱乐部',
    city: '贵阳',
    address: '贵阳市观山湖区大关附近',
    latitude: 26.625,
    longitude: 106.7025
  },
  {
    id: 'gy_haite_changtong',
    name: '海特网球长通店',
    city: '贵阳',
    address: '贵阳市观山湖区长岭街道都匀路30号长通集团内',
    latitude: 26.6478,
    longitude: 106.6395
  },
  {
    id: 'gy_saidian_park',
    name: '赛点体育公园',
    city: '贵阳',
    address: '贵阳市观山湖区金朱西路新世界酒店对面',
    latitude: 26.6525,
    longitude: 106.6152
  },
  {
    id: 'gy_saidian_hengda',
    name: '赛点恒大店',
    city: '贵阳',
    address: '贵阳市观山湖区恒大中央公园体育综合馆1楼',
    latitude: 26.641,
    longitude: 106.6328
  },
  {
    id: 'gy_ledongli',
    name: '乐动力',
    city: '贵阳',
    address: '贵阳市观山湖区宾阳大道',
    latitude: 26.6285,
    longitude: 106.6085
  },
  {
    id: 'gy_haite_shuitou',
    name: '海特网球水投店',
    city: '贵阳',
    address: '贵阳市观山湖区宾阳街道石林西路187号',
    latitude: 26.6238,
    longitude: 106.6125
  },
  {
    id: 'gy_cmcc_internal',
    name: '中国移动内部场',
    city: '贵阳',
    address: '贵阳市观山湖区观山西路139号（观山西路地铁站A口步行410米）',
    latitude: 26.6242,
    longitude: 106.6258
  },
  {
    id: 'gy_yunmanbu_huizhan',
    name: '云漫步体育网球（会展城校区）',
    city: '贵阳',
    address: '贵阳市观山湖区长岭北路1号国际会议会展中心6号馆',
    latitude: 26.6456,
    longitude: 106.6472
  },
  {
    id: 'gy_qianwang_club',
    name: '黔网网球俱乐部',
    city: '贵阳',
    address: '贵阳市观山湖区贵阳职业技术学院体育馆2楼',
    latitude: 26.6365,
    longitude: 106.6202
  },
  {
    id: 'gy_huatenghui_aoxing',
    name: '华腾荟（奥兴路店）',
    city: '贵阳',
    address: '贵阳市观山湖区奥兴路2号1楼',
    latitude: 26.6198,
    longitude: 106.6215
  },
  {
    id: 'gy_ft_karst',
    name: 'FT网球学练馆（喀斯特广场店）',
    city: '贵阳',
    address: '贵阳市观山湖区金阳街道喀斯特城市广场C座负一楼B1-A010号（天恩月子中心楼下）',
    latitude: 26.6185,
    longitude: 106.6312
  },
  {
    id: 'gy_ft_jinyuan',
    name: 'FT网球运动馆（世纪金源大饭店店）',
    city: '贵阳',
    address: '贵阳市观山湖区世纪金源大饭店三楼楼顶平台',
    latitude: 26.6138,
    longitude: 106.6265
  },
  {
    id: 'gy_jinyang_hotel',
    name: '金阳大酒店网球场',
    city: '贵阳',
    address: '贵阳市观山湖区金阳北路300号（近市政府）',
    latitude: 26.6492,
    longitude: 106.6298
  },
  {
    id: 'gy_haoxing_ruili',
    name: '昊星睿力上城网球场',
    city: '贵阳',
    address: '贵阳市观山湖区金阳南路睿力上城14栋负一楼网球场',
    latitude: 26.6105,
    longitude: 106.6335
  },
  {
    id: 'gy_now_tennis',
    name: 'Now tennis就现在网球学练馆',
    city: '贵阳',
    address: '贵阳市观山湖区下坝山路53号3号楼',
    latitude: 26.6312,
    longitude: 106.642
  },
  {
    id: 'gy_youth_center',
    name: '贵阳市青少年活动中心网球场',
    city: '贵阳',
    address: '贵阳市观山湖区诚信南路106号',
    latitude: 26.6382,
    longitude: 106.6378
  },
  {
    id: 'gy_huatenghui_lianhe',
    name: '华腾荟贵阳联合广场店',
    city: '贵阳',
    address: '贵阳市观山湖区毕节路58号联合广场4号楼',
    latitude: 26.6275,
    longitude: 106.6362
  },
  {
    id: 'gy_jinrongcheng',
    name: '金融城网球场',
    city: '贵阳',
    address: '贵阳市观山湖区永昌路9号（国际生态会议中心地铁站B口步行250米）',
    latitude: 26.6435,
    longitude: 106.6488
  },
  {
    id: 'gy_tepu_club',
    name: '特普网球俱乐部',
    city: '贵阳',
    address: '贵阳市观山湖区下坝山路75号（贵州大学生创业园4号楼）',
    latitude: 26.6328,
    longitude: 106.6435
  },
  {
    id: 'gy_pianke_tennis',
    name: '贵阳片刻网球学练馆',
    city: '贵阳',
    address: '贵阳市南明区二戈街道富源北路地铁A口直行右转富兴巷200米处',
    latitude: 26.5565,
    longitude: 106.7298
  },
  {
    id: 'gy_yaoyong_zhiwuyuan',
    name: '贵阳药用植物园网球场',
    city: '贵阳',
    address: '贵阳市南明区后巢乡药用植物园',
    latitude: 26.5492,
    longitude: 106.7042
  },
  {
    id: 'gy_weirui_tennis',
    name: '葳蕤网球俱乐部',
    city: '贵阳',
    address: '贵阳市南明区龙洞堡大道S85号',
    latitude: 26.5435,
    longitude: 106.7685
  },
  {
    id: 'gy_yutian_tennis',
    name: '贵州玉田体育运动村军体校',
    city: '贵阳',
    address: '贵阳市南明区朝阳洞路与玉溪路交叉口西南方向270米左右',
    latitude: 26.5542,
    longitude: 106.6952
  },
  {
    id: 'gy_hebin_park',
    name: '贵阳市河滨公园网球场',
    city: '贵阳',
    address: '贵阳市南明区瑞金南路31号',
    latitude: 26.5712,
    longitude: 106.7068
  },
  {
    id: 'gy_shuanglong_fitness',
    name: '贵阳市双龙全民健身中心网球场',
    city: '贵阳',
    address: '贵阳市南明区龙洞堡大道',
    latitude: 26.5468,
    longitude: 106.7852
  },
  {
    id: 'gy_jingdianshidai_tennis',
    name: '贵阳南明区经典时代花园网球场',
    city: '贵阳',
    address: '贵阳市南明区宝山南路199号',
    latitude: 26.5785,
    longitude: 106.7225
  },
  {
    id: 'gy_shuanglong_outdoor',
    name: '贵阳双龙体育公园室外网球场',
    city: '贵阳',
    address: '贵阳市南明区双龙生态体育中心（兴业西路南）',
    latitude: 26.542,
    longitude: 106.798
  },
  {
    id: 'gy_qianlingshan_park',
    name: '黔灵山体育公园网球场',
    city: '贵阳',
    address: '贵阳市云岩区中环路西段黔灵山体育公园室内体育馆',
    latitude: 26.6052,
    longitude: 106.6895
  },
  {
    id: 'gy_zhihuilongcheng_tennis',
    name: '智慧龙城网球场',
    city: '贵阳',
    address: '贵阳市云岩区花果园中山南路40号附近',
    latitude: 26.5728,
    longitude: 106.6925
  },
  {
    id: 'gy_yunmanbu_qianlingshan',
    name: '贵阳云漫步网球（黔灵山校区）',
    city: '贵阳',
    address: '贵阳市云岩区黔春路122号',
    latitude: 26.5978,
    longitude: 106.6938
  },
  {
    id: 'gy_likun_hotel',
    name: '丽昆酒店网球场',
    city: '贵阳',
    address: '贵阳市云岩区四光路与粮校路交叉口正西方向77米左右',
    latitude: 26.6015,
    longitude: 106.7165
  },
  {
    id: 'gy_gmu_yunyan',
    name: '贵州医科大学云岩区校区球场',
    city: '贵阳',
    address: '贵阳市云岩区北京路9号',
    latitude: 26.5935,
    longitude: 106.7178
  },
  {
    id: 'gy_laonian_uni',
    name: '贵州老年大学网球场（不对外）',
    city: '贵阳',
    address: '贵阳市云岩区宅吉路3号',
    latitude: 26.6068,
    longitude: 106.7225
  },
  {
    id: 'gy_liuguangmen',
    name: '贵阳六广门网球场（省体育局）',
    city: '贵阳',
    address: '贵阳市云岩区北京路104号',
    latitude: 26.5922,
    longitude: 106.7112
  },
  {
    id: 'gy_xinglong_tennis',
    name: '兴隆网球',
    city: '贵阳',
    address: '贵阳市花溪区南二环320号新霸王带皮牛肉粉店（南二环店）',
    latitude: 26.5268,
    longitude: 106.6945
  },
  {
    id: 'gy_yunmanbu_tennis',
    name: '云漫步网球（甘平校区）',
    city: '贵阳',
    address: '贵阳市花溪区平桥街道甘平路7号甘平体育公园',
    latitude: 26.5195,
    longitude: 106.6882
  },
  {
    id: 'gy_gzu_east',
    name: '贵州大学东校区网球场',
    city: '贵阳',
    address: '贵阳市花溪区万达路与航天路交叉口西南方向352米左右',
    latitude: 26.4458,
    longitude: 106.6785
  },
  {
    id: 'gy_huaxi_yingbin',
    name: '花溪迎宾馆网球场',
    city: '贵阳',
    address: '贵阳市花溪区花冠路与迎宾路交叉口西北方向328米左右',
    latitude: 26.4325,
    longitude: 106.6845
  },
  {
    id: 'gy_power_xiaohe',
    name: '贵阳供电局职工网球场（小河，不对外）',
    city: '贵阳',
    address: '贵阳市花溪区新业路26号',
    latitude: 26.5152,
    longitude: 106.7015
  },
  {
    id: 'gy_yunmanbu_shuijin',
    name: '贵阳云漫步网球（水锦花都校区）',
    city: '贵阳',
    address: '贵阳市乌当区松溪路18号水锦花都三期体育中心',
    latitude: 26.6352,
    longitude: 106.7525
  },
  {
    id: 'gy_weilaifangzhou',
    name: '未来方舟新坦途体育公园网球场',
    city: '贵阳',
    address: '贵阳市乌当区贵阳新坦途汽车文化广场东南（东二环西）',
    latitude: 26.6185,
    longitude: 106.7488
  },
  {
    id: 'gy_dikuang_gym',
    name: '贵州地矿体育馆',
    city: '贵阳',
    address: '贵阳市乌当区燕山大道1号燕山雅筑1栋1单元负1层5号东南方向120米',
    latitude: 26.6328,
    longitude: 106.7568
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

// 通用 uni.request 封装，返回解析后的 JSON 或 null
function requestJson({ url, method = 'GET', data, header, timeout = 4000 }) {
  return new Promise((resolve) => {
    try {
      if (typeof uni === 'undefined' || typeof uni.request !== 'function') {
        resolve(null)
        return
      }
      uni.request({
        url,
        method,
        data,
        header,
        timeout,
        success: (res) => {
          try {
            const body = res && res.data
            const parsed = typeof body === 'string' ? JSON.parse(body) : body
            resolve(parsed || null)
          } catch (e) {
            resolve(null)
          }
        },
        fail: () => resolve(null)
      })
    } catch (e) {
      resolve(null)
    }
  })
}

function clampRadius(radiusMeters) {
  return Math.min(50000, Math.max(1000, Math.round(Number(radiusMeters) || 20000)))
}

function stripCitySuffix(name) {
  return String(name || '').replace(/市$/, '')
}

// 高德地图：周边网球场 POI
async function fetchAmapTennisPois({
  latitude,
  longitude,
  keyword = '',
  radiusMeters = 20000,
  key = ''
} = {}) {
  if (!key) return []
  const kw = String(keyword || '').trim()
  const isGeneric = !kw || ['网球场', '网球', '附近网球场', '附近全部'].indexOf(kw) >= 0
  const data = {
    key,
    location: Number(longitude) + ',' + Number(latitude),
    keywords: kw || '网球场',
    radius: clampRadius(radiusMeters),
    offset: 20,
    page: 1,
    sortrule: 'distance'
  }
  if (isGeneric) data.types = '080105'

  const parsed = await requestJson({
    url: 'https://restapi.amap.com/v3/place/around',
    method: 'GET',
    data,
    timeout: 4000
  })
  if (!parsed || String(parsed.status) !== '1' || !Array.isArray(parsed.pois)) {
    return []
  }
  const list = []
  parsed.pois.forEach((p) => {
    if (!p || !p.name) return
    const loc = String(p.location || '').split(',')
    const lng = Number(loc[0])
    const lat = Number(loc[1])
    if (!isFinite(lat) || !isFinite(lng)) return
    list.push({
      id: 'amap_' + p.id,
      name: p.name,
      city: stripCitySuffix(p.cityname),
      address: typeof p.address === 'string' ? p.address : p.adname || '',
      latitude: lat,
      longitude: lng,
      source: 'amap'
    })
  })
  return list
}

// 高德地图：逆地理编码获取城市
async function reverseGeocodeAmap(latitude, longitude, key = '') {
  if (!key) return ''
  const parsed = await requestJson({
    url: 'https://restapi.amap.com/v3/geocode/regeo',
    method: 'GET',
    data: {
      key,
      location: Number(longitude) + ',' + Number(latitude)
    },
    timeout: 4000
  })
  if (!parsed || String(parsed.status) !== '1' || !parsed.regeocode) return ''
  const comp = parsed.regeocode.addressComponent || {}
  let city = comp.city
  if (Array.isArray(city)) city = city[0] || ''
  if (!city) city = comp.province || ''
  return stripCitySuffix(city)
}

// 腾讯位置服务：周边网球场 POI
async function fetchTencentTennisPois({
  latitude,
  longitude,
  keyword = '',
  radiusMeters = 20000,
  key = ''
} = {}) {
  if (!key) return []
  const kw = String(keyword || '').trim()
  const radius = clampRadius(radiusMeters)
  const parsed = await requestJson({
    url: 'https://apis.map.qq.com/ws/place/v1/search',
    method: 'GET',
    data: {
      key,
      boundary: 'nearby(' + Number(latitude) + ',' + Number(longitude) + ',' + radius + ',1)',
      keyword: kw || '网球场',
      page_size: 20,
      orderby: '_distance'
    },
    timeout: 4000
  })
  if (!parsed || Number(parsed.status) !== 0 || !Array.isArray(parsed.data)) {
    return []
  }
  const list = []
  parsed.data.forEach((p) => {
    if (!p || !p.title || !p.location) return
    const lat = Number(p.location.lat)
    const lng = Number(p.location.lng)
    if (!isFinite(lat) || !isFinite(lng)) return
    const adInfo = p.ad_info || {}
    list.push({
      id: 'qq_' + p.id,
      name: p.title,
      city: stripCitySuffix(adInfo.city),
      address: p.address || '',
      latitude: lat,
      longitude: lng,
      source: 'tencent'
    })
  })
  return list
}

// 腾讯位置服务：逆地理编码获取城市
async function reverseGeocodeTencent(latitude, longitude, key = '') {
  if (!key) return ''
  const parsed = await requestJson({
    url: 'https://apis.map.qq.com/ws/geocoder/v1/',
    method: 'GET',
    data: {
      key,
      location: Number(latitude) + ',' + Number(longitude)
    },
    timeout: 4000
  })
  if (!parsed || Number(parsed.status) !== 0 || !parsed.result) return ''
  const comp = parsed.result.address_component || {}
  return stripCitySuffix(comp.city)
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
    const gyDistricts = ['观山湖', '南明', '云岩', '花溪', '乌当']
    const isGyDistrict = gyDistricts.some((d) => rawKw.includes(d))
    if (isGyDistrict) {
      queryLat = 26.5982
      queryLng = 106.7135
      city = '贵阳'
    } else {
      city = resolveNearestCity(queryLat, queryLng)
    }
    effectiveKw = rawKw
  }

  const { provider, key } = getActiveMapProvider()
  let online = []
  let usedProvider = 'builtin'

  if (provider === 'amap' && key) {
    const tasks = [
      fetchAmapTennisPois({
        latitude: queryLat,
        longitude: queryLng,
        keyword: effectiveKw,
        radiusMeters: radius,
        key
      })
    ]
    if (!matchedCity) {
      tasks.push(reverseGeocodeAmap(queryLat, queryLng, key))
    }
    const results = await Promise.all(tasks)
    online = results[0] || []
    if (!matchedCity && results[1]) city = results[1]
    if (online.length) usedProvider = 'amap'
  } else if (provider === 'tencent' && key) {
    const tasks = [
      fetchTencentTennisPois({
        latitude: queryLat,
        longitude: queryLng,
        keyword: effectiveKw,
        radiusMeters: radius,
        key
      })
    ]
    if (!matchedCity) {
      tasks.push(reverseGeocodeTencent(queryLat, queryLng, key))
    }
    const results = await Promise.all(tasks)
    online = results[0] || []
    if (!matchedCity && results[1]) city = results[1]
    if (online.length) usedProvider = 'tencent'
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
  const target = String(effectiveKw || '').replace(/\s+/g, '').toLowerCase()
  const filtered = isGeneric
    ? nearby
    : nearby.filter((item) => {
        const name = String(item.name || '').replace(/\s+/g, '').toLowerCase()
        const address = String(item.address || '').replace(/\s+/g, '').toLowerCase()
        const itemCity = String(item.city || '').replace(/\s+/g, '').toLowerCase()
        return name.includes(target) || address.includes(target) || itemCity.includes(target)
      })

  // 按距离升序，返回前 50 条
  filtered.sort((a, b) => a.distanceMeters - b.distanceMeters)
  const venues = filtered.slice(0, 50)

  return {
    venues,
    center: { latitude: queryLat, longitude: queryLng },
    city,
    radiusMeters: radius,
    keyword: rawKw,
    totalNearbyCount,
    provider: usedProvider,
    hasMapKey: provider !== 'none'
  }
}

// 向后兼容：仅返回场馆列表
export async function searchTennisVenues(options = {}) {
  const result = await queryVenuesByLocation(options)
  return result.venues
}
