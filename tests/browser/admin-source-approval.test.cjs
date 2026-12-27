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
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-admin-'));
const password = randomBytes(18).toString('hex');
const env = {
  ...process.env,
  ECG_DB: join(testDirectory, 'knowledge.sqlite3'),
  ECG_SEED_PROFILE: process.env.HEARTQA_TEST_PROFILE || 'full',
  NEO4J_URI: process.env.ECG_TEST_BOLT || '',
  ECG_GRAPH_SCOPE: 'heartqa-admin-' + randomBytes(16).toString('hex'),
  HEARTQA_BROWSER_PASSWORD: password,
  HEARTQA_EMAIL_LOCAL_PREVIEW: '1',
};
if (!env.NEO4J_URI) delete env.NEO4J_PASSWORD;
delete env.SMTP_HOST;
delete env.TYPESAFE_API_KEY;
delete env.LINGSHU_API_KEY;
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
  auth = (await requestJson('/api/auth/login', { username: 'browser-test', password })).access_token;
  browser = await chromium.launch({ executablePath: process.env.HEARTQA_CHROMIUM || undefined });
});

after(async () => {
  try {
    await browser?.close();
  } finally {
    server?.kill();
    await exit;
    rmSync(testDirectory, { recursive: true, force: true });
  }
});

