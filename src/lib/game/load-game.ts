import { MOD_IMAGE_BY_NAME, MOD_NAMESPACE, modItemTypesXml } from '@/mod/content'
import { readInstalledMod } from '@/mod/installed'
import { resolveSettings, type ModSettings } from '@/mod/settings'
import { resolveSlotInitials, resolveVanillaInitials, type SlotInitials } from '@/mod/slots'
import { buildCatalog, type GameCatalog } from './catalog'
import {
  ITEM_TYPES_PATH,
  TREASURE_TABLE_PATH,
  checkGameDirectory,
  createGameDirectory,
  type GameDirectory,
  type GameStats,
} from './directory'
import { DataError } from './errors'

export interface LoadedGame {
  readonly directory: GameDirectory
  readonly catalog: GameCatalog
  readonly stats: GameStats
  /** 四处掉落表的初始内容：装过本模组就读回来，否则走原版兜底 */
  readonly initials: SlotInitials
  /** 纯原版内容，供「重置为原版」用 */
  readonly vanilla: SlotInitials
  readonly settings: ModSettings
  /** 选的目录里已经装着本模组 */
  readonly installed: boolean
}

/**
 * 装配层：把用户选的游戏目录 + 内置的模组物品合成一份 catalog，
 * 再把四处掉落表和参数面板的初始值准备好。
 */
export async function loadGame(files: FileList): Promise<LoadedGame> {
  const directory = createGameDirectory(files)

  const missing = checkGameDirectory(directory)
  if (missing.length > 0) {
    directory.dispose()
    throw new DataError('missingFiles', missing.join(', '))
  }

  try {
    const [itemText, treasureText, installed] = await Promise.all([
      directory.readText(ITEM_TYPES_PATH),
      directory.readText(TREASURE_TABLE_PATH),
      readInstalledMod(directory),
    ])

    const catalog = buildCatalog({
      itemTypesXml: itemText,
      treasureTableXml: treasureText,
      modItemTypesXml: modItemTypesXml(),
      modNamespace: MOD_NAMESPACE,
      resolveModImage: (name) => MOD_IMAGE_BY_NAME.get(name) ?? null,
    })

    return {
      directory,
      catalog,
      stats: {
        items: catalog.items.length,
        tables: catalog.tables.length,
        images: directory.imageCount,
      },
      initials: resolveSlotInitials({ installed, catalog }),
      vanilla: resolveVanillaInitials(catalog),
      settings: resolveSettings(installed),
      installed: installed !== null,
    }
  } catch (error) {
    directory.dispose()
    throw error
  }
}
