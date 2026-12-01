/**
 * phpMyAdmin 导出的 XML 解析。
 *
 * 文件形如：
 *   <pma_xml_export>
 *     <pma:structure_schemas><pma:database><pma:table>DDL</pma:table></pma:database></pma:structure_schemas>
 *     <database name="neogame">
 *       <table name="itemtypes">
 *         <column name="id">1</column>
 *         <column name="strName">bag</column>
 *       </table>
 *     </database>
 *   </pma_xml_export>
 *
 * 每个 <table name="X"> 是**一行记录**，<column name="Y"> 是字段值。
 * 注意 structure_schemas 里的 <pma:table> 是建表语句，必须排除——它的 tagName
 * 带 pma: 前缀，所以按 qualified name 取 "table" 天然就避开了。
 */

import { DataError } from './errors'

export interface PmaRow {
  readonly table: string
  readonly values: Readonly<Record<string, string>>
}

export function parsePmaXml(text: string, source = 'XML'): readonly PmaRow[] {
  const doc = new DOMParser().parseFromString(text, 'application/xml')

  if (doc.getElementsByTagName('parsererror').length > 0) {
    throw new DataError('invalidXml', source)
  }

  const rows: PmaRow[] = []
  const databases = doc.getElementsByTagName('database')

  for (const database of Array.from(databases)) {
    for (const table of Array.from(database.children)) {
      if (table.tagName !== 'table') continue

      const name = table.getAttribute('name')
      if (!name) continue

      const values: Record<string, string> = {}
      for (const column of Array.from(table.children)) {
        if (column.tagName !== 'column') continue
        const field = column.getAttribute('name')
        if (!field) continue
        values[field] = column.textContent ?? ''
      }
      rows.push({ table: name, values })
    }
  }

  if (rows.length === 0) {
    throw new DataError('noRecords', source)
  }

  return rows
}