async function requestJson(path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) headers.Authorization = 'Bearer ' + auth;
  const response = await fetch(host + path, {
    headers,
    method: body === undefined ? 'GET' : 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  assert(response.ok, `${path} received HTTP ${response.status}: ${text.slice(0, 500)}`);
  return text ? JSON.parse(text) : {};
}

async function loginAdmin(page) {
  await page.goto(host + '/#admin');
  await page.locator('#user').waitFor();
  await page.locator('#user').fill('browser-test');
  await page.locator('#pwd').fill(password);
  await page.locator('#login button[type=submit]').click();
  await page.locator('#source-approval').waitFor({ timeout: 20000 });
}

function makeArticle(source, label, version = 'v1') {
  const a = source + '_A';
  const b = source + '_B';
  return {
    source,
    title: `${label} ${version}`,
    publisher: '合成测试出版社',
    url: `https://example.org/issue41/${source}#${version}`,
    entities: [
      { id: a, name: `${label}甲`, kind: '结构', aliases: [] },
      { id: b, name: `${label}乙`, kind: '结构', aliases: [] },
    ],
    passages: [
      {
        section: '第1章 第1节',
        excerpt: `${label}甲与乙直接相连，${version} 合成段落。`,
        summary: `${label}甲和乙关系摘要，${version}。`,
        terms: [`${label}甲`, `${label}乙`],
        entities: [a, b],
        relations: [{ subject: a, predicate: '相连', object: b }],
        kind: 'definition',
      },
    ],
  };
}

function contractFor(item, overrides = {}) {
  return {
    article: item,
    declaration: {
      source_type: 'textbook',
      license_scope: 'CC BY 4.0；合成测试仅摘要可发布',
      publication_allowed: true,
      edition: '2024 第1版',
      responsible: '合成维护员',
      locations: item.passages.map((p, i) => ({
        passage: i + 1,
        chapter: p.section,
        page: `p.${11 + i}`,
        locator: `https://example.org/issue41/${item.source}/p${i + 1}`,
      })),
      ...overrides,
    },
  };
}

async function approveContract(item) {
  const preflight = await requestJson('/api/admin/source-contracts/preflight', contractFor(item));
  const registered = await requestJson('/api/admin/source-contracts', contractFor(item));
  assert.equal(registered.review_status, 'pending');
  await requestJson(`/api/admin/source-contracts/${item.source}/${preflight.digest}/review`, {
    decision: 'approved',
    note: '合成来源审核通过',
  });
  return preflight.digest;
}

async function registerPendingContract(item) {
  const preflight = await requestJson('/api/admin/source-contracts/preflight', contractFor(item));
  const registered = await requestJson('/api/admin/source-contracts', contractFor(item));
  assert.equal(registered.review_status, 'pending');
  return preflight.digest;
}

async function createDraft(item, baseRevision = null) {
  return (await requestJson('/api/revisions', { article: item, base_revision: baseRevision })).revision;
}

async function waitJob(jid) {
  for (let i = 0; i < 400; i++) {
    const job = await requestJson('/api/admin/jobs/' + jid);
    if (job.state === 'failed' || job.state === 'succeeded') return job;
    await new Promise(done => setTimeout(done, 25));
  }
  throw Error('job timed out: ' + jid);
}

async function approveAndPublish(item) {
  const rid = await createDraft(item);
  await requestJson('/api/revisions/' + rid + '/review', { decision: 'approved', note: '合成审核通过' });
  await requestJson('/api/revisions/' + rid + '/publish', {});
  return rid;
}

test('source contract UI: digest, preflight labels, register, review and audit log', { timeout: 60000 }, async () => {
  const item = makeArticle('browsersrca', '来源契约流程');
  const rid = await createDraft(item);
  const revision = await requestJson('/api/revisions/' + rid);
  assert.match(revision.digest, /^[0-9a-f]{64}$/);
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(e.message));
  page.setDefaultTimeout(12000);
  try {
    await loginAdmin(page);
    await page.locator(`[data-open="${rid}"]`).first().click();
    await page.locator('#editor h2').filter({ hasText: item.source }).waitFor();
    await page.locator('#contract-form').waitFor();
    assert.equal((await page.locator('#contract-digest').innerText()).trim(), revision.digest);
    assert.equal(await page.locator('#contract-preflight').count(), 0);

    await page.locator('#contract-license').fill('CC BY 4.0 合成授权，仅摘要可发布');
    await page.locator('#contract-edition').fill('2024 第1版');
    await page.locator('#contract-responsible').fill('合成维护员');
    await page.locator('#contract-page-0').fill('p.11');
    await page.locator('#contract-locator-0').fill('https://example.org/issue41/browsersrca/p1');
    await page.locator('#contract-allowed').uncheck();
    const firstPreflight = page.waitForResponse(r => r.url().endsWith('/api/admin/source-contracts/preflight') && r.request().method() === 'POST');
    await page.locator('[data-action="preflight"]').click();
    const firstResponse = await firstPreflight;
    assert.equal(firstResponse.status(), 200);
    const firstBody = await firstResponse.json();
    assert.equal(firstBody.ready, false);
    assert(firstBody.reasons.includes('no_publication_right'));
    assert(firstBody.reasons.includes('unreviewed'));
    await page.locator('#contract-preflight').getByText('未允许公开发布').waitFor();
    assert.match(await page.locator('#contract-preflight').innerText(), /no_publication_right/);
    assert.match(await page.locator('#contract-preflight').innerText(), /来源契约尚未审核通过/);

    await page.locator('#contract-allowed').check();
    const secondPreflight = page.waitForResponse(r => r.url().endsWith('/api/admin/source-contracts/preflight') && r.request().method() === 'POST');
    await page.locator('[data-action="preflight"]').click();
    const secondResponse = await secondPreflight;
    assert.equal(secondResponse.status(), 200);
    const secondBody = await secondResponse.json();
    assert.deepEqual(secondBody.reasons, ['unreviewed']);
    await page.locator('#contract-preflight').getByText('来源契约尚未审核通过').waitFor();

    const register = page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/api/admin/source-contracts'));
    await page.locator('[data-action="register-contract"]').click();
    assert.equal((await register).status(), 201);
    await page.locator('#contract-review').waitFor();
    assert.match(await page.locator('#contract-active').innerText(), /待审核/);
    const note = '界面审核：来源与原文位置一致';
    await page.locator('#contract-review-note').fill(note);
    const reviewed = page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/review'));
    await page.locator('[data-action="contract-approved"]').click();
    assert.equal((await reviewed).status(), 200);
    await page.waitForFunction(text => document.querySelector('#contract-review-log')?.textContent.includes(text), note);
    await page.waitForFunction(() => document.querySelector('#contract-active')?.textContent.includes('已通过'));
    assert.match(await page.locator('#contract-active').innerText(), /审核人 browser-test/);
    assert.match(await page.locator('#contract-list').innerText(), /browsersrca/);

    const detail = await requestJson(`/api/admin/source-contracts/${item.source}/${revision.digest}`);
    assert.equal(detail.review_status, 'approved');
    assert.equal(detail.review_log[0].decision, 'approved');
    assert.equal(detail.review_log[0].reviewer, 'browser-test');
    assert.equal(detail.review_log[0].note, note);
    assert.equal(detail.declaration.license_scope, 'CC BY 4.0 合成授权，仅摘要可发布');
    assert.equal(detail.declaration.locations[0].page, 'p.11');

    const approvedPreflight = page.waitForResponse(r => r.url().endsWith('/api/admin/source-contracts/preflight') && r.request().method() === 'POST');
    await page.locator('[data-action="preflight"]').click();
    const approvedBody = await (await approvedPreflight).json();
    assert.equal(approvedBody.ready, true);
    assert.deepEqual(approvedBody.reasons, []);
    await page.locator('#contract-preflight').getByText('预检通过').waitFor();
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test('contract batch UI distinguishes created, rejected and skipped counts, sources and labels', { timeout: 60000 }, async () => {
  const newItem = makeArticle('browsermixnew', '批量新来源');
  const oldItem = makeArticle('browsermixold', '批量已发来源');
  const badItem = makeArticle('browsermixnone', '批量未登记来源');
  await approveContract(newItem);
  await approveContract(oldItem);
  const firstImport = await requestJson('/api/admin/source-contracts/import', { articles: [oldItem] });
  assert.equal(firstImport.created.length, 1);
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(e.message));
  page.setDefaultTimeout(12000);
  try {
    await loginAdmin(page);
    await page.locator('#contract-batch').waitFor();
    await page.locator('#contract-batch').fill(JSON.stringify([newItem, oldItem, badItem]));
    const imported = page.waitForResponse(r => r.url().endsWith('/api/admin/source-contracts/import') && r.request().method() === 'POST');
    await page.locator('[data-action="contract-import"]').click();
    const response = await imported;
    assert.equal(response.status(), 200);
    const body = await response.json();
    assert.equal(body.created.length, 1);
    assert.equal(body.rejected[badItem.source][0], 'unregistered_contract');
    assert.equal(body.skipped[oldItem.source], 'already_published');
    await page.locator('#contract-batch-result').waitFor();
    const outcome = page.locator('#contract-batch-result');
    assert.equal(await outcome.locator('[data-batch-count="created"]').innerText(), '1');
    assert.equal(await outcome.locator('[data-batch-count="rejected"]').innerText(), '1');
    assert.equal(await outcome.locator('[data-batch-count="skipped"]').innerText(), '1');
    await outcome.getByText(newItem.source).first().waitFor();
    const text = await outcome.innerText();
    assert.match(text, new RegExp(oldItem.source));
    assert.match(text, new RegExp(badItem.source));
    assert.match(text, /来源契约尚未登记/);
    assert.match(text, /unregistered_contract/);
    assert.match(text, /与已发布版本相同，已跳过/);
    assert.match(text, /already_published/);
    assert.equal(body.created[0].length, 32);
    assert.equal((await requestJson('/api/revisions/' + body.created[0])).source, newItem.source);

    await page.locator('#contract-batch').fill(JSON.stringify([badItem]));
    const second = page.waitForResponse(r => r.url().endsWith('/api/admin/source-contracts/import') && r.request().method() === 'POST');
    await page.locator('[data-action="contract-import"]').click();
    assert.equal((await second).status(), 200);
    await page.waitForFunction(() => document.querySelector('#contract-batch-result [data-batch-count="created"]')?.textContent === '0');
    assert.equal(await outcome.locator('[data-batch-count="rejected"]').innerText(), '1');
    assert.equal(await outcome.locator('[data-batch-count="skipped"]').innerText(), '0');
    const rejectedText = await outcome.innerText();
    assert.match(rejectedText, /来源契约尚未登记/);
    assert.doesNotMatch(rejectedText, /批次结果为空/);
    await page.waitForTimeout(150);
    await page.screenshot({ path: join(testDirectory, 'admin-batch-result.png') });
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test('publishing the selected source in a batch refreshes its revision and rebases the preserved draft', { timeout: 90000 }, async () => {
  const oldItem = makeArticle('browserselected', '批量选中来源');
  const newItem = makeArticle(oldItem.source, '批量选中来源', 'v2');
  const rid = await approveAndPublish(oldItem);
  await approveContract(newItem);
  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(e.message));
  page.setDefaultTimeout(12000);
  try {
    await loginAdmin(page);
    await page.locator(`[data-open="${rid}"]`).first().click();
    await page.locator('[data-action="withdraw"]').waitFor();
    await page.locator('#editor .revision-form summary').click();
    const title = page.locator('#editor [data-key=title]');
    await title.fill('尚未保存的合成修改');
    await page.locator('#contract-batch').fill(JSON.stringify([newItem]));
    const imported = page.waitForResponse(r => r.url().endsWith('/api/admin/source-contracts/import') && r.request().method() === 'POST');
    await page.locator('[data-action="contract-import"]').click();
    const response = await imported;
    assert.equal(response.status(), 200);
    const [created] = (await response.json()).created;
    assert.ok(created, 'a new revision must be published');
    await page.locator('#editor [data-action="rollback"]').waitFor({ timeout: 4000 });
    assert.equal(await page.locator('[data-action="withdraw"]').count(), 0);
    assert.equal(await page.locator('[data-action="rollback"]').isDisabled(), true);
    assert.equal(await title.inputValue(), '尚未保存的合成修改');
    assert.equal((await requestJson('/api/revisions/' + rid)).state, 'superseded');

    // The editor still holds the unsaved v1 form. Its base must follow the new
    // live revision, otherwise every save is rejected with 409 until discarded.
    const rebased = page.locator('#draft-rebased');
    await rebased.waitFor({ timeout: 4000 });
    assert.match(await rebased.innerText(), /v2/);
    assert.match(await rebased.innerText(), /未保存的编辑已保留/);
    const save = page.waitForResponse(r => r.url().endsWith('/api/revisions') && r.request().method() === 'POST');
    await page.locator('#editor [data-action="save"]').click();
    const saved = await save;
    assert.equal(saved.status(), 201, 'the preserved dirty draft must save against the new base');
    const savedId = (await saved.json()).revision;
    const savedRevision = await requestJson('/api/revisions/' + savedId);
    assert.equal(savedRevision.state, 'draft');
    assert.equal(savedRevision.base, created);
    assert.equal(savedRevision.article.title, '尚未保存的合成修改');
    await page.locator('#editor h2').filter({ hasText: /v3/ }).waitFor({ timeout: 8000 });
    await page.waitForFunction(() => document.querySelector('#editor .tag')?.textContent.includes('草稿'));
    assert.equal(await page.locator('#draft-rebased').count(), 0);
    assert.equal(await page.locator('#editor [data-key=title]').inputValue(), '尚未保存的合成修改');
    const history = await requestJson('/api/sources/' + oldItem.source + '/history');
    assert.deepEqual(history.map(row => [row.version, row.state]), [[3, 'draft'], [2, 'published'], [1, 'superseded']]);
    assert.equal(history[0].base, created);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test('late source-contract register and review responses for a previous selection are ignored', { timeout: 90000 }, async () => {
  const a = makeArticle('browserraceaa', '迟到登记来源');
  const b = makeArticle('browserracebb', '迟到切换来源');
  const ridA = await createDraft(a);
  const ridB = await createDraft(b);
  const revisionA = await requestJson('/api/revisions/' + ridA);
  const revisionB = await requestJson('/api/revisions/' + ridB);
  const c = makeArticle('browserracecc', '迟到审核来源');
  const d = makeArticle('browserracedd', '迟到审核切换');
  const ridC = await createDraft(c);
  const ridD = await createDraft(d);
  const revisionC = await requestJson('/api/revisions/' + ridC);
  const revisionD = await requestJson('/api/revisions/' + ridD);
  await registerPendingContract(c);
  await registerPendingContract(d);

  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(e.message));
  page.setDefaultTimeout(12000);
  let registerReached;
  let releaseRegister;
  const heldRegister = new Promise(resolve => { registerReached = resolve; });
  const registerGate = new Promise(resolve => { releaseRegister = resolve; });
  let heldRegisters = 0;
  await page.route(host + '/api/admin/source-contracts', async route => {
    if (route.request().method() !== 'POST') return route.continue();
    heldRegisters += 1;
    const response = await route.fetch();
    const body = await response.text();
    registerReached();
    await registerGate;
    await route.fulfill({ response, body }).catch(() => {});
  });
  let reviewReached;
  let releaseReview;
  const heldReview = new Promise(resolve => { reviewReached = resolve; });
  const reviewGate = new Promise(resolve => { releaseReview = resolve; });
  let heldReviews = 0;
  await page.route(/\/api\/admin\/source-contracts\/[^/]+\/[^/]+\/review$/, async route => {
    if (route.request().method() !== 'POST') return route.continue();
    heldReviews += 1;
    const response = await route.fetch();
    const body = await response.text();
    reviewReached();
    await reviewGate;
    await route.fulfill({ response, body }).catch(() => {});
  });
  try {
    await loginAdmin(page);
    await page.locator(`[data-open="${ridA}"]`).first().click();
    await page.locator('#editor h2').filter({ hasText: a.source }).waitFor();
    await page.locator('#contract-form').waitFor();
    assert.equal((await page.locator('#contract-digest').innerText()).trim(), revisionA.digest);
    await page.locator('#contract-license').fill('CC BY 4.0 竞态登记');
    await page.locator('#contract-edition').fill('2024 第1版');
    await page.locator('#contract-responsible').fill('竞态维护员');
    await page.locator('#contract-page-0').fill('p.21');
    await page.locator('#contract-locator-0').fill('https://example.org/issue41/browserraceaa/p1');
    await page.locator('[data-action="register-contract"]').click();
    await heldRegister;
    await page.locator(`[data-open="${ridB}"]`).first().click();
    await page.locator('#editor h2').filter({ hasText: b.source }).waitFor();
    assert.equal((await page.locator('#contract-digest').innerText()).trim(), revisionB.digest);
    releaseRegister();
    await page.waitForTimeout(900);
    assert.equal(await page.locator('#contract-active').count(), 0);
    assert.equal(await page.locator('#contract-list button[aria-pressed="true"]').count(), 0);
    assert.equal((await page.locator('#contract-digest').innerText()).trim(), revisionB.digest);
    assert.doesNotMatch(await page.locator('body').innerText(), /来源契约已登记/);

    // A pending contract review for C must not report success after moving to D.
    await page.locator(`[data-open="${ridC}"]`).first().click();
    await page.locator('#editor h2').filter({ hasText: c.source }).waitFor();
    await page.locator('#contract-active').filter({ hasText: c.source }).waitFor();
    assert.equal((await page.locator('#contract-digest').innerText()).trim(), revisionC.digest);
    await page.locator('#contract-review-note').fill('竞态审核意见');
    await page.locator('[data-action="contract-approved"]').click();
    await heldReview;
    await page.locator(`[data-open="${ridD}"]`).first().click();
    await page.locator('#editor h2').filter({ hasText: d.source }).waitFor();
    await page.locator('#contract-active').filter({ hasText: d.source }).waitFor();
    assert.equal((await page.locator('#contract-digest').innerText()).trim(), revisionD.digest);
    releaseReview();
    await page.waitForTimeout(900);
    const activeText = await page.locator('#contract-active').innerText();
    assert.match(activeText, new RegExp(d.source));
    assert.doesNotMatch(activeText, new RegExp(c.source));
    assert.match(activeText, /待审核/);
    assert.doesNotMatch(await page.locator('body').innerText(), /来源契约已审核通过/);
    assert.equal((await page.locator('#contract-digest').innerText()).trim(), revisionD.digest);
    assert.equal(heldRegisters, 1);
    assert.equal(heldReviews, 1);
    assert.deepEqual(pageErrors, []);
  } finally {
    releaseRegister();
    releaseReview();
    await page.close();
  }
});

test('created revision metadata failures stay visible and can be retried', { timeout: 60000 }, async () => {
  const item = makeArticle('browsermetafail', '元数据重试来源');
  await approveContract(item);
  let failMeta = true;
  let metaCalls = 0;
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(12000);
  await page.route(/\/api\/revisions\/[0-9a-f]{32}$/, async route => {
    if (route.request().method() !== 'GET') return route.continue();
    metaCalls += 1;
    if (failMeta) {
      return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ detail: '修订详情暂时不可用' }) });
    }
    return route.continue();
  });
  try {
    await loginAdmin(page);
    await page.locator('#contract-batch').fill(JSON.stringify([item]));
    const imported = page.waitForResponse(r => r.url().endsWith('/api/admin/source-contracts/import') && r.request().method() === 'POST');
    await page.locator('[data-action="contract-import"]').click();
    assert.equal((await imported).status(), 200);
    const outcome = page.locator('#contract-batch-result');
    await outcome.waitFor();
    await page.locator('#batch-meta-failed').waitFor({ timeout: 8000 });
    assert.match(await page.locator('#batch-meta-failed').innerText(), /来源信息未读取成功/);
    assert.match(await outcome.innerText(), /修订/);
    assert.equal(await outcome.getByText(item.source).count(), 0);
    assert.equal(metaCalls, 2, 'one transient retry happens before the failure is surfaced');
    failMeta = false;
    await page.locator('[data-action="retry-batch-meta"]').click();
    await page.waitForFunction(source => document.querySelector('#contract-batch-result')?.textContent.includes(source), item.source, { timeout: 8000 });
    await page.locator('#batch-meta-failed').waitFor({ state: 'detached', timeout: 4000 });
    assert.match(await outcome.innerText(), /v1/);
  } finally {
    await page.close();
  }
});

test('a late jobs snapshot cannot replace a submitted job or cancel its polling', { timeout: 60000 }, async () => {
  const job = { id: 'b'.repeat(32), kind: 'vectors', state: 'queued', created: new Date().toISOString() };
  let gets = 0;
  let received;
  let release;
  const firstGet = new Promise(resolve => { received = resolve; });
  const blocked = new Promise(resolve => { release = resolve; });
  const page = await browser.newPage();
  await page.route(host + '/api/admin/jobs', async route => {
    if (route.request().method() === 'POST') return route.fulfill({ status: 202, json: job });
    gets++;
    if (gets === 1) {
      received();
      await blocked;
      await route.fulfill({ json: [] }).catch(() => {});
      return;
    }
    return route.fulfill({ json: [{ ...job, state: 'succeeded', result: { indexed: 1 } }] });
  });
  try {
    await loginAdmin(page);
    await firstGet;
    await page.locator('[data-action="job-vectors"]').click();
    const row = page.locator(`[data-job-id="${job.id}"]`);
    await row.waitFor();
    release();
    await row.getByText('已完成', { exact: true }).waitFor({ timeout: 4000 });
    assert.equal(await page.locator('#jobs-empty').count(), 0);
    assert.equal(gets, 2);
  } finally {
    release();
    await page.close();
  }
});

test('a real failed import job shows its safe failure code, not an empty list', { timeout: 60000 }, async () => {
  const item = makeArticle('browserjobfail', '后台失败任务');
  const accepted = await requestJson('/api/admin/jobs', {
    kind: 'import',
    drafts: [{ article: item, base_revision: '1'.repeat(32) }],
  });
  const failed = await waitJob(accepted.id);
  assert.equal(failed.state, 'failed');
  assert.equal(failed.error, 'revision_conflict');
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(12000);
  try {
    await loginAdmin(page);
    const row = page.locator(`[data-job-id="${accepted.id}"]`);
    await row.waitFor();
    const text = await row.innerText();
    assert.match(text, /失败/);
    assert.match(text, /来源版本冲突，整批未导入/);
    assert.match(text, /revision_conflict/);
    assert.equal(await page.locator('#jobs-empty').count(), 0);
  } finally {
    await page.close();
  }
});

test('poll interruption keeps old rows, then a succeeded empty import is shown as an empty result', { timeout: 60000 }, async () => {
  const running = { id: 'a'.repeat(32), kind: 'import', state: 'running', created: new Date().toISOString() };
  const failed = { id: 'f'.repeat(32), kind: 'vectors', state: 'failed', error: 'embedding_failed', created: new Date().toISOString() };
  const emptySuccess = {
    ...running,
    state: 'succeeded',
    finished: new Date().toISOString(),
    result: { drafts: [], rejected: {}, skipped: {} },
  };
  let jobCalls = 0;
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(12000);
  await page.route(host + '/api/admin/jobs', async route => {
    if (route.request().method() !== 'GET') return route.continue();
    jobCalls += 1;
    if (jobCalls === 1) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([running, failed]) });
    }
    if (jobCalls === 2) {
      return route.fulfill({
        status: 429,
        headers: { 'content-type': 'application/json', 'retry-after': '1' },
        body: JSON.stringify({ detail: '维护任务队列已满' }),
      });
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([emptySuccess, failed]) });
  });
  try {
    await loginAdmin(page);
    await page.locator('#job-list .job-row').first().waitFor();
    assert.equal(await page.locator('#job-list .job-row').count(), 2);
    await page.locator('#jobs-refresh-error').waitFor({ timeout: 8000 });
    const interrupted = await page.locator('#jobs-refresh-error').innerText();
    assert.match(interrupted, /任务刷新中断/);
    assert.match(interrupted, /约 1 秒后重试/);
    assert.match(interrupted, /后台任务可能仍在运行/);
    assert.equal(await page.locator('#job-list .job-row').count(), 2);
    assert.equal(await page.locator('#jobs-empty').count(), 0);
    await page.getByText('任务已完成，但导入结果为空（0 创建 / 0 拒绝 / 0 跳过）。').waitFor({ timeout: 8000 });
    await page.locator('#jobs-refresh-error').waitFor({ state: 'detached', timeout: 5000 });
    await page.waitForFunction(() => document.querySelector('#job-list')?.textContent.includes('已完成'));
    assert.equal(jobCalls, 3);
    const listText = await page.locator('#job-list').innerText();
    assert.match(listText, /向量模型不可用/);
    await page.waitForTimeout(50);
  } finally {
    await page.close();
  }
});

