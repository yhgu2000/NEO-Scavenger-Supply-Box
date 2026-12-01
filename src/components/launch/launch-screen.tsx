import { useRef } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

interface LaunchScreenProps {
  readonly loading: boolean
  readonly error: string | null
  readonly onPick: (files: FileList) => void
}

export function LaunchScreen({ loading, error, onPick }: LaunchScreenProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-6 py-12">
      <div className="w-full max-w-xl">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            NEO Cheatings
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            为 NEO Scavenger 制作作弊模组：查看物品，改掉落表，导出一个可以直接放进游戏的覆盖包。
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>第一步：选择游戏目录</CardTitle>
            <CardDescription>
              选中 NEO Scavenger 的安装目录，也就是里面能看到 data 和 img 两个文件夹的那一层。
            </CardDescription>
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
              <Button
                size="lg"
                disabled={loading}
                onClick={() => inputRef.current?.click()}
              >
                {loading ? '正在读取…' : '选择游戏目录'}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              Steam 用户：库 → 右键 NEO Scavenger → 管理 → 浏览本地文件，把那个目录选进来。
            </p>

            {error ? (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Separator className="my-6" />

        <ul className="flex flex-col gap-2 text-xs text-muted-foreground">
          <li className="flex items-start gap-2">
            <Badge variant="outline" className="mt-0.5 shrink-0">
              本地
            </Badge>
            <span>
              文件的读取、解析、编辑全部在浏览器里完成，不上传任何内容，站点也没有后端。
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Badge variant="outline" className="mt-0.5 shrink-0">
              只读
            </Badge>
            <span>
              工具不会修改你的游戏文件。改动以压缩包形式下载，放不放进游戏由你决定。
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Badge variant="outline" className="mt-0.5 shrink-0">
              无素材
            </Badge>
            <span>
              站点不包含任何游戏文件或美术资源，物品信息全部实时读自你本地的游戏目录。
            </span>
          </li>
        </ul>
      </div>
    </div>
  )
}
