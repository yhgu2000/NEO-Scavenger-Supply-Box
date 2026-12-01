import type { ReactNode } from 'react'

interface AppHeaderProps {
  readonly title: string
  readonly tagline: string
}

/**
 * 纯展示组件：不持有状态，不读浏览器 API。
 * 换成 .astro 组件时几乎可以原样照搬。
 */
export function AppHeader({ title, tagline }: AppHeaderProps) {
  return (
    <header className="border-b border-border/60">
      <div className="mx-auto w-full max-w-3xl px-6 py-10">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{tagline}</p>
      </div>
    </header>
  )
}

interface AppMainProps {
  readonly children: ReactNode
}

export function AppMain({ children }: AppMainProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-10">
      {children}
    </main>
  )
}

export function AppFooter() {
  return (
    <footer className="mt-auto border-t border-border/60">
      <div className="mx-auto w-full max-w-3xl px-6 py-6 text-xs text-muted-foreground">
        纯静态构建，无后端。
      </div>
    </footer>
  )
}
