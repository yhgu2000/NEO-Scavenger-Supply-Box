import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface ExportDialogProps {
  readonly tableCount: number
  readonly onClose: () => void
}

const STEPS: readonly { title: string; detail: string }[] = [
  { title: '关掉游戏', detail: '游戏运行时改文件可能被覆盖，也可能读不到。' },
  {
    title: '解压压缩包',
    detail: '里面是 getmods.php 和 Mods 文件夹。浏览器可能给文件名加 (1) 之类后缀，注意别装错。',
  },
  {
    title: '放进游戏目录',
    detail: '把 getmods.php 和 Mods 文件夹都放到游戏根目录，也就是 data、img 的旁边。同名直接覆盖。',
  },
  { title: '重进游戏', detail: '新开局或读取存档后，掉落表就按你改的来了。' },
]

export function ExportDialog({ tableCount, onClose }: ExportDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-lg rounded-xl bg-background p-6 shadow-lg ring-1 ring-foreground/10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-medium text-foreground">压缩包已开始下载</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              包含 {tableCount} 张改动过的掉落表。按下面四步放进游戏即可。
            </p>
          </div>
          <Button size="sm" variant="ghost" onClick={onClose}>
            关闭
          </Button>
        </div>

        <ol className="mt-5 flex flex-col gap-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs text-secondary-foreground">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm text-foreground">{step.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex flex-col gap-2 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
          <p>
            <span className="text-foreground">会替换你的 getmods.php。</span>
            如果还装了别的模组，需要自己把它们的声明加回去。
          </p>
          <p>
            <span className="text-foreground">想卸载：</span>
            删掉 Mods/Cheating 文件夹和 getmods.php，游戏就回到原版掉落表。
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <Badge variant="outline">不含任何游戏资源文件</Badge>
          <Button size="sm" onClick={onClose}>
            知道了
          </Button>
        </div>
      </div>
    </div>
  )
}