test('a 429 job submission shows the wait hint, disables submission and re-enables it', { timeout: 60000 }, async () => {
  let posts = 0;
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(12000);
  await page.route(host + '/api/admin/jobs', async route => {
    if (route.request().method() === 'POST') {
      posts += 1;
      return route.fulfill({
        status: 429,
        headers: { 'content-type': 'application/json', 'retry-after': '1' },
        body: JSON.stringify({ detail: '维护任务队列已满' }),
      });
    }
    return route.continue();
  });
  try {
    await loginAdmin(page);
    await page.locator('#jobs-loaded').waitFor();
    const before = await page.locator('#job-list .job-row').count();
    const responsePromise = page.waitForResponse(r => r.url().endsWith('/api/admin/jobs') && r.request().method() === 'POST');
    await page.locator('[data-action="job-vectors"]').click();
    assert.equal((await responsePromise).status(), 429);
    assert.equal(posts, 1);
    await page.waitForFunction(() => document.querySelector('#admin-jobs')?.textContent.includes('维护任务队列已满'));
    await page.waitForFunction(() => document.querySelector('#admin-jobs')?.textContent.includes('约 1 秒后重试'));
    assert.equal(await page.locator('[data-action="job-vectors"]').isDisabled(), true);
    await page.locator('[data-action="job-vectors"]:enabled').waitFor({ timeout: 5000 });
    assert.equal(await page.locator('#job-list .job-row').count(), before);
  } finally {
    await page.close();
  }
});

