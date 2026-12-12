import type { Field, Scenario } from '../core/types'

export const controls: Field[] = [
  {
    "key": "initial",
    "label": "初始示踪色浓度",
    "type": "number",
    "unit": "mg/L",
    "min": 0,
    "max": 100,
    "step": 0.1
  },
  {
    "key": "target",
    "label": "目标浓度上限",
    "type": "number",
    "unit": "mg/L",
    "min": 0,
    "max": 100,
    "step": 0.1
  }
]

export const scenarios: Scenario[] = [
  {
    "name": "常态去色",
    "description": "复查是否降到 2.5 mg/L。",
    "values": {
      "initial": 10,
      "target": 2.5
    }
  },
  {
    "name": "深度去色",
    "description": "用更低的上限复盘。",
    "values": {
      "initial": 10,
      "target": 1
    }
  },
  {
    "name": "高本底演练",
    "description": "提高起始浓度并记录达标回合。",
    "values": {
      "initial": 18,
      "target": 4
    }
  }
]
