/**
 * 内置的 mod 内容。
 *
 * 这个 mod 是作者本人的作品（含补给箱图标），随项目一起分发，
 * 导出时作为完整包的一部分原样写进 zip。
 *
 * 与游戏原版数据的区别：原版 data/*.xml 和 img/*.png 绝不进仓库，
 * 必须由用户选择本地游戏目录实时读取。
 */

import type { ModIdentity } from './getmods'
import getImagesPhp from './files/getimages.php?raw'
import overlayGameVarsXml from './files/0/data/gamevars.xml?raw'
import overlayGetImagesPhp from './files/0/getimages.php?raw'
import overlayTreasureTableXml from './files/0/data/treasuretable.xml?raw'
import itemTypesXml from './files/data/itemtypes.xml?raw'
import chargeProfilesXml from './files/data/chargeprofiles.xml?raw'
import treasureTableXml from './files/data/treasuretable.xml?raw'
import supplyBoxImage from './files/img/ItmSupplyBox.png?inline'
import supplyBoxStoredImage from './files/img/x2_ItmSupplyBox.png?inline'
import radioImage from './files/img/ItmCheatRadio.png?inline'
import radioStoredImage from './files/img/x2_ItmCheatRadio.png?inline'

/** mod 的正式名，站点标题和关于面板都用它 */
export const MOD_NAME = 'NEO Scavenger Cheat Mod'

/**
 * mod 在游戏里的目录名，同时也是 aTreasures 里引用的命名空间前缀。
 * 三处必须完全一致：目录名、getmods.php 里的 strModName、引用前缀。
 */
export const MOD_NAMESPACE = 'cheat'

/** 所有模组都放在游戏根目录的这个文件夹下；它自己也是一层（见 getmods.ts） */
export const MOD_ROOT = 'mod'

/** mod 在游戏根目录下的位置 */
export const MOD_FOLDER = `${MOD_ROOT}/${MOD_NAMESPACE}`

/**
 * 本模组在 getmods.php 里的三层身份。
 *
 * `container` 是打头那个空壳层，覆盖层排在第一条会把加载卡死（NOTE.md §3.1）；
 * `content` / `overlay` 固定收尾，**内容层在前、它自己的 `0` 在后**——
 * 顺序反过来实测加载不出来。
 */
export const MOD_IDENTITY: ModIdentity = {
  container: { name: MOD_ROOT, url: MOD_ROOT },
  overlay: { name: '0', url: `${MOD_FOLDER}/0` },
  content: { name: MOD_NAMESPACE, url: MOD_FOLDER },
  legacyUrls: ['Mods/Cheating', 'Mods/Cheating/0'],
}

/** 补给箱那一条 itemtypes 的 id，以及它的原始容量 */
export const SUPPLY_BOX_ITEM_ID = '2'
export const SUPPLY_BOX_DEFAULT_CAPACITY = '4x4'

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
  getImages: `${MOD_FOLDER}/getimages.php`,
  overlayGetImages: `${MOD_FOLDER}/0/getimages.php`,
  overlayGameVars: `${MOD_FOLDER}/0/data/gamevars.xml`,
  overlayTreasureTable: `${MOD_FOLDER}/0/data/treasuretable.xml`,
  /** 只有玩家削弱魔伽怨灵时才生成（见 wraith.ts） */
  overlayConditions: `${MOD_FOLDER}/0/data/conditions.xml`,
  itemTypes: `${MOD_FOLDER}/data/itemtypes.xml`,
  chargeProfiles: `${MOD_FOLDER}/data/chargeprofiles.xml`,
  treasureTable: `${MOD_FOLDER}/data/treasuretable.xml`,
} as const

/**
 * 原样写进 zip 的文本文件。**不含 getmods.php**——那个要按玩家已有的模组重排，
 * 由 `buildModZip` 现场生成（见 getmods.ts）。
 */
export const MOD_TEXT_FILES: readonly ModTextFile[] = [
  { path: MOD_MANIFEST.getImages, text: getImagesPhp },
  { path: MOD_MANIFEST.overlayGetImages, text: overlayGetImagesPhp },
  { path: MOD_MANIFEST.overlayGameVars, text: overlayGameVarsXml },
  { path: MOD_MANIFEST.overlayTreasureTable, text: overlayTreasureTableXml },
  { path: MOD_MANIFEST.itemTypes, text: itemTypesXml },
  { path: MOD_MANIFEST.chargeProfiles, text: chargeProfilesXml },
  { path: MOD_MANIFEST.treasureTable, text: treasureTableXml },
]

export const MOD_IMAGES: readonly ModImageFile[] = [
  { path: `${MOD_FOLDER}/img/ItmSupplyBox.png`, dataUrl: supplyBoxImage },
  { path: `${MOD_FOLDER}/img/x2_ItmSupplyBox.png`, dataUrl: supplyBoxStoredImage },
  { path: `${MOD_FOLDER}/img/ItmCheatRadio.png`, dataUrl: radioImage },
  { path: `${MOD_FOLDER}/img/x2_ItmCheatRadio.png`, dataUrl: radioStoredImage },
]

export function modItemTypesXml(): string {
  return itemTypesXml
}

/** 补给箱那张表就在这个文件里，没有已安装的模组时拿它当兜底 */
export function modOwnTreasureTableXml(): string {
  return treasureTableXml
}

/** mod 自带图片，按文件名索引，供物品网格显示 */
export const MOD_IMAGE_BY_NAME: ReadonlyMap<string, string> = new Map([
  ['ItmSupplyBox.png', supplyBoxImage],
  ['x2_ItmSupplyBox.png', supplyBoxStoredImage],
  ['ItmCheatRadio.png', radioImage],
  ['x2_ItmCheatRadio.png', radioStoredImage],
])