test('rollback is confirmation-gated and only offered for a historical published state', { timeout: 60000 }, async () => {
  const source = 'browserrollback';
  const firstArticle = makeArticle(source, '回滚测试', 'v1');
  const secondArticle = makeArticle(source, '回滚测试', 'v2');
  const first = await approveAndPublish(firstArticle);
  const second = await createDraft(secondArticle, first);
  await requestJson('/api/revisions/' + second + '/review', { decision: 'approved', note: '合成审核通过' });
  await requestJson('/api/revisions/' + second + '/publish', {});
  assert.equal((await requestJson('/api/revisions/' + first)).state, 'superseded');
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(12000);
  try {
    await loginAdmin(page);
    await page.fill('#find-source', source);
    await page.locator('#published-list button').filter({ hasText: source }).click();
    await page.locator('#editor h2').filter({ hasText: /v2/ }).waitFor();
    await page.locator(`#editor [data-open="${first}"]`).click();
    await page.locator('#editor h2').filter({ hasText: /v1/ }).waitFor();
    await page.locator('#editor [data-action="rollback"]').waitFor();
    assert.equal(await page.locator('#editor').innerText().then(t => t.includes('历史版本')), true);
    let rollbackRequests = 0;
    page.on('request', r => {
      if (r.url().endsWith('/api/revisions/' + first + '/rollback') && r.method() === 'POST') rollbackRequests += 1;
    });
    let dismissed = '';
    page.once('dialog', async dialog => { dismissed = dialog.message(); await dialog.dismiss(); });
    await page.locator('#editor [data-action="rollback"]').click();
    await page.waitForTimeout(300);
    assert.match(dismissed, /回滚到 v1/);
    assert.match(dismissed, /回滚后当前发布内容会保留为历史版本/);
    assert.equal(rollbackRequests, 0);
    page.once('dialog', async dialog => { await dialog.accept(); });
    const confirmed = page.waitForResponse(r => r.url().endsWith('/api/revisions/' + first + '/rollback') && r.request().method() === 'POST');
    await page.locator('#editor [data-action="rollback"]').click();
    assert.equal((await confirmed).status(), 200);
    await page.waitForFunction(() => !document.querySelector('#editor [data-action="rollback"]'));
    await page.waitForFunction(() => [...document.querySelectorAll('#editor .tag')].some(el => el.textContent.includes('已发布')));
    assert.equal((await requestJson('/api/revisions/' + first)).state, 'published');
    assert.equal((await requestJson('/api/revisions/' + second)).state, 'superseded');
  } finally {
    await page.close();
  }
});

