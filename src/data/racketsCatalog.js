import { getRacketSvg } from '../utils/icons.js'
import racketsData from './racketsData.json'

export const RACKET_BRANDS = ['全部', 'Wilson', 'Babolat', 'Head', 'Yonex', 'Tecnifibre', 'Dunlop', 'Prince', 'Solinco', 'Volkl', 'ProKennex']

export const WEIGHT_LEVELS = ['全部', '轻量', '中等', '偏重', '重']

export const RACKET_CATALOG = racketsData

export function getRacketByCatalogId(catalogId) {
  if (!catalogId) return null
  const found = RACKET_CATALOG.find((item) => item.id === catalogId)
  return found || null
}

export function searchRacketCatalog({ brand = '全部', weightLevel = '全部', keyword = '' } = {}) {
  const kw = String(keyword || '').trim().toLowerCase()
  return RACKET_CATALOG.filter((item) => {
    if (brand && brand !== '全部' && item.brand !== brand) {
      return false
    }
    if (weightLevel && weightLevel !== '全部' && item.weightLevel !== weightLevel) {
      return false
    }
    if (!kw) return true
    const haystack = [
      item.name,
      item.model,
      item.brand,
      item.year,
      item.stringPattern,
      item.composition,
      item.headSize,
      item.weight,
      item.weightLevel,
      item.headSizeLevel
    ]
      .map((v) => String(v || '').toLowerCase())
      .join(' ')
    return haystack.includes(kw)
  })
}

export function getRacketImage(racket, hd = false) {
  if (!racket) return getRacketSvg('blade')
  if (hd && racket.imageHd) return racket.imageHd
  if (racket.image) return racket.image
  if (racket.catalogId) {
    const catalogItem = getRacketByCatalogId(racket.catalogId)
    if (catalogItem) {
      if (hd && catalogItem.imageHd) return catalogItem.imageHd
      if (catalogItem.image) return catalogItem.image
    }
  }
  return getRacketSvg(racket.theme || 'blade')
}
