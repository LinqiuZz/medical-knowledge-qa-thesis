<script setup>
import { onMounted, onUnmounted, shallowRef } from 'vue'
import { activate } from './evaluation.js'
import ScoreTable from './ScoreTable.vue'
import './analysis-pages.css'
const scores = shallowRef([])
function jump(id) {
  const target = document.getElementById(id)
  target.focus({ preventScroll: true })
  target.scrollIntoView()
}
let stop = null
onMounted(() => {
  stop = activate((rows) => {
    scores.value = rows
  })
})
onUnmounted(() => stop?.())
</script>
<template>
  <div class="stack evaluate analysis-page">
    <div class="report-heading">
      <div>
        <h1>多跳问题完整回答率</h1>
        <p id="meta" class="muted" role="status">读取本地评测记录…</p>
        <button type="button" id="retry" hidden>重试读取</button>
      </div>
      <div class="row report-tools">
        <a class="btn" href="/ui/book-study.html">教材题验收 ↗</a
        ><select id="dataset" aria-label="内置题集">
          <option value="bridge">新题 · 关系与终点补查</option>
          <option value="bridge-terminal">新题 · 仅补终点</option>
          <option value="bridge-replay">同题复测 · 问法修复后</option>
          <option value="bridge-regression">旧题 · 修复后回归</option>
          <option value="mixed">跨来源 · 48 题</option>
          <option value="mixed-lookup">跨来源 · 终点补查</option>
          <option value="hpo">独立首测 · HPO 60 题</option>
          <option value="hpo-lookup">补查复测 · 同一批 60 题</option>
          <option value="hpo-confirm">第二批首测 · 52 题</option>
          <option value="hpo-repaired">拆问修复复测 · 52 题</option>
          <option value="passages">原心电库 · 36 题</option></select
        ><button type="button" id="import">打开本地报告</button
        ><input type="file" hidden id="file" accept=".json" /><a
          id="download"
          href="/api/evaluation/bridge"
          download="bridge.json"
          >下载内置报告 ↓</a
        >
      </div>
    </div>
    <section class="panel" id="overview" hidden>
      <div class="spread">
        <h2>评分方法对照</h2>
        <div class="row">
          <span id="lookup-controls" hidden
            ><label
              >终点补查
              <select id="lookup">
                <option value="off">关闭</option>
                <option value="on">开启</option>
              </select></label
            ></span
          ><label
            >检索路径
            <select id="mode">
              <option value="hybrid">RAG + 图谱 + SAG2</option>
              <option value="sag2">SAG2</option>
            </select></label
          >
          <label
            >候选上限
            <select id="budget">
              <option>8</option>
              <option>4</option>
              <option>16</option>
            </select></label
          >
        </div>
      </div>
      <p id="study" class="muted"></p>
      <div id="summary" aria-live="polite"></div>
      <ScoreTable :rows="scores" />
      <button class="jump-review" type="button" @click="jump('inspect')">逐题核对 ↓</button>
      <details>
        <summary>判分、耗时与数据来源</summary>
        <p id="scope"></p>
        <p>
          同一批公开教学题，先核对起始实体、每条关系和出处，再核对回答中每段摘要、原文与引用顺序。缺一环即记为未答全。两跳与三跳按有方向的关系数区分。
        </p>
        <p>
          两种重排都在每轮补入前对备选打分。候选上限约束最终保留的唯一段落数量。MAP
          是候选排序的平均精度均值，遗漏的相关段落按零分计。P50、P95
          为重复请求的端到端毫秒数。每题只计一次完整率。
        </p>
        <p>
          本系统使用 Human Phenotype Ontology Consortium 的 HPO 2026-12-09 版本。<a
            href="https://obophenotype.github.io/human-phenotype-ontology/"
            target="_blank"
            rel="noopener"
            >查看项目说明 ↗</a
          >
        </p>
        <p id="source"></p>
        <p>这是固定题集的本地记录，未采集访客问题。模型得分只用于排序，不代表诊断可信度。</p>
      </details>
    </section>
    <section id="inspect" tabindex="-1" hidden>
      <div class="spread">
        <h2>逐题核对</h2>
        <div class="row">
          <label
            >对照基准
            <select id="baseline">
              <option value="rules">原规则</option>
              <option value="rule_rerank">规则重排</option>
              <option value="seeds">仅模型评分</option>
            </select></label
          >
          <label
            >筛选
            <select id="filter">
              <option value="all">全部题目</option>
              <option value="win">模型重排补齐</option>
              <option value="loss">模型重排退步</option>
              <option value="miss">模型仍未答全</option>
              <option value="three">仅三跳题</option>
            </select></label
          >
        </div>
      </div>
      <div class="workspace">
        <div class="panel" id="questions" tabindex="-1"></div>
        <article class="panel" id="detail" tabindex="-1" aria-live="polite"></article>
        <button type="button" class="jump-review" @click="jump('questions')">返回题目列表 ↑</button>
      </div>
    </section>
  </div>
