import { useRef, useState } from 'react'
import { Info } from 'lucide-react'
import { LanguageToggle } from '@/components/common/language-toggle'
import { AboutDialog } from '@/components/workspace/about-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useI18n } from '@/i18n/context'
import { translateError } from '@/i18n/translate-error'

interface LaunchScreenProps {
  readonly loading: boolean
  readonly error: unknown
  readonly onPick: (files: FileList) => void
}

export function LaunchScreen({ loading, error, onPick }: LaunchScreenProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [aboutOpen, setAboutOpen] = useState(false)
  const { t } = useI18n()

  return (
    <div className="relative flex min-h-svh items-center justify-center bg-background px-6 py-12">
      <div className="absolute top-3 right-4">
        <LanguageToggle />
      </div>

      <div className="w-full max-w-xl">
        <div className="mb-8">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {t('app.title')}
            </h1>
            <Button
              size="icon-xs"
              variant="ghost"
              aria-label={t('header.about')}
              title={t('header.about')}
              onClick={() => setAboutOpen(true)}
            >
              <Info />
            </Button>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{t('launch.tagline')}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('launch.cardTitle')}</CardTitle>
            <CardDescription>{t('launch.cardDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              webkitdirectory=""
              multiple
              disabled={loading}
              onChange={(event) => {
                const { files } = event.target
                if (files && files.length > 0) onPick(files)
                event.target.value = ''
              }}
            />
            <div>
              <Button size="lg" disabled={loading} onClick={() => inputRef.current?.click()}>
                {loading ? t('launch.reading') : t('launch.pick')}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">{t('launch.steamHint')}</p>

            {error ? (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {translateError(error, t)}
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Separator className="my-6" />

        <ul className="flex flex-col gap-2 text-xs text-muted-foreground">
          <li className="flex items-start gap-2">
            <Badge variant="outline" className="mt-0.5 shrink-0">
              {t('launch.noteLocalTitle')}
            </Badge>
            <span>{t('launch.noteLocalBody')}</span>
          </li>
          <li className="flex items-start gap-2">
            <Badge variant="outline" className="mt-0.5 shrink-0">
              {t('launch.noteReadonlyTitle')}
            </Badge>
            <span>{t('launch.noteReadonlyBody')}</span>
          </li>
          <li className="flex items-start gap-2">
            <Badge variant="outline" className="mt-0.5 shrink-0">
              {t('launch.noteAssetsTitle')}
            </Badge>
            <span>{t('launch.noteAssetsBody')}</span>
          </li>
        </ul>
      </div>

      {aboutOpen ? <AboutDialog onClose={() => setAboutOpen(false)} /> : null}
    </div>
  )
}
