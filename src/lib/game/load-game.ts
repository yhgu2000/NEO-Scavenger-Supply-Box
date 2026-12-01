import { MOD_IMAGE_BY_NAME, modItemTypesXml } from '@/mod/content'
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
}

/**
 * 装配层：把用户选的游戏目录 + 内置的模组物品合成一份 catalog。
 */
export async function loadGame(files: FileList): Promise<LoadedGame> {
  const directory = createGameDirectory(files)

  const missing = checkGameDirectory(directory)
  if (missing.length > 0) {
    directory.dispose()
    throw new DataError('missingFiles', missing.join(', '))
  }

  try {
    const [itemText, treasureText] = await Promise.all([
      directory.readText(ITEM_TYPES_PATH),
      directory.readText(TREASURE_TABLE_PATH),
    ])

    const catalog = buildCatalog({
      itemTypesXml: itemText,
      treasureTableXml: treasureText,
      modItemTypesXml: modItemTypesXml(),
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
    }
  } catch (error) {
    directory.dispose()
    throw error
  }
}
