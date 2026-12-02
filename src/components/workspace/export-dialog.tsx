import { Modal } from '@/components/common/modal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n/context'
import type { MessageKey } from '@/i18n/messages'
import type { GetModsPlan } from '@/mod/getmods'

interface ExportDialogProps {
  /** 这次下载的是不是中文版 */
  readonly chinese: boolean
  /** getmods.php 的重排结果，用来说明别的模组有没有被保住 */
  readonly getMods: GetModsPlan
  readonly onClose: () => void
}

const STEPS: readonly { title: MessageKey; body: MessageKey }[] = [
  { title: 'export.step1Title', body: 'export.step1Body' },
  { title: 'export.step2Title', body: 'export.step2Body' },
  { title: 'export.step3Title', body: 'export.step3Body' },
  { title: 'export.step4Title', body: 'export.step4Body' },
]

/** 下载完的安装说明 */
export function ExportDialog({ chinese, getMods, onClose }: ExportDialogProps) {
  const { t } = useI18n()
  const keptNames = getMods.kept.map((layer) => `${layer.name} → ${layer.url}`).join(', ')

  return (
    <Modal
      title={t('export.title')}
      description={t('export.body')}
      closeLabel={t('export.close')}
      onClose={onClose}
      width="max-w-lg"
      footer={
        <Button size="sm" onClick={onClose}>
          {t('export.gotIt')}
        </Button>
      }
    >
      <ol className="flex flex-col gap-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-3">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs text-secondary-foreground">
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="text-sm text-foreground">{t(step.title)}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{t(step.body)}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-5 flex flex-col gap-2 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
        <p>
          <span className="text-foreground">{t('export.noteLayersTitle')}</span>{' '}
          {getMods.kept.length > 0
            ? t('export.noteLayersBody', { count: getMods.kept.length, names: keptNames })
            : t('export.noteLayersNone')}
        </p>
        <p>
          <span className="text-foreground">{t('export.noteReplaceTitle')}</span>{' '}
          {t('export.noteReplaceBody')}
        </p>
        <p>
          <span className="text-foreground">{t('export.noteUninstallTitle')}</span>{' '}
          {t('export.noteUninstallBody')}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Badge variant="outline">{t('export.badge')}</Badge>
      </div>

      {chinese ? (
        <div className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs">
          <p className="text-foreground">{t('export.zhTitle')}</p>
          <p className="mt-1 text-muted-foreground">{t('export.zhBody')}</p>
        </div>
      ) : null}
    </Modal>
  )
}