test('mobile account forms expose actions and preserve keyboard access to OTP and reset', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  try {
    await page.goto(host + '/#login');
    const fits = async selector => {
      await page.locator(selector).waitFor();
      assert.ok(await page.locator(selector).evaluate(el =>
        el.getBoundingClientRect().bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth));
    };
    await fits('.guest');
    await page.getByRole('tab', { name: '邮箱注册' }).click();
    await fits('#login button[type=submit]');
    await page.fill('#email', 'layout_' + randomBytes(4).toString('hex') + '@example.com');
    await page.getByRole('button', { name: '发送验证码' }).click();
    const progress = page.getByRole('progressbar', { name: '重新发送等待时间' });
    await progress.waitFor({ timeout: 6000 });
    assert.equal(await progress.getAttribute('aria-valuemax'), '60');
    assert.ok(Number(await progress.getAttribute('aria-valuenow')) > 0);
    await page.locator('#email-otp').fill('123456');
    await page.getByRole('tab', { name: '找回密码' }).press('Enter');
    await page.getByRole('heading', { name: '通过邮箱重置密码' }).waitFor();
    assert.equal(await page.inputValue('#email-otp'), '');
    await fits('#login button[type=submit]');
  } finally {
    await page.close();
  }
});

test('maintenance toolbar moves focus and preserves selection, search and collapsed import input', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(8000);
  try {
    await loginAdmin(page);
    const toolbar = page.getByRole('toolbar', { name: '维护区导航' });
    const jump = async id => {
      await toolbar.locator('[aria-controls="' + id + '"]').click();
      assert.equal(await page.evaluate(() => document.activeElement.id), id);
    };
    const search = page.locator('#find-source');
    assert.ok(await search.evaluate(el => el.getBoundingClientRect().bottom < innerHeight));
    await search.fill('med_mr');
    await page.locator('#published-list button').first().click();
    await page.locator('#editor h2').filter({ hasText: 'med_mr' }).waitFor();
    assert.equal(await page.locator('#published-list [aria-current=true]').count(), 1);
    await jump('source-approval');
    await jump('admin-jobs');
    await page.fill('#job-import-json', '[]');
    const toggle = page.locator('#admin-jobs .job-toggle');
    await toggle.click();
    await page.locator('#job-import-json').waitFor({ state: 'hidden' });
    await toggle.press('Enter');
    assert.equal(await page.inputValue('#job-import-json'), '[]');
    await jump('admin-log');
    await jump('source-index');
    assert.equal(await search.inputValue(), 'med_mr');
    await toolbar.locator('[aria-controls="source-index"]').press('ArrowRight');
    await toolbar.locator('[aria-controls="editor"]:focus').press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'editor');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.goto(host + '/#admin-eval');
    await page.locator('.board .cards').waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  } finally {
    await page.close();
  }
});

