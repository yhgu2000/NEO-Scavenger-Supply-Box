export type Locale = 'en' | 'zh'

const en = {
  'app.title': 'NEO Cheatings',
  'lang.switch': '中文',
  'lang.label': 'Language',

  'launch.tagline':
    'Build a cheat mod for NEO Scavenger. Browse items on the left, arrange the supply box and the store shelf, then download a mod that is ready to install.',
  'launch.cardTitle': 'Step 1 — select your game folder',
  'launch.cardDesc':
    'Pick the NEO Scavenger install folder, the one that contains the data and img folders.',
  'launch.pick': 'Select game folder',
  'launch.reading': 'Reading…',
  'launch.steamHint':
    'On Steam: Library → right-click NEO Scavenger → Manage → Browse local files, then pick that folder.',
  'launch.noteLocalTitle': 'Local',
  'launch.noteLocalBody':
    'Files are read, parsed and edited entirely in your browser. Nothing is uploaded — there is no backend.',
  'launch.noteReadonlyTitle': 'Read-only',
  'launch.noteReadonlyBody':
    'Your game files are never modified. Changes are downloaded as an archive, and you decide whether to install them.',
  'launch.noteAssetsTitle': 'No assets',
  'launch.noteAssetsBody':
    'This site ships no game files or artwork. Item data comes from your own game folder at runtime.',

  'header.stats': '{items} base items · {mod} mod items · {images} images',
  'header.changeFolder': 'Change folder',
  'header.download': 'Download mod',
  'header.invalid': '{count} invalid amounts',

  'items.search': 'Search items — click to add',
  'items.countAll': '{count} items, {mod} from the mod',
  'items.countFiltered': '{count} results',
  'items.empty': 'No items match.',
  'items.mod': 'MOD',
  'items.noImage': 'no image',

  'editor.supply': 'Supply box',
  'editor.store': 'C-Store shelf',
  'editor.supplyHint': 'What drops when the supply box is opened',
  'editor.storeHint': 'What sits on the store shelves',
  'editor.reset': 'Reset',
  'editor.empty': 'Click an item on the left to add it here',
  'editor.min': 'Minimum amount',
  'editor.max': 'Maximum amount',
  'editor.remove': 'Remove this entry',

  'export.title': 'Mod downloaded',
  'export.body':
    'This is the complete mod — new items, icons, and the two loot tables you just edited. Four steps to install it:',
  'export.step1Title': 'Close the game',
  'export.step1Body':
    'Editing files while the game is running can be overwritten or simply ignored.',
  'export.step2Title': 'Unzip the archive',
  'export.step2Body':
    'You get getmods.php and a Mods folder. Browsers may append (1) to the filename — check before installing.',
  'export.step3Title': 'Drop them into the game folder',
  'export.step3Body':
    'Put getmods.php and Mods next to data and img, overwriting when asked.',
  'export.step4Title': 'Relaunch',
  'export.step4Body':
    'Start a new game or load a save: the supply box and the C-Store will hold what you arranged.',
  'export.noteReplaceTitle': 'This replaces your existing Mods/Cheating.',
  'export.noteReplaceBody':
    'If you installed this mod before, just overwrite — no need to delete it first.',
  'export.noteUninstallTitle': 'To uninstall:',
  'export.noteUninstallBody':
    'delete Mods/Cheating and getmods.php, and the game returns to vanilla.',
  'export.badge': 'No original game assets included',
  'export.close': 'Close',
  'export.gotIt': 'Got it',

  'error.emptySelection': 'No files were selected. Pick the NEO Scavenger folder.',
  'error.missingFiles':
    'This folder is missing {detail}. Pick the NEO Scavenger install folder — the one containing data and img.',
  'error.invalidXml': '{detail} is not valid XML and may be corrupted.',
  'error.noRecords': '{detail} contained no records — it may not be a game data file.',
  'error.noItems': 'itemtypes.xml has no item records.',
  'error.noTables': 'treasuretable.xml has no loot tables.',
  'error.unknown': 'Failed to read the game folder.',
} as const

export type MessageKey = keyof typeof en

