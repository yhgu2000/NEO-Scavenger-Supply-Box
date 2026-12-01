/**
 * 导出完整 mod 包。
 *
 * 内置文件原样写进 zip，只把两张可编辑表的 aTreasures 换成当前内容，
 * 所以 mod 的其余部分（新物品、充能配置、图片清单）不受编辑影响。
 */

import { strToU8, zipSync } from 'fflate'
import { serializeTreasureList, type TreasureToken } from '@/lib/game/item-code'
import { MOD_IMAGES, MOD_TEXT_FILES } from './content'
import { replaceTreasureValue } from './rewrite'
import { MOD_SLOTS, type SlotId } from './slots'

export type SlotContent = Record<SlotId, readonly TreasureToken[]>

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return bytes
}

export function buildModZip(content: SlotContent): Uint8Array {
  const files: Record<string, Uint8Array> = {}

  for (const file of MOD_TEXT_FILES) {
    const slot = MOD_SLOTS.find((entry) => entry.sourcePath === file.path)
    const text = slot
      ? replaceTreasureValue(file.text, slot.tableId, serializeTreasureList(content[slot.id]))
      : file.text
    files[file.path] = strToU8(text)
  }

  for (const image of MOD_IMAGES) {
    files[image.path] = dataUrlToBytes(image.dataUrl)
  }

  return zipSync(files)
}

export const MOD_ARCHIVE_NAME = 'CheatingMOD.zip'
