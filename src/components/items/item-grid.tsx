import { useState } from 'react'
import { ItemHoverCard } from '@/components/items/item-hover'
import { itemHoverDetail, useItemHover } from '@/components/items/use-item-hover'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { useI18n } from '@/i18n/context'
import type { ItemType } from '@/lib/game/catalog'
import type { GameDirectory } from '@/lib/game/directory'

interface ItemGridProps {
  readonly items: readonly ItemType[]
  readonly directory: GameDirectory
  readonly onPick: (item: ItemType) => void
}

function matches(item: ItemType, keyword: string): boolean {
  return (
    item.name.toLowerCase().includes(keyword) ||
    item.desc.toLowerCase().includes(keyword) ||
    item.key.includes(keyword)
  )
}

export function ItemGrid({ items, directory, onPick }: ItemGridProps) {
  const [query, setQuery] = useState('')
  const { hover, showHover, hideHover } = useItemHover()
  const { t } = useI18n()

  const keyword = query.trim().toLowerCase()
  const visible = keyword === '' ? items : items.filter((item) => matches(item, keyword))
  const modCount = items.filter((item) => item.fromMod).length

  function imageUrlOf(item: ItemType): string | null {
    return item.imageUrl ?? (item.imageName ? directory.imageUrl(item.imageName) : null)
  }

  return (
    <section className="relative flex min-h-0 min-w-0 flex-1 flex-col border-r border-border/60">
      {/* 搜索框悬浮在底部。z-20 是必需的：网格里的卡片都是 relative，
          不提升层级就会被图标盖住。背景用实色，避免底下的图标透上来。 */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-3">
        <div className="pointer-events-auto mx-auto w-full max-w-md rounded-xl border border-border bg-card p-2 shadow-lg">
          <Input
            value={query}
            placeholder={t('items.search')}
            aria-label={t('items.search')}
            className="bg-background/60"
            onChange={(event) => setQuery(event.target.value)}
          />
          <p className="mt-1.5 px-1 text-[11px] text-muted-foreground">
            {keyword === ''
              ? t('items.countAll', { count: items.length, mod: modCount })
              : t('items.countFiltered', { count: visible.length })}
          </p>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3 pb-24" onScroll={hideHover}>
        {visible.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">{t('items.empty')}</p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-1.5">
            {visible.map((item) => {
              const url = imageUrlOf(item)
              return (
                <button
                  key={item.qualifiedKey}
                  type="button"
                  aria-label={`${item.name} — ${item.desc}`}
                  onClick={() => {
                    hideHover()
                    onPick(item)
                  }}
                  onMouseEnter={(event) => showHover(event, itemHoverDetail(item, url))}
                  onMouseLeave={hideHover}
                  className="group relative flex flex-col items-center gap-1 rounded-lg border border-transparent px-2 py-2.5 text-center transition-colors hover:border-border hover:bg-card active:bg-card"
                >
                  {item.fromMod ? (
                    <Badge variant="secondary" className="absolute top-1 left-1 px-1 text-[10px]">
                      {t('items.mod')}
                    </Badge>
                  ) : null}
                  <div className="flex h-12 w-full items-center justify-center">
                    {url ? (
                      <img
                        src={url}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="max-h-12 max-w-full object-contain transition-transform duration-150 ease-out group-hover:scale-110"
                        style={{ imageRendering: 'pixelated' }}
                      />
                    ) : (
                      <span className="text-[10px] text-muted-foreground">{t('items.noImage')}</span>
                    )}
                  </div>
                  <span className="w-full truncate text-xs leading-tight text-foreground">
                    {item.name}
                  </span>
                  <span className="w-full truncate text-[11px] leading-tight text-muted-foreground">
                    {item.desc || item.key}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {hover ? <ItemHoverCard hover={hover} /> : null}
    </section>
  )
}
