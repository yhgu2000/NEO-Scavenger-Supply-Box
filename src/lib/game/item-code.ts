/**
 * 物品代码（aTreasures 里的一项）的语法。
 *
 * 格式（来自 mod 作者的教程）：
 *
 *   0:10.1x1.0x1-10
 *   │ │    │   └── 数量，最少-最多
 *   │ │    └────── 耐久，1.0 为满
 *   │ └─────────── 主组.子组（itemtypes 的 nGroupID.nSubgroupID）
 *   └───────────── 命名空间，省略表示"本 mod 自己"，0 表示原版
 *
 * 另外两种真实存在的形态：
 *   - 纯数字 `505`：指向**掉落表** id 505（嵌套引用），不是物品；
 *   - 组内随机取一用 `|` 分隔，多个条目用 `,` 分隔，两者都必须原样保留。
 *
 * 解析结果保留原始文本（raw），导出时直接用它，避免把玩家手写的
 * 边界情况（比如 `101.2x1.0x11-10` 这种写反的）悄悄改掉。
 */

export type TreasureSeparator = ',' | '|'

export type TreasureTarget =
  | { readonly kind: 'item'; readonly groupId: string; readonly subgroupId: string }
  | { readonly kind: 'table'; readonly id: string }
  | { readonly kind: 'unknown'; readonly text: string }

/** 语法问题的代码，具体文案交给 UI 层翻译（数据层不存文案） */
export type RefIssue =
  | { readonly code: 'unknownTarget'; readonly text: string }
  | { readonly code: 'emptyNamespace' }
  | { readonly code: 'format' }
  | { readonly code: 'durability' }
  | { readonly code: 'amount' }
  | { readonly code: 'inverted'; readonly min: number; readonly max: number }

export interface TreasureRef {
  /** 原始/规范化后的完整文本，导出时原样使用 */
  readonly raw: string
  /** null 表示没有前缀，即"本 mod 自己" */
  readonly namespace: string | null
  readonly target: TreasureTarget
  readonly durability: string | null
  readonly min: number | null
  readonly max: number | null
  /** null 表示语法合格；引用是否存在由上层另行校验 */
  readonly issue: RefIssue | null
}

export type TreasureToken =
  | { readonly kind: 'ref'; readonly ref: TreasureRef }
  | { readonly kind: 'separator'; readonly separator: TreasureSeparator }

const ITEM_ID = /^(\d+)\.(\d+)$/
const TABLE_ID = /^\d+$/
const DURABILITY = /^\d+(?:\.\d+)?$/
const AMOUNT = /^(\d+)-(\d+)$/

export function parseTreasureRef(raw: string): TreasureRef {
  const text = raw.trim()

  let namespace: string | null = null
  let body = text
  const colon = text.indexOf(':')
  if (colon > 0) {
    namespace = text.slice(0, colon).trim()
    body = text.slice(colon + 1).trim()
  }

  const parts = body.split('x')
  const [idPart = '', durabilityPart, amountPart] = parts

  let target: TreasureTarget
  if (ITEM_ID.test(idPart)) {
    const [, groupId = '', subgroupId = ''] = ITEM_ID.exec(idPart) ?? []
    target = { kind: 'item', groupId, subgroupId }
  } else if (TABLE_ID.test(idPart)) {
    target = { kind: 'table', id: idPart }
  } else {
    target = { kind: 'unknown', text: idPart }
  }

  const durability = durabilityPart && DURABILITY.test(durabilityPart) ? durabilityPart : null
  const amountMatch = amountPart ? AMOUNT.exec(amountPart) : null
  const min = amountMatch?.[1] ? Number(amountMatch[1]) : null
  const max = amountMatch?.[2] ? Number(amountMatch[2]) : null

  const issue = checkRef({ target, namespace, durability, amountPart, min, max, parts })

  return { raw: text, namespace, target, durability, min, max, issue }
}

interface CheckInput {
  readonly target: TreasureTarget
  readonly namespace: string | null
  readonly durability: string | null
  readonly amountPart: string | undefined
  readonly min: number | null
  readonly max: number | null
  readonly parts: readonly string[]
}

