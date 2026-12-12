import type { Finding, Item, Mark, Parameters, Result } from '../core/types'
import { numberLabel as format } from '../core/workspace'
import { planWater } from './water'

export function evaluate(items: Item[], parameters: Parameters): Result {
  const initial = Number(parameters.initial)
  const target = Number(parameters.target)
  const findings: Finding[] = []
  const marks: Mark[] = []
  const tanks = new Map<string, Item[]>()
  let below = 0
  let incomplete = 0
  for (const item of items) {
    const bucket = tanks.get(item.group) ?? []
    bucket.push(item)
    tanks.set(item.group, bucket)
  }
  for (const [name, records] of tanks) {
    const ordered = [...records].sort((a, b) => Number(a.values.order) - Number(b.values.order))
    if (ordered.some((item, index) => Number(item.values.order) !== index + 1)) {
      incomplete++
      findings.push({ id: name, title: name, tone: 'warn', value: '待补录', detail: '抽补编号应从 1 开始连续，且每轮只保留一条。' })
      continue
    }
    let concentration = initial
    let first = initial <= target ? 0 : undefined
    for (const [index, item] of ordered.entries()) {
      const drain = Number(item.values.drain) / 100
      const incoming = Number(item.values.incoming)
      concentration = concentration * (1 - drain) + incoming * drain
      if (first === undefined && concentration <= target) first = index + 1
      marks.push({ label: `${name} · 第 ${index + 1} 轮`, value: concentration, limit: target })
    }
    const passed = concentration <= target
    below += Number(passed)
    const firstText = first === 0 ? '起始已达标' : first === undefined ? '迄今未达标' : `首次在第 ${first} 轮达标`
    findings.push({ id: name, title: name, value: `${format(concentration)} mg/L`, tone: passed ? 'good' : 'warn',
      detail: `${firstText}。${passed ? '末轮仍满足上限。' : '末轮超过上限，请安排补做。'}` })
  }
  const complete = tanks.size - incomplete
  const water = planWater(items, initial, target)
  return {
    headline: !complete ? '等待完整抽补回合' : below < complete ? '有水箱尚未到目标' : incomplete ? '完整回合均达标，仍待补录' : '所选水箱末轮均达标',
    summary: `从 ${format(initial)} mg/L 开始重放。目标上限 ${format(target)} mg/L，以末轮浓度为通过依据。`,
    metrics: [
      { label: '末轮达标', value: `${below} / ${complete}`, detail: '按完整回合分组统计' },
      { label: '记录需补查', value: String(incomplete), detail: '回合缺号或重复的水箱组' },
    ], findings,
    plot: { title: '抽补后的示踪色浓度', unit: 'mg/L', marks, variant: 'bars' },
    water,
  }
}
