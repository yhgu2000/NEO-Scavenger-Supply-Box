/**
 * getmods.php：游戏唯一的模组注册表，同时也是加载顺序。
 *
 * 格式是一行 `nRows=N`，之后每层两条：
 *
 *     nRows=3
 *     &strModName0=mod
 *     &strModURL0=mod
 *     ...
 *
 * 我们对这个文件的约定（依据见 NOTE.md §3.1，都是实测出来的）：
 *   - 第 1 条固定是 `mod` 这个空壳层。把它换成覆盖层（`strModName=0`），
 *     缺表就会卡死在加载画面；
 *   - 末两条固定是本模组：先内容层（`cheat` → `mod/cheat`），
 *     再它自己的覆盖层（`0` → `mod/cheat/0`）——**`0` 必须挂在内容层后面**，
 *     顺序反过来实测加载不出来；
 *   - 玩家装的其它模组原顺序夹在中间，一个都不能丢——尤其 `mod/zh-hans`
 *     这种汉化层，丢了游戏就回英文。
 *
 * 所以导出不是照抄一个模板：把玩家目录里的 getmods.php 读出来，剥掉我们自己的
 * （含旧版 `Mods/Cheating`）和重复项，再按上面的顺序重排。玩家原来的文件不合规
 * （比如覆盖层排在第一条），重排后也一定合规。
 *
 * 这里刻意不去推断「`0` 应该挂在哪一层后面」：别人的层原样保留，我们只保证
 * 自己这两条是 `cheat` → `0`。
 *
 * 这个文件刻意不 import 任何东西，方便直接用 node 跑。
 */

export interface ModLayer {
  /** strModName：命名空间，也是 `cheat:1.1` 这个前缀 */
  readonly name: string
  /** strModURL：相对游戏根目录的路径 */
  readonly url: string
}

export interface ModIdentity {
  /** 打头那个空壳层 */
  readonly container: ModLayer
  /** 覆盖原版同 id 表的层 */
  readonly overlay: ModLayer
  /** 本模组新增内容的层 */
  readonly content: ModLayer
  /** 旧版工具留下的注册，导出时清掉 */
  readonly legacyUrls: readonly string[]
}

export interface GetModsPlan {
  /** 最终写进包的顺序 */
  readonly layers: readonly ModLayer[]
  /** 中间保留下来的其它模组 */
  readonly kept: readonly ModLayer[]
  /** 被剥掉的条目：我们自己的、旧版的、重复的 */
  readonly dropped: readonly ModLayer[]
}

const ROW_PATTERN = /^&?strMod(name|url)(\d+)\s*=\s*(.*)$/i

function normalizeUrl(url: string): string {
  return url
    .trim()
    .replace(/\\/g, '/')
    .replace(/\/{2,}/g, '/')
    .replace(/^\.\//, '')
    .replace(/\/+$/, '')
    .toLowerCase()
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase()
}

/** 容错解析：顺序号乱序、带不带 `&`、多余空白、行尾 CRLF 都能吃 */
export function parseGetMods(text: string): readonly ModLayer[] {
  const names = new Map<number, string>()
  const urls = new Map<number, string>()

  for (const rawLine of text.split(/\r?\n/)) {
    const match = ROW_PATTERN.exec(rawLine.trim())
    if (!match) continue

    const index = Number(match[2])
    if (!Number.isInteger(index) || index < 0) continue

    const value = match[3].trim().replace(/^["']|["']$/g, '')
    if (value === '') continue

    if (match[1].toLowerCase() === 'name') names.set(index, value)
    else urls.set(index, value)
  }

  const layers: ModLayer[] = []
  for (const index of [...names.keys()].sort((left, right) => left - right)) {
    const url = urls.get(index)
    if (url === undefined) continue
    layers.push({ name: names.get(index) ?? '', url })
  }
  return layers
}

function isMine(layer: ModLayer, identity: ModIdentity): boolean {
  const ownUrls = new Set([identity.content.url, identity.overlay.url].map(normalizeUrl))
  if (ownUrls.has(normalizeUrl(layer.url))) return true
  // 命名空间撞车比路径撞车更致命：两个 cheat 层的表会互相覆盖
  return normalizeName(layer.name) === normalizeName(identity.content.name)
}

function isContainer(layer: ModLayer, identity: ModIdentity): boolean {
  return (
    normalizeName(layer.name) === normalizeName(identity.container.name) &&
    normalizeUrl(layer.url) === normalizeUrl(identity.container.url)
  )
}

function isLegacy(layer: ModLayer, identity: ModIdentity): boolean {
  const legacy = new Set(identity.legacyUrls.map(normalizeUrl))
  return legacy.has(normalizeUrl(layer.url))
}

export function planGetMods(
  existing: readonly ModLayer[],
  identity: ModIdentity,
): GetModsPlan {
  const kept: ModLayer[] = []
  const dropped: ModLayer[] = []
  const seen = new Set<string>()

  for (const layer of existing) {
    if (isMine(layer, identity) || isContainer(layer, identity) || isLegacy(layer, identity)) {
      dropped.push(layer)
      continue
    }

    const key = `${normalizeName(layer.name)}\u0000${normalizeUrl(layer.url)}`
    if (seen.has(key)) {
      dropped.push(layer)
      continue
    }

    seen.add(key)
    kept.push(layer)
  }

  return {
    layers: [identity.container, ...kept, identity.content, identity.overlay],
    kept,
    dropped,
  }
}

/** 生成 getmods.php。行尾用 LF：游戏两种都吃，我们自己统一成一种 */
export function serializeGetMods(layers: readonly ModLayer[]): string {
  const lines = [`nRows=${layers.length}`]
  layers.forEach((layer, index) => {
    lines.push(`&strModName${index}=${layer.name}`, `&strModURL${index}=${layer.url}`)
  })
  return `${lines.join('\n')}\n`
}
