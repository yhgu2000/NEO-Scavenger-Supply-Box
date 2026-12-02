/**
 * 按显示名给一张掉落表的内容排序。
 *
 * **排序单位是「逗号段」，不是单条引用。**
 * `,` 是并列项，`|` 是「这一组里随机取一个」——`A|B,C` 表示「A 或 B」外加 C。
 * 如果按单个引用全局排序，A、B 可能被拆到不同位置，改的就是掉落语义而不是观感了。
 * 所以只在 `,` 处切开，段内（含 `|`）原样不动，排完再把段用 `,` 拼回去。
 *
 * 其它约定：
 *   - 名字跟列表里显示的一致（`refLabel`），缺引用就按 `#id` / `组.子组` 排；
 *   - 同名保持原顺序（Array#sort 稳定），不会把同名的两条换来换去；
 *   - 首尾多出来的分隔符原样保留，别顺手"修"掉玩家手写的东西。
 */

import type { GameCatalog } from './catalog'
import { refLabel } from './catalog'
import type { TreasureToken } from './item-code'

interface Segment {
  readonly tokens: readonly TreasureToken[]
  readonly label: string
}

function splitSegments(
  tokens: readonly TreasureToken[],
  catalog: GameCatalog,
  namespace: string,
): readonly Segment[] {
  const segments: Segment[] = []
  let current: TreasureToken[] = []

  const flush = () => {
    if (current.length === 0) return
    const first = current.find((token) => token.kind === 'ref')
    segments.push({
      tokens: current,
      label: first?.kind === 'ref' ? refLabel(first.ref, catalog, namespace) : '',
    })
    current = []
  }

  for (const token of tokens) {
    if (token.kind === 'separator' && token.separator === ',') {
      flush()
      continue
    }
    current.push(token)
  }
  flush()

  return segments
}

export function sortTreasureTokens(
  tokens: readonly TreasureToken[],
  catalog: GameCatalog,
  namespace: string,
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
  const segments = [...splitSegments(middle, catalog, namespace)].sort((left, right) =>
    left.label.localeCompare(right.label, undefined, { numeric: true, sensitivity: 'base' }),
  )

  const sorted: TreasureToken[] = []
  for (const segment of segments) {
    if (sorted.length > 0) sorted.push({ kind: 'separator', separator: ',' })
    sorted.push(...segment.tokens)
  }

  return [...leading, ...sorted, ...trailing]
}
