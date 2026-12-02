/**
 * 在内置 XML 里原地替换某一个字段的值。
 *
 * 用文本替换而不是重新序列化整份文件，是为了不动 mod 里其它内容
 * （其它行、缩进和注释都保持原样）。
 */

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function readColumn(block: string, column: string): string | null {
  const match = new RegExp(`<column name="${column}">([\\s\\S]*?)</column>`).exec(block)
  return match?.[1] ?? null
}

function replaceColumn(block: string, column: string, value: string): string {
  const pattern = new RegExp(`(<column name="${column}">)([\\s\\S]*?)(</column>)`)
  return block.replace(
    pattern,
    (_match, open: string, _previous: string, close: string) =>
      `${open}${escapeXml(value)}${close}`,
  )
}

/**
 * 逐条找 `<table name="X">`，用 matches 判断是不是目标行，是就换掉 column 的值。
 * 表名不同块级正则也得跟着变，所以这里不预编译。
 */
function rewriteRow(
  xml: string,
  tableName: string,
  matches: (block: string) => boolean,
  column: string,
  value: string,
  notFoundMessage: string,
): string {
  const blockPattern = new RegExp(`<table name="${tableName}">[\\s\\S]*?</table>`, 'g')
  let found = false

  const next = xml.replace(blockPattern, (block) => {
    if (!matches(block)) return block
    found = true
    return replaceColumn(block, column, value)
  })

  if (!found) throw new Error(notFoundMessage)

  return next
}

/** 替换某张掉落表的 aTreasures */
export function replaceTreasureValue(xml: string, tableId: string, value: string): string {
  return rewriteRow(
    xml,
    'treasuretable',
    (block) => readColumn(block, 'id')?.trim() === tableId,
    'aTreasures',
    value,
    `模组文件里找不到 id=${tableId} 的掉落表`,
  )
}

/** 替换某个物品的容器容量（补给箱大小） */
export function replaceItemCapacity(xml: string, itemId: string, value: string): string {
  return rewriteRow(
    xml,
    'itemtypes',
    (block) => readColumn(block, 'id')?.trim() === itemId,
    'aCapacities',
    value,
    `模组文件里找不到 id=${itemId} 的物品`,
  )
}

/** 替换 gamevars 里某个变量的值（技能点等） */
export function replaceGameVar(xml: string, name: string, value: string): string {
  return rewriteRow(
    xml,
    'gamevars',
    (block) => readColumn(block, 'strName')?.trim() === name,
    'strValue',
    value,
    `模组文件里找不到 strName=${name} 的配置`,
  )
}

/** 按主键找到某一行，替换其中任意一个字段（中文文案用） */
export function replaceColumnValue(
  xml: string,
  tableName: string,
  keyColumn: string,
  keyValue: string,
  column: string,
  value: string,
): string {
  return rewriteRow(
    xml,
    tableName,
    (block) => readColumn(block, keyColumn)?.trim() === keyValue,
    column,
    value,
    `模组文件里找不到 ${tableName} 中 ${keyColumn}=${keyValue} 的记录`,
  )
}
