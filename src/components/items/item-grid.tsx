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

interface ImageSize {
  readonly w: number
  readonly h: number
}

const HOVER_WIDTH = 264
const HOVER_HEIGHT = 300
const HOVER_GAP = 10
const VIEWPORT_MARGIN = 8

/** 悬停大图：按原图比例放大，最长边不超过这个像素数 */
const HOVER_IMAGE_MAX = 168
const HOVER_IMAGE_SCALE = 3

function matches(item: ItemType, keyword: string): boolean {
  return (
    item.name.toLowerCase().includes(keyword) ||
    item.desc.toLowerCase().includes(keyword) ||
    item.key.includes(keyword)
  )
}

/**
 * 游戏图标尺寸不统一（40×40 的也有、更大的也有），
 * 所以不塞进固定方块，而是按原始像素等比放大，只夹一个上限。
 * 放大时用 pixelated 保持像素边缘锐利，缩小则交给浏览器平滑处理。
 */
function hoverImageStyle(size: ImageSize | null) {
  if (!size || size.w <= 0 || size.h <= 0) {
    return { width: 96, height: 96, imageRendering: 'pixelated' as const }
  }

  const longest = Math.max(size.w, size.h)
  const scale = Math.max(0.4, Math.min(HOVER_IMAGE_SCALE, HOVER_IMAGE_MAX / longest))

  return {
    width: Math.round(size.w * scale),
    height: Math.round(size.h * scale),
    imageRendering: scale >= 1 ? ('pixelated' as const) : ('auto' as const),
  }
}

export function ItemGrid({ items, directory, onPick }: ItemGridProps) {
  const [query, setQuery] = useState('')
  const [hover, setHover] = useState<HoverState | null>(null)
  const [hoverImageSize, setHoverImageSize] = useState<ImageSize | null>(null)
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

    setHoverImageSize(null)
    setHover({ item, left, top })
  }

  const hoverImage = hover ? imageUrlOf(hover.item) : null

  return (
    <section className="relative flex min-h-0 min-w-0 flex-[3] flex-col md:flex-1 md:border-r md:border-border/60">
      {/* 窄屏贴在顶部；宽屏悬浮在底部。z-20 是必需的：网格里的卡片都是 relative，
          不提升层级就会被图标盖住。背景用实色，避免底下的图标透上来。 */}
      <div className="shrink-0 border-b border-border/60 p-2.5 md:pointer-events-none md:absolute md:inset-x-0 md:bottom-0 md:z-20 md:border-0 md:p-3">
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
          <div className="flex min-h-24 flex-col items-center justify-center gap-2">
            {hoverImage ? (
              <img
                src={hoverImage}
                alt=""
                style={hoverImageStyle(hoverImageSize)}
                onLoad={(event) => {
                  const image = event.currentTarget
                  setHoverImageSize({ w: image.naturalWidth, h: image.naturalHeight })
                }}
              />
            ) : (
              <div className="flex size-24 items-center justify-center rounded bg-muted/60 text-[11px] text-muted-foreground">
                {t('items.noImage')}
              </div>
            )}

            <div className="w-full text-center">
              <p className="truncate text-sm font-medium text-foreground">{hover.item.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                {hover.item.qualifiedKey}
              </p>
            </div>
          </div>

          <p className="mt-2 line-clamp-3 text-center text-xs leading-relaxed text-muted-foreground">
            {hover.item.desc || '—'}
          </p>

          <p className="mt-2 rounded bg-muted/60 px-2 py-1 text-center font-mono text-[11px] text-foreground">
            {hover.item.key}x1.0x1-1
          </p>
        </div>
      ) : null}
    </section>
  )
}
