import { useReducer, useState } from 'react'
import { ItemGrid } from '@/components/items/item-grid'
import { ModEditor } from '@/components/mod/mod-editor'
import { AboutDialog } from '@/components/workspace/about-dialog'
import { ExportDialog } from '@/components/workspace/export-dialog'
import { WorkspaceHeader } from '@/components/workspace/header'
import { SettingsDialog } from '@/components/workspace/settings-dialog'
import type { ResetTarget } from '@/components/workspace/reset-menu'
import { useI18n } from '@/i18n/context'
import type { Locale } from '@/i18n/messages'
import type { ItemType } from '@/lib/game/catalog'
import type { LoadedGame } from '@/lib/game/load-game'
import { appendRef, createItemRef, type TreasureToken } from '@/lib/game/item-code'
import { downloadBytes } from '@/lib/download'
import { MOD_ARCHIVE_NAME, buildModZip } from '@/mod/export'
import { PRESET_SETTINGS, presetInitials } from '@/mod/presets'
import { VANILLA_SETTINGS, type ModSettings } from '@/mod/settings'
import { getSlotDefinition, type SlotId } from '@/mod/slots'

interface WorkspaceState {
  readonly slot: SlotId
  readonly content: Record<SlotId, readonly TreasureToken[]>
}

type WorkspaceAction =
  | { readonly type: 'slot/selected'; readonly slot: SlotId }
  | {
      readonly type: 'tokens/changed'
      readonly slot: SlotId
      readonly tokens: readonly TreasureToken[]
    }
  | {
      readonly type: 'content/replaced'
      readonly content: Record<SlotId, readonly TreasureToken[]>
    }

function workspaceReducer(state: WorkspaceState, action: WorkspaceAction): WorkspaceState {
  switch (action.type) {
    case 'slot/selected':
      return { ...state, slot: action.slot }
    case 'tokens/changed':
      return { ...state, content: { ...state.content, [action.slot]: action.tokens } }
    case 'content/replaced':
      return { ...state, content: action.content }
    default:
      return state
  }
}

interface WorkspaceProps {
  readonly game: LoadedGame
  readonly onReset: () => void
}

export function Workspace({ game, onReset }: WorkspaceProps) {
  const { locale } = useI18n()
  const [state, dispatch] = useReducer(
    workspaceReducer,
    game.initials,
    (content): WorkspaceState => ({ slot: 'supply', content }),
  )
  const [settings, setSettings] = useState<ModSettings>(game.settings)
  // null = 还没手动勾过，模组文案跟着界面语言走；勾/取消之后就由玩家说了算
  const [outputLocale, setOutputLocale] = useState<Locale | null>(null)
  /** 每从左边点一件物品 +1，右侧列表据此滚到新加的那行 */
  const [appendTick, setAppendTick] = useState(0)
  const [exportOpen, setExportOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const { catalog, directory, stats } = game
  const modLocale = outputLocale ?? locale

  const issueCount = Object.values(state.content)
    .flat()
    .filter((token) => token.kind === 'ref' && token.ref.issue !== null).length

  function handlePick(item: ItemType) {
    const slot = getSlotDefinition(state.slot)

    const ref = createItemRef({
      // 引用同一命名空间时不写前缀，跨命名空间才写
      namespace: item.namespace === slot.namespace ? null : item.namespace,
      groupId: item.groupId,
      subgroupId: item.subgroupId,
      min: 1,
      max: 1,
    })

    dispatch({
      type: 'tokens/changed',
      slot: state.slot,
      tokens: appendRef(state.content[state.slot], ref),
    })
    setAppendTick((tick) => tick + 1)
  }

  function handleReset(target: ResetTarget) {
    if (target === 'preset') {
      dispatch({ type: 'content/replaced', content: presetInitials() })
      setSettings(PRESET_SETTINGS)
      return
    }

    if (target === 'vanilla') {
      dispatch({ type: 'content/replaced', content: game.vanilla })
      setSettings(VANILLA_SETTINGS)
      return
    }

    dispatch({ type: 'content/replaced', content: game.initials })
    setSettings(game.settings)
  }

  function handleExport() {
    if (issueCount > 0) return
    downloadBytes(
      MOD_ARCHIVE_NAME,
      buildModZip({
        content: state.content,
        settings,
        getModsLayers: game.getMods.layers,
        locale: modLocale,
        wraithRow: game.wraithRow,
      }),
      'application/zip',
    )
    setExportOpen(true)
  }

  return (
    <div className="flex h-svh flex-col bg-background">
      <WorkspaceHeader
        directoryName={directory.name}
        stats={stats}
        modItems={catalog.modItems.length}
        issueCount={issueCount}
        onChangeFolder={onReset}
        onAbout={() => setAboutOpen(true)}
        onSettings={() => setSettingsOpen(true)}
        onDownload={handleExport}
        onReset={handleReset}
      />

      <div className="flex min-h-0 flex-1">
        <ItemGrid items={catalog.allItems} directory={directory} onPick={handlePick} />
        <ModEditor
          catalog={catalog}
          directory={directory}
          activeSlot={state.slot}
          content={state.content}
          initials={game.initials}
          appendTick={appendTick}
          onSelectSlot={(slot) => dispatch({ type: 'slot/selected', slot })}
          onTokensChange={(slot, tokens) => dispatch({ type: 'tokens/changed', slot, tokens })}
        />
      </div>

      {settingsOpen ? (
        <SettingsDialog
          settings={settings}
          installed={game.installed}
          wraithAvailable={game.wraithRow !== null}
          chinese={modLocale === 'zh'}
          chineseFollowsLocale={outputLocale === null}
          onChineseChange={(chinese) => setOutputLocale(chinese ? 'zh' : 'en')}
          onChange={setSettings}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}

      {aboutOpen ? <AboutDialog onClose={() => setAboutOpen(false)} /> : null}

      {exportOpen ? (
        <ExportDialog
          chinese={modLocale === 'zh'}
          getMods={game.getMods}
          onClose={() => setExportOpen(false)}
        />
      ) : null}
    </div>
  )
}
