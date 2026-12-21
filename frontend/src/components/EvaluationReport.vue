<script setup>
import { labels } from '../service.js'
import { ms, percent, statusText } from '../evaluationBoard.js'

defineProps({
  latest: { type: Object, default: null },
  arms: { type: Array, default: () => [] },
})
const status = (value) => statusText(value, labels)
</script>
<template>
  <section class="panel">
    <div class="spread section-head">
      <div>
        <h2>独立多跳对照</h2>
        <p class="muted">
          同一批新题，固定题目与参考段落，比较四个检索方案。未启用任何重排。
        </p>
      </div>
      <span v-if="latest" class="tag">{{ latest.dataset.label }}</span>
      <span v-else class="tag warn">暂无报告</span>
    </div>
    <template v-if="latest">
      <p class="muted">
        题面、参考答案段落与来源在冻结后不再修改。题目由工程人员依据当前教学资料编写，
        未经过独立医学审稿；题集 SHA256 <code>{{ latest.dataset.digest.slice(0, 16) }}…</code>。
      </p>
      <div class="chips spec">
        <span class="chip">题目 <b>{{ latest.dataset.question_count }}</b></span>
        <span class="chip">轮次 <b>{{ latest.rounds }}</b></span>
        <span class="chip">候选上限 <b>{{ latest.settings.candidate_limit }}</b></span>
        <span class="chip">引用上限 <b>{{ latest.settings.limit }}</b></span>
        <span class="chip">生成器 <b>{{ latest.settings.generator }}</b></span>
        <span class="chip">重排 <b>{{ latest.settings.scorer === 'rules' ? '未启用' : latest.settings.scorer }}</b></span>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>检索方案</th>
              <th>两跳完整</th>
              <th>三跳完整</th>
              <th>整体完整率</th>
              <th class="num">证据覆盖</th>
              <th class="num">引用精确</th>
              <th class="num">P50</th>
              <th class="num">P95</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="arm in arms" :key="arm.key" :class="{ best: arm.best }">
              <td>
                <b>{{ arm.label }}</b>
                <small class="code">{{ arm.mode }}{{ arm.semantic ? ' + vector' : '' }}</small>
              </td>
              <td>
                {{ arm.summary.by_hops['2'].complete }}/{{ arm.summary.by_hops['2'].total }}
              </td>
              <td>
                {{ arm.summary.by_hops['3'].complete }}/{{ arm.summary.by_hops['3'].total }}
              </td>
              <td class="bar-cell">
                <progress
                  :value="arm.summary.complete_rate"
                  max="1"
                  :aria-label="arm.label + '完整率'"
                ></progress>
                <b>{{ percent(arm.summary.complete_rate) }}</b>
              </td>
              <td class="num">{{ percent(arm.summary.evidence_recall) }}</td>
              <td class="num">{{ percent(arm.summary.citation_precision) }}</td>
              <td class="num">{{ ms(arm.summary.request_ms?.p50) }}</td>
              <td class="num">{{ ms(arm.summary.request_ms?.p95) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="muted footnote">
        完整回答要求状态为 answered、引用摘要与原文版本校验通过、且覆盖全部预期支持段落。
        参考集合按冻结 JSON 严格匹配，同义终点替代段落按缺失计。证据覆盖与引用精确率按题
        平均；无引用记零。请求耗时含 HTTP 往返。
      </p>
      <details class="failures">
        <summary>未答全明细（{{ latest.missing.length }} 条）</summary>
        <div v-for="arm in arms" :key="arm.key" class="failure-group">
          <h4>
            {{ arm.label }}
            <small>{{ arm.failed.length }} / {{ arm.summary.total }} 未答全</small>
          </h4>
          <p v-if="!arm.failed.length" class="muted">全部答全。</p>
          <p v-for="row in arm.failed" :key="row.id" class="failure">
            <b>{{ row.id }}</b> · {{ status(row.status) }} · {{ row.question }}
            <small v-if="row.missing.length">缺失：{{ row.missing.join('、') }}</small>
            <small v-if="row.extra.length">额外：{{ row.extra.join('、') }}</small>
          </p>
        </div>
      </details>
    </template>
    <p v-else class="empty">
      尚未生成独立多跳评测报告。运行
      <code>python -m benchmarks.independent_eval</code> 后刷新。
    </p>
  </section>
</template>
<style scoped>
.section-head {
  margin-bottom: 12px;
}
.section-head p {
  margin: 3px 0 0;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px;
  border-radius: 7px;
  background: var(--shade);
  color: var(--body);
  font-size: 13px;
  line-height: 1.5;
}
.chip b {
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}
.spec {
  margin: 12px 0;
}
.table-wrap {
  overflow-x: auto;
  margin-top: 10px;
}
.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
.table th,
.table td {
  padding: 10px 11px;
  border-bottom: 1px solid var(--line);
  text-align: left;
  white-space: nowrap;
}
.table th {
  color: var(--muted);
  font-size: 12px;
  font-weight: 500;
}
.table .num {
  text-align: right;
}
.table tbody tr:last-child td {
  border-bottom: 0;
}
.table tbody tr.best {
  background: var(--mint);
}
.table tbody tr.best td:first-child {
  border-radius: 8px 0 0 8px;
}
.table tbody tr.best td:last-child {
  border-radius: 0 8px 8px 0;
}
.bar-cell {
  min-width: 160px;
}
.bar-cell progress {
  width: 95px;
  height: 8px;
  margin-right: 8px;
  vertical-align: middle;
  accent-color: var(--green);
}
.code {
  display: block;
  color: var(--muted);
  font-family: Consolas, monospace;
  font-size: 11px;
}
.empty {
  padding: 14px 0;
  color: var(--muted);
}
.footnote {
  margin: 9px 0 0;
  line-height: 1.7;
}
.failures {
  margin-top: 17px;
}
.failures summary {
  cursor: pointer;
  color: var(--primary);
  font-weight: 600;
}
.failure-group {
  margin-top: 16px;
}
.failure-group h4 {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin: 0 0 5px;
  font-size: 14px;
}
.failure {
  margin: 5px 0;
  line-height: 1.65;
}
.failure small {
  display: inline-block;
  margin-left: 8px;
}
code {
  font-family: Consolas, monospace;
  font-size: 0.92em;
}
</style>