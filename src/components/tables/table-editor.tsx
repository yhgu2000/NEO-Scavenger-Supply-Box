import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { resolveRef, type GameCatalog, type TreasureTable } from '@/lib/game/catalog'
import {
  appendRef,
  createItemRef,
  removeRefAt,
  replaceRef,
  withAmount,
  type TreasureToken,
} from '@/lib/game/item-code'

interface TableEditorProps {
  readonly catalog: GameCatalog
  readonly table: TreasureTable
  readonly tokens: readonly TreasureToken[]
  readonly changed: boolean
  readonly onChange: (tokens: readonly TreasureToken[]) => void
  readonly onReset: () => void
}

interface AmountInputProps {
  readonly value: number | null
  readonly onCommit: (value: number) => void
}

function AmountInput({ value, onCommit }: AmountInputProps) {
  return (
    <Input
      type="number"
      min={0}
      max={9999}
      value={value ?? 1}
      aria-label="数量"
      className="h-7 w-14 px-1 text-center font-mono text-xs"
      onChange={(event) => {
        const next = Number(event.target.value)
        if (Number.isFinite(next)) onCommit(next)
      }}
    />
  )
}

export function TableEditor({
  catalog,
  table,
  tokens,
  changed,
  onChange,
  onReset,
}: TableEditorProps) {
  const [findText, setFindText] = useState('')

  const keyword = findText.trim().toLowerCase()
  const candidates =
    keyword === ''
      ? []
      : catalog.items
          .filter(
            (item) =>
              item.name.toLowerCase().includes(keyword) ||
              item.key.includes(keyword) ||
              item.desc.toLowerCase().includes(keyword),
          )
          .slice(0, 8)

  const entries = tokens
    .map((token, index) => (token.kind === 'ref' ? { token, index } : null))
    .filter((entry): entry is { token: TreasureToken & { kind: 'ref' }; index: number } => entry !== null)

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 p-6">
      <header className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-base font-medium text-foreground">{table.name}</h2>
            <Badge variant="outline">#{table.id}</Badge>
            {changed ? <Badge variant="secondary">已修改</Badge> : null}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {entries.length} 项 · 这张表决定某类容器或地点里会掉出什么。
            {table.nested ? ' 它本身还会被别的表引用。' : ''}
          </p>
        </div>
        {changed ? (
          <Button size="sm" variant="ghost" onClick={onReset}>
            还原
          </Button>
        ) : null}
      </header>

      <div className="flex flex-col gap-2 rounded-xl bg-muted/40 p-3">
        <Input
          value={findText}
          placeholder="搜物品名，点一下加进这张表"
          aria-label="搜索要添加的物品"
          onChange={(event) => setFindText(event.target.value)}
        />
        {keyword !== '' && candidates.length === 0 ? (
          <p className="px-1 text-xs text-muted-foreground">没找到这个物品。</p>
        ) : null}
        {candidates.length > 0 ? (
          <div className="flex flex-col">
            {candidates.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  onChange(
                    appendRef(
                      tokens,
                      createItemRef({
                        namespace: null,
                        groupId: item.groupId,
                        subgroupId: item.subgroupId,
                        min: 1,
                        max: 1,
                      }),
                    ),
                  )
                  setFindText('')
                }}
                className="flex items-center gap-2 rounded-md px-1.5 py-1 text-left text-sm hover:bg-background"
              >
                <span className="w-12 shrink-0 font-mono text-xs text-muted-foreground">
                  {item.key}
                </span>
                <span className="truncate">{item.name}</span>
                <span className="ml-auto shrink-0 text-xs text-muted-foreground">添加</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {entries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          这张表是空的，上面搜个物品加进来。
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border/60">
          {entries.map(({ token, index }, order) => {
            const { ref } = token
            const resolved = resolveRef(ref, catalog.itemByKey, catalog.tableById)
            const bad = ref.issue !== null || !resolved.exists

            return (
              <li key={index} className="flex items-center gap-2 py-2">
                <span className="w-6 shrink-0 text-right font-mono text-xs text-muted-foreground">
                  {order + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm text-foreground">{resolved.label}</span>
                    {resolved.kind === 'table' ? (
                      <Badge variant="outline" className="shrink-0">
                        嵌套表
                      </Badge>
                    ) : null}
                  </div>
                  <p
                    className={`truncate text-xs ${bad ? 'text-destructive' : 'text-muted-foreground'}`}
                  >
                    {ref.issue ?? (resolved.exists ? ref.raw : (resolved.reason ?? ref.raw))}
                  </p>
                </div>

                <AmountInput
                  value={ref.min}
                  onCommit={(value) => {
                    onChange(replaceRef(tokens, index, withAmount(ref, value, Math.max(value, ref.max ?? value))))
                  }}
                />
                <span className="text-xs text-muted-foreground">-</span>
                <AmountInput
                  value={ref.max}
                  onCommit={(value) => {
                    onChange(replaceRef(tokens, index, withAmount(ref, Math.min(value, ref.min ?? value), value)))
                  }}
                />

                <Button
                  size="icon-xs"
                  variant="ghost"
                  aria-label="删除这一项"
                  onClick={() => onChange(removeRefAt(tokens, index))}
                >
                  ×
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
