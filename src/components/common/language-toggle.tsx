import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n/context'

/**
 * 语言切换：按钮上显示的是"另一种语言"，点一下就换过去。
 */
export function LanguageToggle() {
  const { locale, setLocale, t } = useI18n()

  return (
    <Button
      size="sm"
      variant="ghost"
      aria-label={t('lang.label')}
      onClick={() => setLocale(locale === 'en' ? 'zh' : 'en')}
    >
      {t('lang.switch')}
    </Button>
  )
}
