/**
 * 给一张掉落表的内容排序，两种口径：
 *
 *   - `name`：按列表里显示的名字；
 *   - `code`：按**物品代号**（`组.子组`），同类的物品挨在一起 —— 这也是游戏自己的
 *     编号顺序，`10.x` 弹药、`101.x` 食物各成一段。原版引用排在模组引用前面，
 *     嵌套表（`505` 这种）排在所有物品后面。
 *
 * **排序单位是「逗号段」，不是单条引用。**
 * `,` 是并列项，`|` 是「这一组里随机取一个」——`A|B,C` 表示「A 或 B」外加 C。
 * 如果按单个引用全局排序，A、B 可能被拆到不同位置，改的就是掉落语义而不是观感了。
 * 所以只在 `,` 处切开，段内（含 `|`）原样不动，排完再把段用 `,` 拼回去。
 *
 * 其它约定：
 *   - 段的排序依据取段内第一条引用；
 *   - 名字跟列表里显示的一致（`refLabel`），缺引用就按 `#id` / `组.子组`；
 *   - 同名/同代号保持原顺序（Array#sort 稳定）；
 *   - 首尾多出来的分隔符原样保留，别顺手"修"掉玩家手写的东西。
 */

import type { GameCatalog } from './catalog'
import { refLabel } from './catalog'
import type { TreasureRef, TreasureToken } from './item-code'

export type SortMode = 'name' | 'code'

interface Segment {
  readonly tokens: readonly TreasureToken[]
  /** 代号排序用的分段键；按名字排时为空 */
  readonly parts: readonly number[]
  readonly label: string
}

/** 原版（`0`）排前面，模组自己排后面；没写前缀算"本表所属的命名空间" */
function namespaceRank(ref: TreasureRef, contextNamespace: string): number {
  const namespace = ref.namespace ?? contextNamespace
  return namespace === '0' ? 0 : 1
}

/** 代号排序的键：物品 → 嵌套表 → 认不出来的，依次比较 */
function codeParts(ref: TreasureRef, contextNamespace: string): readonly number[] {
  if (ref.target.kind === 'item') {
    return [
      0,
      namespaceRank(ref, contextNamespace),
      Number(ref.target.groupId),
      Number(ref.target.subgroupId),
    ]
  }
  if (ref.target.kind === 'table') return [1, Number(ref.target.id)]
  return [2]
}

function buildSegment(
  tokens: TreasureToken[],
  catalog: GameCatalog,
  namespace: string,
  mode: SortMode,
): Segment {
  const first = tokens.find((token) => token.kind === 'ref')
  if (!first || first.kind !== 'ref') return { tokens, parts: [], label: '' }

  return {
    tokens,
    parts: mode === 'code' ? codeParts(first.ref, namespace) : [],
    label: refLabel(first.ref, catalog, namespace),
  }
}

function splitSegments(
  tokens: readonly TreasureToken[],
  catalog: GameCatalog,
  namespace: string,
  mode: SortMode,
): readonly Segment[] {
  const segments: Segment[] = []
  let current: TreasureToken[] = []

  for (const token of tokens) {
    if (token.kind === 'separator' && token.separator === ',') {
      if (current.length > 0) segments.push(buildSegment(current, catalog, namespace, mode))
      current = []
      continue
    }
    current.push(token)
  }
  if (current.length > 0) segments.push(buildSegment(current, catalog, namespace, mode))

  return segments
}

/** 逐项比数字，全都相等再比名字 */
function compareSegments(left: Segment, right: Segment): number {
  const length = Math.max(left.parts.length, right.parts.length)
  for (let index = 0; index < length; index += 1) {
    const a = left.parts[index] ?? 0
    const b = right.parts[index] ?? 0
    if (a !== b) return a - b
  }
  return left.label.localeCompare(right.label, undefined, { numeric: true, sensitivity: 'base' })
}

export function sortTreasureTokens(
  tokens: readonly TreasureToken[],
  catalog: GameCatalog,
  namespace: string,
  mode: SortMode,
): readonly TreasureToken[] {
  // 首尾的分隔符先摘下来，排完再放回去（`|` 出现在边界上同样是原样保留）
  const leading: TreasureToken[] = []
  const trailing: TreasureToken[] = []
  let head = 0

  for (const token of tokens) {
    if (token.kind !== 'separator') break
    leading.push(token)
    head += 1
  }

  let tail = tokens.length
  for (let index = tokens.length - 1; index >= head; index -= 1) {
    const token = tokens[index]
    if (!token || token.kind !== 'separator') break
    trailing.unshift(token)
    tail = index
  }

  const middle = tokens.slice(head, tail)
  const segments = [...splitSegments(middle, catalog, namespace, mode)].sort(compareSegments)

  const sorted: TreasureToken[] = []
  for (const segment of segments) {
    if (sorted.length > 0) sorted.push({ kind: 'separator', separator: ',' })
    sorted.push(...segment.tokens)
  }

  return [...leading, ...sorted, ...trailing]
}
