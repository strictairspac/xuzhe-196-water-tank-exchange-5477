import type { Item, WaterAllocation, WaterPlan } from '../core/types'

/** 下课前剩余的清水桶数，每桶 1 升 */
export const WATER_BUCKETS = 12
/** 每桶清水的体积（升），也是每槽一次抽出并补入的体积 */
export const LITERS_PER_BUCKET = 1
/** 每个水槽的容量（升） */
export const TANK_LITERS = 100

const EPS = 1e-9

function orderGroup(items: Item[]) {
  return new Map([...new Set(items.map(item => item.group))]
    .sort((a, b) => a.localeCompare(b, 'zh-CN'))
    .map(group => [group, items.filter(item => item.group === group)
      .sort((a, b) => Number(a.values.order) - Number(b.values.order))]))
}

/**
 * 分组回合必须从 1 开始连续且每轮一条，才能参与末轮浓度重放和分水。
 */
function isComplete(ordered: Item[]) {
  return ordered.length > 0 && ordered.every((item, index) => Number(item.values.order) === index + 1)
}

/**
 * 与 analysis.ts 同一口径的分段抽补守恒重放，返回末轮浓度。
 */
function finalConcentration(ordered: Item[], initial: number) {
  let concentration = initial
  for (const item of ordered) {
    const drain = Number(item.values.drain) / 100
    concentration = concentration * (1 - drain) + Number(item.values.incoming) * drain
  }
  return concentration
}

/**
 * 一次抽补：先抽出 n 升充分混匀的槽液，再补入等量不含示踪色的清水。
 * 示踪色总量不变而体积恢复，故新浓度 = 末轮浓度 ×（容量 - 抽补升数）/ 容量。
 */
export function diluteConcentration(before: number, buckets: number) {
  return before * (TANK_LITERS - buckets * LITERS_PER_BUCKET) / TANK_LITERS
}

function buildPlan(
  finals: Map<string, number>,
  bucketsByGroup: number[],
  target: number,
): { allocations: WaterAllocation[]; passedCount: number; spread: number } {
  const allocations: WaterAllocation[] = []
  let passedCount = 0
  let max = -Infinity
  let min = Infinity
  for (const [index, group] of [...finals.keys()].entries()) {
    const buckets = bucketsByGroup[index]
    const before = finals.get(group)!
    const concentration = diluteConcentration(before, buckets)
    const passed = concentration <= target + EPS
    if (passed) passedCount++
    max = Math.max(max, concentration)
    min = Math.min(min, concentration)
    allocations.push({ group, buckets, concentration, passed, before })
  }
  return { allocations, passedCount, spread: finals.size > 1 ? max - min : 0 }
}

function explainRationing(
  finals: Map<string, number>,
  chosen: WaterAllocation[],
  target: number,
  passedCount: number,
  groupCount: number,
): string {
  const minimums = [...finals.keys()].map(group => {
    const before = finals.get(group)!
    // before*(100-n)/100 <= target  =>  n >= 100*(1 - target/before)
    const minimum = Math.ceil(TANK_LITERS * (1 - target / before) - EPS)
    return { group, before, minimum }
  })
  const sumMinimum = minimums.reduce((total, row) => total + Math.max(0, row.minimum), 0)
  const leader = chosen.find(row => row.passed)
  if (passedCount === 0) {
    return `${WATER_BUCKETS} 桶清水即使全给单槽也无法让任何一槽达标（达标至少需要的桶数合计 ${sumMinimum} 桶，超过现有清水），本次以补水后浓度差最小为分法。`
  }
  if (passedCount < groupCount) {
    const parts = minimums
      .map(row => `${row.group}末轮 ${row.before.toFixed(5)} mg/L，达标至少领 ${row.minimum} 桶`)
      .join('；')
    const tail = leader
      ? `本方案让${leader.group}达标（领 ${leader.buckets} 桶），并在最多 ${passedCount} 槽达标的前提下取补水后浓度差最小的分法；浓度差再小的分法会使达标槽数降到 ${passedCount - 1}，按先保达标槽数的原则不予采用。`
      : ''
    return `${parts}；两槽同时达标共需 ${sumMinimum} 桶，超过 ${WATER_BUCKETS} 桶，故最多只能 ${passedCount} 槽达标。${tail}`
  }
  return `全部 ${groupCount} 槽均可达标，本方案在全部达标的分法中取补水后浓度差最小的一种。`
}

/**
 * 按当次重放的末轮浓度分配 12 桶清水。
 * 规则：12 桶整桶分完、允许某槽不领；先让尽可能多的槽补水后达标，
 * 再在达标槽数相同的方案里取补水后浓度差最小的；
 * 仍并列时按分组顺序把水分给靠前的槽，保证结果唯一可复查。
 */
export function planWater(items: Item[], initial: number, target: number): WaterPlan | undefined {
  const grouped = orderGroup(items)
  const finals = new Map<string, number>()
  for (const [group, ordered] of grouped) {
    if (!isComplete(ordered)) continue
    finals.set(group, finalConcentration(ordered, initial))
  }
  const groupCount = finals.size
  if (!groupCount) return undefined

  let best: { allocations: WaterAllocation[]; passedCount: number; spread: number } | undefined

  function visit(groupIndex: number, remaining: number, buckets: number[]) {
    if (groupIndex === groupCount - 1) {
      const candidate = buildPlan(finals, [...buckets, remaining], target)
      if (!best
        || candidate.passedCount > best.passedCount
        || (candidate.passedCount === best.passedCount && candidate.spread < best.spread - EPS)) {
        best = candidate
      }
      return
    }
    for (let take = 0; take <= remaining; take++) {
      visit(groupIndex + 1, remaining - take, [...buckets, take])
    }
  }
  visit(0, WATER_BUCKETS, [])

  const chosen = best!
  return {
    totalBuckets: WATER_BUCKETS,
    litersPerBucket: LITERS_PER_BUCKET,
    tankLiters: TANK_LITERS,
    target,
    allocations: chosen.allocations,
    passedCount: chosen.passedCount,
    spread: chosen.spread,
    rationale: explainRationing(finals, chosen.allocations, target, chosen.passedCount, groupCount),
  }
}