test('ordinary users have no admin navigation and are redirected away from #admin', { timeout: 45000 }, async () => {
  const username = 'reader_' + randomBytes(4).toString('hex');
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  try {
    await page.goto(host + '/#login');
    await page.getByRole('tab', { name: '邮箱注册' }).click();
    await page.locator('#confirm-pwd').waitFor();
    await page.fill('#user', username);
    const email = username + '@example.com';
    await page.fill('#email', email);
    const pending = page.waitForResponse(
      response =>
        response.url().endsWith('/api/auth/email-code') &&
        response.request().method() === 'POST'
    );
    await page.getByRole('button', { name: '发送验证码' }).click();
    const response = await pending;
    assert.equal(response.status(), 200);
    const { preview_code: code } = await response.json();
    assert.match(code, /^\d{6}$/);
    await page.locator('#email-otp').fill(code);
    await page.fill('#pwd', password);
    await page.fill('#confirm-pwd', password);
    await page.click('#login button[type=submit]');
    await page.locator('#question').waitFor({ timeout: 20000 });
    assert.equal(await page.locator('a[href="#admin"]').count(), 0);
    assert.equal(await page.locator('a[href="#admin-eval"]').count(), 0);
    await page.goto(host + '/#admin');
    await page.locator('#question').waitFor({ timeout: 20000 });
    assert.equal(await page.locator('#source-approval').count(), 0);
    assert.equal(await page.locator('#admin-jobs').count(), 0);
    assert.equal(await page.getByRole('heading', { name: '资料维护' }).count(), 0);
    const denied = await page.evaluate(async () => {
      const me = await fetch('/api/auth/me', { headers: { 'X-HeartQA': 'restore' } }).then(r => r.json());
      const status = await fetch('/api/admin/source-contracts', { headers: { 'X-HeartQA': me.marker } }).then(r => r.status);
      const jobs = await fetch('/api/admin/jobs', { headers: { 'X-HeartQA': me.marker } }).then(r => r.status);
      return { marker: !!me.marker, status, jobs };
    });
    assert.equal(denied.marker, true);
    assert.equal(denied.status, 403);
    assert.equal(denied.jobs, 403);
  } finally {
    await context.close();
  }
});

