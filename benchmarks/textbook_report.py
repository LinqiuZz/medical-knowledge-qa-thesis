"""Build the self-contained study page from the three frozen, public reports."""

from html import escape

from app import store, textbooks

from .run import load
from .textbook_paths import QUESTIONS, dataset

PAGE = store.ROOT / "app" / "web" / "book-study.html"
BASE = store.ROOT / "benchmarks" / "results" / "textbooks"
RUNS = (("paths-before", "接入前"), ("paths", "首测"), ("paths-replay", "修复复测"))
ARMS = (("rule_rerank", "规则"), ("trained", "模型"))
STYLE = """
*{box-sizing:border-box}
body{max-width:1040px;padding:20px;margin:auto;background:#f5f7fc;color:#1c2340;font:15px/1.7 system-ui,"Microsoft YaHei",sans-serif}
a{color:#514aca;text-underline-offset:4px}
nav,section,summary{display:flex;align-items:center;justify-content:space-between;gap:14px}
nav{padding:10px 0;color:#514aca}
h1{font-size:clamp(24px,4vw,34px);margin:28px 0 0}
p,small{color:#59657e}p{margin:8px 0}
section{margin:22px 0}
article,details{background:white;border:1px solid #e5e8f2;border-radius:14px;padding:16px 20px;min-width:0}
article{flex:1}article strong{font-size:25px;display:block;color:#514aca;margin:4px 0}article:nth-child(2){border-top:4px solid #645eea}
details{margin:10px 0;overflow-wrap:anywhere}
summary{cursor:pointer;font-weight:600;list-style:none}
summary span{flex:1}summary:after{content:"＋";color:#514aca}details[open] summary:after{content:"−"}
em{font-style:normal;color:#995718}mark{background:#e0f4eb;padding:2px 9px;border-radius:6px;color:#126757}
table{border-collapse:collapse;width:100%;font-size:14px;table-layout:fixed}
th,td{text-align:left;border-bottom:1px solid #e5e8f2;padding:8px}th:first-child{width:24%}
ol{padding-left:24px}li{margin:10px 0}li p{margin:0}
b{color:#4943c2}h2{font-size:18px;margin:26px 0 8px}
details[open],details:hover{border-color:#b7b3ff}
@media(prefers-reduced-motion:no-preference){
details{transition:border-color .2s}
details[open]>:not(summary),article{animation:enter .3s ease-out}
@keyframes enter{from{opacity:0;transform:translateY(5px)}}
}
@media(max-width:620px){body{padding:12px}section{display:grid;gap:8px;grid-template-columns:1fr}article{padding:10px 14px}article strong{display:inline;font-size:17px;margin-left:8px}article small{display:block}details{padding:12px}summary{align-items:flex-start;flex-wrap:wrap;gap:8px}summary span{min-width:70%}summary mark,summary em{order:3}th,td{padding:6px 3px;font-size:12px}}
"""


def render():
    cases, articles = dataset()
    names = store.catalogue(articles)
    reports = [load(BASE / (name + ".json")) for name, _ in RUNS]
    if any(
        d["cases_digest"] != QUESTIONS
        or d["cases"] != cases
        or d["corpus_digest"] != reports[0]["corpus_digest"]
        for d in reports
    ):
        raise ValueError("Mismatched study data")
    groups = [d["groups"][0] for d in reports]
    output = [
        '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>心知 · 教材多跳题验收</title>',
        "<style>"
        + STYLE
        + '</style><nav><b>心知　 /　 检索评测</b><a href="http://127.0.0.1:8791/ui/books.html">打开教材库 →</a></nav>',
        "<h1>教材里的线索能否串成完整答案？</h1><p>2026-12-15　·　15 道跨来源题，10 道两跳、5 道三跳。每题须按顺序引用全部关系和终点释义，漏掉一步即记未答全。</p><section>",
    ]
    for group, (_, label) in zip(groups, RUNS, strict=True):
        metrics = group["metrics"]
        scores = "　".join(
            f"{title} {metrics[arm]['complete']}/15" for arm, title in ARMS
        )
        speeds = " / ".join(str(round(metrics[a]["p50"])) for a, _ in ARMS)
        output.append(
            f"<article>{label}<strong>{scores}</strong><small>耗时中位数　{speeds} ms</small></article>"
        )
    output.append(
        "</section><p>三轮使用同一批题、同一份语料和同一评分模型。组合检索保留 8 段，最多引用 4 段。各轮内规则与模型交替运行两次。耗时按规则、模型顺序显示，受机器负载影响。</p><p>接入前已有教材数据，系统尚不能识别这些关系问法。首测仅 T06 漏答，修复了测量对象出现在动词与检查方式之间时丢失关系的问题。复测沿用已知题目，两种重排答全数相同。</p><h2>逐题核对</h2><small>展开查看各轮实际引用。来源编号末尾为问答证据序号，教材本地段号另列。页面可离线阅读，核对教材原段需要本机服务。</small>"
    )
    for index, q in enumerate(cases):
        rows = [g["rows"][index] for g in groups]
        if any(row["case"] != q["case"] for row in rows):
            raise ValueError(q["case"])
        passed = all(rows[1][arm]["complete"] for arm, _ in ARMS)
        tag = "<mark>首测答全</mark>" if passed else "<em>首测漏答</em>"
        output.append(
            f'<details id="{q["case"]}"><summary><b>{q["case"]}</b><span>{escape(q["question"])}</span>{tag}</summary>'
        )
        output.append("<h2>标准证据链</h2><ol>")
        for a, rel, b, ref in q["links"]:
            output.append(
                f"<li>{escape(names[a]['name'])}　<b>{escape(rel)}</b>　{escape(names[b]['name'])}　<small>{escape(ref)}</small></li>"
            )
        output.append(
            "</ol><table><tr><th>实际引用</th><th>规则重排</th><th>模型重排</th></tr>"
        )
        for row, (_, label) in zip(rows, RUNS, strict=True):
            output.append(f"<tr><th>{label}</th>")
            for arm, _ in ARMS:
                hit = row[arm]
                result = "答全" if hit["complete"] else "未答全"
                output.append(
                    f"<td>{result}<br><small>"
                    + escape(" → ".join(hit["cited"]) or "无引用")
                    + "</small></td>"
                )
            output.append("</tr>")
        output.append("</table><h2>标准出处与教学摘要</h2><ol>")
        for key in q["expected"]:
            src, num = key.split(":")
            article = articles[src]
            p = article.passages[int(num) - 1]
            loc = textbooks.locator({"source": src, **p.model_dump()})
            url = loc.get("url", str(article.url))
            output.append(
                f'<li><a target="_blank" rel="noreferrer" href="{escape(url)}">{escape(article.title)}</a>　<small>{escape(p.section)} · {escape(key)}</small>'
            )
            if loc:
                output.append(
                    f'　<a href="http://127.0.0.1:8791{escape(loc["reading_url"])}">本机原段</a>'
                )
            output.append(f"<p>{escape(reports[1]['summaries'][key])}</p></li>")
        output.append("</ol></details>")
    output.append(
        '<p>教材节选与摘要来自 Open RN，Chippewa Valley Technical College 出版，<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>。教学用途，未经临床审校。</p><script>if(location.protocol.startsWith("http"))for(const a of document.links){if(a.origin==="http://127.0.0.1:8791")a.href=location.origin+a.pathname+a.search}</script></html>'
    )
    return "\n".join(output) + "\n"


if __name__ == "__main__":
    PAGE.write_bytes(render().encode())
