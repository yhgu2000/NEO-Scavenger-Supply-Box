import { useState, type MouseEvent } from 'react'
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

interface HoverState {
  readonly item: ItemType
  readonly left: number
  readonly top: number
}

const HOVER_WIDTH = 264
const HOVER_HEIGHT = 208
const HOVER_GAP = 10
const VIEWPORT_MARGIN = 8

function matches(item: ItemType, keyword: string): boolean {
  return (
    item.name.toLowerCase().includes(keyword) ||
    item.desc.toLowerCase().includes(keyword) ||
    item.key.includes(keyword)
  )
}

export function ItemGrid({ items, directory, onPick }: ItemGridProps) {
  const [query, setQuery] = useState('')
  const [hover, setHover] = useState<HoverState | null>(null)
  const { t } = useI18n()

  const keyword = query.trim().toLowerCase()
  const visible = keyword === '' ? items : items.filter((item) => matches(item, keyword))
  const modCount = items.filter((item) => item.fromMod).length

  function imageUrlOf(item: ItemType): string | null {
    return item.imageUrl ?? (item.imageName ? directory.imageUrl(item.imageName) : null)
  }

  /**
   * 悬停详情用 fixed 定位，坐标在事件里算好——渲染期不读 window。
   * 右侧放不下就翻到左边，上下再夹进视口。
   */
  function showHover(event: MouseEvent<HTMLButtonElement>, item: ItemType) {
    const rect = event.currentTarget.getBoundingClientRect()
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight

    let left = rect.right + HOVER_GAP
    if (left + HOVER_WIDTH > viewportWidth - VIEWPORT_MARGIN) {
      left = rect.left - HOVER_WIDTH - HOVER_GAP
    }
    if (left < VIEWPORT_MARGIN) left = VIEWPORT_MARGIN

    const centered = rect.top + rect.height / 2 - HOVER_HEIGHT / 2
    const top = Math.max(
      VIEWPORT_MARGIN,
      Math.min(centered, viewportHeight - HOVER_HEIGHT - VIEWPORT_MARGIN),
    )

    setHover({ item, left, top })
  }

  const hoverImage = hover ? imageUrlOf(hover.item) : null

  return (
    <section className="relative flex min-h-0 min-w-0 flex-[3] flex-col md:flex-1 md:border-r md:border-border/60">
      {/* 窄屏：贴在顶部；宽屏：悬浮在底部，不占内容流 */}
      <div className="shrink-0 border-b border-border/60 p-2.5 md:pointer-events-none md:absolute md:inset-x-0 md:bottom-0 md:border-0 md:p-3">
        <div className="pointer-events-auto mx-auto w-full max-w-md rounded-xl border border-border/60 bg-background/90 p-2 shadow-sm backdrop-blur">
          <Input
            value={query}
            placeholder={t('items.search')}
            aria-label={t('items.search')}
            onChange={(event) => setQuery(event.target.value)}
          />
          <p className="mt-1.5 px-1 text-[11px] text-muted-foreground">
            {keyword === ''
              ? t('items.countAll', { count: items.length, mod: modCount })
              : t('items.countFiltered', { count: visible.length })}
          </p>
        </div>
      </div>

      <div
        className="min-h-0 flex-1 overflow-y-auto p-3 md:pb-24"
        onScroll={() => setHover(null)}
      >
        {visible.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">{t('items.empty')}</p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-1.5 sm:grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))]">
            {visible.map((item) => {
              const url = imageUrlOf(item)
              return (
                <button
                  key={item.qualifiedKey}
                  type="button"
                  aria-label={`${item.name} — ${item.desc}`}
                  onClick={() => {
                    // 触摸设备上 mouseleave 不一定触发，点完手动收掉浮层
                    setHover(null)
                    onPick(item)
                  }}
                  onMouseEnter={(event) => showHover(event, item)}
                  onMouseLeave={() => setHover(null)}
                  className="group relative flex flex-col items-center gap-1 rounded-lg border border-transparent px-2 py-2.5 text-center transition-colors hover:border-border hover:bg-card active:bg-card"
                >
                  {item.fromMod ? (
                    <Badge variant="secondary" className="absolute top-1 left-1 px-1 text-[10px]">
                      {t('items.mod')}
                    </Badge>
                  ) : null}
                  <div className="flex h-11 w-full items-center justify-center sm:h-12">
                    {url ? (
                      <img
                        src={url}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="max-h-11 max-w-full object-contain transition-transform duration-150 ease-out group-hover:scale-110 sm:max-h-12"
                        style={{ imageRendering: 'pixelated' }}
                      />
                    ) : (
                      <span className="text-[10px] text-muted-foreground">{t('items.noImage')}</span>
                    )}
                  </div>
                  <span className="w-full truncate text-[11px] leading-tight text-foreground sm:text-xs">
                    {item.name}
                  </span>
                  <span className="w-full truncate text-[10px] leading-tight text-muted-foreground sm:text-[11px]">
                    {item.desc || item.key}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {hover ? (
        <div
          className="pointer-events-none fixed z-50 w-64 rounded-xl border border-border bg-card p-3 shadow-xl"
          style={{ left: hover.left, top: hover.top }}
        >
          <div className="flex items-start gap-3">
            {hoverImage ? (
              <img
                src={hoverImage}
                alt=""
                className="size-14 shrink-0 object-contain"
                style={{ imageRendering: 'pixelated' }}
              />
            ) : (
              <div className="size-14 shrink-0 rounded bg-muted/60" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{hover.item.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                {hover.item.qualifiedKey}
              </p>
              {hover.item.fromMod ? (
                <Badge variant="secondary" className="mt-1 px-1 text-[10px]">
                  {t('items.mod')}
                </Badge>
              ) : null}
            </div>
          </div>

          <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
            {hover.item.desc || '—'}
          </p>

          <p className="mt-2 rounded bg-muted/60 px-2 py-1 font-mono text-[11px] text-foreground">
            {hover.item.key}x1.0x1-1
          </p>
        </div>
      ) : null}
    </section>
  )
}
