/**
 * 读回"用户目录里已经装着的本模组"。
 *
 * 场景：玩家上次导出一版装进游戏，这次重新选游戏目录继续改。
 * 与其让他从原版数据重新排一遍，不如直接读他游戏里那份 `mod/cheat`，
 * 接着上次的状态编辑。
 *
 * 只认 `mod/cheat`——旧版 `Mods/Cheating` 属于另一个 mod，命名空间也不一样，
 * 混进来只会把 `Cheating:` 前缀带进新表。
 */

import type { GameDirectory } from '@/lib/game/directory'
import { parsePmaXml } from '@/lib/game/pma-xml'
import { MOD_FOLDER, MOD_MANIFEST, SUPPLY_BOX_ITEM_ID } from './content'
import { armorValueInRow, extractWraithRow } from './wraith'

const OVERLAY_TREASURE = `${MOD_FOLDER}/0/data/treasuretable.xml`
const OWN_TREASURE = `${MOD_FOLDER}/data/treasuretable.xml`
const OVERLAY_GAMEVARS = `${MOD_FOLDER}/0/data/gamevars.xml`
const OWN_ITEMTYPES = `${MOD_FOLDER}/data/itemtypes.xml`

export interface InstalledMod {
  /** 掉落表 id → aTreasures 原文 */
  readonly tables: ReadonlyMap<string, string>
  readonly skillPoints: string | null
  readonly boxCapacity: string | null
  /** 削弱魔伽怨灵时生成的那份 conditions.xml 里的护甲值 */
  readonly wraithArmorValue: string | null
}

async function readOptional(directory: GameDirectory, path: string): Promise<string> {
  if (!directory.has(path)) return ''
  try {
    return await directory.readText(path)
  } catch {
    return ''
  }
}

function readSkillPoints(xml: string): string | null {
  if (xml === '') return null
  try {
    for (const row of parsePmaXml(xml, `${MOD_FOLDER}/0/data/gamevars.xml`)) {
      if (row.table !== 'gamevars') continue
      if (row.values.strName?.trim() !== 'nSkillPoints') continue
      return row.values.strValue?.trim() || null
    }
  } catch {
    return null
  }
  return null
}

function readBoxCapacity(xml: string): string | null {
  if (xml === '') return null
  try {
    for (const row of parsePmaXml(xml, `${MOD_FOLDER}/data/itemtypes.xml`)) {
      if (row.table !== 'itemtypes') continue
      if (row.values.id?.trim() !== SUPPLY_BOX_ITEM_ID) continue
      return row.values.aCapacities?.trim() || null
    }
  } catch {
    return null
  }
  return null
}

/** 削弱魔伽怨灵写的那份 conditions.xml 里，837 的护甲值 */
function readWraithArmor(xml: string): string | null {
  if (xml === '') return null
  const row = extractWraithRow(xml)
  return row ? armorValueInRow(row) : null
}

export async function readInstalledMod(directory: GameDirectory): Promise<InstalledMod | null> {
  if (!directory.has(OVERLAY_TREASURE)) return null

  const [overlayText, ownText, gameVarsText, itemTypesText, conditionsText] = await Promise.all([
    readOptional(directory, OVERLAY_TREASURE),
    readOptional(directory, OWN_TREASURE),
    readOptional(directory, OVERLAY_GAMEVARS),
    readOptional(directory, OWN_ITEMTYPES),
    readOptional(directory, MOD_MANIFEST.overlayConditions),
  ])

  const tables = new Map<string, string>()
  for (const text of [overlayText, ownText]) {
    if (text === '') continue
    try {
      for (const row of parsePmaXml(text, MOD_FOLDER)) {
        if (row.table !== 'treasuretable') continue
        const id = row.values.id?.trim()
        if (id) tables.set(id, row.values.aTreasures ?? '')
      }
    } catch {
      // 装坏的模组不该拦住整个流程，缺哪张表就走原版兜底
    }
  }

  return {
    tables,
    skillPoints: readSkillPoints(gameVarsText),
    boxCapacity: readBoxCapacity(itemTypesText),
    wraithArmorValue: readWraithArmor(conditionsText),
  }
}