test('initial maintenance load failure is shown with a retry and can recover', { timeout: 60000 }, async () => {
  let failures = 0;
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(12000);
  await page.route(host + '/api/revisions?limit=200', async route => {
    failures += 1;
    if (failures <= 2) {
      return route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ detail: '维护资料暂时不可用' }),
      });
    }
    return route.continue();
  });
  try {
    await page.goto(host + '/#admin');
    await page.locator('#user').waitFor();
    await page.fill('#user', 'browser-test');
    await page.fill('#pwd', password);
    await page.locator('#login button[type=submit]').click();
    await page.getByRole('heading', { name: '维护资料加载失败' }).waitFor({ timeout: 12000 });
    assert.match(await page.locator('#admin .panel, .admin-view').first().innerText(), /维护资料暂时不可用/);
    assert.equal(await page.getByText('正在加载维护资料…').count(), 0);
    await page.getByRole('button', { name: '重试', exact: true }).click();
    await page.locator('#source-approval').waitFor({ timeout: 15000 });
    assert(failures >= 3);
  } finally {
    await page.close();
  }
});

test('unsupported source-contract and jobs routes explain the upgrade instead of hanging', { timeout: 45000 }, async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(12000);
  await page.route(host + '/api/admin/source-contracts', route => {
    if (route.request().method() !== 'GET') return route.continue();
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ detail: 'Not Found' }) });
  });
  await page.route(host + '/api/admin/jobs', route => {
    if (route.request().method() !== 'GET') return route.continue();
    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ detail: 'Not Found' }) });
  });
  try {
    await loginAdmin(page);
    await page.getByText('当前后端暂不支持来源契约接口，请升级到包含来源审批的版本。').waitFor();
    await page.getByText('当前后端暂不支持后台任务接口，请升级到包含后台任务的版本。').waitFor();
    assert.equal(await page.locator('#contract-list').count(), 0);
    assert.equal(await page.locator('#jobs-loaded').count(), 0);
    assert.equal(await page.getByText('正在读取来源契约…').count(), 0);
    assert.equal(await page.getByText('正在读取后台任务…').count(), 0);
  } finally {
    await page.close();
  }
});

