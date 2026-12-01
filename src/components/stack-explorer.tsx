import { useReducer } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { StackEntry, StackGroupMeta } from '@/data/stack'

type GroupFilter = StackGroupMeta['id'] | 'all'

interface FilterState {
  readonly query: string
  readonly group: GroupFilter
}

type FilterAction =
  | { readonly type: 'query/changed'; readonly query: string }
  | { readonly type: 'group/changed'; readonly group: GroupFilter }

const INITIAL_STATE: FilterState = { query: '', group: 'all' }

function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case 'query/changed':
      return { ...state, query: action.query }
    case 'group/changed':
      return { ...state, group: action.group }
    default:
      return state
  }
}

function matches(entry: StackEntry, { query, group }: FilterState): boolean {
  if (group !== 'all' && entry.group !== group) return false
  const keyword = query.trim().toLowerCase()
  if (keyword === '') return true
  return (
    entry.name.toLowerCase().includes(keyword) ||
    entry.role.toLowerCase().includes(keyword) ||
    entry.detail.toLowerCase().includes(keyword)
  )
}

interface StackExplorerProps {
  /** 由页面层传入的可序列化数据 */
  readonly entries: readonly StackEntry[]
  readonly groups: readonly StackGroupMeta[]
}

/**
 * 交互岛：整页唯一持有状态的地方。
 * 状态留在岛内部，展示组件保持纯函数。
 */
export function StackExplorer({ entries, groups }: StackExplorerProps) {
  const [filter, dispatch] = useReducer(filterReducer, INITIAL_STATE)
  const visible = entries.filter((entry) => matches(entry, filter))
  const filters: readonly { id: GroupFilter; label: string }[] = [
    { id: 'all', label: '全部' },
    ...groups.map((group) => ({ id: group.id as GroupFilter, label: group.label })),
  ]

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          value={filter.query}
          placeholder="搜索技术栈…"
          aria-label="搜索技术栈"
          onChange={(event) =>
            dispatch({ type: 'query/changed', query: event.target.value })
          }
          className="sm:max-w-64"
        />
        <div className="flex flex-wrap gap-1.5">
          {filters.map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={filter.group === item.id ? 'secondary' : 'ghost'}
              onClick={() => dispatch({ type: 'group/changed', group: item.id })}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">没有匹配的条目。</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((entry) => (
            <li key={entry.name}>
              <Card size="sm">
                <CardContent className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">
                        {entry.name}
                      </span>
                      <Badge variant="outline" className="shrink-0">
                        {entry.role}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {entry.detail}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
