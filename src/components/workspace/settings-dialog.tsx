import { Modal } from '@/components/common/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useI18n } from '@/i18n/context'
import {
  BOX_LIMITS,
  ORIGINAL_SKILL_POINTS,
  SKILL_POINTS_LIMITS,
  clampBoxSize,
  clampSkillPoints,
  type ModSettings,
} from '@/mod/settings'

interface SettingsDialogProps {
  readonly settings: ModSettings
  readonly installed: boolean
  readonly onChange: (settings: ModSettings) => void
  readonly onClose: () => void
}

/** 参数修改：技能点数、补给箱容量，改完直接写进导出的包 */
export function SettingsDialog({ settings, installed, onChange, onClose }: SettingsDialogProps) {
  const { t } = useI18n()

  return (
    <Modal
      title={t('settings.title')}
      description={t('settings.intro')}
      closeLabel={t('settings.close')}
      onClose={onClose}
      footer={
        <Button size="sm" onClick={onClose}>
          {t('settings.close')}
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-foreground">{t('settings.skillPoints')}</span>
            <Input
              type="number"
              min={SKILL_POINTS_LIMITS.min}
              max={SKILL_POINTS_LIMITS.max}
              value={settings.skillPoints}
              aria-label={t('settings.skillPoints')}
              className="h-8 w-24 text-center font-mono"
              onChange={(event) => {
                const next = Number(event.target.value)
                if (Number.isFinite(next)) {
                  onChange({ ...settings, skillPoints: clampSkillPoints(next) })
                }
              }}
            />
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {t('settings.skillPointsHint', { original: ORIGINAL_SKILL_POINTS })}
          </p>
        </div>

        <div>
          <p className="text-sm text-foreground">{t('settings.boxTitle')}</p>
          <div className="mt-2 flex items-center gap-2">
            <Input
              type="number"
              min={BOX_LIMITS.min}
              max={BOX_LIMITS.max}
              value={settings.boxWidth}
              aria-label={t('settings.boxWidth')}
              className="h-8 w-20 text-center font-mono"
              onChange={(event) => {
                const next = Number(event.target.value)
                if (Number.isFinite(next)) {
                  onChange({ ...settings, boxWidth: clampBoxSize(next) })
                }
              }}
            />
            <span className="text-xs text-muted-foreground">×</span>
            <Input
              type="number"
              min={BOX_LIMITS.min}
              max={BOX_LIMITS.max}
              value={settings.boxHeight}
              aria-label={t('settings.boxHeight')}
              className="h-8 w-20 text-center font-mono"
              onChange={(event) => {
                const next = Number(event.target.value)
                if (Number.isFinite(next)) {
                  onChange({ ...settings, boxHeight: clampBoxSize(next) })
                }
              }}
            />
            <span className="text-xs text-muted-foreground">{t('settings.boxUnit')}</span>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">{t('settings.boxHint')}</p>
        </div>

        <p className="rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
          {installed ? t('settings.loaded') : t('settings.fallback')}
        </p>
      </div>
    </Modal>
  )
}
