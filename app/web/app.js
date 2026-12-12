'use strict';
const $=s=>document.querySelector(s), main=$('#main'), dialog=$('#details');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let token='', health={}, catalog=[], generation=0, timer, current, base, prompts=[];
const name=id=>catalog.find(x=>x.id===id)?.name||id;
const labels={answered:'有据可查',partial:'部分可答',insufficient:'证据不足',clinical:'诊疗咨询',urgent:'紧急求助',clarify:'需要补充',approved:'已通过',pending:'待审核',rejected:'已退回',published:'已发布',withdrawn:'已下架',draft:'草稿',superseded:'历史版本'};
const tag=(s,k='')=>`<span class="tag ${k}">${esc(labels[s]||s)}</span>`;
function notice(s){clearTimeout(timer);$('#notice').textContent=s;timer=setTimeout(()=>$('#notice').textContent='',5500)}
function fail(e){notice(e.message||String(e))}
async function api(path,body){
 const opt={headers:{},cache:'no-store'};
 if(token&&/^\/api\/(admin|auth|sources|revisions)/.test(path))opt.headers.Authorization='Bearer '+token;
 if(body!==undefined){opt.method='POST';opt.headers['Content-Type']='application/json';opt.body=JSON.stringify(body)}
 const r=await fetch(path,opt);
 if(r.status===401)token='';
 const data=await r.json().catch(()=>({}));
 if(!r.ok)throw Error(typeof data.detail==='string'?data.detail:(data.detail?.[0]?.msg||'请求失败，请检查服务及输入格式'));
 return data
}
function title(t,p){return `<div class="heading"><h1>${esc(t)}</h1><p>${esc(p)}</p></div>`}
function modal(html){$('#inside').innerHTML=html;if(!dialog.open)dialog.showModal()}
function ref(id,title){return `<button class="ref" data-ref="${esc(id)}">${esc(title||'查看出处')} ↗</button>`}
function wikiLink(id){return `<a href="#wiki/${esc(id)}">${esc(name(id))}</a>`}
function edge(p){return `<div class="edge">${wikiLink(p.from||p.subject)}<i>─ ${esc(p.predicate)} →</i>${wikiLink(p.to||p.object)} ${ref(p.support||p.citation,'关系依据')}</div>`}
async function evidence(id){
 modal('正在回读当前发布版本…');
 try{
 let e=await api('/api/evidence/'+encodeURIComponent(id));
 modal(`${tag(e.review_status==='teaching_seed'?'教学资料':'已发布')}<h2 style="margin:14px 0">${esc(e.title)}</h2><p class="muted">${esc(e.publisher)}　/　${esc(e.section)}</p>
 <h3 class="line">知识摘要</h3><p>${esc(e.summary)}</p><h3>原文短摘</h3><blockquote>${esc(e.excerpt)}</blockquote><p class="muted">版本编号　${esc(e.revision)}<br>段落序号　${esc(id.split('.').pop())}</p>
 <a class="btn primary" href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">访问来源网站 ↗</a>`)
 }catch(e){modal(`<h2>无法回读</h2><p>${esc(e.message)}。请重新查询。</p>`)}
}
function result(r,heading=''){
 let parts=r.subanswers||[r], cards=r.citations;
 return `<article class="panel"><div class="spread"><h2>${esc(heading||'回答与依据')}</h2>${tag(r.status,r.status==='urgent'?'urgent':r.status==='answered'?'':'warn')}</div>${parts.map((p,i)=>{
 let ids=[...new Set(p.claims.flatMap(x=>x.citations))];
 return `<div class="part">${parts.length>1?`<h3>${i+1}. ${esc(p.question)}</h3>`:''}<p class="answer">${esc(p.answer)}</p>
 <div class="row">${ids.map(id=>ref(id,`[${cards.findIndex(c=>c.id===id)+1}] ${cards.find(c=>c.id===id)?.publisher} · 第 ${id.split('.').pop()} 段`)).join('')}</div></div>`}).join('')}
 <details class="line"><summary>检索过程　${esc(r.trace.selected?.toUpperCase()||'分流')}　/　${esc(r.trace.elapsed_ms)} ms</summary>
 ${parts.map((p,i)=>{let t=p.trace;return `<div><b>${i+1}　${esc(t.selected?.toUpperCase()||'未检索')}</b>　${esc(t.generator)}　${esc(t.entities.map(name).join('、'))}</div>
 <p class="muted">${t.candidates?`召回 ${t.candidates.retrieved} 段，候选 ${t.candidates.eligible} 段。`:''}${t.fallback?'图服务不可用，已回退。':''}${t.review?`复核 ${esc(t.review.decision)}，${t.review.elapsed_ms} ms。`:''}${esc(t.attempts?.map(a=>a.mode+' '+a.status).join(' → '))}</p>${t.paths.map(edge).join('')}`}).join('')}</details></article>`
}
function opts(items){return items.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')}
async function ask(q){
 if($('#go').disabled)return;
 if(q)$('#question').value=q;
 const question=$('#question').value.trim();if(!question)return notice('请先输入问题');
 const box=$('#answer'),btn=$('#go'), mode=$('#mode').value;
 let body={question,mode:mode==='compare'?'auto':mode,context_entity:$('#context').value||null,reviewer:$('#reviewer').value,generator:$('#generator').value,limit:Number($('#limit').value)};
 btn.disabled=true;box.innerHTML='<div class="panel loading">正在检索已发布资料…</div>';
 try{let r=await api('/api/qa'+(mode==='compare'?'/compare':''),body);
 box.innerHTML=mode==='compare'?result(r.rag,'RAG 文档检索')+result(r.sag,'SAG 图谱检索'):result(r)
 }catch(e){box.innerHTML=`<article class="panel"><h3>本次查询未完成</h3><p>${esc(e.message)}</p><p class="muted">图谱检索与两路对照需要 Neo4j。可切换到自动或文档检索重试。</p></article>`}
 finally{btn.disabled=false}
}
async function askPage(ctx){
 prompts=['Holter 和常规心电图有什么区别？','P 波反映什么？QRS 波群又反映什么？','请介绍 SR 的中文含义。Holter 的价格是多少？'];
 main.innerHTML=title('心电知识问答','查询心电术语、比较检查方式，逐条核对公开资料。')+`<div class="grid"><section class="stack">
 <form class="panel query" id="qa"><textarea aria-label="科普问题" id="question" maxlength="500" required placeholder="输入你的心电科普问题，支持一次询问多个概念"></textarea>
 <div class="spread line"><div class="row"><select aria-label="检索方式" id="mode">${opts([['auto','自动选路'],['rag','文档 RAG'],['sag','图谱 SAG'],['compare','两路对照']])}</select>
 <select id="context" aria-label="上下文术语">${opts([['','无指定术语'],...catalog.map(c=>[c.id,c.name])])}</select></div><button class="primary" id="go">提问　↑</button></div>
 <details id="options"><summary>问答设置</summary><div class="row"><label>生成 <select id="generator"><option value="extract">资料摘要</option><option value="ollama">Ollama</option><option value="lora">LoRA</option></select></label>
 <label>复核 <select id="reviewer"><option value="none">规则校验</option><option value="dsh">规则 + DSH（实验）</option></select></label><label>引用上限 <input id="limit" type="number" min="1" max="12" value="4"></label></div>
 <p class="muted">默认使用本地检索。DSH 需要独立模型服务，尚待完整联调。仅输入公开教学问题。</p></details></form>
 <div id="answer" class="stack" aria-live="polite"></div></section>
 <aside class="stack"><a class="panel ecgcard" href="#ecg/ptbxl-00009"><small>PTB-XL　/　00009</small><h2>从一段心电波形开始</h2><div id="mini"></div><div class="spread"><span>12 导联　100 Hz</span><b>查看样例 →</b></div></a>
 <section class="panel"><h3>试试这些问题</h3>${prompts.map((s,i)=>`<button class="example" data-ask="${i}">${esc(s)}</button>`).join('')}</section>
 <section class="panel"><div class="spread"><h3>术语速查</h3><a href="#wiki">全部 →</a></div><div class="row line">${['AMB','PW','QRS','SR','QT'].filter(k=>catalog.some(c=>c.id===k)).map(k=>`<a class="tag" href="#wiki/${k}">${esc(name(k))}</a>`).join('')}</div></section></aside></div>`;
 $('#context').value=ctx||'';$('#qa').onsubmit=e=>{e.preventDefault();ask()};
 $('#question').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#qa').requestSubmit()}};
 const mini=$('#mini');
 api('/api/samples/ptbxl-00009').then(s=>mini.innerHTML=plot(s.wave,[1],true)).catch(()=>mini.textContent='公开教学记录');
 const preset=ctx&&catalog.some(c=>c.id===ctx);
 await ask(!preset?prompts[0]:['SR','NORM','LVOLT'].includes(ctx)?'这个标签的中文含义是什么？心电图记录的是什么信号？':name(ctx)+'是什么意思？')
}
async function wikiPage(id){
 id=id||'ECG';
 main.innerHTML=title('术语与关系','搜索名称或别名，沿着有出处的关系浏览相关概念。')+`<div class="grid reverse"><aside class="panel"><input id="filter" aria-label="筛选术语" class="listbox" placeholder="搜索名称或别名"><div class="list" id="terms"></div></aside><div id="entry" class="stack"></div></div>`;
 const list=$('#terms'),box=$('#entry'),filter=$('#filter');
 filter.oninput=()=>{list.innerHTML=catalog.filter(c=>[c.id,c.name,...c.aliases].some(a=>a.toLowerCase().includes(filter.value.trim().toLowerCase()))).map(c=>`<button class="${id===c.id?'sel':''}" data-wiki="${c.id}">${esc(c.name)} <small>${esc(c.id)}</small></button>`).join('')||'暂无匹配条目'};
 filter.oninput();let w=await api('/api/wiki/'+encodeURIComponent(id)), edges=w.relations,src='本地发布记录';
 if(health.neo4j==='ready')try{edges=(await api('/api/graph/'+w.id)).edges;src='Neo4j'}catch{}
 box.innerHTML=`<section class="panel"><div class="spread"><h2>${esc(w.name)}　${tag(w.kind)}</h2><a href="#ask/${w.id}" class="btn primary">围绕此术语提问 →</a></div>
 <p class="muted">名称与别名　${esc(w.aliases.join(' / '))}</p>
 ${w.sections.map(s=>`<div class="line"><p>${esc(s.text)}</p>${ref(s.citation,w.citations.find(c=>c.id===s.citation).publisher)}</div>`).join('')}
 ${w.misconceptions.map(m=>`<blockquote>易混点　${esc(m.text)} ${ref(m.citation)}</blockquote>`).join('')}</section>
 <section class="panel"><div class="spread"><h2>关系图谱</h2>${tag(src)}</div>
 ${edges.map(edge).join('')||'<p class="muted">当前条目没有可展示的关系。</p>'}
 <div class="row line">同段出现　${w.related.map(wikiLink).join(' ')||'暂无'}</div></section>`
}
function plot(w,indices,mini=false){
 const W=mini?300:820,H=mini?64:112, count=mini?360:1000,left=mini?0:55, span=W-left-12;
 let out=`<svg viewBox="0 0 ${W} ${H*indices.length+(mini?0:26)}" role="img" aria-label="按时间绘制的心电导联波形">`;
 let peak=Math.max(.6,...indices.map(i=>Math.max(...w.values[i].slice(0,count).map(Math.abs))));
 let scale=mini?26/peak:42/Math.ceil(peak);
 if(!mini){
 for(let i=0;i<=50;i++)out+=`<path d="M${left+i*span/50} 1v${H*indices.length}" stroke="${i%5?'#eff4f3':'#d3e4df'}"/>`;
 for(let i=0;i<=10;i++)out+=`<text x="${left+i*span/10}" y="${H*indices.length+19}" font-size="12" text-anchor="middle" fill="#526b70">${i}s</text>`
 }
 indices.forEach((id,k)=>{
 const mid=H*k+H/2;
 if(!mini){
 for(let j=-Math.ceil(peak);j<=Math.ceil(peak);j++)out+=`<path d="M${left} ${mid+j*scale}h${span}" stroke="${j?'#e4eeec':'#b9d3cd'}"/>`;
 out+=`<text x="3" y="${mid-18}" font-size="15" fill="#125b51">${esc(w.leads[id])}</text><text x="3" y="${mid+9}" font-size="11" fill="#617b79">1 mV</text><path stroke="#587874" fill="none" d="M39 ${mid}h5v-${scale}h-5"/>`
 }
 out+=`<polyline fill="none" stroke="${mini?'#79edc0':'#0b7164'}" stroke-width="1.5" stroke-linejoin="round" points="${w.values[id].slice(0,count).map((v,i)=>((left+span*i/count).toFixed(2)+','+(mid-v*scale).toFixed(2))).join(' ')}"/>`
 });
 return out+'</svg>'
}
async function ecgPage(id){
 const seq=generation;
 let [samples,model]=await Promise.all([api('/api/samples'),api('/api/ecg/model')]);
 id=id||'ptbxl-00009';
 let s=await api('/api/samples/'+encodeURIComponent(id));
 if(seq!==generation)return;
 main.innerHTML=title('十二导联心电样例','观察公开记录中的电信号，了解分类器如何将候选标签关联到知识条目。')+`<div class="grid"><section class="panel"><div class="spread">
 <select id="record" aria-label="样例编号">${opts(samples.map(x=>[x.id,x.id.toUpperCase()]))}</select><select id="lead" aria-label="选择导联"></select></div>
 <div class="wave" id="plot"></div><div class="spread muted line"><span>10 秒　/　100 Hz　/　mV</span><a target="_blank" rel="noopener" href="${s.source}">PTB-XL 1.0.3 ↗</a></div></section>
 <aside class="stack"><section class="panel"><h2>模型候选标签</h2><div id="prediction"></div></section><section class="panel"><h3>导入教学波形</h3><p class="muted">仅支持去标识的公开教学 JSON。12 导联，每导联 1,000 点。分析后不写入数据库。</p><div class="row"><button id="save">导出示例</button><button id="open">导入分析</button></div><input hidden type="file" accept=".json" id="upload"></section></aside></div>`;
 $('#record').value=id;$('#record').onchange=e=>location.hash='ecg/'+e.target.value;
 function render(w,p,annotations){
 let lead=$('#lead');
 lead.innerHTML=opts([['0,1,2','肢体导联 I、II、III'],['3,4,5','加压导联'],['6,7,8,9,10,11','胸前导联'],['all','全部 12 导联'],...w.leads.map((l,i)=>[''+i,l])]);
 lead.onchange=()=>$('#plot').innerHTML=plot(w,lead.value==='all'?w.leads.map((_,i)=>i):lead.value.split(',').map(Number));lead.onchange();
 $('#prediction').innerHTML=`<p class="muted">${esc(p.model_version||model.status)} · 分数非诊断概率</p>${p.candidates.map(c=>`<div class="line"><div class="spread"><b>${esc(c.label)}　${esc(name(c.entity))}</b><strong>${c.score.toFixed(3)}</strong></div><meter min="0" max="1" value="${c.score}"></meter><div class="spread"><small>阈值 ${c.threshold.toFixed(3)}</small>${c.wiki_url?`<a href="#wiki/${esc(c.entity)}">查看词条 →</a>`:'暂无词条'}</div></div>`).join('')||'<p>当前没有可展示的候选标签。</p>'}${annotations?`<details class="line"><summary>数据集原始标注</summary><pre>${esc(JSON.stringify(annotations,null,2))}</pre></details>`:''}`
 }
 render(s.wave,s.inference,s.dataset_annotations);
 $('#save').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s.wave)],{type:'application/json'}));a.download=id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
 $('#open').onclick=()=>$('#upload').click();
 $('#upload').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>1500000)throw Error('文件过大');let w=JSON.parse(await file.text()),pred=await api('/api/ecg/analyze',w);if(seq!==generation)return;$('#record option[value=file]')?.remove();$('#record').add(new Option('已导入教学波形','file',true,true));$('#record').selectedOptions[0].disabled=true;render(w,pred,null)}catch(err){fail(err)}finally{e.target.value=''}}
}

