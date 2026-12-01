import { Modal } from '@/components/common/modal'
import { useI18n } from '@/i18n/context'
import { MOD_NAME } from '@/mod/content'

interface AboutDialogProps {
  readonly onClose: () => void
}

/** 关于面板：先只放一个标题和一段说明，版本、作者、链接之后再补 */
export function AboutDialog({ onClose }: AboutDialogProps) {
  const { t } = useI18n()

  return (
    <Modal title={t('about.title')} closeLabel={t('export.close')} onClose={onClose}>
      <p className="text-sm font-medium text-foreground">{MOD_NAME}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t('about.body')}</p>
    </Modal>
  )
}
