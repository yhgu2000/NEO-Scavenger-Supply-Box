/**
 * 参数修改面板的数据：技能点数、补给箱容量、魔伽怨灵的护甲。
 *
 * 和物品表用同一条逻辑：打开目录时优先用游戏里当前装着的 mod 的配置，
 * 没有就回退原版（15 点技能、补给箱保持模组自带的 4x4、怨灵护甲原样不动）。
 */

import { SUPPLY_BOX_DEFAULT_CAPACITY } from './content'
import type { InstalledMod } from './installed'
import { armorLevelFromValue, type WraithArmorLevel } from './wraith'

export interface ModSettings {
  readonly skillPoints: number
  /** 补给箱宽、高（格） */
  readonly boxWidth: number
  readonly boxHeight: number
  /** 魔伽怨灵的护甲档位，改的是原版条件 837 */
  readonly wraithArmor: WraithArmorLevel
}

/** 原版 gamevars.xml 里 nSkillPoints 的值 */
export const ORIGINAL_SKILL_POINTS = 15

export const SKILL_POINTS_LIMITS = { min: 0, max: 999 } as const
export const BOX_LIMITS = { min: 1, max: 40 } as const

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)))
}

export function clampSkillPoints(value: number): number {
  return clamp(value, SKILL_POINTS_LIMITS.min, SKILL_POINTS_LIMITS.max)
}

export function clampBoxSize(value: number): number {
  return clamp(value, BOX_LIMITS.min, BOX_LIMITS.max)
}

const [capacityWidth, capacityHeight] = SUPPLY_BOX_DEFAULT_CAPACITY.split('x').map(Number)

/** 补给箱在模组里写死的容量，原版没有这个物品 */
export const DEFAULT_BOX = {
  width: capacityWidth || 4,
  height: capacityHeight || 4,
} as const

/** 没装模组时的参数 = 原版游戏的状态 */
export const VANILLA_SETTINGS: ModSettings = {
  skillPoints: ORIGINAL_SKILL_POINTS,
  boxWidth: DEFAULT_BOX.width,
  boxHeight: DEFAULT_BOX.height,
  wraithArmor: 'vanilla',
}

export function parseCapacity(value: string | null): { width: number; height: number } | null {
  const match = /^(\d+)\s*x\s*(\d+)$/i.exec(value?.trim() ?? '')
  if (!match) return null

  const width = Number(match[1])
  const height = Number(match[2])
  if (!Number.isFinite(width) || !Number.isFinite(height)) return null
  if (width < 1 || height < 1) return null

  return { width, height }
}

/** 导出的 aCapacities 值 */
export function capacityText(settings: ModSettings): string {
  return `${settings.boxWidth}x${settings.boxHeight}`
}

export function resolveSettings(installed: InstalledMod | null): ModSettings {
  const saved = Number(installed?.skillPoints ?? Number.NaN)
  const capacity = parseCapacity(installed?.boxCapacity ?? null)
  const wraithArmor = armorLevelFromValue(installed?.wraithArmorValue ?? null)

  if (!Number.isFinite(saved)) return { ...VANILLA_SETTINGS, wraithArmor }

  return {
    skillPoints: clampSkillPoints(saved),
    boxWidth: clampBoxSize(capacity?.width ?? DEFAULT_BOX.width),
    boxHeight: clampBoxSize(capacity?.height ?? DEFAULT_BOX.height),
    wraithArmor,
  }
}
