<script setup lang="ts">
import type { Result } from '../core/types'
import PlotPanel from './PlotPanel.vue'
import MetricsStrip from './MetricsStrip.vue'
defineProps<{ result: Result }>()

function fixed5(value: number) {
  return value.toFixed(5)
}
</script>

<template>
  <div class="result-stack" data-testid="result">
    <section class="panel"><h2>{{ result.headline }}</h2><p>{{ result.summary }}</p><MetricsStrip :metrics="result.metrics" /></section>
    <section v-if="result.water" class="panel water-panel" data-testid="water-plan">
      <h2>清水分水方案</h2>
      <p class="water-note">
        共 {{ result.water.totalBuckets }} 桶清水（每桶 {{ result.water.litersPerBucket }} 升，槽容 {{ result.water.tankLiters }} 升）整桶分完；
        每槽抽出与所领清水等量的槽液后补入清水，清水不含示踪色。达标口径：预计补水后浓度（不四舍五入）≤ {{ result.water.target }} mg/L。
      </p>
      <ul class="water-list">
        <li v-for="row in result.water.allocations" :key="row.group" class="water-row" :data-testid="row.group + '分水'">
          <div class="water-head">
            <h3>{{ row.group }}分水</h3>
            <StatusPill :tone="row.passed ? 'good' : 'warn'">{{ row.passed ? '达标' : '未达标' }}</StatusPill>
          </div>
          <dl class="water-facts">
            <div><dt>领取清水</dt><dd>{{ row.buckets }} 桶（{{ row.buckets * result.water.litersPerBucket }} 升）</dd></div>
            <div><dt>末轮浓度</dt><dd>{{ fixed5(row.before) }} mg/L</dd></div>
            <div><dt>预计补水后浓度</dt><dd>{{ fixed5(row.concentration) }} mg/L</dd></div>
          </dl>
        </li>
      </ul>
      <p class="water-rationale">分水理由：{{ result.water.rationale }}
        入选方案补水后两槽浓度差为 {{ fixed5(result.water.spread) }} mg/L，达标槽数 {{ result.water.passedCount }} / {{ result.water.allocations.length }}。</p>
    </section>
    <section class="panel"><PlotPanel :plot="result.plot" />
      <ul class="findings"><li v-for="finding in result.findings" :key="finding.id">
        <div><h3>{{ finding.title }}</h3><p>{{ finding.detail }}</p></div><StatusPill :tone="finding.tone">{{ finding.value }}</StatusPill>
      </li></ul>
    </section>
  </div>
</template>
