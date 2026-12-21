export function activate() {
  const $ = (id) => document.getElementById(id)
  const labels = { rules: '原规则', seeds: '仅模型评分', rule_rerank: '规则重排', trained: '模型重排' }
  let report, selected, cases
  let disposed = false,
    loadNo = 0,
    requestController = null
  function el(name, text, cls) {
    const n = document.createElement(name)
    if (text !== undefined) n.textContent = text
    if (cls) n.className = cls
    return n
  }
  function group() {
    if (report.schema === 'hpo-confirm-v1')
      return report.groups.find((g) => g.endpoint_lookup === ($('lookup').value === 'on'))
    return report.groups.find((g) => g.mode === $('mode').value && g.budget === Number($('budget').value))
  }
  function fraction(rows, arm) {
    return rows.filter((r) => r[arm].complete).length + '/' + rows.length
  }
  function render() {
    const { metrics: m, rows } = group(),
      model = m.trained
    const expanded = report.schema !== 'passage-eval-v1'
    const reference = expanded ? 'rule_rerank' : 'rules'
    const diff = model.complete - m[reference].complete
    const orders = rows.filter((r) => r.trained.ranking.join('|') !== r[reference].ranking.join('|')).length
    $('summary').replaceChildren(
      el('strong', diff === 0 ? '同为 ' + fraction(rows, 'trained') : (diff > 0 ? '+' : '') + diff + ' 题'),
      el(
        'span',
        '模型重排相对' +
          labels[reference] +
          '，补齐 ' +
          model.wins.length +
          ' 题，退步 ' +
          model.losses.length +
          ' 题',
      ),
      el(
        'small',
        expanded
          ? orders + ' 题排序不同 · 配对检验 p = ' + model.paired_p
          : '与规则重排相比，有 ' +
              rows.filter((r) => r.trained.complete !== r.rule_rerank.complete).length +
              ' 题结果不同',
      ),
    )
    $('scores').replaceChildren()
    for (const arm of Object.keys(labels).filter((k) => m[k])) {
      const a = m[arm],
        tr = el('tr'),
        rate = el('td'),
        bar = el('div', undefined, 'bar'),
        progress = el('progress')
      progress.max = a.count
      progress.value = a.complete
      bar.append(
        progress,
        el('span', ((100 * a.complete) / a.count).toFixed(1) + '%　' + fraction(rows, arm)),
      )
      rate.append(bar)
      tr.append(
        el('td', labels[arm]),
        rate,
        ...[2, 3].map((h) =>
          el(
            'td',
            fraction(
              rows.filter((r) => r.hops === h),
              arm,
            ),
          ),
        ),
        el('td', a.map.toFixed(4)),
        el('td', a.p50.toFixed(2) + ' ms'),
        el('td', a.p95.toFixed(2) + ' ms'),
      )
      $('scores').append(tr)
    }
    list()
  }
  function label(row, base) {
    const a = row[base].complete,
      b = row.trained.complete
    return b ? (a ? '均答全' : '补齐') : a ? '退步' : '均未答全'
  }
  function list() {
    const base = $('baseline').value,
      filter = $('filter').value
    const rows = group().rows.filter(
      (r) =>
        ({
          all: true,
          three: r.hops === 3,
          miss: !r.trained.complete,
          win: !r[base].complete && r.trained.complete,
          loss: r[base].complete && !r.trained.complete,
        })[filter],
    )
    const box = $('questions')
    box.replaceChildren()
    if (!rows.length) {
      box.append(el('p', '没有符合条件的题目。'))
      $('detail').replaceChildren(el('p', '可切换筛选条件或检索路径。'))
      return
    }
    const current =
      rows.find((r) => r.case === selected) ||
      rows.find((r) => r[base].complete !== r.trained.complete) ||
      rows[0]
    for (const row of rows) {
      const btn = el('button'),
        info = el('span', row.case + ' · ' + row.hops + ' 跳', 'code')
      info.append(el('span', label(row, base), row.trained.complete ? 'tag' : 'tag warn'))
      btn.append(info, document.createTextNode(cases.get(row.case).question))
      btn.dataset.id = row.case
      btn.onclick = () => {
        show(row, base)
        if (matchMedia('(max-width:800px)').matches) $('detail').scrollIntoView()
      }
      box.append(btn)
    }
    show(current, base)
    const active = box.querySelector('[aria-pressed=true]')
    box.scrollTop += active.getBoundingClientRect().top - box.getBoundingClientRect().top - 12
  }
  function detail(title, v, expected) {
    const col = el('section')
    if (v.error === 'unresolved_chain') {
      col.append(
        el('h3', title),
        el('span', '未形成完整关系问题', 'tag warn'),
        el('p', '未能按预期解析起点和关系链，计为未答全。多子问没有统一候选排序，AP 按 0 计。'),
        el(
          'p',
          (v.status === 'answered' ? '仅答部分内容，未匹配标准链。' : '') +
            '已引用　' +
            (v.cited.join(' → ') || '无'),
        ),
      )
      return col
    }
    col.append(
      el('h3', title),
      el(
        'span',
        v.complete ? '完整回答' : v.status === 'answered' ? '回答与标准链不符' : '证据不足',
        v.complete ? 'tag' : 'tag warn',
      ),
      el('p', '已证实 ' + v.proven + ' 步 · AP ' + v.ap.toFixed(3)),
    )
    col.append(el('p', '首轮　' + v.initial.join('、')))
    for (const [i, stage] of v.rounds.entries()) {
      const step = el('details'),
        desc = stage.added.map((a) => a[1] + ' → ' + a[2]).join('、')
      step.append(
        el(
          'summary',
          '第 ' + (i + 1) + ' 轮　备选 ' + stage.offered.length + ' 段，补入 ' + stage.added.length + ' 段',
        ),
      )
      step.append(
        el(
          'p',
          '种子　' +
            Object.entries(stage.seeds)
              .map(([k, v]) => k + ' ' + v.toFixed(3))
              .join('、'),
        ),
        el(
          'p',
          '备选　' +
            stage.offered
              .map((k) => k + (k in stage.scores ? ' ' + stage.scores[k].toFixed(3) : ''))
              .join('、'),
        ),
      )
      col.append(step, el('p', desc || '未补入新段落'))
    }
    for (const step of v.joins || []) {
      col.append(
        el(
          'p',
          '关系补查　' +
            step.from +
            ' → ' +
            step.predicate +
            ' → ' +
            step.to +
            ' · 补入 ' +
            step.added +
            (step.removed ? '，移出 ' + step.removed : ''),
        ),
      )
    }
    if (v.endpoint) {
      const e = v.endpoint
      col.append(
        el(
          'p',
          '终点补查　' +
            e.entity +
            ' · ' +
            (e.added ? '补入 ' + e.added + (e.removed ? '，移出 ' + e.removed : '') : '没有可补入的定义'),
        ),
      )
    }
    col.append(el('p', '引用　' + (v.cited.join(' → ') || '无')))
    if (v.absent.length) col.append(el('p', '候选缺少　' + v.absent.join('、'), 'gap'))
    const more = el('details'),
      ranked = el('ol')
    for (const k of v.ranking) {
      const li = el('li')
      li.append(el(expected.includes(k) ? 'b' : 'span', k + '　' + v.scores[k].toFixed(4)))
      ranked.append(li)
    }
    more.append(el('summary', '最终排序与得分'), ranked)
    col.append(more)
    return col
  }
  function show(row, base) {
    selected = row.case
    for (const btn of $('questions').children)
      btn.setAttribute('aria-pressed', String(btn.dataset.id === selected))
    const c = cases.get(selected),
      duo = el('div', undefined, 'duo'),
      key = el('details'),
      refs = el('ol')
    for (const [i, k] of c.expected.entries()) {
      const item = el('li', k + '　' + report.summaries[k]),
        hp = c.path?.[i]
      const ref = report.references?.[k]
      if (ref && typeof ref.url === 'string' && /^https:\/\//i.test(ref.url)) {
        const a = el('a', ' 查阅《' + ref.title + '》 ↗')
        a.href = new URL(ref.url).href
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
        item.append(a, el('small', '　' + ref.publisher + ' · ' + ref.section))
      } else if (/^HP:\d{7}$/.test(hp)) {
        const a = el('a', ' 查阅 ' + hp + ' ↗')
        a.href =
          'https://www.ebi.ac.uk/ols4/ontologies/hp/classes/http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252F' +
          hp.replace(':', '_')
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
        item.append(a)
      }
      refs.append(item)
    }
    key.append(el('summary', '查看标准证据与摘要'), refs)
    duo.append(detail(labels[base], row[base], c.expected), detail(labels.trained, row.trained, c.expected))
    $('detail').replaceChildren(
      el('small', selected + '  /  ' + c.links.length + ' 跳'),
      el('h2', c.question),
      el(
        'p',
        c.labels
          ? c.labels.map((n, i) => n + (c.links[i] ? '（' + c.links[i][1] + '）' : '')).join(' → ')
          : c.path
            ? c.path
                .map((hp, i) => report.summaries[c.expected[i]].split('（HP:')[0] + ' (' + hp + ')')
                .join(' → ')
            : c.links.map((link) => link[1]).join(' → ') + ' → 终点解释',
        'muted',
      ),
      key,
      duo,
    )
  }
  function openReport(data, name) {
    if (disposed || !$('overview') || !$('meta')) return
    const replay = data.schema === 'bridge-replay-v1',
      bridge = replay || data.schema === 'bridge-v1'
    const regression = data.schema === 'bridge-reg-v1',
      fixed = regression || replay
    const mixed = bridge || regression || data.schema === 'mixed-zh-v1'
    const confirm = data.schema === 'hpo-confirm-v1',
      expanded = mixed || confirm || data.schema === 'hpo-eval-v1'
    if (
      (!expanded && data.schema !== 'passage-eval-v1') ||
      data.groups.length !== (fixed ? 1 : confirm ? 2 : 6) ||
      data.cases.length !== (confirm ? 52 : mixed ? 48 : expanded ? 60 : 36)
    )
      throw Error()
    const arms = expanded ? ['rule_rerank', 'trained'] : Object.keys(labels)
    const settings = fixed
      ? [['hybrid', 8]]
      : confirm
        ? [
            [false, 8],
            [true, 8],
          ]
        : ['hybrid', 'sag2'].flatMap((m) => [4, 8, 16].map((cap) => [m, cap]))
    for (const [mode, cap] of settings) {
      const g = data.groups.find(
        (g) =>
          (confirm ? g.mode === 'hybrid' && g.endpoint_lookup === mode : g.mode === mode) && g.budget === cap,
      )
      if (g.rows.length !== data.cases.length) throw Error()
      for (const arm of arms) {
        if (g.metrics[arm].complete !== g.rows.filter((r) => r[arm].complete).length) throw Error()
        for (const r of g.rows) {
          const v = r[arm]
          if (v.ranking.length > cap || !v.ranking.every((k) => Number.isFinite(v.scores[k]))) throw Error()
        }
      }
    }
    $('lookup-controls').hidden = !confirm
    $('lookup').value = 'off'
    $('mode').disabled = $('budget').disabled = confirm || fixed
    if (confirm || fixed) {
      $('mode').value = 'hybrid'
      $('budget').value = '8'
    }
    $('baseline').replaceChildren(...arms.filter((a) => a !== 'trained').map((a) => new Option(labels[a], a)))
    $('baseline').disabled = expanded
    $('filter').value = 'all'
    $('scope').textContent = mixed
      ? (bridge ? '15 道两跳、33 道三跳，起始术语互不重复。' : '32 道两跳、16 道三跳。') +
        '每题核对 3 或 4 个不同页面，均含至少两种关系，其中 ' +
        data.cross_publishers +
        ' 题跨域名。未解析出标准链的题计为未答全，AP 计 0。不同页面可能来自同一机构。'
      : confirm
        ? '52 道独立追加题，44 道两跳、8 道三跳。164 个标准证据段落互不重复，且与前 60 题的标准证据无交集。未能解析为预期关系链的题计为未答全，AP 按 0 计。'
        : expanded
          ? '60 条独立分类路径，含 24 道两跳和 36 道三跳题。按起始术语、上位关系与终点定义核对 HPO 记录。多个条目可来自同一套本体，来源记录数不等同于独立文献数。'
          : '原规则和仅模型评分组按原顺序补入段落。此组使用扩库前的心电语料。'
    report = data
    cases = new Map(data.cases.map((c) => [c.case, c]))
    selected = null
    $('source').textContent =
      '模型 ' + data.model + ' · 题集 SHA-256 ' + data.cases_digest + ' · 参数 SHA-256 ' + data.digest
    const repaired = confirm && data.stage === 'repaired'
    $('study').textContent = replay
      ? '同题复测 · 根据首测漏答调整了问法解析。使用相同 48 题，仅用于回归验证。'
      : regression
        ? '旧题回归 · 复测原有 48 题，含 13 道修复前漏答。固定组合检索、8 段和两种补查。'
        : bridge
          ? data.relation_lookup
            ? '独立新题 · 同时补查中间关系和终点定义。可切换到仅补终点，对照相同的 48 道题。'
            : '独立新题 · 仅补终点。中间关系由原检索和两轮扩展提供。'
          : mixed
            ? data.endpoint_lookup
              ? '终点补查已开启 · 同一批 48 题的对照实验。'
              : '跨来源首测 · 终点补查已关闭。主实验使用组合检索，最多保留 8 段。'
            : confirm
              ? repaired
                ? '拆问修复复测 · 沿用第二批 52 题。终点定义请求与主问合并，点击上方开关查看补查效果。'
                : '第二批首测 · 更换全部标准证据。固定组合检索和 8 段上限，切换终点补查比较四组结果。'
              : expanded
                ? data.endpoint_lookup
                  ? '补查复测 · 看过首测漏答后增加终点定义查询。本次复用了首测题目，不能用来估计新题表现。'
                  : '独立首测 · 两组均关闭终点补查，使用相同的候选上限。'
                : '扩库前的心电题 · 四种评分方式对照。'
    $('meta').textContent =
      name +
      '　' +
      data.cases.length +
      (fixed
        ? ' 道回归题 · '
        : bridge
          ? ' 道新题 · '
          : mixed && data.endpoint_lookup
            ? ' 道对照题 · '
            : data.endpoint_lookup || repaired
              ? ' 道复测题 · '
              : ' 道新题 · ') +
      data.inventory.sources +
      ' 条来源记录 · 每组重复 ' +
      data.repeats +
      ' 轮'
    $('overview').hidden = $('inspect').hidden = false
    render()
  }
  function clearView() {
    if (disposed || !$('overview') || !$('inspect')) return
    report = undefined
    selected = null
    cases = undefined
    $('overview').hidden = $('inspect').hidden = true
    $('summary').replaceChildren()
    $('scores').replaceChildren()
    $('questions').replaceChildren()
    $('detail').replaceChildren()
    $('study').textContent = ''
    $('scope').textContent = ''
    $('source').textContent = ''
  }
  function fail(message) {
    if (disposed || !$('meta')) return
    clearView()
    $('meta').textContent =
      message || '无法读取这份评测报告，请检查导出的报告格式和题目数量。'
  }
  for (const id of ['mode', 'budget', 'baseline', 'filter', 'lookup'])
    $(id).onchange = () => {
      selected = null
      render()
    }
  $('import').onclick = () => {
    if (!disposed) $('file')?.click()
  }
  $('file').onchange = async () => {
    if (disposed) return
    const input = $('file'),
      f = input?.files[0]
    if (!f) return
    const idx = ++loadNo
    clearView()
    if ($('meta')) $('meta').textContent = '读取本机报告…'
    try {
      if (f.size > 8 * 1024 * 1024) throw Error()
      const data = JSON.parse(await f.text())
      if (!disposed && idx === loadNo) openReport(data, '本机文件 · ' + f.name)
    } catch {
      if (!disposed && idx === loadNo) fail()
    }
    if (!disposed) {
      const current = $('file')
      if (current) current.value = ''
    }
  }
  async function builtin() {
    if (disposed) return
    const dataset = $('dataset')
    if (!dataset) return
    const idx = ++loadNo,
      key = dataset.value
    const url = '/api/evaluation/' + key
    const download = $('download')
    if (download) {
      download.href = url
      download.download = key + '.json'
    }
    requestController?.abort()
    const controller = new AbortController()
    requestController = controller
    clearView()
    const meta = $('meta')
    if (meta) meta.textContent = '读取本地评测记录…'
    let res
    try {
      res = await fetch(url, { signal: controller.signal })
    } catch (e) {
      if (requestController === controller) requestController = null
      if (!disposed && idx === loadNo)
        fail('无法读取内置评测报告：' + (e?.message || '网络请求失败'))
      return
    }
    if (requestController === controller) requestController = null
    const data = await res.json().catch(() => ({}))
    if (disposed || idx !== loadNo) return
    if (!res.ok) {
      const detail =
        typeof data?.detail === 'string' && data.detail ? data.detail : 'HTTP ' + res.status
      fail('无法读取内置评测报告：' + detail)
      return
    }
    try {
      if (!disposed && idx === loadNo) openReport(data, '内置评测')
    } catch {
      if (!disposed && idx === loadNo) fail()
    }
  }
  const presets = [
    'bridge',
    'bridge-replay',
    'bridge-terminal',
    'bridge-regression',
    'mixed',
    'mixed-lookup',
    'hpo',
    'passages',
    'hpo-lookup',
    'hpo-confirm',
    'hpo-repaired',
  ]
  function syncSet() {
    const url = new URL(location.href)
    const value = $('dataset').value
    if (url.searchParams.get('set') === value) return
    url.searchParams.set('set', value)
    history.pushState({ set: value }, '', url)
  }
  $('dataset').onchange = () => {
    syncSet()
    builtin()
  }
  function onPopState() {
    if (disposed) return
    const dataset = $('dataset')
    if (!dataset) return
    // Ignore popstate dispatched before hashchange when leaving the SPA #eval
    // route; only static eval.html or the #eval route should reload the report.
    const inEvalRoute =
      location.pathname.endsWith('/eval.html') || location.hash.split('/')[0] === '#eval'
    if (!inEvalRoute) return
    const value = new URLSearchParams(location.search).get('set')
    const next = presets.includes(value) ? value : 'bridge'
    if (next === dataset.value) return
    dataset.value = next
    builtin()
  }
  window.addEventListener('popstate', onPopState)
  const preset = new URLSearchParams(location.search).get('set')
  if (presets.includes(preset)) $('dataset').value = preset
  builtin()
  return function dispose() {
    if (disposed) return
    disposed = true
    loadNo++
    requestController?.abort()
    requestController = null
    window.removeEventListener('popstate', onPopState)
  }
}
