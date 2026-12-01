/**
 * 游戏数据层的错误。
 *
 * 只带错误码不带文案——同一段逻辑要同时服务中英文界面，
 * 翻译放在 i18n 层，这里保持与语言无关。
 */

export type DataErrorCode =
  | 'emptySelection'
  | 'missingFiles'
  | 'invalidXml'
  | 'noRecords'
  | 'noItems'
  | 'noTables'

export class DataError extends Error {
  readonly code: DataErrorCode
  readonly detail: string

  constructor(code: DataErrorCode, detail = '') {
    super(detail === '' ? code : `${code}: ${detail}`)
    this.name = 'DataError'
    this.code = code
    this.detail = detail
  }
}
