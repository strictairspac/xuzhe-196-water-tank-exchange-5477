import type { Field, Item } from '../core/types'

export const fields: Field[] = [
  {
    "key": "order",
    "label": "回合编号",
    "type": "number",
    "unit": "",
    "min": 1,
    "max": 99,
    "step": 1
  },
  {
    "key": "drain",
    "label": "抽出再补比例",
    "type": "number",
    "unit": "%",
    "min": 0,
    "max": 100,
    "step": 1
  },
  {
    "key": "incoming",
    "label": "补液色浓度",
    "type": "number",
    "unit": "mg/L",
    "min": 0,
    "max": 100,
    "step": 0.1
  }
]

export const seedRecords: Item[] = [
  {
    "id": "196-1",
    "name": "甲槽首回",
    "group": "甲槽",
    "note": "取样杯读完再补。",
    "values": {
      "order": 1,
      "drain": 32,
      "incoming": 0
    }
  },
  {
    "id": "196-2",
    "name": "甲槽补读",
    "group": "甲槽",
    "note": "补液在上次实验留有本底。",
    "values": {
      "order": 2,
      "drain": 35,
      "incoming": 1
    }
  },
  {
    "id": "196-3",
    "name": "甲槽第三回",
    "group": "甲槽",
    "note": "抽出约三分之一。",
    "values": {
      "order": 3,
      "drain": 34,
      "incoming": 0
    }
  },
  {
    "id": "196-4",
    "name": "甲槽终读",
    "group": "甲槽",
    "note": "预留最后一次观察。",
    "values": {
      "order": 4,
      "drain": 35,
      "incoming": 0
    }
  },
  {
    "id": "196-5",
    "name": "乙槽首回",
    "group": "乙槽",
    "note": "使用较小抽补器。",
    "values": {
      "order": 1,
      "drain": 31,
      "incoming": 0
    }
  },
  {
    "id": "196-6",
    "name": "乙槽补读",
    "group": "乙槽",
    "note": "换用标准水源。",
    "values": {
      "order": 2,
      "drain": 46,
      "incoming": 0
    }
  },
  {
    "id": "196-7",
    "name": "乙槽终读",
    "group": "乙槽",
    "note": "末回合再次确认目标。",
    "values": {
      "order": 3,
      "drain": 41,
      "incoming": 0
    }
  }
]
