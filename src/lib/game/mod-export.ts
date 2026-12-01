/**
 * 生成可以直接覆盖进游戏目录的 mod 包。
 *
 * 只做一件事：覆盖原版掉落表。产物里没有任何游戏资源——
 * 不碰 itemtypes.xml、不碰 img/、不碰 getimages.php，
 * 所以既不会因为游戏版本升级而字段失配，也不涉及美术资源再分发。
 *
 *   neo-cheating-mod.zip
 *   ├─ getmods.php                              ← 只声明一层 0 覆盖
 *   └─ Mods/Cheating/0/data/treasuretable.xml   ← 改动过的那几张表
 */

import { strToU8, zipSync } from 'fflate'
import type { TreasureTable } from './catalog'
import { serializeTreasureList, type TreasureToken } from './item-code'

export interface OverrideTable {
  readonly table: TreasureTable
  readonly tokens: readonly TreasureToken[]
}

const MOD_URL = 'Mods/Cheating/0'

export function buildGetModsPhp(): string {
  return `nRows=1\n&strModName0=0\n&strModURL0=${MOD_URL}\n`
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function tableBlock({ table, tokens }: OverrideTable): string {
  const flag = (value: boolean) => (value ? '1' : '0')
  return [
    '        <table name="treasuretable">',
    `            <column name="id">${escapeXml(table.id)}</column>`,
    `            <column name="strName">${escapeXml(table.name)}</column>`,
    `            <column name="aTreasures">${escapeXml(serializeTreasureList(tokens))}</column>`,
    `            <column name="bNested">${flag(table.nested)}</column>`,
    `            <column name="bSuppress">${flag(table.suppress)}</column>`,
    `            <column name="bIdentify">${flag(table.identify)}</column>`,
    '        </table>',
  ].join('\n')
}

export function buildTreasureTableXml(tables: readonly OverrideTable[]): string {
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<!--',
    '- 由 NEO Cheatings 生成',
    '-->',
    '',
    '<pma_xml_export version="1.0">',
    '    <!--',
    "    - Database: 'neogame'",
    '    -->',
    '    <database name="neogame">',
    tables.map(tableBlock).join('\n'),
    '    </database>',
    '</pma_xml_export>',
    '',
  ].join('\n')
}

export function buildModZip(tables: readonly OverrideTable[]): Uint8Array {
  return zipSync({
    'getmods.php': strToU8(buildGetModsPhp()),
    [`${MOD_URL}/data/treasuretable.xml`]: strToU8(buildTreasureTableXml(tables)),
  })
}