</template>
<style>
.evaluate {
  #meta {
    margin-bottom: 0;
  }
  .tablewrap {
    overflow-x: auto;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  td,
  th {
    text-align: right;
    padding: 11px;
    border-bottom: 1px solid var(--line);
  }
  th {
    font-size: 13px;
    font-weight: 500;
    color: var(--muted);
  }
  th:nth-child(-n + 2),
  td:nth-child(-n + 2) {
    text-align: left;
  }
  td:nth-child(2) {
    width: 34%;
  }
  td:first-child {
    font-weight: 600;
  }
  .rate-cell {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .rate-cell span {
    min-width: 120px;
  }
  progress {
    flex: 1;
    min-width: 70px;
    width: 100px;
    height: 9px;
    accent-color: var(--teal);
    border: none;
    border-radius: 10px;
    overflow: hidden;
  }
  progress::-webkit-progress-bar {
    background: #eaf1ef;
  }
  progress::-webkit-progress-value {
    background: #7fa3a3;
    border-radius: 10px;
  }
  tr.trained progress::-webkit-progress-value {
    background: #157d69;
  }
  tbody tr.trained {
    background: var(--soft);
    color: var(--primary);
  }
  #summary {
    background: var(--soft);
    color: var(--ink);
    margin: 17px 0 9px;
    padding: 15px 20px;
    border-radius: 12px;
    display: flex;
    align-items: baseline;
    gap: 12px;
    flex-wrap: wrap;
  }
  #summary strong {
    font-size: 23px;
    color: var(--primary);
  }
  #summary small {
    color: var(--body);
    font-size: 14px;
  }
  details {
    margin-top: 14px;
    font-size: 14px;
  }
  summary {
    cursor: pointer;
    color: var(--teal);
  }
  #inspect {
    margin-top: 7px;
  }
  .workspace,
  .duo {
    display: grid;
    gap: 18px;
    grid-template-columns: minmax(260px, 31%) minmax(0, 1fr);
    align-items: start;
    margin-top: 14px;
  }
  .duo {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  #questions {
    padding: 10px;
    max-height: 650px;
    overflow: auto;
  }
  #questions button {
    display: block;
    width: 100%;
    text-align: left;
    padding: 12px;
    border: 1px solid transparent;
    background: none;
    white-space: normal;
    font-size: 14px;
  }
  #questions button:hover {
    background: var(--shade);
  }
  #questions [aria-pressed='true'] {
    background: var(--soft);
    border-color: var(--primary);
  }
  .code {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--muted);
    font-size: 13px;
    margin-bottom: 5px;
  }
  .tag {
    padding: 1px 8px;
    font-size: 12px;
  }
  .duo section {
    border-top: 3px solid #8ca7a6;
    background: var(--shade);
    padding: 14px;
    border-radius: 5px;
    min-width: 0;
  }
  .duo section + section {
    border-color: var(--primary);
    background: var(--soft);
  }
  .duo p,
  #detail ol {
    font-size: 13px;
    line-height: 1.65;
  }
  .duo h3 {
    margin-bottom: 7px;
  }
  #detail ol {
    padding-left: 22px;
  }
  #detail li {
    margin: 5px 0;
  }
  #detail b {
    color: var(--primary);
  }
  #detail .gap {
    color: #934311;
  }
  #source {
    overflow-wrap: anywhere;
  }
  & > *,
  .workspace > * {
    min-width: 0;
  }
  #detail h3 {
    font-size: 16px;
  }
  @media (max-width: 800px) {
    .workspace,
    .duo {
      grid-template-columns: minmax(0, 1fr);
    }
    #questions {
      max-height: 255px;
    }
    .panel {
      padding: 16px;
    }
    th,
    td {
      padding: 8px;
    }
    #summary {
      gap: 5px;
    }
    h1 {
      font-size: 24px;
    }
    .rate-cell progress {
      display: none;
    }
    .top {
      padding: 10px 0;
    }
    .row label {
      font-size: 13px;
    }
    select {
      padding: 7px;
    }
    #detail {
      scroll-margin-top: 10px;
    }
  }
}
</style>
