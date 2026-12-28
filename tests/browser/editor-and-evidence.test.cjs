const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { createInterface } = require('node:readline');
const { after, before, test } = require('node:test');
const { chromium } = require('playwright');

const checkout = resolve(process.env.HEARTQA_CHECKOUT || join(__dirname, '../..'));
const python = process.env.HEARTQA_PYTHON || 'python';
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-browser-'));
const password = randomBytes(18).toString('hex');
const env = {
  ...process.env,
  ECG_DB: join(testDirectory, 'knowledge.sqlite3'),
  ECG_SEED_PROFILE: process.env.HEARTQA_TEST_PROFILE || 'full',
  NEO4J_URI: process.env.ECG_TEST_BOLT || '',
  ECG_GRAPH_SCOPE: 'heartqa-browser-' + randomBytes(16).toString('hex'),
  HEARTQA_BROWSER_PASSWORD: password,
  HEARTQA_EMAIL_LOCAL_PREVIEW: '1',
};
if (!env.NEO4J_URI) delete env.NEO4J_PASSWORD;
// Keep account tests in the local preview flow even on SMTP-enabled hosts.
delete env.SMTP_HOST;
delete env.TYPESAFE_API_KEY;
delete env.LINGSHU_API_KEY
delete env.JEV_API_KEY;
delete env.WEMM_API_KEY;

let host;
let auth;
let browser;
let server;
let exit;

const bootstrap = `
import os
import socket
import uvicorn
from app.auth import set_admin

set_admin("browser-test", os.environ["HEARTQA_BROWSER_PASSWORD"])
listener = socket.socket()
listener.bind(("127.0.0.1", 0))
print(listener.getsockname()[1], flush=True)
config = uvicorn.Config("app.main:app", log_level="warning")
uvicorn.Server(config).run(sockets=[listener])
`;

before(async () => {
  server = spawn(python, ['-u', '-c', bootstrap], { cwd: checkout, env });
  server.stderr.pipe(process.stderr);
  const stdout = createInterface({ input: server.stdout });
  exit = new Promise(resolveExit => server.once('close', resolveExit));
  host = await new Promise((resolveStart, rejectStart) => {
    server.once('error', rejectStart);
    server.once('exit', code => rejectStart(Error(`Boot exited with ${code}`)));
    stdout.once('line', line => {
      assert.match(line, /^\d+$/);
      resolveStart('http://127.0.0.1:' + line);
    });
  });
  for (let attempt = 0; attempt < 400; attempt++) {
    if (await fetch(host + '/health').then(r => r.ok, () => false)) break;
    await new Promise(done => setTimeout(done, 50));
  }
  if (env.NEO4J_URI) assert.equal((await request('/health')).neo4j, 'ready');
  auth = (await request('/api/auth/login', { username: 'browser-test', password })).access_token;
  browser = await chromium.launch({ executablePath: process.env.HEARTQA_CHROMIUM || undefined });
});

