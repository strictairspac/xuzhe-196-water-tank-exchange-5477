export type InputValue = string | number
export type Field = { key: string; label: string; type: 'number' | 'text' | 'select'; unit?: string; min?: number; max?: number; step?: number; options?: string[] }
export type Item = { id: string; name: string; group: string; values: Record<string, InputValue>; note: string }
export type Scenario = { name: string; description: string; values: Record<string, InputValue> }
export type Tone = 'good' | 'warn' | 'neutral'
export type Finding = { id: string; title: string; detail: string; value: string; tone: Tone }
export type Metric = { label: string; value: string; detail: string }
export type Mark = { label: string; value: number; limit?: number; group?: string }
export type PlotBlock = { x: number; y: number; width: number; height: number; label?: string; tone?: Tone }
export type PlotPath = { points: [number, number][]; tone?: Tone; color?: string; filled?: boolean }
export type PlotLayout = { width: number; height: number; blocks?: PlotBlock[]; paths?: PlotPath[] }
export type Plot = { title: string; unit: string; marks: Mark[]; variant: 'bars' | 'line' | 'range' | 'matrix' | 'stack'; layout?: PlotLayout }
export type WaterAllocation = {
  /** 水箱分组名，如「甲槽」；面板标题由它加「分水」构成 */
  group: string
  /** 领取的清水桶数（每桶 1 升），0 表示该槽不领水 */
  buckets: number
  /** 补水后预计浓度（未舍入的全精度值，达标判断用它） */
  concentration: number
  /** 按全精度浓度对照目标上限的达标结果 */
  passed: boolean
  /** 补水前的末轮重放浓度 */
  before: number
}

export type WaterPlan = {
  /** 本轮可分清水总桶数 */
  totalBuckets: number
  /** 每桶升数，也是每槽抽补的升数 */
  litersPerBucket: number
  /** 每槽容量（升） */
  tankLiters: number
  /** 目标浓度上限，达标判断口径 */
  target: number
  /** 各槽分水安排，按分组名排序 */
  allocations: WaterAllocation[]
  /** 达标槽数 */
  passedCount: number
  /** 入选方案补水后的最大浓度差 */
  spread: number
  /** 取舍理由，说明达标槽数与浓度差之间的权衡 */
  rationale: string
}

export type Result = { headline: string; summary: string; metrics: Metric[]; findings: Finding[]; plot: Plot; water?: WaterPlan }
export type Parameters = Record<string, InputValue>

export type Role = 'operator' | 'reviewer' | 'reader'
export type Snapshot = { id: string; at: string; scenario: string; parameters: Parameters; inputs: string[]; result: Result }
export type Handoff = { runId: string; at: string; note: string }
export type State = { items: Item[]; runs: Snapshot[]; handoffs: Handoff[]; role: Role }
