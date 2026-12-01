import { AppFooter, AppHeader, AppMain } from '@/components/layout/app-shell'
import { StackExplorer } from '@/components/stack-explorer'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { CONVENTIONS, STACK, STACK_GROUPS } from '@/data/stack'

/**
 * 页面层：只做组合与数据传递，不写业务逻辑，也不持有状态。
 * 对应 Astro 里的页面文件（src/pages/index.astro）。
 */
export function App() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <AppHeader
        title="NEO Cheatings"
        tagline="NEO Scavenger 存档与物品工具 · 骨架就绪"
      />

      <AppMain>
        <Card>
          <CardHeader>
            <CardTitle>这套骨架的约定</CardTitle>
            <CardDescription>
              按 Astro 的思路写 React：结构静态、状态内聚、数据先行。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {CONVENTIONS.map((line) => (
                <li key={line} className="flex gap-2">
                  <span aria-hidden className="text-border">
                    —
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Separator />

        <StackExplorer entries={STACK} groups={STACK_GROUPS} />
      </AppMain>

      <AppFooter />
    </div>
  )
}
