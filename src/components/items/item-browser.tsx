import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { GameCatalog, ItemType } from '@/lib/game/catalog'
import type { GameDirectory } from '@/lib/game/directory'

interface ItemBrowserProps {
  readonly catalog: GameCatalog
  readonly directory: GameDirectory
}

function matches(item: ItemType, keyword: string): boolean {
  return (
    item.name.toLowerCase().includes(keyword) ||
    item.desc.toLowerCase().includes(keyword) ||
    item.key.includes(keyword)
  )
}

export function ItemBrowser({ catalog, directory }: ItemBrowserProps) {
  const [query, setQuery] = useState('')
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [imageIndex, setImageIndex] = useState(0)

  const keyword = query.trim().toLowerCase()
  const groups =
    keyword === ''
      ? catalog.groups
      : catalog.groups
          .map((group) => ({
            ...group,
            items: group.items.filter((item) => matches(item, keyword)),
          }))
          .filter((group) => group.items.length > 0)

  const hitCount = groups.reduce((sum, group) => sum + group.items.length, 0)
  const current =
    (selectedKey ? catalog.itemByKey.get(selectedKey) : undefined) ??
    groups[0]?.items[0] ??
    null

  const imageUrl =
    current && current.images.length > 0
      ? directory.imageUrl(current.images[Math.min(imageIndex, current.images.length - 1)] ?? '')
      : null

  return (
    <>
      <aside className="flex w-80 shrink-0 flex-col border-r border-border/60">
        <div className="flex flex-col gap-2 border-b border-border/60 p-3">
          <Input
            value={query}
            placeholder="搜索物品名、描述或代码"
            aria-label="搜索物品"
            onChange={(event) => setQuery(event.target.value)}
          />
          <span className="text-xs text-muted-foreground">
            {keyword === '' ? `${catalog.items.length} 件物品` : `${hitCount} 个结果`}
          </span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
          {groups.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">没有匹配的物品。</p>
          ) : null}

          {groups.map((group) => (
            <section key={group.id} className="mb-2">
              <h3 className="sticky top-0 z-10 bg-background px-2 py-1 text-xs text-muted-foreground">
                组 {group.id} · {group.items.length} 件
              </h3>
              {group.items.map((item) => {
                const active = current?.key === item.key
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setSelectedKey(item.key)
                      setImageIndex(0)
                    }}
                    className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors ${
                      active
                        ? 'bg-secondary text-secondary-foreground'
                        : 'text-foreground hover:bg-muted'
                    }`}
                  >
                    <span className="w-12 shrink-0 font-mono text-xs text-muted-foreground">
                      {item.key}
                    </span>
                    <span className="truncate">{item.name}</span>
                  </button>
                )
              })}
            </section>
          ))}
        </div>
      </aside>

      <section className="min-h-0 flex-1 overflow-y-auto">
        {current ? (
          <div className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
            <div className="flex items-center justify-center rounded-xl bg-muted/40 p-6">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={current.name}
                  className="max-h-44 object-contain"
                  style={{ imageRendering: 'pixelated' }}
                />
              ) : (
                <span className="text-sm text-muted-foreground">img 目录里没有这张图</span>
              )}
            </div>

            {current.images.length > 1 ? (
              <div className="flex flex-wrap gap-1.5">
                {current.images.map((name, index) => (
                  <Button
                    key={name}
                    size="xs"
                    variant={index === imageIndex ? 'secondary' : 'ghost'}
                    onClick={() => setImageIndex(index)}
                  >
                    {name.replace(/\.png$/i, '')}
                  </Button>
                ))}
              </div>
            ) : null}

            <div>
              <h2 className="text-lg font-medium text-foreground">{current.name}</h2>
              <div className="mt-1 flex items-center gap-2">
                <Badge variant="outline">组 {current.groupId}</Badge>
                <Badge variant="outline">子组 {current.subgroupId}</Badge>
                <span className="font-mono text-xs text-muted-foreground">{current.key}</span>
              </div>
              {current.desc ? (
                <p className="mt-3 text-sm text-muted-foreground">{current.desc}</p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2 rounded-lg bg-muted/60 p-3">
              <span className="text-xs text-muted-foreground">作弊码（数量 1 个）</span>
              <div className="flex items-center gap-2">
                <code className="flex-1 font-mono text-sm text-foreground">
                  {current.key}x1.0x1-1
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    void navigator.clipboard.writeText(`${current.key}x1.0x1-1`)
                  }}
                >
                  复制
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                改掉落表时不用手动填代码，直接在掉落表里搜物品名添加即可。
              </p>
            </div>
          </div>
        ) : (
          <p className="p-8 text-sm text-muted-foreground">左侧选一件物品看看。</p>
        )}
      </section>
    </>
  )
}
