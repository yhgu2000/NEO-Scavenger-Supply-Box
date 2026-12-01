/**
 * 悬停浮层：左边网格和右边编辑列表共用。
 *
 * 物品：按原始像素等比放大（最长边 ×3、上限 168px），保留不同图标之间的大小关系。
 * 组合表：列出展开后的物品，一页 6 条，用左右箭头翻页浏览。
 */

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Layers } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n/context'
import type { HoverState } from './use-item-hover'

const IMAGE_MAX = 168
const IMAGE_SCALE = 3
const PAGE_SIZE = 6

interface Measured {
  readonly url: string
  readonly w: number
  readonly h: number
}

function imageStyle(measured: Measured | null) {
  if (!measured || measured.w <= 0 || measured.h <= 0) {
    return { width: 96, height: 96, imageRendering: 'pixelated' as const }
  }

  const longest = Math.max(measured.w, measured.h)
  const scale = Math.max(0.4, Math.min(IMAGE_SCALE, IMAGE_MAX / longest))

  return {
    width: Math.round(measured.w * scale),
    height: Math.round(measured.h * scale),
    imageRendering: scale >= 1 ? ('pixelated' as const) : ('auto' as const),
  }
}

interface ItemHoverCardProps {
  readonly hover: HoverState
  /** 鼠标进到卡片上时调用，用来撤销"延迟收起" */
  readonly onHoverStart?: () => void
  readonly onHoverEnd?: () => void
}

export function ItemHoverCard({ hover, onHoverStart, onHoverEnd }: ItemHoverCardProps) {
  const [measured, setMeasured] = useState<Measured | null>(null)
  const [page, setPage] = useState(0)
  const { t } = useI18n()
  const { detail } = hover

  const rows = detail.items ?? []
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = Math.min(page, pageCount - 1)
  const visible = rows.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE)

  // 图片换了，上一次量到的尺寸就作废——在渲染期判断，不用 effect
  const size = measured && measured.url === detail.imageUrl ? measured : null

  // 只有能翻页的卡片才需要接鼠标事件；物品卡片保持穿透，别挡住下面的网格
  const interactive = rows.length > 0

  return (
    <div
      className={`fixed z-50 w-64 rounded-xl border border-border bg-card p-3 shadow-xl ${
        interactive ? '' : 'pointer-events-none'
      }`}
      style={{ left: hover.left, bottom: hover.bottom }}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
    >
      {detail.kind === 'table' ? (
        <>
          <div className="text-center">
            <div className="mb-1 flex justify-center">
              <Badge variant="outline" className="text-[10px]">
                {t('items.table')}
              </Badge>
            </div>
            <p className="truncate text-sm font-medium text-foreground">{detail.title}</p>
            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{detail.key}</p>
          </div>

          {rows.length === 0 ? (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              {t('items.tableEmpty')}
            </p>
          ) : (
            <ul className="mt-2 flex flex-col gap-0.5">
              {visible.map((row) => (
                <li key={row.name} className="flex items-center gap-2 px-0.5 py-0.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded bg-background ring-1 ring-border/60">
                    {row.url ? (
                      <img
                        src={row.url}
                        alt=""
                        loading="lazy"
                        className="max-h-4 max-w-4 object-contain"
                        style={{ imageRendering: 'pixelated' }}
                      />
                    ) : (
                      <Layers className="size-2.5 text-muted-foreground" />
                    )}
                  </span>
                  <span className="truncate text-[11px] text-foreground">{row.name}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-2 flex items-center justify-between">
            <span className="text-[11px] text-muted-foreground">
              {t('items.tableCount', { count: rows.length })}
            </span>
            {pageCount > 1 ? (
              <span className="flex items-center gap-1">
                <Button
                  size="icon-xs"
                  variant="ghost"
                  aria-label={t('items.prev')}
                  disabled={current === 0}
                  onClick={() => setPage(current - 1)}
                >
                  <ChevronLeft />
                </Button>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {current + 1}/{pageCount}
                </span>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  aria-label={t('items.next')}
                  disabled={current === pageCount - 1}
                  onClick={() => setPage(current + 1)}
                >
                  <ChevronRight />
                </Button>
              </span>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <div className="flex min-h-24 flex-col items-center justify-center gap-2">
            {detail.imageUrl ? (
              <img
                src={detail.imageUrl}
                alt=""
                style={imageStyle(size)}
                onLoad={(event) => {
                  const image = event.currentTarget
                  setMeasured({
                    url: detail.imageUrl ?? '',
                    w: image.naturalWidth,
                    h: image.naturalHeight,
                  })
                }}
              />
            ) : (
              <div className="flex size-24 items-center justify-center rounded bg-muted/60 text-[11px] text-muted-foreground">
                {t('items.noImage')}
              </div>
            )}

            <div className="w-full text-center">
              <p className="truncate text-sm font-medium text-foreground">{detail.title}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{detail.key}</p>
            </div>
          </div>

          <p className="mt-2 line-clamp-4 text-center text-xs leading-relaxed text-muted-foreground">
            {detail.body}
          </p>
        </>
      )}

      <p className="mt-2 rounded bg-muted/60 px-2 py-1 text-center font-mono text-[11px] text-foreground">
        {detail.code}
      </p>
    </div>
  )
}
