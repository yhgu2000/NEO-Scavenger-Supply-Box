import type { MouseEvent } from 'react'
import { Layers } from 'lucide-react'
import { itemHoverDetail, type HoverDetail } from '@/components/items/use-item-hover'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useI18n } from '@/i18n/context'
import { translateIssue, translateMiss } from '@/i18n/translate-ref'
import { resolveRef, tableItems, type GameCatalog } from '@/lib/game/catalog'
import type { GameDirectory } from '@/lib/game/directory'
import {
  removeRefAt,
  replaceRef,
  withAmount,
  type TreasureRef,
  type TreasureToken,
} from '@/lib/game/item-code'

interface AmountInputProps {
  readonly value: number | null
  readonly label: string
  readonly onCommit: (value: number) => void
}

function AmountInput({ value, label, onCommit }: AmountInputProps) {
  return (
    <Input
      type="number"
      min={0}
      max={9999}
      value={value ?? 1}
      aria-label={label}
      className="h-7 w-12 px-1 text-center font-mono text-xs"
      onChange={(event) => {
        const next = Number(event.target.value)
        if (Number.isFinite(next)) onCommit(next)
      }}
    />
  )
}

interface TokenRowProps {
  readonly treasure: TreasureRef
  readonly index: number
  readonly tokens: readonly TreasureToken[]
  /** 这条引用写在哪张表所属的命名空间里 */
  readonly namespace: string
  readonly catalog: GameCatalog
  readonly directory: GameDirectory
  readonly onChange: (tokens: readonly TreasureToken[]) => void
  readonly onHover: (event: MouseEvent<HTMLElement>, detail: HoverDetail) => void
  readonly onHoverEnd: () => void
}

/**
 * 编辑列表里的一行。
 *
 * 缩略图规则：普通物品用自己的图；嵌套掉落表借用表里第一个具体物品的图，
 * 左上角贴一个角标说明这是"组合"；实在翻不到物品才显示纯组合图标。
 */
export function TokenRow({
  treasure,
  index,
  tokens,
  namespace,
  catalog,
  directory,
  onChange,
  onHover,
  onHoverEnd,
}: TokenRowProps) {
  const { t } = useI18n()

  const resolved = resolveRef(treasure, catalog, namespace)
  const item = resolved.item
  const itemUrl = item?.imageUrl ?? (item?.imageName ? directory.imageUrl(item.imageName) : null)

  const tableId = treasure.target.kind === 'table' ? treasure.target.id : null
  const tableItem = tableId ? (tableItems(catalog, tableId, 1)[0] ?? null) : null
  const thumbUrl = tableId
    ? (tableItem?.imageUrl ??
      (tableItem?.imageName ? directory.imageUrl(tableItem.imageName) : null))
    : itemUrl

  const bad = treasure.issue !== null || !resolved.exists
  const title =
    item?.name ??
    resolved.table?.name ??
    (treasure.target.kind === 'table'
      ? `#${treasure.target.id}`
      : treasure.target.kind === 'item'
        ? `${treasure.target.groupId}.${treasure.target.subgroupId}`
        : treasure.target.text)
  const note = treasure.issue
    ? translateIssue(treasure.issue, t)
    : resolved.exists
      ? treasure.raw
      : translateMiss(resolved.miss, t)

  function hoverDetail(): HoverDetail | null {
    if (tableId) {
      return {
        kind: 'table',
        title: resolved.table?.name ?? `#${tableId}`,
        key: `#${tableId}`,
        items: tableItems(catalog, tableId).map((entry) => ({
          name: entry.name,
          url:
            entry.imageUrl ?? (entry.imageName ? directory.imageUrl(entry.imageName) : null),
        })),
        code: treasure.raw,
        imageUrl: null,
      }
    }

    return item ? itemHoverDetail(item, itemUrl) : null
  }

  return (
    <li className="group flex items-center gap-2 rounded-lg px-1.5 py-1.5 hover:bg-card">
      <div
        className={`relative flex size-8 shrink-0 cursor-zoom-in items-center justify-center rounded ${
          tableId && !thumbUrl
            ? 'border border-dashed border-border'
            : 'bg-background ring-1 ring-border/60'
        }`}
        onMouseEnter={(event) => {
          const detail = hoverDetail()
          if (detail) onHover(event, detail)
        }}
        onMouseLeave={onHoverEnd}
      >
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt=""
            loading="lazy"
            className="max-h-7 max-w-7 object-contain"
            style={{ imageRendering: 'pixelated' }}
          />
        ) : tableId ? (
          <Layers className="size-3.5 text-muted-foreground" />
        ) : null}

        {tableId && thumbUrl ? (
          <span
            className="absolute -top-1 -left-1 flex size-3.5 items-center justify-center rounded-sm bg-card ring-1 ring-border"
            title={t('items.table')}
          >
            <Layers className="size-2 text-muted-foreground" />
          </span>
        ) : null}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-foreground">
          {title}
          {tableId ? (
            <span className="ml-1 text-[11px] text-muted-foreground">{t('items.table')}</span>
          ) : null}
        </p>
        <p
          className={`truncate font-mono text-[11px] ${bad ? 'text-destructive' : 'text-muted-foreground'}`}
        >
          {note}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <AmountInput
          label={t('editor.min')}
          value={treasure.min}
          onCommit={(value) =>
            onChange(
              replaceRef(
                tokens,
                index,
                withAmount(treasure, value, Math.max(value, treasure.max ?? value)),
              ),
            )
          }
        />
        <span className="text-xs text-muted-foreground">-</span>
        <AmountInput
          label={t('editor.max')}
          value={treasure.max}
          onCommit={(value) =>
            onChange(
              replaceRef(
                tokens,
                index,
                withAmount(treasure, Math.min(value, treasure.min ?? value), value),
              ),
            )
          }
        />
      </div>

      <Button
        size="icon-xs"
        variant="ghost"
        aria-label={t('editor.remove')}
        className="shrink-0 opacity-0 group-hover:opacity-100"
        onClick={() => onChange(removeRefAt(tokens, index))}
      >
        ×
      </Button>
    </li>
  )
}
