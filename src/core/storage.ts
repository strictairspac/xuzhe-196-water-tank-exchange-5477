import { meta } from './workspace'
import type { State } from './types'

const key = meta.slug + ':workspace:v1'

export function readState(): State | undefined {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (!data || !Array.isArray(data.items) || !Array.isArray(data.runs) || !Array.isArray(data.handoffs)) return
    if (!['operator', 'reviewer', 'reader'].includes(data.role)) return
    return data
  } catch {
    return undefined
  }
}

export function writeState(state: State) {
  try {
    localStorage.setItem(key, JSON.stringify(state))
    return ''
  } catch {
    return '浏览器无法保存本次更改，请释放存储空间后重试，或先导出交接凭证。'
  }
}

/**
 * 监听同一站点内其他标签页写入的工作区状态。
 * storage 事件只在其他文档触发，本标签页自己的写入不会回环。
 */
export function onExternalState(listener: (state: State | undefined) => void) {
  if (typeof window === 'undefined') return () => {}
  function handler(event: StorageEvent) {
    if (event.storageArea !== localStorage || event.key !== key) return
    listener(readState())
  }
  window.addEventListener('storage', handler)
  return () => window.removeEventListener('storage', handler)
}
