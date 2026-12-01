import { buildCatalog, type GameCatalog } from './catalog'
import {
  ITEM_TYPES_PATH,
  TREASURE_TABLE_PATH,
  checkGameDirectory,
  createGameDirectory,
  type GameDirectory,
  type GameStats,
} from './directory'

export interface LoadedGame {
  readonly directory: GameDirectory
  readonly catalog: GameCatalog
  readonly stats: GameStats
}

export async function loadGame(files: FileList): Promise<LoadedGame> {
  const directory = createGameDirectory(files)

  const problem = checkGameDirectory(directory)
  if (problem) {
    directory.dispose()
    throw new Error(problem)
  }

  try {
    const [itemText, treasureText] = await Promise.all([
      directory.readText(ITEM_TYPES_PATH),
      directory.readText(TREASURE_TABLE_PATH),
    ])

    const catalog = buildCatalog(itemText, treasureText)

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
