/**
 * 悬停浮层的内容与位置。
 *
 * 坐标在事件里算好，渲染期不读 window：右侧放不下就翻到左边，上下再夹进视口。
 *
 * 组合表的卡片可以点（翻页），所以收起要延迟一下：
 * 鼠标从行挪到卡片上时会先触发 leave，留 160ms 给它接住。
 */

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import type { ItemType } from '@/lib/game/catalog'

const CARD_WIDTH = 264
const CARD_HEIGHT = 300
const CARD_GAP = 10
const VIEWPORT_MARGIN = 8
const HIDE_DELAY = 160

export interface HoverItem {
  readonly name: string
  readonly url: string | null
}

export interface HoverDetail {
  readonly kind: 'item' | 'table'
  readonly title: string
  /** 标题下那行小字：物品是 `cheat:1.1`，表是 `#415` */
  readonly key: string
  /** 物品的描述；组合表用 items 代替 */
  readonly body?: string
  /** 组合表展开后的条目，可以翻页浏览 */
  readonly items?: readonly HoverItem[]
  /** 底部等宽的原始写法 */
  readonly code: string
  readonly imageUrl: string | null
}

export interface HoverState {
  readonly detail: HoverDetail
  readonly left: number
  /**
   * 距视口底部的距离——**按底边定位**。
   *
   * 卡片内容是变高的（组合表翻到最后一页可能只剩两条），按顶边定位的话
   * 底部的翻页条会跟着往上跑，鼠标一脱手卡片就消失了。
   * 钉住底边之后，内容变少只会让卡片向上缩，翻页条原地不动。
   */
  readonly bottom: number
}

export function itemHoverDetail(item: ItemType, imageUrl: string | null): HoverDetail {
  return {
    kind: 'item',
    title: item.name,
    key: item.qualifiedKey,
    body: item.desc || '—',
    code: `${item.key}x1.0x1-1`,
    imageUrl,
  }
}

export function useItemHover() {
  const [hover, setHover] = useState<HoverState | null>(null)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [])

  function clearTimer() {
    if (timer.current !== null) {
      window.clearTimeout(timer.current)
      timer.current = null
    }
  }

  function showHover(event: MouseEvent<HTMLElement>, detail: HoverDetail) {
    clearTimer()

    const rect = event.currentTarget.getBoundingClientRect()
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight

    let left = rect.right + CARD_GAP
    if (left + CARD_WIDTH > viewportWidth - VIEWPORT_MARGIN) {
      left = rect.left - CARD_WIDTH - CARD_GAP
    }
    if (left < VIEWPORT_MARGIN) left = VIEWPORT_MARGIN

    // 先按"把 300px 高的卡片垂直居中在行上"算出顶边，并夹进视口；
    // 再换算成距底部的距离，让底边成为定位基准。
    const centered = rect.top + rect.height / 2 - CARD_HEIGHT / 2
    const top = Math.max(
      VIEWPORT_MARGIN,
      Math.min(centered, viewportHeight - CARD_HEIGHT - VIEWPORT_MARGIN),
    )
    const bottom = viewportHeight - top - CARD_HEIGHT

    setHover({ detail, left, bottom })
  }

  /** 立刻收起：点击、滚动时用 */
  function hideHover() {
    clearTimer()
    setHover(null)
  }

  /** 延迟收起：鼠标离开行时用，给卡片留出接住的时间 */
  function scheduleHide() {
    clearTimer()
    timer.current = window.setTimeout(() => {
      timer.current = null
      setHover(null)
    }, HIDE_DELAY)
  }

  /** 鼠标进到卡片上，撤销待执行的收起 */
  function keepHover() {
    clearTimer()
  }

  return { hover, showHover, hideHover, scheduleHide, keepHover }
}