const zh: Record<MessageKey, string> = {
  'app.title': 'NEO Cheatings',
  'lang.switch': 'English',
  'lang.label': '语言',

  'launch.tagline':
    '为 NEO Scavenger 制作作弊模组。左边挑物品，右边排补给箱和商店货架，然后下载一个能直接放进游戏的模组。',
  'launch.cardTitle': '第一步 — 选择游戏目录',
  'launch.cardDesc': '选中 NEO Scavenger 的安装目录，也就是里面能看到 data 和 img 两个文件夹的那一层。',
  'launch.pick': '选择游戏目录',
  'launch.reading': '正在读取…',
  'launch.steamHint':
    'Steam 用户：库 → 右键 NEO Scavenger → 管理 → 浏览本地文件，把那个目录选进来。',
  'launch.noteLocalTitle': '本地',
  'launch.noteLocalBody':
    '文件的读取、解析、编辑全部在浏览器里完成，不上传任何内容，站点也没有后端。',
  'launch.noteReadonlyTitle': '只读',
  'launch.noteReadonlyBody':
    '工具不会修改你的游戏文件。改动以压缩包形式下载，放不放进游戏由你决定。',
  'launch.noteAssetsTitle': '无素材',
  'launch.noteAssetsBody':
    '站点不包含任何游戏文件或美术资源，物品信息全部实时读自你本地的游戏目录。',

  'header.stats': '{items} 件原版物品 · {mod} 件模组物品 · {images} 张图片',
  'header.changeFolder': '换目录',
  'header.download': '下载 Mod',
  'header.invalid': '{count} 项数量写反了',

  'items.search': '搜索物品，点一下加到右边',
  'items.countAll': '共 {count} 件，其中 {mod} 件来自模组',
  'items.countFiltered': '{count} 个结果',
  'items.empty': '没有匹配的物品。',
  'items.mod': '模组',
  'items.noImage': '无图',

  'editor.supply': '补给箱',
  'editor.store': 'C-Store 货架',
  'editor.supplyHint': '打开补给箱时掉出来的东西',
  'editor.storeHint': '进商店时货架上摆的东西',
  'editor.reset': '还原',
  'editor.empty': '点左边的物品加进来',
  'editor.min': '最少数量',
  'editor.max': '最多数量',
  'editor.remove': '删除这一项',

  'export.title': 'Mod 包已开始下载',
  'export.body':
    '这是完整的模组，包含补给箱物品、图标和你刚编辑的两张补给表。按下面四步放进游戏即可。',
  'export.step1Title': '关掉游戏',
  'export.step1Body': '游戏运行时改文件可能被覆盖，也可能读不到。',
  'export.step2Title': '解压压缩包',
  'export.step2Body':
    '里面是 getmods.php 和 Mods 文件夹。浏览器可能给文件名加 (1) 之类后缀，注意别装错。',
  'export.step3Title': '放进游戏目录',
  'export.step3Body':
    '把 getmods.php 和 Mods 放到游戏根目录，也就是 data、img 的旁边。同名直接覆盖。',
  'export.step4Title': '重进游戏',
  'export.step4Body':
    '新开局或读档后生效：打开补给箱、进 C-Store，里面就是你在右边排的东西。',
  'export.noteReplaceTitle': '会替换已有的 Mods/Cheating。',
  'export.noteReplaceBody': '如果之前装过这个模组，直接覆盖即可，不用先删。',
  'export.noteUninstallTitle': '想卸载：',
  'export.noteUninstallBody': '删掉 Mods/Cheating 文件夹和 getmods.php，游戏就回到原版。',
  'export.badge': '不含任何游戏原版资源',
  'export.close': '关闭',
  'export.gotIt': '知道了',

  'error.emptySelection': '没有选到任何文件，请选择 NEO Scavenger 的游戏目录。',
  'error.missingFiles':
    '这个目录里没有 {detail}。请选择 NEO Scavenger 的游戏根目录（里面能看到 data 和 img 的那个）。',
  'error.invalidXml': '{detail} 不是合法的 XML，文件可能已损坏。',
  'error.noRecords': '{detail} 里没有任何记录，可能不是游戏的 data 文件。',
  'error.noItems': 'itemtypes.xml 里没有物品记录。',
  'error.noTables': 'treasuretable.xml 里没有掉落表。',
  'error.unknown': '读取游戏目录失败。',
}

export const MESSAGES: Record<Locale, Record<MessageKey, string>> = { en, zh }

export const LOCALES: readonly Locale[] = ['en', 'zh']
