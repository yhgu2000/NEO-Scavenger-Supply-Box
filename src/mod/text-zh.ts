/**
 * 中文版 mod 的文案表。
 *
 * 中文版与英文版结构完全一致——目录名、命名空间、掉落表都不变（不然中英两版
 * 就没法互相覆盖，getmods.php 的收尾也要变四条）。差别只在模组自己写的那几段
 * 文字：两个物品的名字和说明、补给表名、使用动作名。
 *
 * 基础游戏的文本由汉化层 `mod/zh-hans` 负责，这里一个字节都不碰。所以这里
 * 不复制整份 XML，只列「文件 + 表 + 主键 → 字段值」，导出时按行替换，
 * 两种语言共用同一份真源，改文案只需要动这一处。
 *
 * 注意字库：中文要汉化版主程序（NEOScavenger.zh-hans.exe）才有，英文版主程序
 * 画不出汉字，会显示成方块或空白。这条提示写在下载说明里。
 */

import { MOD_MANIFEST } from './content'

export interface ZhTextEntry {
  /** 内置文件在 zip 里的路径 */
  readonly path: string
  readonly table: string
  /** 定位哪一行 */
  readonly keyColumn: string
  readonly keyValue: string
  /** 要改的字段 */
  readonly column: string
  readonly value: string
}

export const ZH_TEXT: readonly ZhTextEntry[] = [
  {
    path: MOD_MANIFEST.itemTypes,
    table: 'itemtypes',
    keyColumn: 'id',
    keyValue: '1',
    column: 'strName',
    value: '作弊对讲机',
  },
  {
    path: MOD_MANIFEST.itemTypes,
    table: 'itemtypes',
    keyColumn: 'id',
    keyValue: '1',
    column: 'strDesc',
    value: '呼叫作弊补给用的对讲机——上面写着“仅供紧急情况”。',
  },
  {
    path: MOD_MANIFEST.itemTypes,
    table: 'itemtypes',
    keyColumn: 'id',
    keyValue: '2',
    column: 'strName',
    value: '应急补给箱',
  },
  {
    path: MOD_MANIFEST.itemTypes,
    table: 'itemtypes',
    keyColumn: 'id',
    keyValue: '2',
    column: 'strDesc',
    value: '紧急情况下的补给箱——不用谢。',
  },
  {
    path: MOD_MANIFEST.treasureTable,
    table: 'treasuretable',
    keyColumn: 'id',
    keyValue: '1',
    column: 'strName',
    value: '作弊补给',
  },
  {
    path: MOD_MANIFEST.chargeProfiles,
    table: 'chargeprofiles',
    keyColumn: 'nID',
    keyValue: '1',
    column: 'strName',
    value: '呼叫应急补给',
  },
]

export function zhTextFor(path: string): readonly ZhTextEntry[] {
  return ZH_TEXT.filter((entry) => entry.path === path)
}