after(async () => {
  try {
    await browser?.close();
  } finally {
    server?.kill();
    await exit;
    rmSync(testDirectory, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
});

async function request(path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) headers.Authorization = 'Bearer ' + auth;
  const response = await fetch(host + path, {
    headers,
    method: body === undefined ? 'GET' : 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  assert(response.ok, `${path} received HTTP ${response.status}`);
  return response.json();
}

async function hold(page, path) {
  let seen;
  let release;
  const requested = new Promise(done => { seen = done; });
  const blocked = new Promise(done => { release = done; });
  await page.route(host + path, async route => {
    seen();
    await blocked;
    await route.continue().catch(() => {});
  }, { times: 1 });
  return { requested, release };
}

async function settle(page, path, release) {
  const received = page.waitForResponse(host + path);
  release();
  await (await received).finished();
  await page.evaluate(() => new Promise(resolveFrame => {
    requestAnimationFrame(() => requestAnimationFrame(resolveFrame));
  }));
}

function abortedRequest(page, path) {
  return page.waitForEvent('requestfailed', {
    predicate: request => {
      const url = new URL(request.url());
      return url.origin === host && decodeURIComponent(url.pathname) === path;
    },
    timeout: 10000,
  });
}

async function createDraft(source) {
  const sources = await request('/api/admin/sources');
  const { id } = sources.find(row => row.source === source);
  const { article } = await request('/api/revisions/' + id);
  return (await request('/api/revisions', { base_revision: id, article })).revision;
}

async function revision(page, source, rid) {
  await page.locator(`[data-open="${rid}"]`).first().click();
  await page.locator('#editor h2').filter({ hasText: source }).waitFor();
}

test('switching revisions prevents review of the previous version', { timeout: 30000 }, async () => {
  const [xmu, btch] = [await createDraft('xmu'), await createDraft('btch')];
  const page = await browser.newPage();
  const history = '/api/sources/btch/history';
  let delayed;
  try {
    await page.goto(host + '/#admin');
    await page.getByRole('button', {name: '跳过短片'}).click();
    await page.locator('#user').fill('browser-test');
    await page.locator('#pwd').fill(password);
    await page.locator('#login button[type=submit]').click();
    await revision(page, 'xmu', xmu);

    delayed = await hold(page, history);
    await page.locator(`[data-open="${btch}"]`).first().click();
    await delayed.requested;
    assert.equal(
      await page.locator('#editor [data-action="approved"]:enabled').count(),
      0,
      'Review stays unavailable while the selected version loads',
    );

    await revision(page, 'xmu', xmu);
    await settle(page, history, delayed.release);
    assert.match(await page.locator('#editor h2').textContent(), /xmu/);
    await page.locator('#note').fill('Browser test of the displayed draft');
    const reviewPath = '/api/revisions/' + xmu + '/review';
    const review = page.waitForResponse(host + reviewPath);
    await page.locator('#editor [data-action="approved"]').click();
    assert((await review).ok());
    assert.equal((await request('/api/revisions/' + xmu)).review.decision, 'approved');
    assert.equal((await request('/api/revisions/' + btch)).review, null);
    const audit = await request('/api/admin/audit');
    assert(audit.some(row => row.action === 'approved' && row.target === xmu));
    assert(!audit.some(row => row.action === 'approved' && row.target === btch));
  } finally {
    delayed?.release();
    await page.close();
  }
});

async function evidenceLinks(page) {
  await page.goto(host + '/#ask');
  await page.locator('#answer .ref').first().waitFor();
  await page.locator('[data-ask="1"]').click();
  const first = page.locator('#answer .part').nth(0).locator('.ref').first();
  const second = page.locator('#answer .part').nth(1).locator('.ref').first();
  await second.waitFor();
  return [first, second];
}

test('a delayed reference response is aborted on close and cannot overwrite the last selection', { timeout: 30000 }, async () => {
  const page = await browser.newPage();
  let delayed;
  try {
    const [first, second] = await evidenceLinks(page);
    const firstPath = '/api/evidence/' + await first.getAttribute('data-ref');
    const secondPath = '/api/evidence/' + await second.getAttribute('data-ref');
    assert.notEqual(firstPath, secondPath);
    const { excerpt, summary } = await request(secondPath);
    const aborted = abortedRequest(page, firstPath);
    delayed = await hold(page, firstPath);
    await first.click();
    await delayed.requested;
    await page.getByRole('button', { name: '关闭' }).click();
    await page.locator('#details').waitFor({ state: 'hidden' });
    assert.match((await aborted).failure().errorText, /ERR_ABORTED/i);
    await second.click();
    const quote = page.locator('#inside blockquote').filter({ hasText: excerpt });
    await quote.waitFor();
    delayed.release();
    await page.waitForTimeout(400);
    assert.equal(await page.locator('#inside blockquote').textContent(), excerpt);
    assert((await page.locator('#inside').textContent()).includes(summary));
  } finally {
    delayed?.release();
    await page.close();
  }
});

test('a closed reference dialog stays closed after its request is aborted', { timeout: 30000 }, async () => {
  const page = await browser.newPage();
  let delayed;
  try {
    const [first] = await evidenceLinks(page);
    const path = '/api/evidence/' + await first.getAttribute('data-ref');
    const aborted = abortedRequest(page, path);
    delayed = await hold(page, path);
    await first.click();
    await delayed.requested;
    await page.keyboard.press('Escape');
    await page.locator('#details').waitFor({ state: 'hidden' });
    assert.match((await aborted).failure().errorText, /ERR_ABORTED/i);
    delayed.release();
    await page.waitForTimeout(400);
    assert.equal(await page.locator('#details').isVisible(), false);
    assert.equal(await page.locator('#inside').count(), 0);
  } finally {
    delayed?.release();
    await page.close();
  }
});

test('a teaching ECG label leads to its wiki and a cited answer', { timeout: 30000 }, async () => {
  const page = await browser.newPage();
  try {
    await page.goto(host + '/#ask');
    await page.getByRole('link', { name: /从一段心电波形开始/ }).click();
    await page.locator('#lead').click();
    await page.getByRole('option', { name: '全部 12 导联' }).click();
    assert.equal(await page.locator('#plot polyline').count(), 12);
    await page.locator('#prediction a[href="#wiki/SR"]').click();
    await page.locator('#entry .line p').first().waitFor();
    assert.match(await page.locator('#entry .line p').first().textContent(), /SR 表示窦性心律/);
    await page.getByRole('link', { name: /围绕此术语提问/ }).click();
    await page.locator('#answer .part').nth(1).waitFor();
    for (const part of await page.locator('#answer .part').all()) {
      assert(await part.locator('.answer').textContent());
      assert(await part.locator('.ref').count() > 0);
    }
  } finally {
    await page.close();
  }
});

test('WebGPU fallback leaves no pointer, theme or motion listeners on the question hero', async () => {
  const page = await browser.newPage();
  try {
    await page.addInitScript(() => {
      const watched = { attempts: 0, pointers: 0, themes: 0, motion: 0 };
      window.glassListeners = watched;
      Object.defineProperty(navigator, 'gpu', {
        configurable: true,
        value: {
          async requestAdapter(options) {
            // The independent ambient canvas calls requestAdapter() without options.
            if (options?.powerPreference === 'low-power') watched.attempts += 1;
            return null;
          },
        },
      });
      const addListener = EventTarget.prototype.addEventListener;
      EventTarget.prototype.addEventListener = function (type, ...args) {
        if (this instanceof HTMLElement && this.querySelector(':scope > canvas.liquid-glass-layer')
          && (type === 'pointermove' || type === 'pointerleave')) watched.pointers += 1;
        if (this instanceof MediaQueryList && this.media.includes('prefers-reduced-motion')
          && type === 'change') watched.motion += 1;
        return addListener.call(this, type, ...args);
      };
      const originalObserve = MutationObserver.prototype.observe;
      MutationObserver.prototype.observe = function (target, options) {
        if (target === document.documentElement && options.attributeFilter?.includes('data-theme')) {
          watched.themes += 1;
        }
        return originalObserve.call(this, target, options);
      };
    });
    await page.goto(host + '/#ask');
    await page.locator('#question').waitFor();
    // Only the hero requests a low-power adapter. The ambient layer is excluded above.
    await page.waitForFunction(() => window.glassListeners.attempts > 0);
    const watched = await page.evaluate(() => window.glassListeners);
    assert.equal(watched.attempts, 1);
    assert.equal(watched.pointers, 0);
    assert.equal(watched.themes, 0);
    // PR #77's independent WebGL2 ambient canvas may own one motion listener.
    assert.ok(watched.motion <= 1);
    assert.equal(await page.locator('.liquid-glass-layer.ready').count(), 0);
    await page.locator('#question').fill('QT间期是什么？');
    assert.equal(await page.locator('#question').inputValue(), 'QT间期是什么？');
  } finally {
    await page.close();
  }
});

test('Wiki reloads its references after the graph reports a publication conflict', { timeout: 30000 }, async () => {
  const page = await browser.newPage();
  const path = '/api/wiki/AMB';
  let wikiRequests = 0;
  try {
    const before = await request(path);
    assert(before.relations.length > 0);
    const oldPredicate = '测试旧版本关系';
    before.relations[0].predicate = oldPredicate;
    await page.route(host + path, async route => {
      wikiRequests++;
      if (wikiRequests === 1) await route.fulfill({ json: before });
      else await route.continue();
    });
    await page.route(host + '/health', route => route.fulfill({
      json: { neo4j: 'ready', published_sources: 9 },
    }));
    await page.route(host + '/api/graph/AMB', route => route.fulfill({
      status: 409,
      json: { detail: '图谱读取期间资料发生更新，请重试' },
    }));
    await page.goto(host + '/#wiki/AMB');
    const relations = page.locator('#entry').getByRole('heading', { name: '关系图谱' });
    await relations.waitFor();
    assert.equal(wikiRequests, 2);
    assert(!(await page.locator('#entry').textContent()).includes(oldPredicate));
  } finally {
    await page.close();
  }
});

test('administrators maintain a source, entities and their relation without writing JSON', {timeout: 40000}, async()=>{
  const page=await browser.newPage();
  const button=key=>page.locator('[data-action="'+key+'"]');
  const field=(parent,key)=>parent.locator('[data-key="'+key+'"]');
  const visible=async selector=>page.locator(selector).waitFor({timeout:5000});
  const post=async (key,suffix)=>{
    const response=page.waitForResponse(r=>r.url().endsWith(suffix)&&r.request().method()==='POST',{timeout:5000});
    await button(key).click();
    const result=await response;
    assert(result.ok(),await result.text());
    return result.json();
  };
  try {
    page.on('dialog',d=>d.accept());
    await page.goto(host+'/#admin');
    await page.getByRole('button', {name: '跳过短片'}).click();
    await page.locator('#user').fill('browser-test');
    await page.locator('#pwd').fill(password);
    await page.locator('#login button[type=submit]').click();
    await page.fill('#find-source','med_mr');
    assert.equal(await page.locator('#published-list button:visible').count(),1);
    if(['extended','zhmix','textbooks'].includes(process.env.HEARTQA_TEST_PROFILE)){
      await page.fill('#find-source','HP:0001643');
      await page.locator('#published-list button:visible').click();
      await page.locator('#editor').getByText(/HPO 条目保留原文/).waitFor();
      await page.fill('#find-source','动脉导管未闭');
      assert.match(await page.locator('#published-list').innerText(),/hpo_0001643/);
    }
    await page.fill('#find-source','');
    await button('new').click();
    for(const [key,value] of Object.entries({source:'classroom',title:'课堂用例',url:'https://example.org/course',publisher:'教学组'})){
      await field(page,key).fill(value);
    }
    await page.locator('[data-add=entity]').click();
    for(const [i,code] of ['LABONE','LABTWO'].entries()){
      const e=page.locator('.entity').nth(i);
      await field(e,'id').fill(code);
      await field(e,'name').fill(['示范甲','示范乙'][i]);
      await field(e,'kind').fill('测试');
    }
    const passage=page.locator('.passage').first();
    const summary='示范甲是课堂用例中的第一项。';
    for(const [key,value] of Object.entries({section:'第一节',excerpt:summary,summary,terms:'示范甲\n示范乙',entities:'LABONE\nLABTWO'})){
      await field(passage,key).fill(value);
    }
    await page.locator('[data-add=relation]').click();
    for(const [key,value] of Object.entries({subject:'LABONE',predicate:'关联示例',object:'LABTWO'})){
      await field(page.locator('.relation'),key).fill(value);
    }
    await page.locator('[data-view]').click();
    assert.equal(JSON.parse(await page.locator('#json').inputValue()).passages[0].relations[0].object,'LABTWO');
    await page.locator('[data-view]').click();
    const first=(await post('save','/api/revisions')).revision;
    await visible('#note');
    assert.equal((await fetch(host+'/api/evidence/'+first+'.1')).status,404);
    await page.locator('#note').fill('已核对第一版');
    await post('approved',first+'/review');
    await post('publish',first+'/publish');
    await visible('[data-action=withdraw]');
    const wiki=await request('/api/wiki/LABONE');
    assert.equal(wiki.relations[0].citation,first+'.1');
    if(env.NEO4J_URI)assert.equal((await request('/api/graph/LABONE')).edges[0].support,first+'.1');
    await page.locator('.revision-form summary').click();
    await field(page.locator('.passage').first(),'section').fill('第二节');
    assert(await button('withdraw').isDisabled());
    const second=(await post('save','/api/revisions')).revision;
    await visible('#note');
    await page.locator('#note').fill('已核对修订位置');
    await post('approved',second+'/review');
    await post('publish',second+'/publish');
    await visible('[data-action=withdraw]');
    assert.equal((await request('/api/evidence/'+second+'.1')).version,2);
    assert.equal((await fetch(host+'/api/evidence/'+first+'.1')).status,404);
    await post('withdraw',second+'/withdraw');
    await visible('#archive [data-open="'+second+'"]');
    assert.equal((await fetch(host+'/api/wiki/LABONE')).status,404);
    assert.equal((await fetch(host+'/api/evidence/'+second+'.1')).status,404);
    await page.locator('#archive [data-open="'+second+'"]').click();
    await page.locator('#editor [data-open="'+first+'"]').click();
    await page.locator('#editor h2').filter({hasText:/classroom.*v1/}).waitFor();
    await button('logout').click();
    await visible('#login');
  } finally {await page.close();}
});

test('narrow screen supports alias search, linked concepts and correct versioned citations',async()=>{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  try {
    await page.goto(host+'/#wiki');
    await page.locator('#term-kind').click();
    await page.getByRole('option',{name:'波形',exact:true}).click();
    await page.fill('#filter',' ＱＲＳ  波群');
    assert.equal(await page.locator('#terms button').count(),1);
    await page.locator('[data-wiki=QRS]').click();
    const branch=page.locator('.connection').filter({hasText:'起点位于'});
    await branch.locator('.ref').click();
    await page.locator('#inside blockquote').filter({hasText:'QT interval'}).waitFor();
    assert.match(await page.locator('#inside').textContent(),/资料版本 v1/);
    assert.match(await page.locator('#inside a').getAttribute('href'),/^https:/);
    await page.keyboard.press('Escape');
    await branch.locator('a[href="#wiki/QT"]').click();
    await page.locator('#entry h2').first().filter({hasText:'QT间期'}).waitFor();
    assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
    if(env.NEO4J_URI)assert.match(await page.locator('#entry').textContent(),/Neo4j/);
  } finally {await page.close();}
});

test('an invalid upload preserves the labelled previous wave; the original sample can be reselected',async()=>{
  const page=await browser.newPage();
  try {
    const {wave}=await request('/api/samples/ptbxl-00001');
    const upload=(name,body)=>page.setInputFiles('#upload',{name,mimeType:'application/json',buffer:Buffer.from(body)});
    await page.goto(host+'/#ecg/ptbxl-00009');
    await upload('study.json',JSON.stringify(wave));
    await page.locator('#waveSource').filter({hasText:'study.json'}).waitFor();
    const prior=await page.locator('#prediction').textContent();
    assert(await page.locator('#publicData').isHidden());
    wave.values[2][6]=true;
    await upload('invalid.json',JSON.stringify(wave));
    await page.locator('#importStatus').filter({hasText:'第 3 导联的第 7 个采样点'}).waitFor({timeout:4000});
    assert.equal(await page.locator('#prediction').textContent(),prior);
    assert.match(await page.locator('#waveSource').textContent(),/study\.json/);
    await upload('invalid.json','bad-json');
    await page.locator('#importStatus').filter({hasText:'有效的 JSON'}).waitFor();
    await page.locator('#record').click();
    await page.getByRole('option', { name: 'PTBXL-00009' }).click();
    assert(await page.locator('#publicData').isVisible());
    assert.match(await page.locator('#waveSource').textContent(),/00009/);
    assert(await page.locator('#prediction a[href="#wiki/SR"]').isVisible());
  } finally {await page.close();}
});

test('live Neo4j comparison shows separate subanswers, citations and measured times',
  {skip:!env.NEO4J_URI,timeout:20000},async()=>{
    const page=await browser.newPage({viewport:{width:390,height:844}});
    try {
      await page.goto(host+'/#ask');
      await page.locator('#answer .ref').first().waitFor();
      await page.fill('#question','什么是 P 波和 QRS 波群？');
      await page.selectOption('#mode','compare');
      await page.click('#go');
      const rows=page.locator('.compare-panel tbody tr');
      await rows.nth(1).waitFor();
      for (const row of await rows.all()) {
        const cells=await row.locator('td').allTextContents();
        assert.deepEqual(cells.slice(0,2),['2/2','2']);
        assert(Number(cells[2])>=0&&Number(cells[3])>=Number(cells[2]));
      }
      assert.equal(await page.locator('#answer .part .ref').count(),4);
      assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
      await page.locator('#answer .part .ref').last().click();
      await page.locator('#inside blockquote').filter({hasText:'lower chambers'}).waitFor();
    } finally {await page.close();}
});

test('three-way comparison shows the full hybrid chain with verifiable sources',
  {skip:!env.NEO4J_URI,timeout:20000},async()=>{
    const page=await browser.newPage({viewport:{width:390,height:844}});
    try {
      await page.goto(host+'/#ask');
      await page.locator('#answer .ref').first().waitFor();
      assert.equal(await page.inputValue('#mode'),'auto');
      assert.equal(await page.locator('#mode option[value=hybrid]').count(),1);
      await page.fill('#question','QTc 校正的原始间期终点所在的波形反映什么？');
      await page.selectOption('#mode','compare3');
      await page.click('#go');
      const rows=page.locator('.compare-panel tbody tr');
      await rows.nth(2).waitFor();
      assert.equal(await rows.count(),3);
      assert.deepEqual((await rows.last().locator('td').allTextContents()).slice(0,2),['1/1','3']);
      const card=page.locator('#answer article').last();
      assert.match(await card.textContent(),/心室复极/);
      await card.getByText(/^检索过程/).click();
      assert.match(await card.textContent(),/本地规则评分/);
      assert.equal(await card.locator('.edge').count(),2);
      await card.locator('.part .ref').last().click();
      await page.locator('#inside blockquote').filter({hasText:'ventricular repolarisation'}).waitFor();
      assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
    } finally {await page.close();}
});

test('answer links carry only the verified path and reveal its current source on mobile',
  {timeout:16000}, async()=>{
    const page=await browser.newPage({viewport:{width:390,height:844}});
    try {
      await page.goto(host+'/#ask');
      await page.locator('#answer .ref').first().waitFor();
      await page.fill('#question','QTc 校正的原始间期终点所在的波形反映什么？');
      await page.click('#go');
      await page.click('#answer .proof-link');
      await page.waitForSelector('.route-proof .fact');
      assert(!decodeURIComponent(page.url()).includes('反映什么'));
      assert.equal(await page.locator('#atlasSVG .proof').count(),2);
      assert.deepEqual((await page.locator('#atlasSVG .proof .step text').allTextContents()).sort(),['1','2']);
      assert.equal(await page.locator('.route-proof .fact').count(),2);
      assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
      await page.locator('.route-proof .ref').last().click();
      await page.locator('#inside blockquote').waitFor();
      assert.match(await page.locator('#inside').textContent(),/版本编号/);
      await page.locator('#details .close').click();
      await page.click('[data-depth="1"]');
      await page.getByText(/未覆盖全部引用/).waitFor();
      assert.equal(await page.locator('#atlasSVG .proof').count(),1);
    } finally {await page.close()}
});

test('graph supports zoom, drag, node selection, recenter and source fallback',
  {timeout:16000}, async()=>{
    const page=await browser.newPage({viewport:{width:1366,height:960}});
    try {
      await page.goto(host+'/#network/QT');
      const svg=page.locator('#atlasSVG');
      await svg.waitFor();
      assert.match(await page.locator('#networkStats').textContent(),env.NEO4J_URI?/Neo4j/:/本地发布记录/);
      const box=await svg.getAttribute('viewBox');
      await page.click('#zoomIn');
      assert.notEqual(await svg.getAttribute('viewBox'),box);
      await page.click('#fitMap');
      assert.equal(await svg.getAttribute('viewBox'),box);
      const node=page.locator('[data-node="TW"]');
      const bounds=await node.boundingBox();
      const before=await node.getAttribute('transform');
      await page.mouse.move(bounds.x+12,bounds.y+15);
      await page.mouse.down();
      await page.mouse.move(bounds.x+52,bounds.y+19,{steps:4});
      await page.mouse.up();
      assert.notEqual(await node.getAttribute('transform'),before);
      await node.click();
      assert.equal(await page.locator('#inspector h2').textContent(),'T波');
      await page.getByText('设为中心 →').click();
      await page.waitForSelector('[data-node="TW"].level-0');
      assert.equal(await page.locator('#origin').getAttribute('data-center'),'TW');
      await page.locator('#inspector .ref').first().click();
      await page.locator('#inside blockquote').waitFor();
    } finally {await page.close()}
});

test('offline decision model explains its choice and opens the expanded library',
  {timeout:18000},async()=>{
    const page=await browser.newPage({viewport:{width:390,height:844}});
    try{
      await page.goto(host+'/#ask');
      await page.locator('#answer .ref').first().waitFor();
      await page.selectOption('#mode','trained');
      await page.fill('#question','P 波是什么？');
      await page.click('#go');
      await page.locator('#answer summary').click();
      await page.getByText(/本地逻辑回归选路/).waitFor();
      assert.match(await page.locator('#answer').textContent(),/各路径选路得分/);
      assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
      await page.goto(host+'/#wiki/MV');
      await page.getByRole('heading',{name:/二尖瓣/}).first().waitFor();
      await page.locator('#entry .ref').first().click();
      await page.locator('#inside blockquote').waitFor();
      assert.match(await page.locator('#inside').textContent(),/版本编号/);
    }finally{await page.close()}
});

test('passage benchmark compares matched reranking, imports locally and opens real evidence', {timeout:30000}, async () => {
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  try {
    await page.goto(host+'/#ask');
    await page.locator('a[href="/ui/eval.html"]').click();
    await page.locator('#scores tr:nth-child(2)').waitFor();
    assert.match(await page.locator('#study').innerText(),/同时补查中间关系/);
    await page.selectOption('#filter','three');
    assert.equal(await page.locator('#questions button').count(),33);
    await page.selectOption('#dataset','bridge-terminal');
    await page.locator('#study').filter({hasText:'仅补终点。中间关系'}).waitFor();
    assert.equal(await page.locator('#questions button').count(),48);
    await page.selectOption('#dataset','bridge-replay');
    await page.locator('#study').filter({hasText:'同题复测'}).waitFor();
    assert.equal(await page.locator('#mode').isDisabled(),true);
    await page.locator('[data-id="B35"]').click();
    assert.match(await page.locator('#detail').innerText(),/右心室/);
    await page.selectOption('#dataset','bridge-regression');
    await page.locator('#study').filter({hasText:'旧题回归'}).waitFor();
    assert.equal(await page.locator('#budget').isDisabled(),true);
    assert.match(await page.locator('#summary').innerText(),/48\/48/);
    await page.locator('[data-id="M35"]').click();
    assert.match(await page.locator('#detail').innerText(),/关系补查/);
    await page.selectOption('#dataset','mixed');
    await page.locator('#study').filter({hasText:'跨来源首测'}).waitFor();
    assert.equal(await page.locator('#budget').isDisabled(),false);
    assert.match(await page.locator('#study').innerText(),/跨来源首测/);
    assert.equal(await page.locator('#questions button').count(),48);
    assert.match(await page.locator('#scope').textContent(),/34 题跨域名/);
    await page.locator('[data-id="M01"]').click();
    assert.match(await page.locator('#detail h2').innerText(),/三尖瓣狭窄/);
    await page.locator('#detail > details > summary').click();
    const links=await page.locator('#detail > details a').evaluateAll(items=>items.map(a=>a.href));
    assert.equal(new Set(links).size,3);
    assert.ok(links.every(href=>href.startsWith('https://')));
    await page.selectOption('#filter','three');
    assert.equal(await page.locator('#questions button').count(),16);
    await page.selectOption('#dataset','mixed-lookup');
    await page.locator('#study').filter({hasText:'终点补查已开启'}).waitFor();
    assert.equal(await page.locator('#questions button').count(),48);
    await page.selectOption('#dataset','hpo');
    await page.locator('#meta').filter({hasText:'60 道新题'}).waitFor();
    assert.match(await page.locator('#meta').innerText(),/60 道新题/);
    assert.equal(await page.locator('#scores tr').count(),2);
    await page.selectOption('#filter','three');
    assert.equal(await page.locator('#questions button').count(),36);
    assert.match(await page.locator('#detail').innerText(),/HP:/);
    assert.match(await page.locator('#summary').innerText(),/同为 50\/60/);
    await page.selectOption('#dataset','hpo-lookup');
    await page.locator('#study').filter({hasText:'补查复测'}).waitFor();
    assert.match(await page.locator('#summary').innerText(),/同为 60\/60/);
    await page.locator('[data-id="X25"]').click();
    assert.match(await page.locator('#detail').innerText(),/补入 hpo_0033353/);
    await page.selectOption('#filter','miss');
    assert.equal(await page.locator('#questions button').count(),0);
    await page.selectOption('#dataset','hpo-confirm');
    await page.locator('#study').filter({hasText:'第二批首测'}).waitFor();
    assert.equal(await page.locator('#mode').isDisabled(),true);
    await page.selectOption('#lookup','on');
    await page.selectOption('#filter','miss');
    assert.equal(await page.locator('#questions button').count(),13);
    assert.match(await page.locator('#detail').innerText(),/未形成完整关系问题/);
    await page.selectOption('#dataset','hpo-repaired');
    await page.locator('#study').filter({hasText:'拆问修复复测'}).waitFor();
    assert.equal(await page.locator('#questions button').count(),52);
    await page.selectOption('#dataset','passages');
    await page.locator('#scores tr:nth-child(4)').waitFor();
    assert.match(await page.locator('#summary').innerText(),/补齐 8 题/);
    await page.selectOption('#filter','win');
    assert.equal(await page.locator('#questions button').count(),8);
    await page.locator('#questions button').first().click();
    assert.match(await page.locator('#detail').innerText(),/P07/);
    await page.selectOption('#baseline','rule_rerank');
    assert.equal(await page.locator('#questions button').count(),0);
    await page.selectOption('#filter','miss');
    assert.equal(await page.locator('#questions button').count(),2);
    await page.selectOption('#budget','16');
    assert.equal(await page.locator('#questions button').count(),0);
    await page.selectOption('#mode','sag2');
    assert.equal(await page.locator('#questions button').count(),1);
    await page.setViewportSize({width:375,height:812});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const evaluationRequests=[];
    page.on('request',request=>{
      const url=new URL(request.url());
      if(url.origin===host&&url.pathname.startsWith('/api/evaluation/')) evaluationRequests.push(url.pathname);
    });
    await page.setInputFiles('#file',{name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{bad')});
    await page.locator('#meta').filter({hasText:'无法读取'}).waitFor();
    assert.equal(await page.locator('#retry').isHidden(),true,'a malformed local file must not expose the builtin retry');
    assert.deepEqual(evaluationRequests,[],'a malformed local file must not request the builtin report');
    await page.setInputFiles('#file',{name:'oversized.json',mimeType:'application/json',buffer:Buffer.alloc(8*1024*1024+1,0x20)});
    await page.locator('#meta').filter({hasText:'文件超过 8 MB'}).waitFor();
    assert.equal(await page.locator('#retry').isHidden(),true,'an oversized local file must not expose the builtin retry');
    assert.deepEqual(evaluationRequests,[],'an oversized local file must not request the builtin report');
    await page.setInputFiles('#file',join(checkout,'benchmarks/results/passages/run.json'));
    await page.locator('#meta').filter({hasText:'本机文件'}).waitFor();
    assert.equal(await page.locator('#retry').isHidden(),true);
    await page.goto(host+'/#ask');
    await page.locator('#answer .ref').first().waitFor();
    await page.fill('#question','房颤所属的心律问题可能影响的指标是什么？');
    await page.selectOption('#mode','sag2');
    await page.locator('#options summary').click();
    await page.selectOption('#scorer','trained');
    await page.fill('#budget','8');
    await page.click('#go');
    await page.locator('#answer details.line > summary').first().click();
    assert.match(await page.locator('#answer').innerText(),/模型评分与重排/);
    await page.locator('#answer details details summary').first().click();
    await page.locator('#answer details .textbtn[data-ref]').first().click();
    await page.locator('[role=dialog] a[href^="http"]').first().waitFor();
    assert.deepEqual(errors,[]);
  } finally { await page.close(); }
});

test('Textbook answer opens original paragraph and supports bilingual browsing',
  {skip: env.ECG_SEED_PROFILE !== 'textbooks'}, async () => {
    const page = await browser.newPage({viewport:{width:390,height:844}});
    try {
      await page.goto(host+'/#ask');
      await page.locator('#answer .ref').first().waitFor();
      await page.locator('#question').fill('心输出量是什么？');
      await page.locator('#go').click();
      await page.locator('#answer .ref').filter({hasText:'健康问题与疾病护理'}).first().click();
      await page.getByRole('link',{name:'对照教材原段'}).click();
      await page.locator('#blocks article').first().waitFor();
      assert.equal(await page.locator('#blocks article').count(),1);
      assert.match(await page.locator('#blocks p').innerText(),/Cardiac output/);
      await page.getByRole('link',{name:'回到目录'}).click();
      await page.locator('#catalog a').first().waitFor();
      assert.equal(await page.locator('#catalog a').count(),6);
      await page.getByRole('button',{name:'心电图'}).click();
      await page.locator('#blocks article').first().waitFor();
      assert.equal(await page.locator('#blocks article').count(),8);
      await page.locator('#next').click();
      await page.waitForURL(/offset=8/);
      await page.locator('#blocks article').first().waitFor();
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    } finally {
      await page.close();
    }
  });

test('mobile navigation, theme and reduced motion survive a reload', async () => {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  try {
    await page.goto(host + '/#ask');
    await page.getByRole('button', { name: '深色模式' }).click();
    await page.getByRole('button', { name: '使用说明' }).click();
    await page.getByRole('checkbox', { name: '减少动画效果' }).check();
    await page.keyboard.press('Escape');
    await page.reload();
    await page.locator('html.still[data-theme="night"] #sidebar[inert]').waitFor({ state: 'attached' });
    const toggle = page.getByRole('button', { name: '切换侧栏' });
    await toggle.click();
    await page.getByRole('link', { name: '心电样例', exact: true }).click();
    await page.locator('#plot polyline').first().waitFor();
    assert.equal(await page.locator('#plot polyline').count(), 3);
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  } finally { await page.close(); }
});

test('ECG sweep pauses for a measured reading and resumes on pointer exit', async () => {
  const page = await browser.newPage();
  try {
    await page.goto(host + '/#ecg/ptbxl-00009');
    const wave = page.locator('#plot svg');
    await page.getByRole('button', { name: '扫描波形' }).click();
    const sweep = wave.locator('.sweep');
    await sweep.waitFor();
    await wave.hover({ position: { x: 155, y: 35 } });
    const reading = wave.locator('text').filter({ hasText: /s.+mV/ });
    await reading.waitFor();
    const [, seconds, mv] = (await reading.textContent()).match(/([\d.]+) s\s+(-?[\d.]+) mV/);
    const sample = await (await page.request.get(host + '/api/samples/ptbxl-00009')).json();
    assert.equal(mv, sample.wave.values[0][Math.round(Number(seconds) * 100)].toFixed(3));
    assert.equal(await sweep.count(), 0);
    await page.mouse.move(0, 0);
    await sweep.waitFor();
    await page.getByRole('button', { name: '停止扫描' }).click();
    assert.equal(await sweep.count(), 0);
  } finally { await page.close(); }
});

test('the rescue film ends on the sign-in page and can be replayed or skipped', {timeout: 60000}, async () => {
  const page = await browser.newPage({viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference'});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.addInitScript(() => {
      document.addEventListener('ended', e => {
        if (e.target.matches('.scene video')) window.filmEnded = true;
      }, true);
    });
    await page.goto(host + '/');
    await page.waitForFunction(() => document.querySelector('video')?.currentTime > 0.1);
    const film = page.locator('.scene video');
    const [muted, duration, width] = await film.evaluate(v => {
      return [v.muted, v.duration, v.videoWidth];
    });
    assert(muted && duration > 6.9 && duration < 7.1 && width === 1600);
    await page.locator('#login').waitFor({timeout: 27000});
    assert.equal(await page.evaluate(() => window.filmEnded), true);
    await page.getByRole('button', {name: '深色模式'}).click();
    await page.getByRole('button', {name: '重播短片'}).click();
    await film.waitFor();
    await page.keyboard.press('Escape');
    await page.locator('#login').waitFor();
    await page.reload();
    await page.locator('#login').waitFor({timeout: 3000});
    assert.equal(await film.count(), 0);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator('.guest').click();
    await page.locator('#question').waitFor();
    assert.equal(await page.locator('#find-source').count(), 0);
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test('a slow film survives 11 seconds but repeated timestamps cannot renew playback', async () => {
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  try {
    await page.clock.install();
    await page.addInitScript(() => {
      HTMLMediaElement.prototype.play = async () => {};
    });
    await page.goto(host + '/');
    const video = page.locator('.scene video');
    await video.waitFor();
    const tick = position => video.evaluate((el, value) => {
      Object.defineProperty(el, 'currentTime', { configurable: true, value });
      el.dispatchEvent(new Event('timeupdate'));
    }, position);
    for (const position of [1, 2, 3]) {
      await page.clock.fastForward(3800);
      assert.equal(await video.isVisible(), true);
      await tick(position);
    }
    await page.clock.fastForward(3000);
    await tick(3);
    await page.clock.fastForward(2300);
    await page.locator('#login').waitFor({timeout: 2000});
  } finally { await page.close(); }
});

test('a stalled film cannot keep the login form hidden', async () => {
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  try {
    await page.clock.install();
    await page.addInitScript(() => {
      HTMLMediaElement.prototype.play = async () => {};
    });
    await page.goto(host + '/');
    await page.locator('.scene video').waitFor();
    await page.clock.fastForward(11500);
    await page.locator('#login').waitFor({timeout: 3000});
    assert.equal(await page.locator('.scene video').count(), 0);
  } finally { await page.close(); }
});

test('reduced motion skips the video, invalid credentials stay on the login page', async () => {
  const page = await browser.newPage({reducedMotion: 'reduce'});
  let requested = false;
  page.on('request', req => { if(req.url().endsWith('/rescue.webm')) requested = true; });
  try {
    await page.goto(host + '/#login');
    await page.locator('#user').fill('browser-test');
    await page.locator('#pwd').fill('wrong-test-value');
    await page.getByRole('button', {name: '显示密码'}).click();
    assert.equal(await page.locator('#pwd').getAttribute('type'), 'text');
    await page.getByRole('button', {name: '隐藏密码'}).click();
    await page.locator('#pwd').press('Enter');
    await page.getByRole('alert').filter({hasText: '用户名/邮箱或密码有误'}).waitFor();
    assert.equal(requested, false);
    assert.equal(await page.locator('#find-source').count(), 0);
    await page.fill('#pwd', password);
    await page.locator('#pwd').press('Enter');
    await page.locator('#find-source').waitFor();
    await page.locator('[data-action="logout"]').click();
    await page.locator('#login').waitFor();
    assert.equal(await page.inputValue('#pwd'), '');
  } finally { await page.close(); }
});

test('a missing film does not block sign-in or public access', async () => {
  const page = await browser.newPage({reducedMotion: 'no-preference'});
  try {
    await page.route('**/rescue.webm', route => route.abort());
    await page.goto(host + '/');
    await page.locator('#login').waitFor({timeout: 4000});
    await page.locator('.guest').click();
    await page.locator('#question').waitFor();
  } finally { await page.close(); }
});

async function openRegistration(page) {
  await page.getByRole('tab', {name: '邮箱注册'}).click();
  await page.fill('#email', randomBytes(8).toString('hex') + '@example.com');
  const pending = page.waitForResponse(r => r.url().endsWith('/api/auth/email-code') && r.request().method() === 'POST');
  await page.getByRole('button', {name: '发送验证码'}).click();
  const response = await pending;
  assert.equal(response.status(), 200);
  const {preview_code} = await response.json();
  assert.match(preview_code, /^\d{6}$/);
  await page.locator('#email-otp').fill(preview_code);
}

test('members manage their own profile, private questions and citations', {timeout:44000}, async()=>{
 const context=await browser.newContext({viewport:{width:1440,height:940},reducedMotion:'reduce'});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(7000);
 const screenshot=async name=>{
   if (process.env.HEARTQA_SCREENSHOTS) await page.screenshot({path:join(process.env.HEARTQA_SCREENSHOTS,name+'.png'),fullPage:true});
 }
 const enter=async name=>{
  await page.fill('#user',name);
  await page.fill('#pwd',password);
  if(await page.locator('#confirm-pwd').count())await page.fill('#confirm-pwd',password);
  await page.click('#login button[type=submit]');
  await page.locator('.save-choice').waitFor();
  await page.locator('#go:enabled').waitFor();
 };
 const nav=name=>page.locator('#sidebar').getByRole('link',{name,exact:true}).click();
 const ask=async text=>{
   await page.fill('#question',text);
   const r=page.waitForResponse(r=>r.url().includes('/api/qa') && r.request().method()==='POST');
   await page.click('#go');
   assert.equal((await r).status(),200);
   await page.locator('#go:enabled').waitFor();
 };
 try{
  await page.goto(host+'/');
  await openRegistration(page);
  await screenshot('register');
  await enter('小满同学');
  assert.equal(await page.locator('a[href="#admin"]').count(),0);
  await nav('历史问答');
  await page.getByText('还没有问答记录').waitFor();
  await nav('知识问答');
  await page.locator('#go:enabled').waitFor();
  await page.locator('.save-choice input').uncheck();
  await ask('房颤是什么？');
  await page.locator('.save-choice input').check();
  await ask('Holter 和常规心电图有什么区别？');
  if(env.NEO4J_URI) await page.selectOption('#mode','compare3');
  await ask('P波是什么？QRS波群是什么？');
  await nav('历史问答');
  await page.locator('.record-detail .ref').first().waitFor();
  assert.equal(await page.locator('.record-row').count(),2);
  assert.equal(await page.locator('.record-detail article').count(), env.NEO4J_URI?3:1);
  await screenshot('history');
  await page.locator('.record-detail .ref').first().click();
  await page.locator('#inside blockquote').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.record-search input').fill('Holter');
  await page.locator('.record-search button').click();
  await page.locator('.record-detail h2').filter({hasText:'Holter'}).waitFor();
  assert.equal(await page.locator('.record-row').count(),1);
  await page.getByRole('button',{name:'重新提问'}).click();
  await page.waitForFunction(()=>document.querySelector('#question')?.value.startsWith('Holter'));
  await nav('个人中心');
  await page.fill('#nickname','小满');
  await page.getByRole('button',{name:'保存昵称'}).click();
  await page.locator('.who h1').filter({hasText:/^小满$/}).waitFor();
  await page.reload();
  await page.locator('.recent').first().waitFor();
  assert.equal(await page.inputValue('#nickname'),'小满');
  await screenshot('profile');
  await page.setViewportSize({width:375,height:812});
  await page.waitForTimeout(200);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.locator('.recent').first().click();
  await page.locator('.record-detail .ref').first().waitFor();
  await screenshot('history-mobile');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  page.on('dialog',d=>d.accept());
  await page.getByRole('button',{name:'删除记录'}).click();
  await page.getByText('共 1 条').waitFor();
  await page.setViewportSize({width:1440,height:900});
  await nav('个人中心');
  await page.getByRole('button',{name:'退出登录'}).click();
  await openRegistration(page);
  await enter('小雨同学');
  await nav('历史问答');
  await page.getByText('还没有问答记录').waitFor();
  await nav('个人中心');
  await page.getByRole('button',{name:'退出登录'}).click();
  await page.locator('#login').waitFor();
  await enter('小满同学');
  await nav('历史问答');
  await page.getByText('共 1 条').waitFor();
  await page.getByRole('button',{name:'清空全部'}).click();
  await page.getByText('还没有问答记录').waitFor();
  await nav('个人中心');
  await page.fill('#old-password',password);
  await page.fill('#new-password',password+'2');
  await page.fill('#repeat-password',password+'2');
  const other=await page.context().newPage();
  await other.goto(host+'/#profile');
  await other.locator('#nickname').waitFor();
  await page.getByRole('button',{name:'更新密码并退出'}).click();
  await other.locator('#login').waitFor();
  await other.close();
  await page.locator('#login').waitFor();
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('followup uses owned citations, disambiguates and resumes a branch', {timeout:44000}, async () => {
  const page = await browser.newPage({viewport:{width:1440,height:940},reducedMotion:'reduce'});
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const screenshot=async name=>{
    if(process.env.HEARTQA_SCREENSHOTS) await page.screenshot({path:join(process.env.HEARTQA_SCREENSHOTS,name+'.png'),fullPage:true});
  };
  const ask=async text=>{
    await page.fill('#question',text);
    const waiting=page.waitForResponse(r=>r.url().includes('/api/qa') && r.request().method()==='POST');
    await page.click('#go');
    const r=await waiting;
    assert.equal(r.status(),200);
    await page.locator('#go:enabled').waitFor();
    return r.json();
  };
  try {
    await page.goto(host+'/');
    await openRegistration(page);
    await page.fill('#user','续问同学');
    await page.fill('#pwd',password);
    await page.fill('#confirm-pwd',password);
    await page.click('#login button[type=submit]');
    await page.locator('.save-choice').waitFor();
    await page.locator('#go:enabled').waitFor();
    await page.selectOption('#mode','rag');
    const original='P波是什么？QRS波群是什么？';
    const parent=(await ask(original)).conversation;
    assert.equal(parent.topics.length,2);
    const text='它反映什么？';
    assert.equal((await ask(text)).status,'clarify');
    assert.equal(await page.inputValue('#question'),text);
    await screenshot('choices');
    await page.locator('.follow-options button').filter({hasText:'QRS'}).click();
    assert.equal(await page.inputValue('#context'),'QRS');
    const next=await ask(text);
    assert.equal(next.status,'answered');
    assert.equal(next.conversation.parent_id,parent.id);
    assert.equal(next.conversation.context_entity,'QRS');
    await screenshot('followup');
    await page.locator('.follow-top a').click();
    await page.locator('.turn-links a').click();
    await page.locator('.record-detail h2').filter({hasText:original}).waitFor();
    assert.equal(await page.locator('.record-row').count(),2);
    await screenshot('history');
    await page.locator('.record-detail .ref').first().click();
    await page.locator('#inside blockquote').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.turn-links a').click();
    await page.locator('.record-detail h2').filter({hasText:text}).waitFor();
    await page.getByRole('button',{name:'重新提问'}).click();
    await page.waitForFunction(()=>document.querySelector('#context')?.value==='QRS');
    assert.equal(await page.inputValue('#question'),text);
    await page.locator('#sidebar').getByRole('link',{name:'历史问答',exact:true}).click();
    await page.locator('.turn-links a').click();
    await page.locator('.follow-options button').filter({hasText:/P/}).click();
    await page.waitForFunction(()=>document.querySelector('#context')?.value==='PW');
    assert.equal(await page.inputValue('#question'),'');
    await page.setViewportSize({width:375,height:812});
    await page.selectOption('#mode','rag');
    assert.equal((await ask(text)).conversation.context_entity,'PW');
    await screenshot('followup-mobile');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.equal((await ask('QT间期是什么？')).conversation.parent_id,null);
    await page.setViewportSize({width:1440,height:940});
    await ask(original);
    if(env.NEO4J_URI) await page.selectOption('#mode','compare3');
    const both='后者反映什么？前者反映什么？';
    const pair=await ask(both);
    for(const arm of env.NEO4J_URI?[pair.rag,pair.sag,pair.hybrid]:[pair]){
      assert.equal(arm.status,'answered');
      assert.deepEqual(arm.subanswers.map(p=>p.trace.entities),[['QRS'],['PW']]);
      assert.ok(arm.subanswers.every(p=>p.claims[0].citations.length));
    }
    await screenshot('ordinals');
    await page.locator('.follow-top a').click();
    await page.getByRole('button',{name:'重新提问'}).click();
    await page.waitForFunction(()=>document.querySelector('#question')?.value.startsWith('后者'));
    assert.equal(await page.locator('.follow-options button').count(),2);
    assert.deepEqual(errors,[]);
  } finally {
    await page.close();
  }
});
