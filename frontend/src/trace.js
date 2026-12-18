import { esc, tag, name } from './service.js'
export function expansion(t) {
  const x = t.expansion
  if (!x) return ''
  const info = x.rounds
    .map((r, i) => {
      const terms = [...new Set(r.added.map((a) => a.term))].map(esc)
      return `<li>第 ${i + 1} 轮　${terms.length ? '通过 ' + terms.join('、') + ' 补入 ' + r.added.length + ' 段' : '未发现新段落'} · 备选 ${r.offered?.length || 0} 段</li>`
    })
    .join('')
  return `<div class="line"><small>${t.fusion ? '文档与图谱合并 · ' : ''}SAG2 词项扩展 · ${{ local_rules: '本地规则评分', seeds: '模型评分', rule_rerank: '规则评分与重排', trained: '模型评分与重排' }[x.judge]}${x.reason === 'model_unavailable' ? '（模型不可用）' : x.reason === 'outside_training_scope' ? '（非关系题）' : ''}</small><ol><li>首轮选取 ${x.initial.length} 段</li>${info}${(x.joins || []).map((j) => '<li>关系补查 · ' + esc(name(j.from)) + ' → ' + esc(j.predicate) + ' → ' + esc(name(j.to)) + '</li>').join('')}${x.endpoint ? '<li>终点补查 · ' + esc(name(x.endpoint.entity)) + ' · ' + (x.endpoint.added ? '已补入直接证据' : '没有符合条件的段落') + '</li>' : ''}</ol>${t.chain ? tag(t.chain.complete ? '关系与解释均有出处' : '证据链不完整') : ''}${x.scores ? `<details><summary>段落排序与得分</summary><p class="muted">分数只用于排序。点击编号可回看本次检索的段落。</p><ol>${x.final.map((id) => `<li><button type="button" class="textbtn" data-ref="${esc(id)}">${esc(id.slice(0, 8))}…${esc(id.slice(id.lastIndexOf('.')))}</button>　${x.scores[id].toFixed(4)}</li>`).join('')}</ol></details>` : ''}</div>`
}
export function providerLabel(t) {
  const d = t.decision
  const provider =
    { jev: 'JEV', trained: '本地模型', local: '本地规则', manual: '手动指定' }[d?.provider] || '检索'
  const score = Number.isFinite(d?.confidence) ? ' ' + (100 * d.confidence).toFixed(1) + '%' : ''
  const reason = {
    jev_key_missing: 'JEV 未配置',
    jev_unavailable: 'JEV 不可用',
    jev_low_confidence_or_no_anchor: 'JEV 置信度不足或缺少实体',
    jev_chain_guard: '多跳证据保护',
  }[d?.reason]
  return [
    (reason ? reason + ' · ' : '') +
      provider +
      (d?.provider === 'jev' ? score : '') +
      ' → ' +
      (t.selected || d?.mode || '').toUpperCase(),
    t.vectors?.status === 'ready'
      ? 'WeMM 向量'
      : t.vectors?.status === 'partial'
        ? 'WeMM 部分索引'
        : t.vectors
          ? '向量不可用，使用词项检索'
          : '',
    t.rerank?.status === 'ready' ? 'Qwen3 文本重排' : t.rerank || t.rerank_decision ? '保留原排序' : '',
    t.generator === 'lingshu_verified' ? 'Lingshu-32B' : '',
  ]
    .filter(Boolean)
    .join(' · ')
}
export function routeNote(t) {
  const modes = { rag: '文档检索', sag: '图谱检索', hybrid: '组合检索', sag2: '本地扩展' }
  const reasons = {
    choice: 'JEV 决策',
    jev_key_missing: 'JEV 未配置，使用本地选路',
    jev_unavailable: 'JEV 服务不可用，回退本地',
    jev_low_confidence_or_no_anchor: 'JEV 置信度偏低或缺少实体，回退本地',
    jev_chain_guard: '保留完整多跳路径',
    predicted_coverage: '本地逻辑回归选路',
    outside_training_scope: '超出训练范围，使用规则',
    model_unavailable: '模型不可用，使用规则',
    directed_evidence_chain: '需要逐步核对关系和目标属性',
    intent_and_entities: '根据问题类型与术语选择',
    explicit_mode: '手动指定',
  }
  const info = []
  if (t.rerank_decision) {
    const gate = t.rerank_decision
    const action = gate.status === 'ready'
      ? (gate.choice === 'rerank' ? '调用 Qwen' : '保留原排序')
      : (gate.status === 'too_few' ? '候选不足' : '决策不可用，保留原排序')
    info.push('JEV 重排决策 · ' + action +
      (Number.isFinite(gate.elapsed_ms) ? ' · ' + gate.elapsed_ms + ' ms' : ''))
  }
  if (t.retrieval_api_calls) {
    const c = t.retrieval_api_calls
    if (c.jev_route || c.jev_rerank || c.qwen)
      info.push(`检索调用 · JEV 选路 ${c.jev_route} 次 · JEV 重排决策 ${c.jev_rerank} 次 · Qwen ${c.qwen} 次`)
  }
  if (t.rerank) {
    const r = t.rerank
    const outcome = r.status === 'ready'
      ? (r.changed ? '已调整次序' : '顺序未变')
      : (r.status === 'too_few' ? '候选不足，跳过' : '重排不可用，保留原排序')
    info.push(`Qwen3-Reranker-8B · ${r.candidates} 段 · ${outcome}` +
      (Number.isFinite(r.elapsed_ms) ? ` · ${r.elapsed_ms} ms` : ''))
  }
  if (t.decision?.mode)
    info.push(
      (reasons[t.decision.reason] || '检索决策') + ' · ' + (modes[t.decision.mode] || t.decision.mode),
    )
  if (t.decision?.model_choice)
    info.push(
      'JEV 建议 ' +
        t.decision.model_choice.toUpperCase() +
        '，置信度 ' +
        (100 * t.decision.confidence).toFixed(1) +
        '%',
    )
  if (t.vectors)
    info.push(
      'WeMM 已索引 ' +
        t.vectors.indexed +
        ' / ' +
        t.vectors.total +
        ' 段，召回 ' +
        (t.vectors.candidates || 0) +
        ' 段',
    )
  if (Number.isFinite(t.decision_ms)) info.push('决策耗时 ' + t.decision_ms + ' ms')
  if (t.decision?.scores) {
    info.push(
      '各路径选路得分（已扣除检索成本权重） ' +
        Object.entries(t.decision.scores)
          .map(([key, v]) => modes[key] + ' ' + v.toFixed(3))
          .join(' / '),
    )
  }
  if (t.reused?.length)
    info.push('复用首轮' + t.reused.map((x) => (x === 'graph' ? '图谱' : '文档')).join('、') + '候选')
  if (t.gap === 'unsupported_aspect') info.push('已发布摘要缺少该属性，停止换路')
  return info.length ? '<p class="muted">' + esc(info.join('。')) + '</p>' : ''
}
export function comparePanel(pair) {
  const direct = (r) => new Set(r.claims.flatMap((c) => c.citations))
  const left = direct(pair.rag),
    right = direct(pair.sag)
  const extra = pair.hybrid && direct(pair.hybrid)
  const shared = [...left].filter((id) => right.has(id) && (!extra || extra.has(id))).length
  const row = (label, r, ids) => {
    const parts = r.subanswers || [r],
      answered = parts.filter((p) => p.status === 'answered').length
    return `<tr><th scope="row">${label}</th><td>${answered}/${parts.length}</td><td>${ids.size}</td><td>${esc(r.trace.retrieval_ms ?? '—')}</td><td>${esc(r.trace.elapsed_ms)}</td></tr>`
  }
  return `<section class="panel compare-panel"><div class="spread"><h2>同题对照</h2>${tag('共同引用 ' + shared + ' 段')}</div>
 <div class="table-scroll"><table><thead><tr><th>方式</th><th>已答 / 总项</th><th>直接引用</th><th>检索 ms</th><th>总计 ms</th></tr></thead>
 <tbody>${row('文档 RAG', pair.rag, left)}${row('图谱 SAG', pair.sag, right)}${extra ? row('组合检索', pair.hybrid, extra) : ''}</tbody></table></div>
 <small>同一批已发布资料，引用按原文段落去重。各路共享相同的首轮候选，表中耗时包含复用效果。独立测速请分开运行。</small></section>`
}