function checkRef(input: CheckInput): RefIssue | null {
  const { target, namespace, durability, amountPart, min, max, parts } = input

  if (target.kind === 'unknown') return { code: 'unknownTarget', text: target.text }
  if (namespace === '') return { code: 'emptyNamespace' }

  if (parts.length === 1) return null
  if (parts.length !== 3) return { code: 'format' }

  if (durability === null) return { code: 'durability' }
  if (amountPart === undefined) return { code: 'amount' }
  if (min === null || max === null) return { code: 'amount' }
  if (min > max) return { code: 'inverted', min, max }

  return null
}

/** 按 , 和 | 切分，两种分隔符都保留成独立 token */
export function parseTreasureList(value: string): readonly TreasureToken[] {
  const tokens: TreasureToken[] = []
  let buffer = ''

  const flush = () => {
    const raw = buffer.trim()
    if (raw !== '') tokens.push({ kind: 'ref', ref: parseTreasureRef(raw) })
    buffer = ''
  }

  for (const char of value) {
    if (char === ',' || char === '|') {
      flush()
      tokens.push({ kind: 'separator', separator: char })
    } else {
      buffer += char
    }
  }
  flush()

  return tokens
}

export function serializeTreasureList(tokens: readonly TreasureToken[]): string {
  return tokens
    .map((token) => (token.kind === 'ref' ? token.ref.raw : token.separator))
    .join('')
}

export interface CreateItemRefInput {
  readonly namespace: string | null
  readonly groupId: string
  readonly subgroupId: string
  readonly min: number
  readonly max: number
  readonly durability?: string
}

export function createItemRef(input: CreateItemRefInput): TreasureRef {
  const durability = input.durability ?? '1.0'
  const raw = `${input.namespace ? `${input.namespace}:` : ''}${input.groupId}.${input.subgroupId}x${durability}x${input.min}-${input.max}`
  return parseTreasureRef(raw)
}

/** 把一条 ref 的文本换掉（改数量等），保留结构与命名空间 */
export function withAmount(
  ref: TreasureRef,
  min: number,
  max: number,
): TreasureRef {
  const prefix = ref.namespace ? `${ref.namespace}:` : ''
  const idText =
    ref.target.kind === 'item'
      ? `${ref.target.groupId}.${ref.target.subgroupId}`
      : ref.target.kind === 'table'
        ? ref.target.id
        : ref.raw
  const durability = ref.durability ?? '1.0'
  return parseTreasureRef(`${prefix}${idText}x${durability}x${min}-${max}`)
}

/** 追加一条引用，必要时补一个逗号分隔符 */
export function appendRef(
  tokens: readonly TreasureToken[],
  ref: TreasureRef,
): readonly TreasureToken[] {
  const next: TreasureToken[] = [...tokens]
  const last = next[next.length - 1]
  if (last && last.kind === 'ref') {
    next.push({ kind: 'separator', separator: ',' })
  }
  next.push({ kind: 'ref', ref })
  return next
}

/** 删除一条引用，并清掉因此变得多余的分隔符 */
export function removeRefAt(
  tokens: readonly TreasureToken[],
  index: number,
): readonly TreasureToken[] {
  const kept = tokens.filter((_, position) => position !== index)
  const cleaned: TreasureToken[] = []
  for (const token of kept) {
    if (token.kind === 'separator') {
      const previous = cleaned[cleaned.length - 1]
      if (!previous || previous.kind === 'separator') continue
    }
    cleaned.push(token)
  }
  while (cleaned.length > 0 && cleaned[cleaned.length - 1]?.kind === 'separator') {
    cleaned.pop()
  }
  return cleaned
}

export function replaceRef(
  tokens: readonly TreasureToken[],
  index: number,
  ref: TreasureRef,
): readonly TreasureToken[] {
  return tokens.map((token, position) =>
    position === index ? { kind: 'ref', ref } : token,
  )
}
