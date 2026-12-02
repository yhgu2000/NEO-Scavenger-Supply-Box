import { useEffect, useRef } from 'react'
import { ArrowUpDown } from 'lucide-react'
import { ItemHoverCard } from '@/components/items/item-hover'
import { useItemHover } from '@/components/items/use-item-hover'
import { TokenRow } from '@/components/mod/token-row'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n/context'
import type { MessageKey } from '@/i18n/messages'
import type { GameCatalog } from '@/lib/game/catalog'
import type { GameDirectory } from '@/lib/game/directory'
import { serializeTreasureList, type TreasureToken } from '@/lib/game/item-code'
import { sortTreasureTokens } from '@/lib/game/sort-treasures'
import { SLOT_DEFINITIONS, getSlotDefinition, type SlotId, type SlotInitials } from '@/mod/slots'

const SLOT_LABEL: Record<SlotId, MessageKey> = {
  supply: 'editor.supply',
  spawn: 'editor.spawn',
  junk: 'editor.junk',
  store: 'editor.store',
}

const SLOT_HINT: Record<SlotId, MessageKey> = {
  supply: 'editor.supplyHint',
  spawn: 'editor.spawnHint',
  junk: 'editor.junkHint',
  store: 'editor.storeHint',
}

interface ModEditorProps {
  readonly catalog: GameCatalog
  readonly directory: GameDirectory
  readonly activeSlot: SlotId
  readonly content: Record<SlotId, readonly TreasureToken[]>
  /** 各页签的初始内容，用来判断是否改过、以及「还原」 */
  readonly initials: SlotInitials
  /** 每追加一件物品 +1：只有它变了才把列表滚到新加的那行 */
  readonly appendTick: number
  readonly onSelectSlot: (slot: SlotId) => void
  readonly onTokensChange: (slot: SlotId, tokens: readonly TreasureToken[]) => void
}

export function ModEditor({
  catalog,
  directory,
  activeSlot,
  content,
  initials,
  appendTick,
  onSelectSlot,
  onTokensChange,
}: ModEditorProps) {
  const { t } = useI18n()
  const { hover, showHover, hideHover, scheduleHide, keepHover } = useItemHover()

  const slot = getSlotDefinition(activeSlot)
  const tokens = content[activeSlot]
  const refCount = tokens.filter((token) => token.kind === 'ref').length
  const entries = tokens
    .map((token, index) => (token.kind === 'ref' ? { token, index } : null))
    .filter(
      (entry): entry is { token: TreasureToken & { kind: 'ref' }; index: number } => entry !== null,
    )

  const listRef = useRef<HTMLUListElement>(null)

  /**
   * 追加才滚到末尾。
   *
   * 这里不能按「条数变了」判断：删除也会让条数变，那样每删一条列表就窜到最后，
   * 视线全丢。所以由外面在点物品时 +1，只有这个信号变了才滚。
   */
  useEffect(() => {
    const node = listRef.current
    if (node && appendTick > 0) node.scrollTop = node.scrollHeight
  }, [appendTick])

  /** 换页签各看各的，从顶部开始 */
  useEffect(() => {
    const node = listRef.current
    if (node) node.scrollTop = 0
  }, [activeSlot])

  const dirty = serializeTreasureList(tokens) !== serializeTreasureList(initials[activeSlot])

  return (
    <section className="flex min-h-0 w-[26rem] flex-none flex-col border-l border-border/60 bg-muted/20">
      <div className="grid shrink-0 grid-cols-4 gap-1 border-b border-border/60 p-2">
        {SLOT_DEFINITIONS.map((entry) => (
          <Button
            key={entry.id}
            size="xs"
            variant={entry.id === activeSlot ? 'secondary' : 'ghost'}
            className="min-w-0"
            onClick={() => {
              hideHover()
              onSelectSlot(entry.id)
            }}
          >
            <span className="truncate">{t(SLOT_LABEL[entry.id])}</span>
          </Button>
        ))}
      </div>

      <div className="flex shrink-0 items-start justify-between gap-2 px-3 py-2">
        <p className="text-xs text-muted-foreground">
          {t(SLOT_HINT[slot.id])}
          <span className="ml-1">· {t('editor.count', { count: refCount })}</span>
        </p>
        <div className="flex shrink-0 items-center gap-1">
          {dirty ? (
            <Button
              size="xs"
              variant="ghost"
              onClick={() => onTokensChange(activeSlot, initials[activeSlot])}
            >
              {t('editor.reset')}
            </Button>
          ) : null}
          <Button
            size="xs"
            variant="ghost"
            disabled={refCount < 2}
            title={t('editor.sortHint')}
            aria-label={t('editor.sortHint')}
            onClick={() => {
              hideHover()
              onTokensChange(activeSlot, sortTreasureTokens(tokens, catalog, slot.namespace))
            }}
          >
            <ArrowUpDown />
            {t('editor.sort')}
          </Button>
        </div>
      </div>

      <ul ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-2 pb-3" onScroll={hideHover}>
        {entries.length === 0 ? (
          <li className="mx-1 mt-2 rounded-lg border border-dashed border-border px-3 py-8 text-center text-xs text-muted-foreground">
            {t('editor.empty')}
          </li>
        ) : null}

        {entries.map(({ token, index }) => (
          <TokenRow
            key={index}
            treasure={token.ref}
            index={index}
            tokens={tokens}
            namespace={slot.namespace}
            catalog={catalog}
            directory={directory}
            onChange={(next) => onTokensChange(activeSlot, next)}
            onHover={showHover}
            onHoverEnd={scheduleHide}
          />
        ))}
      </ul>

      {hover ? (
        <ItemHoverCard
          key={hover.detail.code}
          hover={hover}
          onHoverStart={keepHover}
          onHoverEnd={scheduleHide}
        />
      ) : null}
    </section>
  )
}
