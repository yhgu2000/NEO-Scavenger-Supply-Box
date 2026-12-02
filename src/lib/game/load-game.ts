import { MOD_IDENTITY, MOD_IMAGE_BY_NAME, MOD_MANIFEST, MOD_NAMESPACE, modItemTypesXml } from '@/mod/content'
import { parseGetMods, planGetMods, type GetModsPlan } from '@/mod/getmods'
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
  /** 导出时要写的 getmods.php：玩家其它模组保留在中间 */
  readonly getMods: GetModsPlan
}

/**
 * 读玩家根目录的 getmods.php。读不到（新装的游戏、文件被别的工具写坏）
 * 就当没有其它模组，只注册我们自己那三层。
 */
async function readGetMods(directory: GameDirectory): Promise<GetModsPlan> {
  let existing: readonly { name: string; url: string }[] = []

  if (directory.has(MOD_MANIFEST.getMods)) {
    try {
      existing = parseGetMods(await directory.readText(MOD_MANIFEST.getMods))
    } catch {
      existing = []
    }
  }

  return planGetMods(existing, MOD_IDENTITY)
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
    const [itemText, treasureText, installed, getMods] = await Promise.all([
      directory.readText(ITEM_TYPES_PATH),
      directory.readText(TREASURE_TABLE_PATH),
      readInstalledMod(directory),
      readGetMods(directory),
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
      getMods,
    }
  } catch (error) {
    directory.dispose()
    throw error
  }
}
