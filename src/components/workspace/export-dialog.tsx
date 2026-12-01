import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n/context'
import type { MessageKey } from '@/i18n/messages'

interface ExportDialogProps {
  readonly onClose: () => void
}

const STEPS: readonly { title: MessageKey; body: MessageKey }[] = [
  { title: 'export.step1Title', body: 'export.step1Body' },
  { title: 'export.step2Title', body: 'export.step2Body' },
  { title: 'export.step3Title', body: 'export.step3Body' },
  { title: 'export.step4Title', body: 'export.step4Body' },
]

export function ExportDialog({ onClose }: ExportDialogProps) {
  const { t } = useI18n()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl bg-card p-6 shadow-lg ring-1 ring-border">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-medium text-foreground">{t('export.title')}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t('export.body')}</p>
          </div>
          <Button size="sm" variant="ghost" onClick={onClose}>
            {t('export.close')}
          </Button>
        </div>

        <ol className="mt-5 flex flex-col gap-3">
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
            <span className="text-foreground">{t('export.noteReplaceTitle')}</span>{' '}
            {t('export.noteReplaceBody')}
          </p>
          <p>
            <span className="text-foreground">{t('export.noteUninstallTitle')}</span>{' '}
            {t('export.noteUninstallBody')}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <Badge variant="outline">{t('export.badge')}</Badge>
          <Button size="sm" onClick={onClose}>
            {t('export.gotIt')}
          </Button>
        </div>
      </div>
    </div>
  )
}
