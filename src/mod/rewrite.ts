/**
 * 在内置 XML 里原地替换某张掉落表的 aTreasures。
 *
 * 用文本替换而不是重新序列化整份文件，是为了不动模组里其它内容
 * （物品定义、充能配置、缩进和注释都保持原样）。
 */

const TABLE_BLOCK = /<table name="treasuretable">[\s\S]*?<\/table>/g
const TABLE_ID = /<column name="id">([^<]*)<\/column>/
const TREASURE_COLUMN = /(<column name="aTreasures">)([\s\S]*?)(<\/column>)/

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function replaceTreasureValue(xml: string, tableId: string, value: string): string {
  let found = false

  const next = xml.replace(TABLE_BLOCK, (block) => {
    const idMatch = TABLE_ID.exec(block)
    if (!idMatch || idMatch[1]?.trim() !== tableId) return block
    found = true
    return block.replace(
      TREASURE_COLUMN,
      (_match, open: string, _previous: string, close: string) =>
        `${open}${escapeXml(value)}${close}`,
    )
  })

  if (!found) {
    throw new Error(`模组文件里找不到 id=${tableId} 的掉落表`)
  }

  return next
}
