import { Languages } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n/context'

/**
 * 语言切换：图标按钮，点一下在中文 / 英文之间切。
 * 按钮上不写字，用途靠 aria-label 和 title 说明。
 */
export function LanguageToggle() {
  const { locale, setLocale, t } = useI18n()
  const label = t('lang.label')

  return (
    <Button
      size="icon-sm"
      variant="ghost"
      aria-label={label}
      title={`${label} · ${t('lang.switch')}`}
      onClick={() => setLocale(locale === 'en' ? 'zh' : 'en')}
    >
      <Languages />
    </Button>
  )
}
