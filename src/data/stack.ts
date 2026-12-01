/**
 * 静态数据层 —— 相当于 Astro 页面 frontmatter / content collection 里的数据。
 *
 * 约定：
 * 1. 只导出常量，模块顶层求值，不做异步请求；
 * 2. 数据结构只用可序列化的字面量，方便将来整体搬到服务端或 .astro 文件里；
 * 3. 组件不"自己找数据"，由页面层把它们传下去。
 */

export type StackGroup = 'language' | 'build' | 'ui' | 'state'

export interface StackEntry {
  readonly name: string
  readonly role: string
  readonly group: StackGroup
  readonly detail: string
}

export interface StackGroupMeta {
  readonly id: StackGroup
  readonly label: string
}

export const STACK_GROUPS: readonly StackGroupMeta[] = [
  { id: 'language', label: '语言' },
  { id: 'build', label: '构建' },
  { id: 'ui', label: '界面' },
  { id: 'state', label: '状态' },
]

export const STACK: readonly StackEntry[] = [
  {
    name: 'TypeScript',
    role: '语言',
    group: 'language',
    detail: 'strict + verbatimModuleSyntax，类型错误在 build 阶段就拦住。',
  },
  {
    name: 'Vite',
    role: '构建',
    group: 'build',
    detail: '产物是纯静态 dist/，不依赖任何服务端运行时。',
  },
  {
    name: 'React 19',
    role: '框架',
    group: 'ui',
    detail: '单页、单入口；组件默认无副作用，交互下沉到岛。',
  },
  {
    name: 'Tailwind CSS',
    role: '样式',
    group: 'ui',
    detail: 'v4 的 Vite 插件直连，样式即类名，没有额外 CSS 文件。',
  },
  {
    name: 'shadcn/ui',
    role: '组件',
    group: 'ui',
    detail: '源码直接进仓库（components/ui），改样式不用绕库。',
  },
  {
    name: 'useState / useReducer',
    role: '状态',
    group: 'state',
    detail: '只用 React 自带状态，不引全局 store。',
  },
]

export const CONVENTIONS: readonly string[] = [
  '单页，不引路由：页面结构固定在 src/app，导航走锚点。',
  '渲染期不读 window / localStorage，浏览器 API 只在 effect 内碰。',
  '页面级组件只接收可序列化 props，不传函数，不隐式共享状态。',
  '交互逻辑集中在最外层的"岛"，展示组件保持纯函数。',
  '静态数据统一放 src/data，组件通过 props 获取。',
]
