/**
 * 内置的 mod 内容。
 *
 * 这个 mod 是作者本人的作品（含补给箱图标），随项目一起分发，
 * 导出时作为完整包的一部分原样写进 zip。
 *
 * 与游戏原版数据的区别：原版 data/*.xml 和 img/*.png 绝不进仓库，
 * 必须由用户选择本地游戏目录实时读取。
 */

import getModsPhp from './files/getmods.php?raw'
import getImagesPhp from './files/getimages.php?raw'
import overlayGetImagesPhp from './files/0/getimages.php?raw'
import overlayTreasureTableXml from './files/0/data/treasuretable.xml?raw'
import itemTypesXml from './files/data/itemtypes.xml?raw'
import chargeProfilesXml from './files/data/chargeprofiles.xml?raw'
import treasureTableXml from './files/data/treasuretable.xml?raw'
import supplyBoxImage from './files/img/ItmSupplyBox.png?inline'
import supplyBoxStoredImage from './files/img/x2_ItmSupplyBox.png?inline'

export interface ModTextFile {
  /** zip 内的路径 */
  readonly path: string
  readonly text: string
}

export interface ModImageFile {
  readonly path: string
  readonly dataUrl: string
}

export const MOD_MANIFEST = {
  getMods: 'getmods.php',
  getImages: 'Mods/Cheating/getimages.php',
  overlayGetImages: 'Mods/Cheating/0/getimages.php',
  overlayTreasureTable: 'Mods/Cheating/0/data/treasuretable.xml',
  itemTypes: 'Mods/Cheating/data/itemtypes.xml',
  chargeProfiles: 'Mods/Cheating/data/chargeprofiles.xml',
  treasureTable: 'Mods/Cheating/data/treasuretable.xml',
} as const

export const MOD_TEXT_FILES: readonly ModTextFile[] = [
  { path: MOD_MANIFEST.getMods, text: getModsPhp },
  { path: MOD_MANIFEST.getImages, text: getImagesPhp },
  { path: MOD_MANIFEST.overlayGetImages, text: overlayGetImagesPhp },
  { path: MOD_MANIFEST.overlayTreasureTable, text: overlayTreasureTableXml },
  { path: MOD_MANIFEST.itemTypes, text: itemTypesXml },
  { path: MOD_MANIFEST.chargeProfiles, text: chargeProfilesXml },
  { path: MOD_MANIFEST.treasureTable, text: treasureTableXml },
]

export const MOD_IMAGES: readonly ModImageFile[] = [
  { path: 'Mods/Cheating/img/ItmSupplyBox.png', dataUrl: supplyBoxImage },
  { path: 'Mods/Cheating/img/x2_ItmSupplyBox.png', dataUrl: supplyBoxStoredImage },
]

export function modItemTypesXml(): string {
  return itemTypesXml
}

export function modTreasureTableXml(): string {
  return treasureTableXml
}

export function modOverlayTreasureTableXml(): string {
  return overlayTreasureTableXml
}

/** mod 自带图片，按文件名索引，供物品网格显示 */
export const MOD_IMAGE_BY_NAME: ReadonlyMap<string, string> = new Map([
  ['ItmSupplyBox.png', supplyBoxImage],
  ['x2_ItmSupplyBox.png', supplyBoxStoredImage],
])
