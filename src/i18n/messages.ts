export type Locale = 'en' | 'zh'

const en = {
  'app.title': 'NEO Scavenger Cheat Mod',
  'lang.switch': '中文',
  'lang.label': 'Language',

  'launch.tagline':
    'Build a cheat mod for NEO Scavenger. Browse items on the left, arrange the four loot tables and the parameters, then download a mod that is ready to install.',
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
  'header.settings': 'Parameters (skill points…)',
  'header.about': 'About',
  'header.download': 'Download mod',
  'header.invalid': '{count} invalid amounts',

  'reset.title': 'Reset',
  'reset.current': 'Current state',
  'reset.currentHint': 'Back to what the folder looked like when you opened it.',
  'reset.vanilla': 'Vanilla',
  'reset.vanillaHint': 'The game’s own tables and 15 skill points.',
  'reset.preset': 'Preset',
  'reset.presetHint': 'The author’s loadout: 49 skill points and his original four tables.',

  'items.search': 'Search items — click to add',
  'items.countAll': '{count} items, {mod} from the mod',
  'items.countFiltered': '{count} results',
  'items.empty': 'No items match.',
  'items.mod': 'MOD',
  'items.noImage': 'no image',
  'items.table': 'Random set',
  'items.tableCount': '{count} items',
  'items.tableEmpty': 'Nothing in this set resolves to an item.',
  'items.prev': 'Previous page',
  'items.next': 'Next page',

  'editor.supply': 'Supply box',
  'editor.spawn': 'Spawn point',
  'editor.junk': 'Junk store',
  'editor.store': 'C-Store shelf',
  'editor.supplyHint': 'What drops when the supply box is opened',
  'editor.spawnHint': 'What spawns in the cryo room at the start — the airdrop radio is always here',
  'editor.junkHint': 'What the Junk store stocks when a new game starts',
  'editor.storeHint': 'What sits on the store shelves',
  'editor.reset': 'Reset',
  'editor.sort': 'Sort',
  'editor.sortByName': 'By name',
  'editor.sortByNameHint': 'A→Z by the name shown in the list.',
  'editor.sortByCode': 'By category (code)',
  'editor.sortByCodeHint':
    'Groups by group.subgroup so the same kind sits together; nested tables go last.',
  'editor.count': '{count} entries',
  'editor.empty': 'Click an item on the left to add it here',
  'editor.min': 'Minimum amount',
  'editor.max': 'Maximum amount',
  'editor.remove': 'Remove this entry',

  'settings.title': 'Parameters',
  'settings.intro': 'Written into the mod package. They take effect when a save is loaded or a new game starts.',
  'settings.loaded': 'Read back from mod/cheat in the folder you picked.',
  'settings.fallback': 'No installed mod found — these start from the vanilla game.',
  'settings.skillPoints': 'Skill points',
  'settings.skillPointsHint': 'Vanilla gives {original} skill points.',
  'settings.boxTitle': 'Supply box capacity',
  'settings.boxWidth': 'Width',
  'settings.boxHeight': 'Height',
  'settings.boxUnit': 'cells',
  'settings.boxHint': 'Default 4×4 — barely fits ammo. Widen it and rifles, armour and tools will fit inside.',
  'settings.wraith': 'Weaken the Merga Wraith',
  'settings.wraithHint':
    'Only the armor value of vanilla condition #837 changes — vanilla is 4, covering all 17 wound types. Every other field is written back untouched, and only the Wraith is affected.',
  'settings.wraithMissing':
    'This folder has no data/conditions.xml, so the Wraith armor cannot be edited.',
  'settings.wraithVanilla': 'Default',
  'settings.wraithMedium': 'Medium',
  'settings.wraithWeak': 'Weak',
  'settings.wraithNoob': 'Puny',
  'settings.chinese': 'Write Chinese text',
  'settings.chineseHint':
    'Item names and descriptions are written in Chinese. The glyphs come from the Chinese build of the game, not from this mod.',
  'settings.chineseFollow': 'Following the interface language until you set it yourself.',
  'settings.close': 'Close',

  'about.title': 'About',
  'about.body':
    'A browser-side editor for the NEO Scavenger cheat mod. Pick your game folder, arrange the four loot tables, tune the parameters, then download a package that is ready to install. Everything runs locally — nothing is uploaded.',

  'export.title': 'Mod downloaded',
  'export.body':
    'This is the complete mod — new items, icons, parameters, and the four loot tables you just arranged. Four steps to install it:',
  'export.step1Title': 'Close the game',
  'export.step1Body':
    'Editing files while the game is running can be overwritten or simply ignored.',
  'export.step2Title': 'Unzip the archive',
  'export.step2Body':
    'You get getmods.php and a mod folder. Browsers may append (1) to the filename — check before installing.',
  'export.step3Title': 'Drop them into the game folder',
  'export.step3Body':
    'Put getmods.php and the mod folder next to data and img, overwriting when asked.',
  'export.step4Title': 'Relaunch',
  'export.step4Body':
    'Start a new game or load a save: the supply box, the cryo facility, the Junk store and the C-Store will hold what you arranged.',
  'export.noteLayersTitle': 'getmods.php was rebuilt for your install.',
  'export.noteLayersBody':
    'The first row is the empty mod container and the last two are this mod — cheat, then its 0 overlay. {count} other layer(s) kept in between, in their original order: {names}.',
  'export.noteLayersNone':
    'The first row is the empty mod container and the last two are this mod — cheat, then its 0 overlay. No other mod layers were registered.',
  'export.noteReplaceTitle': 'This replaces your existing mod/cheat.',
  'export.noteReplaceBody':
    'Installed a previous version? Overwrite directly. If the old Mods/Cheating folder is still there, delete it — this build no longer uses it.',
  'export.noteUninstallTitle': 'To uninstall:',
  'export.noteUninstallBody':
    'delete mod/cheat and getmods.php, and the game returns to vanilla.',
  'export.zhTitle': 'This build has Chinese item text.',
  'export.zhBody':
    'Launch the game with NEOScavenger.zh-hans.exe instead of the normal exe, and keep the mod/zh-hans language layer installed — without them, names and descriptions show up as boxes or blank. If that happens, untick the Chinese box under Parameters and download again.',
  'export.badge': 'No original game assets included',
  'export.close': 'Close',
  'export.gotIt': 'Got it',

  'miss.missingItem': 'Nothing at {namespace}:{key}',
  'miss.missingTable': 'No loot table with id {id}',
  'miss.unknownTarget': 'Unrecognised entry: {text}',
  'issue.unknownTarget': 'Unknown id “{text}”',
  'issue.emptyNamespace': 'Namespace is empty — put the mod name before the colon.',
  'issue.format': 'Expected IDxdurabilityxamount',
  'issue.durability': 'Durability must be a number, e.g. 1.0',
  'issue.amount': 'Amount must be min-max, e.g. 1-10',
  'issue.inverted': 'Amounts are flipped: min {min} is larger than max {max}',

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
  'app.title': 'NEO Scavenger Cheat Mod',
  'lang.switch': 'English',
  'lang.label': '语言',

  'launch.tagline':
    '为 NEO Scavenger 制作作弊模组。左边挑物品，右边排四张掉落表并调参数，然后下载一个能直接放进游戏的模组。',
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
  'header.settings': '参数修改（技能点数等）',
  'header.about': '关于',
  'header.download': '下载 Mod',
  'header.invalid': '{count} 项数量写反了',

  'reset.title': '重置',
  'reset.current': '当前状态',
  'reset.currentHint': '回到刚打开目录时载入的样子。',
  'reset.vanilla': '原版',
  'reset.vanillaHint': '游戏自己的四张表和 15 点技能。',
  'reset.preset': '预设',
  'reset.presetHint': '作者调好的搭配：49 点技能，四张表都按他原来那套排好了。',

  'items.search': '搜索物品，点一下加到右边',
  'items.countAll': '共 {count} 件，其中 {mod} 件来自模组',
  'items.countFiltered': '{count} 个结果',
  'items.empty': '没有匹配的物品。',
  'items.mod': '模组',
  'items.noImage': '无图',
  'items.table': '组合',
  'items.tableCount': '共 {count} 种',
  'items.tableEmpty': '这组里翻不到具体物品。',
  'items.prev': '上一页',
  'items.next': '下一页',

  'editor.supply': '补给箱',
  'editor.spawn': '出生点',
  'editor.junk': '旧货店',
  'editor.store': '便利店',
  'editor.supplyHint': '打开补给箱时掉出来的东西',
  'editor.spawnHint': '开局低温舱房间里刷出来的东西，对讲机固定在里面',
  'editor.junkHint': '新开局时旧货店货架上的存货',
  'editor.storeHint': '进便利店时货架上摆的东西',
  'editor.reset': '还原',
  'editor.sort': '排序',
  'editor.sortByName': '按名称',
  'editor.sortByNameHint': '按列表里显示的名字排。',
  'editor.sortByCode': '按类别（代号）',
  'editor.sortByCodeHint': '按「组.子组」排，同类物品挨在一起；嵌套表排在最后。',
  'editor.count': '{count} 项',
  'editor.empty': '点左边的物品加进来',
  'editor.min': '最少数量',
  'editor.max': '最多数量',
  'editor.remove': '删除这一项',

  'settings.title': '参数修改',
  'settings.intro': '这些值会写进模组包，读档或新开局时生效。',
  'settings.loaded': '已从你选的目录里的 mod/cheat 读回当前配置。',
  'settings.fallback': '没检测到已安装的模组，默认值取自原版游戏。',
  'settings.skillPoints': '技能点数',
  'settings.skillPointsHint': '原版默认 {original} 点。',
  'settings.boxTitle': '补给箱容量',
  'settings.boxWidth': '宽',
  'settings.boxHeight': '高',
  'settings.boxUnit': '格',
  'settings.boxHint': '默认 4×4，只放得下子弹。放宽之后枪械、护甲、工具都能塞进去。',
  'settings.wraith': '削弱魔伽怨灵',
  'settings.wraithHint':
    '只改原版条件 #837 的护甲值（原版 4，17 种伤口全覆盖），其它字段原样写回；只影响魔伽怨灵。',
  'settings.wraithMissing': '这个目录里没有 data/conditions.xml，改不了怨灵的护甲。',
  'settings.wraithVanilla': '原版',
  'settings.wraithMedium': '中等',
  'settings.wraithWeak': '虚弱',
  'settings.wraithNoob': '菜鸡',
  'settings.chinese': '生成中文版 Mod',
  'settings.chineseHint': '物品名和说明写成中文。中文字库来自汉化版主程序，不是这个 mod 自带的。',
  'settings.chineseFollow': '还没手动改过，跟着界面语言走。',
  'settings.close': '关闭',

  'about.title': '关于',
  'about.body':
    '一个在浏览器里跑的 NEO Scavenger 作弊模组编辑器。选游戏目录、排四张掉落表、调参数，然后下载一个能直接装进游戏的包。全部在本地完成，不上传任何文件。',

  'export.title': 'Mod 包已开始下载',
  'export.body':
    '这是完整的模组，包含新物品、图标、参数和你刚排好的四张掉落表。按下面四步放进游戏即可。',
  'export.step1Title': '关掉游戏',
  'export.step1Body': '游戏运行时改文件可能被覆盖，也可能读不到。',
  'export.step2Title': '解压压缩包',
  'export.step2Body':
    '里面是 getmods.php 和 mod 文件夹。浏览器可能给文件名加 (1) 之类后缀，注意别装错。',
  'export.step3Title': '放进游戏目录',
  'export.step3Body':
    '把 getmods.php 和 mod 文件夹放到游戏根目录，也就是 data、img 的旁边。同名直接覆盖。',
  'export.step4Title': '重进游戏',
  'export.step4Body':
    '新开局或读档后生效：打开补给箱、搜低温舱、逛旧货店和便利店，里面就是你在右边排的东西。',
  'export.noteLayersTitle': 'getmods.php 已按你的安装重排。',
  'export.noteLayersBody':
    '第 1 条是空的 mod 容器层，末两条是本模组的 cheat 和它的 0 覆盖层；中间按原顺序保留了你原有的 {count} 层其它模组：{names}。',
  'export.noteLayersNone':
    '第 1 条是空的 mod 容器层，末两条是本模组的 cheat 和它的 0 覆盖层；你原来没有注册别的模组。',
  'export.noteReplaceTitle': '会替换已有的 mod/cheat。',
  'export.noteReplaceBody':
    '装过旧版直接覆盖即可。如果还留着旧版的 Mods/Cheating 文件夹，删掉它——这个版本已经不用了。',
  'export.noteUninstallTitle': '想卸载：',
  'export.noteUninstallBody': '删掉 mod/cheat 文件夹和 getmods.php，游戏就回到原版。',
  'export.zhTitle': '这是中文版 Mod。',
  'export.zhBody':
    '物品名和说明是中文，需要配合汉化版主程序 NEOScavenger.zh-hans.exe（以及装在 mod/zh-hans 的汉化层）才有字库。用原版 exe 启动会显示成方块或空白；显示不出来，就回「参数修改」取消勾选，重新下载英文版。',
  'export.badge': '不含任何游戏原版资源',
  'export.close': '关闭',
  'export.gotIt': '知道了',

  'miss.missingItem': '命名空间「{namespace}」里没有 {key}',
  'miss.missingTable': '掉落表里没有 id={id} 的表',
  'miss.unknownTarget': '无法识别的写法：{text}',
  'issue.unknownTarget': '无法识别的 ID「{text}」',
  'issue.emptyNamespace': '命名空间为空，冒号前面要写 mod 名',
  'issue.format': '格式应为 IDx耐久x数量',
  'issue.durability': '耐久要写成数字，例如 1.0',
  'issue.amount': '数量要写成 最少-最多，例如 1-10',
  'issue.inverted': '数量写反了：最少 {min} 大于最多 {max}',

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
