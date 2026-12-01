import { DataError, type DataErrorCode } from '@/lib/game/errors'
import type { TFunction } from './context'
import type { MessageKey } from './messages'

const KEYS = {
  emptySelection: 'error.emptySelection',
  missingFiles: 'error.missingFiles',
  invalidXml: 'error.invalidXml',
  noRecords: 'error.noRecords',
  noItems: 'error.noItems',
  noTables: 'error.noTables',
} satisfies Record<DataErrorCode, MessageKey>

export function translateError(error: unknown, t: TFunction): string {
  if (error instanceof DataError) {
    return t(KEYS[error.code], { detail: error.detail })
  }
  return t('error.unknown')
}