async function adminPage(){
 if(!token){
 main.innerHTML=`<form id="login" class="panel login stack"><h2>资料维护登录</h2><label>用户名<input required autocomplete="username" id="user"></label><label>密码<input type="password" required autocomplete="current-password" id="pwd"></label><button class="primary">登录</button><small>使用本机创建的维护账号。会话只保留在当前页面。</small></form>`;
 $('#login').onsubmit=async e=>{e.preventDefault();try{token=(await api('/api/auth/login',{username:$('#user').value,password:$('#pwd').value})).access_token;await adminPage()}catch(err){fail(err)}};return
 }
 const [sources,drafts,log]=await Promise.all([api('/api/admin/sources'),api('/api/revisions?limit=200'),api('/api/admin/audit')]);
 if(!location.hash.startsWith('#admin'))return;
 main.innerHTML=title('资料维护','从发布版本创建修订，审核前核对出处和实体关系。')+`<div class="row"><button data-action="new" class="primary">新增资料</button><button data-action="sync">同步 Neo4j</button><button data-action="logout">退出登录</button></div>
 <div class="grid reverse" style="margin-top:18px"><div class="stack"><div class="panel"><h3>修订队列</h3><div class="list">${drafts.map(d=>`<button data-open="${d.id}">${esc(d.source)} v${d.version} ${tag(d.review)}</button>`).join('')||'暂无草稿'}</div></div>
 <div class="panel"><h3>发布中的来源</h3><div class="list">${sources.map(d=>`<button data-open="${d.id}">${esc(d.source)} <small>v${d.version} →</small></button>`).join('')}</div></div></div>
 <div class="stack"><section class="panel" id="editor"><h2>选择要维护的版本</h2><p>新建资料或选择左侧来源。可通过下方审计记录查看已下架资料。</p></section>
 <section class="panel"><h3>最近操作</h3><div class="list">${log.map(a=>`<div class="spread"><small>${esc(a.at)} UTC　${esc(a.actor)}</small>${/^[0-9a-f]{32}$/.test(a.target)?`<button style="width:auto" data-open="${a.target}">${esc(a.action)} · ${a.target.slice(0,8)}</button>`:esc(a.action)}</div>`).join('')}</div></section></div></div>`
}
function summary(a){
 if(!a)return '无现行版本';
 return `${esc(a.title)}<p class="muted">${a.entities.length} 个实体，${a.passages.length} 个段落，${a.passages.reduce((n,p)=>n+p.relations.length,0)} 条关系</p>${a.passages.map(p=>`<p>${esc(p.summary)}</p>`).join('')}`
}
async function edit(id){
 current=id?await api('/api/revisions/'+id):null;
 let article=current?.article||{source:'',title:'',publisher:'',url:'https://',entities:[{id:'',kind:'术语',name:'',aliases:[]}],passages:[{section:'',excerpt:'',summary:'',terms:[''],entities:[''],relations:[],kind:'definition'}]};
 const history=id?await api('/api/sources/'+article.source+'/history'):[];
 base=history.find(x=>x.state==='published')?.id||null;
 const live=base?(await api('/api/revisions/'+base)).article:null;
 const draft=current?.state==='draft',pending=draft&&!current.review;
 const editor=$('#editor');
 editor.innerHTML=`<div class="spread"><h2>${esc(id?article.source+'　v'+current.version:'新建来源')}</h2>${tag(current?.state||'待录入')}</div>
 <div class="row">${history.map(h=>`<button data-open="${h.id}">v${h.version} ${esc(labels[h.state])}</button>`).join('')}</div>
 <div class="twocol line"><div><h3>当前发布内容</h3>${summary(live)}</div><div><h3>选定版本</h3>${summary(id?article:null)}</div></div>
 <details ${!id?'open':''} class="line"><summary>编辑资料 JSON 并另存草稿</summary><textarea id="json" class="mono" rows="16" aria-label="来源 JSON">${esc(JSON.stringify(article,null,2))}</textarea><button class="primary" data-action="save">提交新草稿</button></details>
 ${draft?`<p class="muted">审核与发布仅针对已保存的 v${current.version}。上方编辑内容须另存为新草稿。</p>`:''}
 ${pending?'<textarea class="line" id="note" placeholder="填写审核意见"></textarea><div class="row"><button data-action="approved">审核通过</button><button data-action="rejected">退回</button></div>':''}
 ${current?.review?`<p>${tag(current.review.decision)}　${esc(current.review.note)}</p>`:''}
 ${draft&&current.review?.decision==='approved'?'<button class="primary" data-action="publish">发布此版本</button>':''}
 ${current?.state==='published'?'<button class="danger line" data-action="withdraw">下架此版本</button>':''}`;
 editor.scrollIntoView({block:'nearest'})
}
async function action(act){
 if(act==='new')return edit();
 if(act==='sync'){await api('/api/admin/graph/sync',{});return notice('已同步图谱')}
 if(act==='logout'){await api('/api/auth/logout',{});token='';current=null;return adminPage()}
 let rid=current?.id;
 if(act==='save'){
 let article=JSON.parse($('#json').value);
 if(current&&article.source!==current.source)throw Error('修订不能改变来源编号，请用新增资料');
 rid=(await api('/api/revisions',{base_revision:base,article})).revision
 }else if(['approved','rejected'].includes(act)){
 await api('/api/revisions/'+rid+'/review',{decision:act,note:$('#note').value})
 }else if(['publish','withdraw'].includes(act)){
 if(!confirm('确认'+(act==='publish'?'发布':'下架')+' '+current.source+' v'+current.version+'？'))return;
 await api('/api/revisions/'+rid+'/'+act,{})
 }else return;
 await adminPage();await edit(rid);notice('操作已记录')
}
document.addEventListener('click',async ev=>{
 const el=ev.target.closest('button');if(!el)return;
 const d=el.dataset;
 try{
 if(d.ref)await evidence(d.ref);
 if(d.wiki)location.hash='wiki/'+d.wiki;
 if(d.ask!==undefined&&!$('#go').disabled){$('#context').value='';await ask(prompts[d.ask])}
 if(d.open)await edit(d.open);
 if(d.action){el.disabled=true;await action(d.action)}
 }catch(e){fail(e);if(!token&&location.hash==='#admin')await adminPage()}
 finally{if(d.action)el.disabled=false}
});
async function render(){
 let seq=++generation;let [page,id]=(location.hash.slice(1)||'ask').split('/');
 if(dialog.open)dialog.close();
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+page));
 main.innerHTML='<div class="loading">正在读取本地资料…</div>';window.scrollTo(0,0);
 try{
 [health,catalog]=await Promise.all([api('/health'),api('/api/wiki')]);
 if(seq!==generation)return;
 $('#health').className='health ok';$('#health').textContent=`本地资料 ${health.published_sources} 份　${health.neo4j==='ready'?'图谱在线':'文档模式'}`;
 if(page==='wiki')await wikiPage(id|| (catalog.some(c=>c.id==='ECG')?'ECG':catalog[0]?.id));
 else if(page==='ecg')await ecgPage(id);
 else if(page==='admin')await adminPage();
 else await askPage(id)
 }catch(e){if(seq===generation)main.innerHTML=`<div class="panel"><h2>页面暂时不可用</h2><p>${esc(e.message)}</p><a href="#ask">返回问答</a></div>`}
}
window.addEventListener('hashchange',render);render();
