import { useEffect, useRef } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useI18n } from '@/i18n/context'
import type { MessageKey } from '@/i18n/messages'
import { resolveRef, type GameCatalog } from '@/lib/game/catalog'
import type { GameDirectory } from '@/lib/game/directory'
import {
  removeRefAt,
  replaceRef,
  serializeTreasureList,
  withAmount,
  type TreasureToken,
} from '@/lib/game/item-code'
import { MOD_SLOTS, type SlotId } from '@/mod/slots'

const SLOT_LABEL: Record<SlotId, MessageKey> = {
  supply: 'editor.supply',
  store: 'editor.store',
}

const SLOT_HINT: Record<SlotId, MessageKey> = {
  supply: 'editor.supplyHint',
  store: 'editor.storeHint',
}

interface ModEditorProps {
  readonly catalog: GameCatalog
  readonly directory: GameDirectory
  readonly activeSlot: SlotId
  readonly content: Record<SlotId, readonly TreasureToken[]>
  readonly onSelectSlot: (slot: SlotId) => void
  readonly onTokensChange: (slot: SlotId, tokens: readonly TreasureToken[]) => void
}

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

function countRefs(tokens: readonly TreasureToken[]): number {
  return tokens.filter((token) => token.kind === 'ref').length
}

export function ModEditor({
  catalog,
  directory,
  activeSlot,
  content,
  onSelectSlot,
  onTokensChange,
}: ModEditorProps) {
  const { t } = useI18n()

  const slot = MOD_SLOTS.find((entry) => entry.id === activeSlot) ?? MOD_SLOTS[0]
  const tokens = content[activeSlot]
  const entries = tokens
    .map((token, index) => (token.kind === 'ref' ? { token, index } : null))
    .filter(
      (entry): entry is { token: TreasureToken & { kind: 'ref' }; index: number } => entry !== null,
    )

  const listRef = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const node = listRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [entries.length, activeSlot])

  if (!slot) return null

  const dirty = serializeTreasureList(tokens) !== serializeTreasureList(slot.initial)

  return (
    <section className="flex min-h-0 w-full flex-[2] flex-col border-t border-border/60 bg-muted/20 md:w-[26rem] md:flex-none md:border-t-0 md:border-l">
      <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border/60 p-2">
        {MOD_SLOTS.map((entry) => (
          <Button
            key={entry.id}
            size="sm"
            variant={entry.id === activeSlot ? 'secondary' : 'ghost'}
            onClick={() => onSelectSlot(entry.id)}
          >
            {t(SLOT_LABEL[entry.id])}
            <Badge variant="outline" className="ml-1">
              {countRefs(content[entry.id])}
            </Badge>
          </Button>
        ))}
      </div>

      <div className="flex shrink-0 items-start justify-between gap-2 px-3 py-2">
        <p className="text-xs text-muted-foreground">{t(SLOT_HINT[slot.id])}</p>
        {dirty ? (
          <Button
            size="xs"
            variant="ghost"
            onClick={() => onTokensChange(activeSlot, slot.initial)}
          >
            {t('editor.reset')}
          </Button>
        ) : null}
      </div>

      <ul ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {entries.length === 0 ? (
          <li className="mx-1 mt-2 rounded-lg border border-dashed border-border px-3 py-8 text-center text-xs text-muted-foreground">
            {t('editor.empty')}
          </li>
        ) : null}

        {entries.map(({ token, index }) => {
          const { ref } = token
          const resolved = resolveRef(ref, catalog, slot.namespace)
          const item = resolved.item
          const url =
            item?.imageUrl ?? (item?.imageName ? directory.imageUrl(item.imageName) : null)
          const bad = ref.issue !== null || !resolved.exists

          return (
            <li
              key={index}
              className="group flex items-center gap-2 rounded-lg px-1.5 py-1.5 hover:bg-card"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded bg-background ring-1 ring-border/60">
                {url ? (
                  <img
                    src={url}
                    alt=""
                    loading="lazy"
                    className="max-h-7 max-w-7 object-contain"
                    style={{ imageRendering: 'pixelated' }}
                  />
                ) : null}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-foreground">{resolved.label}</p>
                <p
                  className={`truncate font-mono text-[11px] ${bad ? 'text-destructive' : 'text-muted-foreground'}`}
                >
                  {ref.issue ?? (resolved.exists ? ref.raw : (resolved.reason ?? ref.raw))}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <AmountInput
                  label={t('editor.min')}
                  value={ref.min}
                  onCommit={(value) =>
                    onTokensChange(
                      activeSlot,
                      replaceRef(
                        tokens,
                        index,
                        withAmount(ref, value, Math.max(value, ref.max ?? value)),
                      ),
                    )
                  }
                />
                <span className="text-xs text-muted-foreground">-</span>
                <AmountInput
                  label={t('editor.max')}
                  value={ref.max}
                  onCommit={(value) =>
                    onTokensChange(
                      activeSlot,
                      replaceRef(
                        tokens,
                        index,
                        withAmount(ref, Math.min(value, ref.min ?? value), value),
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
                onClick={() => onTokensChange(activeSlot, removeRefAt(tokens, index))}
              >
                ×
              </Button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