test('draft queue reaches every revision, retries a failed page and keeps unsaved edits', { timeout: 90000 }, async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(10000);
  const draft = makeArticle('queueprobe', '翻页验证');
  const rid = await createDraft(draft);
  let rows = [];
  let failNext = false;
  const offsets = [];
  await page.route(url => url.pathname === '/api/revisions', async route => {
    const params = new URL(route.request().url()).searchParams;
    const offset = Number(params.get('offset') || 0);
    offsets.push(offset);
    if (failNext && offset > 0) {
      failNext = false;
      return route.fulfill({ status: 503, json: { detail: '草稿读取中断' } });
    }
    return route.fulfill({ json: rows.slice(offset, offset + Number(params.get('limit'))) });
  });
  const panel = page.locator('aside .panel').filter({ hasText: '修订队列' });
  const more = panel.locator('[data-action="more-drafts"]');
  const ids = () => panel.locator('[data-open]').evaluateAll(buttons => buttons.map(b => b.dataset.open));
  try {
    for (const size of [201, 0, 199, 200, 401]) {
      rows = Array.from({ length: size }, (_, index) => ({
        id: index === (size === 401 ? 0 : size - 1) ? rid : 'row' + index,
        source: index === (size === 401 ? 0 : size - 1) ? draft.source : 'fixture' + index,
        version: 1, review: 'pending',
      }));
      if (size === 201) await loginAdmin(page);
      else await page.reload();
      await panel.waitFor();
      if (size === 201) {
        const first = await ids();
        failNext = true;
        await more.click();
        await panel.getByText(/草稿读取中断/).waitFor();
        assert.deepEqual(await ids(), first);
        await more.click();
        await panel.locator('[data-open="' + rid + '"]').waitFor();
        assert.equal(offsets.at(-1), offsets.at(-2));
        await panel.locator('[data-open="' + rid + '"]').click();
        await page.locator('#editor [data-action="approved"]').waitFor();
        assert.match(await page.locator('#editor h2').innerText(), /queueprobe/);
      }
      const title = page.locator('#editor [data-key=title]');
      if (size === 401) {
        await page.setViewportSize({ width: 390, height: 844 });
        await panel.locator('[data-open="' + rid + '"]').click();
        await page.locator('#editor .revision-form summary').click();
        await title.fill('草稿翻页后保留');
      }
      for (let i = 0; i < 4 && await more.count(); i++) {
        await more.click();
        await panel.locator('[data-action="more-drafts"]:disabled').waitFor({ state: 'detached' });
      }
      assert.deepEqual(await ids(), rows.map(row => row.id));
      if (size === 401) assert.equal(await title.inputValue(), '草稿翻页后保留');
      assert.equal(await more.count(), 0);
    }
  } finally {
    await page.close();
  }
});

test('a review on the first page refreshes the selected draft even when the next ID stays put', { timeout: 45000 }, async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(10000);
  const rid = await createDraft(makeArticle('reviewshift', '跨页审核'));
  // Keep the actual queue headers and selected record. Pad only the tail to reach a second page.
  const tail = Array.from({ length: 200 }, (_, i) => ({
    id: 'extra' + i, source: 'extra' + i, version: 1, review: 'pending',
  }));
  await page.route(url => url.pathname === '/api/revisions', async route => {
    const offset = Number(new URL(route.request().url()).searchParams.get('offset'));
    const response = await route.fetch();
    const rows = await response.json();
    const data = offset ? tail.slice(offset - 1) : [rows.find(row => row.id === rid), ...tail.slice(0, 199)];
    await route.fulfill({ response, json: data });
  });
  try {
    await loginAdmin(page);
    const panel = page.locator('aside .panel').filter({ hasText: '修订队列' });
    const first = panel.locator('[data-open="' + rid + '"]');
    const more = panel.locator('[data-action="more-drafts"]');
    await first.click();
    await page.locator('#editor [data-action=approved]').waitFor();
    await page.locator('#editor .revision-form summary').click();
    const title = page.locator('#editor [data-key=title]');
    await title.fill('审核期间的编辑');
    await requestJson('/api/revisions/' + rid + '/review', { decision: 'approved', note: '跨页审核' });
    await more.click();
    await page.locator('#editor [data-action=publish]').waitFor();
    assert.match(await first.innerText(), /已通过/);
    assert.equal(await page.locator('#editor [data-action=approved]').count(), 0);
    assert.equal(await title.inputValue(), '审核期间的编辑');
    await more.click();
    await panel.getByText('已显示全部 201 份草稿').waitFor();
    assert.equal(await panel.locator('[data-open]').count(), 201);
  } finally {
    await page.close();
  }
});
