/**
 * 把数据层的"问题代码"翻译成界面文案。
 *
 * 数据层只给 code（`RefIssue` / `RefMiss`），文案全在 messages 里，
 * 这样切语言时已经显示出来的提示也会跟着变。
 */

import type { RefMiss } from '@/lib/game/catalog'
import type { RefIssue } from '@/lib/game/item-code'
import type { TFunction } from './context'

export function translateIssue(issue: RefIssue, t: TFunction): string {
  switch (issue.code) {
    case 'unknownTarget':
      return t('issue.unknownTarget', { text: issue.text })
    case 'inverted':
      return t('issue.inverted', { min: issue.min, max: issue.max })
    case 'emptyNamespace':
      return t('issue.emptyNamespace')
    case 'format':
      return t('issue.format')
    case 'durability':
      return t('issue.durability')
    default:
      return t('issue.amount')
  }
}

export function translateMiss(miss: RefMiss, t: TFunction): string {
  switch (miss.code) {
    case 'missingItem':
      return t('miss.missingItem', { namespace: miss.namespace, key: miss.key })
    case 'missingTable':
      return t('miss.missingTable', { id: miss.id })
    default:
      return t('miss.unknownTarget', { text: miss.text })
  }
}
