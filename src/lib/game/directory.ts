/**
 * 浏览器里的"游戏目录"。
 *
 * 没有真实路径可用——`<input webkitdirectory>` 只给 FileList，每个 File 上带
 * 一个 webkitRelativePath（形如 "NEO Scavenger/data/itemtypes.xml"）。这里把它
 * 转成按路径取文件的索引，上层就当普通文件系统用。
 *
 * 两种选法都要能工作：选游戏根目录（相对路径是 "data/..."），或者直接选
 * data 目录（相对路径是 "data/itemtypes.xml"，此时 img 会找不到，校验会拦下来）。
 */

const ITEM_TYPES_PATH = 'data/itemtypes.xml'
const TREASURE_TABLE_PATH = 'data/treasuretable.xml'

export interface GameDirectory {
  readonly name: string
  readonly fileCount: number
  readonly imageCount: number
  has(path: string): boolean
  readText(path: string): Promise<string>
  /** 图片的 object URL，取不到返回 null；内部缓存，dispose 时统一释放 */
  imageUrl(path: string): string | null
  dispose(): void
}

function normalize(path: string): string {
  return path.replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase()
}

export function createGameDirectory(files: FileList): GameDirectory {
  if (files.length === 0) {
    throw new Error('没有选到任何文件，请选择 NEO Scavenger 的游戏根目录')
  }

  const raw = new Map<string, File>()
  const relative = new Map<string, File>()
  let rootName = ''

  for (const file of Array.from(files)) {
    const fullPath = normalize(file.webkitRelativePath || file.name)
    raw.set(fullPath, file)

    const slash = fullPath.indexOf('/')
    if (slash === -1) continue
    if (!rootName) rootName = fullPath.slice(0, slash)
    relative.set(fullPath.slice(slash + 1), file)
  }

  const lookup = (path: string): File | undefined => {
    const needle = normalize(path)
    return relative.get(needle) ?? raw.get(needle)
  }

  const urls = new Map<string, string>()
  let imageCount = 0
  for (const path of relative.keys()) {
    if (path.startsWith('img/')) imageCount += 1
  }

  return {
    name: rootName || '所选目录',
    fileCount: files.length,
    imageCount,
    has: (path) => lookup(path) !== undefined,
    async readText(path) {
      const file = lookup(path)
      if (!file) throw new Error(`目录里找不到 ${path}`)
      return file.text()
    },
    imageUrl(path) {
      const cached = urls.get(path)
      if (cached) return cached
      const file = lookup(`img/${path}`)
      if (!file) return null
      const url = URL.createObjectURL(file)
      urls.set(path, url)
      return url
    },
    dispose() {
      for (const url of urls.values()) URL.revokeObjectURL(url)
      urls.clear()
    },
  }
}

export interface GameStats {
  readonly items: number
  readonly tables: number
  readonly images: number
}

export function checkGameDirectory(directory: GameDirectory): string | null {
  const missing: string[] = []
  if (!directory.has(ITEM_TYPES_PATH)) missing.push(ITEM_TYPES_PATH)
  if (!directory.has(TREASURE_TABLE_PATH)) missing.push(TREASURE_TABLE_PATH)
  if (missing.length === 0) return null

  return `这个目录里没有 ${missing.join(' 和 ')}。请选择 NEO Scavenger 的游戏根目录（里面能看到 data 和 img 两个文件夹的那个）。`
}

export { ITEM_TYPES_PATH, TREASURE_TABLE_PATH }
