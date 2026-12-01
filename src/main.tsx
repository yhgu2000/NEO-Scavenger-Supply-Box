import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/app'
import '@/index.css'

/**
 * 唯一挂载点。相当于 Astro 页面里的 <App client:only="react" />：
 * 页面其余部分是静态的，只有这里把 React 树接上去。
 */
const container = document.getElementById('root')

if (!container) {
  throw new Error('#root 节点缺失，检查 index.html')
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
