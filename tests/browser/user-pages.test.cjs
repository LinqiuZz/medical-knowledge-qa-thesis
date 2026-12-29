const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const { mkdtempSync, readFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { createInterface } = require('node:readline');
const { after, before, test } = require('node:test');
const { chromium } = require('playwright');

const checkout = resolve(process.env.HEARTQA_CHECKOUT || join(__dirname, '../..'));
const python = process.env.HEARTQA_PYTHON || 'python';
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-user-browser-'));
const password = randomBytes(18).toString('hex');
const env = {
  ...process.env,
  ECG_DB: join(testDirectory, 'knowledge.sqlite3'),
  ECG_SEED_PROFILE: process.env.HEARTQA_TEST_PROFILE || 'full',
  NEO4J_URI: '',
  ECG_GRAPH_SCOPE: 'heartqa-user-browser-' + randomBytes(16).toString('hex'),
  HEARTQA_BROWSER_PASSWORD: password,
  HEARTQA_EMAIL_LOCAL_PREVIEW: '1',
};
delete env.NEO4J_PASSWORD;
delete env.SMTP_HOST;
delete env.TYPESAFE_API_KEY;
delete env.LINGSHU_API_KEY;
delete env.JEV_API_KEY;
delete env.WEMM_API_KEY;

let host;
let browser;
let server;
let exit;

const bootstrap = [
  'import os',
  'import socket',
  'import uvicorn',
  'from app.auth import set_admin',
  'set_admin("browser-test", os.environ["HEARTQA_BROWSER_PASSWORD"])',
  'listener = socket.socket()',
  'listener.bind(("127.0.0.1", 0))',
  'print(listener.getsockname()[1], flush=True)',
  'config = uvicorn.Config("app.main:app", log_level="warning")',
  'uvicorn.Server(config).run(sockets=[listener])',
].join('\n');

before(async () => {
  server = spawn(python, ['-u', '-c', bootstrap], { cwd: checkout, env });
  server.stderr.pipe(process.stderr);
  const stdout = createInterface({ input: server.stdout });
  exit = new Promise((resolveExit) => server.once('close', resolveExit));
  host = await new Promise((resolveStart, rejectStart) => {
    server.once('error', rejectStart);
    server.once('exit', (code) => rejectStart(Error('Boot exited with ' + code)));
    stdout.once('line', (line) => {
      assert.match(line, /^\d+$/);
      resolveStart('http://127.0.0.1:' + line);
    });
  });
  for (let attempt = 0; attempt < 400; attempt++) {
    if (await fetch(host + '/health').then((r) => r.ok, () => false)) break;
    await new Promise((done) => setTimeout(done, 50));
  }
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

function pageErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

function makeGate() {
  let hit;
  let release;
  const started = new Promise((resolve) => (hit = resolve));
  const waiting = new Promise((resolve) => (release = resolve));
  return { started, waiting, hit, release };
}

async function readyAsk(page) {
  await page.goto(host + '/#ask');
  await page.locator('#answer .ref').first().waitFor({ timeout: 30000 });
  await page.locator('#go:enabled').waitFor({ timeout: 30000 });
}

async function enterNewUser(page) {
  const username = 'u' + randomBytes(4).toString('hex');
  const email = username + '@example.com';
  await page.goto(host + '/#login');
  await page.getByRole('tab', { name: '邮箱注册' }).click();
  await page.fill('#user', username);
  await page.fill('#email', email);
  const pending = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/auth/email-code') &&
      response.request().method() === 'POST',
  );
  await page.getByRole('button', { name: '发送验证码' }).click();
  const response = await pending;
  assert.equal(response.status(), 200);
  const { preview_code: code } = await response.json();
  assert.match(code, /^\d{6}$/);
  await page.locator('#email-otp').fill(code);
  await page.fill('#pwd', password);
  if (await page.locator('#confirm-pwd').count()) await page.fill('#confirm-pwd', password);
  await page.click('#login button[type=submit]');
  await page.locator('.save-choice').waitFor({ timeout: 30000 });
  await page.locator('#go:enabled').waitFor({ timeout: 30000 });
  const marker = await page.evaluate(async () => {
    const response = await fetch('/api/auth/me', { headers: { 'X-HeartQA': 'restore' }, cache: 'no-store' });
    return (await response.json()).marker;
  });
  assert.ok(marker);
  return { username, marker };
}

async function seedQA(page, marker, question) {
  const result = await page.evaluate(async ({ marker, question }) => {
    const response = await fetch('/api/qa', {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'X-HeartQA': marker },
      body: JSON.stringify({
        question,
        mode: 'rag',
        decision: 'local',
        semantic: false,
        generator: 'extract',
        save_history: true,
        candidate_limit: 16,
        limit: 4,
        reviewer: 'none',
        relation_lookup: false,
        endpoint_lookup: false,
      }),
    });
    const data = await response.json().catch(() => ({}));
    return { status: response.status, detail: data.detail || null, conversation: data.conversation || null };
  }, { marker, question });
  assert.equal(result.status, 200, JSON.stringify(result));
  assert.ok(result.conversation?.id, 'a history turn id is expected');
  return result.conversation;
}

test('Ask: first auto-sample failure can be retried with the sample preserved', { timeout: 90000 }, async () => {
  const context = await browser.newContext();
  const login = await context.newPage();
  const posts = [];
  try {
    await enterNewUser(login);
    await login.close();
    const page = await context.newPage();
    const errors = pageErrors(page);
    const predicate = (url) => url.origin === host && url.pathname.startsWith('/api/qa');
    const handler = async (route) => {
      if (route.request().method() !== 'POST') return route.continue();
      posts.push({ path: new URL(route.request().url()).pathname, body: route.request().postDataJSON() });
      if (posts.length === 1)
        return route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ detail: '合成：首屏样例不可用' }),
        });
      return route.continue();
    };
    await page.route(predicate, handler);
    try {
      await page.goto(host + '/#ask');
      const failed = page.locator('#answer .panel').filter({ hasText: '查询未完成' });
      await failed.waitFor({ timeout: 30000 });
      assert.match(await failed.innerText(), /合成：首屏样例不可用/);
      assert.equal(posts.length, 1);
      assert.equal(posts[0].path, '/api/qa');
      assert.equal(posts[0].body.decision, 'local');
      assert.equal(posts[0].body.generator, 'extract');
      assert.equal(posts[0].body.semantic, false);
      assert.equal(posts[0].body.rerank, false);
      assert.equal(posts[0].body.save_history, false);
      await failed.getByRole('button', { name: '重新查询' }).click();
      await page.locator('#answer .answer-card').first().waitFor({ timeout: 30000 });
      await page.locator('#answer .answer-card .ref').first().waitFor({ timeout: 30000 });
      assert.equal(posts.length, 2);
      assert.equal(posts[1].path, '/api/qa', 'retry must stay on the synchronous QA endpoint');
      assert.equal(posts[1].body.question, posts[0].body.question);
      assert.equal(posts[1].body.decision, 'local', 'retry must keep the automatic extract routing');
      assert.equal(posts[1].body.generator, 'extract');
      assert.equal(posts[1].body.semantic, false);
      assert.equal(posts[1].body.rerank, false);
      assert.equal(posts[1].body.save_history, false, 'a retried auto-sample must not be saved to history');
      assert.equal(posts[1].body.mode, 'auto');
      assert.equal(await page.locator('#answer .panel').filter({ hasText: '查询未完成' }).count(), 0);
      assert.equal(await page.locator('#answer .topic').innerText(), '示例');
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  } finally {
    await context.close();
  }
});

for (const [mode, endpoint] of [
  ['compare', '/api/qa/compare'],
  ['compare3', '/api/qa/compare?expanded=true'],
  ['stream', '/api/qa/stream'],
]) {
  test('Ask: ' + mode + ' submits once on repeated Enter', { timeout: 30000 }, async () => {
    const page = await browser.newPage();
    const errors = pageErrors(page);
    const gate = makeGate();
    const posts = [];
    try {
      await readyAsk(page);
      if (mode === 'stream') {
        await page.locator('#options summary').click();
        await page.selectOption('#generator', 'lingshu');
      } else {
        await page.selectOption('#mode', mode);
      }
      await page.route('**/api/qa**', async (route) => {
        if (route.request().method() !== 'POST') return route.continue();
        posts.push(route.request().url());
        gate.hit();
        await gate.waiting;
        await route.fulfill({ status: 503, json: { detail: 'test unavailable' } });
      });
      await page.fill('#question', 'P波是什么？');
      await page.locator('#go').click();
      await page.locator('#go:disabled').waitFor({ timeout: 5000 });
      await page.locator('#question').press('Enter');
      await page.locator('#question').press('Enter');
      await gate.started;
      gate.release();
      await page.locator('#go:enabled').waitFor({ timeout: 5000 });
      assert.deepEqual(posts, [host + endpoint]);
      assert.equal(await page.inputValue('#question'), 'P波是什么？');
      assert.deepEqual(errors, []);
    } finally {
      gate.release();
      await page.close();
    }
  });
}

test('Ask: duplicate Enter sends one request, stop clears state, and the next answer is not overwritten', { timeout: 90000 }, async () => {
  const page = await browser.newPage();
  const errors = pageErrors(page);
  try {
    await readyAsk(page);
    let posts = 0;
    const queue = [];
    const predicate = (url) => url.origin === host && url.pathname === '/api/qa';
    const handler = async (route) => {
      if (route.request().method() !== 'POST') return route.continue();
      posts++;
      const gate = queue.shift();
      if (gate) {
        gate.hit();
        await gate.waiting;
        await route.continue().catch(() => {});
        return;
      }
      await route.continue();
    };
    await page.route(predicate, handler);

    const first = makeGate();
    queue.push(first);
    await page.fill('#question', 'P波是什么？');
    await page.locator('#go').click();
    await first.started;
    await page.locator('#question').press('Enter');
    await page.locator('#question').press('Enter');
    await page.waitForTimeout(200);
    assert.equal(posts, 1);
    assert.equal(await page.locator('#go').isDisabled(), true);
    first.release();
    await page.locator('#answer .answer-card').first().waitFor({ timeout: 30000 });
    await page.locator('#go:enabled').waitFor({ timeout: 30000 });
    assert.equal(posts, 1);

    const held = makeGate();
    queue.push(held);
    await page.fill('#question', 'QT间期是什么？');
    await page.locator('#go').click();
    await held.started;
    await page.getByRole('button', { name: '停止生成' }).click();
    const stopped = page.locator('#answer .panel').filter({ hasText: '查询未完成' });
    await stopped.waitFor();
    assert.match(await stopped.innerText(), /已停止生成，输入内容已保留/);
    assert.equal(await page.locator('#answer .answer-card').count(), 0);
    assert.equal(posts, 2);
    await page.locator('#go:enabled').waitFor();

    const response = page.waitForResponse(
      (r) => r.url().endsWith('/api/qa') && r.request().method() === 'POST',
    );
    await page.fill('#question', 'QTc 校正的间期是什么？');
    await page.locator('#go').click();
    assert.equal((await response).status(), 200);
    await page.locator('#answer .asked h2').filter({ hasText: 'QTc' }).waitFor({ timeout: 30000 });
    await page.locator('#answer .answer-card').first().waitFor({ timeout: 30000 });
    assert.equal(posts, 3);

    held.release();
    await page.waitForTimeout(400);
    assert.equal(posts, 3);
    assert.match(await page.locator('#answer .asked h2').innerText(), /QTc/);
    assert.equal(await page.locator('#answer .panel').filter({ hasText: '查询未完成' }).count(), 0);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test('History: first-load retry works and an outdated detail response cannot change selection or location', { timeout: 120000 }, async () => {
  const page = await browser.newPage();
  const errors = pageErrors(page);
  try {
    const { marker } = await enterNewUser(page);
    const first = await seedQA(page, marker, 'P波反映什么？');
    const second = await seedQA(page, marker, 'QT间期是什么？');
    const oldQuestion = 'P波反映什么？';
    const newQuestion = 'QT间期是什么？';

    let listCalls = 0;
    const listPredicate = (url) => url.origin === host && url.pathname === '/api/history';
    const listHandler = async (route) => {
      listCalls++;
      if (listCalls <= 2)
        return route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ detail: '合成：历史列表暂时不可用' }),
        });
      return route.continue();
    };
    await page.route(listPredicate, listHandler);
    await page.goto(host + '/#history');
    const retry = page.getByRole('button', { name: '重试加载' });
    await retry.waitFor({ timeout: 30000 });
    assert.equal(listCalls, 2);
    assert.match(await page.locator('.record-detail [role=alert]').innerText(), /合成：历史列表暂时不可用/);
    await retry.click();
    await page.locator('.record-row').first().waitFor({ timeout: 30000 });
    await page.locator('.record-detail h2').waitFor({ timeout: 30000 });
    assert.equal(listCalls, 3);
    assert.equal(await page.locator('.record-row').count(), 2);
    await page.unroute(listPredicate, listHandler);

    const oldPath = '/api/history/' + first.id;
    const oldPredicate = (url) => url.origin === host && url.pathname === oldPath;
    const oldGate = makeGate();
    let oldHits = 0;
    const oldHandler = async (route) => {
      oldHits++;
      if (oldHits === 1) {
        oldGate.hit();
        await oldGate.waiting;
        await route.continue().catch(() => {});
        return;
      }
      await route.continue();
    };
    await page.route(oldPredicate, oldHandler);
    await page.locator('.record-row').filter({ hasText: oldQuestion }).click();
    await oldGate.started;
    await page.locator('.record-row').filter({ hasText: newQuestion }).click();
    await page.locator('.record-detail h2').filter({ hasText: newQuestion }).waitFor({ timeout: 30000 });
    assert.equal(new URL(page.url()).hash, '#history/' + second.id);
    oldGate.release();
    await page.waitForTimeout(400);
    assert.equal(oldHits, 1);
    assert.equal(new URL(page.url()).hash, '#history/' + second.id);
    assert.match(await page.locator('.record-detail h2').innerText(), new RegExp(newQuestion.slice(0, 4)));
    assert.deepEqual(errors, []);
    await page.unroute(oldPredicate, oldHandler);
  } finally {
    await page.close();
  }
});

test('History: retry repeats the failed page and the first page of a new search', { timeout: 90000 }, async () => {
  const page = await browser.newPage();
  try {
    const { marker } = await enterNewUser(page);
    await seedQA(page, marker, 'P波反映什么？');
    const requests = [];
    let errorsRemaining = 0;
    await page.route(url => url.origin === host && url.pathname === '/api/history', async route => {
      const params = new URL(route.request().url()).searchParams;
      requests.push([Number(params.get('offset')), params.get('q')]);
      if (errorsRemaining > 0) {
        errorsRemaining--;
        return route.fulfill({ status: 503, json: { detail: '合成：历史列表暂时不可用' } });
      }
      const response = await route.fetch({ url: host + '/api/history?offset=0&limit=8' });
      await route.fulfill({ json: { ...await response.json(), total: 32 } });
    });
    await page.goto(host + '/#history');
    const next = page.getByRole('button', { name: '下一页' });
    const retry = page.getByRole('button', { name: '重试加载' });
    await page.locator('.record-detail h2').waitFor();
    await next.click();
    await page.waitForFunction(() => !document.querySelector('.record-detail [role=alert]') && !!document.querySelector('.record-detail h2'));
    assert.deepEqual(requests.at(-1), [8, '']);

    errorsRemaining = 2;
    await next.click();
    await retry.waitFor();
    await retry.click();
    await page.locator('.record-detail h2').waitFor();
    assert.deepEqual(requests.slice(-3), [[16, ''], [16, ''], [16, '']]);

    errorsRemaining = 2;
    await page.getByRole('searchbox', { name: '搜索历史问题' }).fill('合成检索');
    await page.getByRole('button', { name: '搜索', exact: true }).click();
    await retry.waitFor();
    await retry.click();
    await page.locator('.record-detail h2').waitFor();
    assert.deepEqual(requests.slice(-3), [[0, '合成检索'], [0, '合成检索'], [0, '合成检索']]);
  } finally {
    await page.close();
  }
});

test('History: a deep link opens the requested record after the first list load fails and retries', { timeout: 120000 }, async () => {
  const page = await browser.newPage();
  const errors = pageErrors(page);
  try {
    const { marker } = await enterNewUser(page);
    const olderQuestion = 'P波反映什么？';
    const newerQuestion = 'QT间期是什么？';
    const older = await seedQA(page, marker, olderQuestion);
    const newer = await seedQA(page, marker, newerQuestion);
    assert.notEqual(older.id, newer.id);
    let listCalls = 0;
    const listPredicate = (url) => url.origin === host && url.pathname === '/api/history';
    const listHandler = async (route) => {
      listCalls++;
      if (listCalls <= 2)
        return route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ detail: '合成：历史列表暂时不可用' }),
        });
      return route.continue();
    };
    await page.route(listPredicate, listHandler);
    const detailRequests = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.origin === host && /^\/api\/history\/\d+$/.test(url.pathname)) detailRequests.push(url.pathname);
    });
    await page.goto(host + '/#history/' + older.id);
    const retry = page.getByRole('button', { name: '重试加载' });
    await retry.waitFor({ timeout: 30000 });
    assert.equal(listCalls, 2);
    assert.equal(new URL(page.url()).hash, '#history/' + older.id);
    assert.deepEqual(detailRequests, []);
    await retry.click();
    await page.locator('.record-detail h2').filter({ hasText: olderQuestion }).waitFor({ timeout: 30000 });
    assert.equal(listCalls, 3);
    assert.deepEqual(detailRequests, ['/api/history/' + older.id]);
    assert.equal(new URL(page.url()).hash, '#history/' + older.id);
    assert.equal(await page.locator('.record-row').count(), 2);
    assert.match(await page.locator('.record-row[aria-pressed="true"]').innerText(), new RegExp(olderQuestion.slice(0, 4)));
    assert.match(await page.locator('.record-detail h2').innerText(), new RegExp(olderQuestion.slice(0, 4)));
    assert.deepEqual(errors, []);
    await page.unroute(listPredicate, listHandler);
  } finally {
    await page.close();
  }
});

test('History: stale parent lookup cannot navigate after another record is selected', { timeout: 120000 }, async () => {
  const page = await browser.newPage();
  const errors = pageErrors(page);
  try {
    const { marker } = await enterNewUser(page);
    const first = await seedQA(page, marker, 'P波反映什么？');
    const second = await seedQA(page, marker, 'QT间期是什么？');
    const oldQuestion = 'P波反映什么？';
    const newQuestion = 'QT间期是什么？';
    await page.goto(host + '/#history');
    await page.locator('.record-detail h2').waitFor({ timeout: 30000 });

    const entry = await page.evaluate(async ({ marker, id }) => {
      const response = await fetch('/api/history/' + id, { headers: { 'X-HeartQA': marker }, cache: 'no-store' });
      return response.json();
    }, { marker, id: second.id });
    assert.equal(entry.context_entity, null);
    assert.equal(entry.parent, null);
    const stub = {
      ...entry,
      context_entity: null,
      parent: { id: first.id, question: oldQuestion },
    };
    const newPath = '/api/history/' + second.id;
    const newPredicate = (url) => url.origin === host && url.pathname === newPath;
    let stubServed = false;
    const newHandler = async (route) => {
      if (stubServed) return route.continue();
      stubServed = true;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(stub),
      });
    };
    await page.route(newPredicate, newHandler);
    await page.locator('.record-row').filter({ hasText: newQuestion }).click();
    await page.locator('.turn-links a').filter({ hasText: oldQuestion }).first().waitFor({ timeout: 30000 });

    const oldPath = '/api/history/' + first.id;
    const oldPredicate = (url) => url.origin === host && url.pathname === oldPath;
    const againGate = makeGate();
    let againHits = 0;
    const againHandler = async (route) => {
      againHits++;
      if (againHits === 1) {
        againGate.hit();
        await againGate.waiting;
        await route.continue().catch(() => {});
        return;
      }
      await route.continue();
    };
    await page.route(oldPredicate, againHandler);
    await page.getByRole('button', { name: '重新提问' }).click();
    await againGate.started;
    await page.locator('.record-row').filter({ hasText: oldQuestion }).click();
    await page.locator('.record-detail h2').filter({ hasText: oldQuestion }).waitFor({ timeout: 30000 });
    assert.equal(new URL(page.url()).hash, '#history/' + first.id);
    againGate.release();
    await page.waitForTimeout(500);
    assert.equal(againHits, 2);
    assert.equal(new URL(page.url()).hash, '#history/' + first.id);
    assert.equal(await page.locator('.ask-page').count(), 0);
    assert.equal(await page.locator('.record-detail h2').filter({ hasText: oldQuestion }).count(), 1);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test('Evaluation: malformed or non-HTTPS references are omitted while valid HTTPS links remain normalized', { timeout: 90000 }, async () => {
  const page = await browser.newPage();
  const errors = pageErrors(page);
  const mixed = JSON.parse(readFileSync(join(checkout, 'benchmarks/results/mixed/run.json'), 'utf8'));
  const item = mixed.cases.find((row) => row.case === 'M02');
  assert.ok(item);
  const [a, b, c, d] = item.expected;
  mixed.references[a].url = 'javascript:alert(1)';
  mixed.references[b].url = 'https://[broken';
  mixed.references[c].url = 'http://example.org/legacy';
  mixed.references[d].url = 'https://Example.org';
  const predicate = (url) => url.origin === host && url.pathname === '/api/evaluation/mixed';
  await page.route(predicate, (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mixed) }),
  );
  try {
    await page.goto(host + '/ui/eval.html');
    await page.locator('#scores tr:nth-child(2)').waitFor({ timeout: 30000 });
    await page.selectOption('#dataset', 'mixed');
    await page.locator('#study').filter({ hasText: '跨来源首测' }).waitFor({ timeout: 30000 });
    await page.locator('[data-id="M02"]').click();
    await page.locator('#detail h2').filter({ hasText: item.question }).waitFor({ timeout: 30000 });
    await page.locator('#detail > details > summary').click();
    const links = await page.locator('#detail > details a').evaluateAll((nodes) => nodes.map((a) => a.href));
    assert.deepEqual(links, ['https://example.org/']);
    assert.equal(await page.locator('#detail h2').innerText(), item.question);
    assert.ok(await page.locator('#detail').innerText());
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test('Evaluation: first-load failure recovers via retry and an outdated dataset cannot overwrite the current one', { timeout: 120000 }, async () => {
  const page = await browser.newPage();
  const errors = pageErrors(page);
  let bridgeCalls = 0;
  const bridgePredicate = (url) => url.origin === host && url.pathname === '/api/evaluation/bridge';
  const bridgeHandler = async (route) => {
    bridgeCalls++;
    if (bridgeCalls <= 2)
      return route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ detail: '合成：评测数据暂时不可用' }),
      });
    return route.continue();
  };
  await page.route(bridgePredicate, bridgeHandler);
  try {
    await page.goto(host + '/ui/eval.html');
    const retry = page.getByRole('button', { name: '重试读取' });
    await retry.waitFor({ timeout: 30000 });
    assert.equal(bridgeCalls, 2);
    assert.match(await page.locator('#meta').innerText(), /无法读取.*合成：评测数据暂时不可用/);
    await retry.click();
    await page.locator('#scores tr:nth-child(2)').waitFor({ timeout: 30000 });
    assert.equal(bridgeCalls, 3);
    assert.equal(await retry.isHidden(), true);

    const gate = makeGate();
    let mixedCalls = 0;
    const mixedPredicate = (url) => url.origin === host && url.pathname === '/api/evaluation/mixed';
    const mixedHandler = async (route) => {
      mixedCalls++;
      if (mixedCalls === 1) {
        gate.hit();
        await gate.waiting;
        await route.continue().catch(() => {});
        return;
      }
      await route.continue();
    };
    await page.route(mixedPredicate, mixedHandler);
    await page.selectOption('#dataset', 'mixed');
    await gate.started;
    await page.selectOption('#dataset', 'passages');
    await page.locator('#study').filter({ hasText: '扩库前的心电题' }).waitFor({ timeout: 30000 });
    gate.release();
    await page.waitForTimeout(400);
    assert.equal(mixedCalls, 1);
    assert.match(await page.locator('#study').innerText(), /扩库前的心电题/);
    assert.equal(await page.locator('#questions button').count(), 36);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test('Evidence: unsafe source and reading URLs are not rendered but the dialog content stays visible', { timeout: 90000 }, async () => {
  const page = await browser.newPage();
  const errors = pageErrors(page);
  try {
    await page.goto(host + '/#ask');
    const ref = page.locator('#answer .ref').first();
    await ref.waitFor({ timeout: 30000 });
    const id = await ref.getAttribute('data-ref');
    const original = await (await fetch(host + '/api/evidence/' + encodeURIComponent(id))).json();
    const broken = { ...original, url: 'javascript:alert(1)', reading_url: 'data:text/html,unsafe' };
    const predicate = (url) => url.origin === host && decodeURIComponent(url.pathname) === '/api/evidence/' + id;
    await page.route(predicate, (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(broken) }),
    );
    await ref.click();
    const dialog = page.locator('#details[role=dialog]');
    await dialog.waitFor({ timeout: 30000 });
    await dialog.locator('h2').filter({ hasText: original.title }).waitFor();
    assert.ok((await dialog.innerText()).includes(original.summary));
    assert.equal(await dialog.locator('a[href]').count(), 0);
    assert.match(await dialog.innerText(), /来源链接不符合 HTTPS 安全规则/);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test('Learning pages: responsive indexes, active term and profile disclosure', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  try {
    const { marker } = await enterNewUser(page);
    await seedQA(page, marker, 'P波反映什么？');
    await seedQA(page, marker, 'QT间期是什么？');
    await page.goto(host + '/#wiki/QT');
    await page.locator('#entry h2').first().waitFor();
    await page.waitForFunction(() => {
      const item = document.querySelector('#terms [aria-current][data-wiki="QT"]')?.getBoundingClientRect();
      const list = document.querySelector('#terms')?.getBoundingClientRect();
      return item && item.top >= list.top && item.bottom <= list.bottom;
    });
    const fits = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await fits();
    await page.setViewportSize({ width: 390, height: 844 });
    const toggle = page.locator('.learning-index button.learning-toggle');
    await toggle.waitFor();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    await toggle.press('Enter');
    await page.locator('[data-wiki="QRS"]').click();
    await page.locator('#entry h2').filter({ hasText: 'QRS' }).waitFor();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    await fits();
    await page.goto(host + '/#history');
    await page.locator('.record-detail h2').waitFor();
    await toggle.click();
    await page.locator('.record-row').filter({ hasText: 'P波反映什么' }).click();
    await page.locator('.record-detail h2').filter({ hasText: 'P波反映什么' }).waitFor();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    await fits();
    await page.goto(host + '/#profile');
    const security = page.getByRole('button', { name: '修改密码', exact: true });
    await security.click();
    await page.locator('#old-password').waitFor({ state: 'hidden' });
    await security.press('Enter');
    await page.locator('#old-password').waitFor();
    await fits();
  } finally {
    await page.close();
  }
});

test('ECG mobile: fit and zoom preserve every sample and allow the last second to be reached', async () => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  try {
    await page.goto(host + '/#ecg/ptbxl-00009');
    const plot = page.locator('#plot');
    await plot.locator('polyline').first().waitFor();
    assert.ok(await plot.evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.locator('#lead').click();
    await page.getByRole('option', { name: 'V1', exact: true }).click();
    assert.equal(await plot.locator('polyline').count(), 1);
    assert.equal(await plot.locator('polyline').evaluate(el => el.points.length), 1000);
    await page.getByText('放大', { exact: true }).click();
    await page.locator('#plot[data-view="zoom"]').waitFor();
    const touch = await page.context().newCDPSession(page);
    const box = await plot.boundingBox();
    const swipe = (type, x) => touch.send('Input.dispatchTouchEvent', {
      type, touchPoints: x ? [{ x: box.x + x, y: box.y + 65 }] : [],
    });
    await swipe('touchStart', 290);
    for (let x = 265; x > 20; x -= 25) await swipe('touchMove', x);
    await swipe('touchEnd');
    await page.waitForFunction(() => document.querySelector('#plot').scrollLeft > 30, null, { timeout: 3000 });
    await plot.evaluate(el => { el.scrollLeft = el.scrollWidth; });
    await page.waitForFunction(() => {
      const el = document.querySelector('#plot');
      return el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
    });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByText('全览', { exact: true }).click();
    await page.locator('#plot[data-view="fit"]').waitFor();
    assert.ok(await plot.evaluate(el => el.scrollWidth <= el.clientWidth && el.scrollLeft === 0));
    await page.getByRole('button', { name: '数据集原始标注' }).click();
    await page.locator('#prediction pre').waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  } finally {
    await page.close();
  }
});

test('Evaluation: mobile metric groups, numeric sort and report changes keep source values', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = pageErrors(page);
  try {
    const report = await (await page.request.get(host + '/api/evaluation/bridge')).json();
    const { metrics } = report.groups.find(g => g.mode === 'hybrid' && g.budget === 8);
    await page.goto(host + '/ui/eval.html');
    const labels = () => page.locator('#scores td:first-child').allTextContents();
    await page.locator('#scores tr:nth-child(2)').waitFor();
    assert.deepEqual(await labels(), ['规则重排', '模型重排']);
    await page.getByText('排序与耗时', { exact: true }).click();
    const timing = page.getByRole('button', { name: 'P50' });
    await timing.waitFor();
    const values = await page.locator('#scores tr').evaluateAll(rows =>
      rows.map(row => Array.from(row.cells, cell => cell.textContent)));
    for (const [i, key] of ['rule_rerank', 'trained'].entries()) {
      const { map, p50, p95 } = metrics[key];
      assert.deepEqual(values[i].slice(1), [map.toFixed(4), p50.toFixed(2) + ' ms', p95.toFixed(2) + ' ms']);
    }
    await timing.click();
    await timing.click();
    assert.deepEqual(await labels(), ['模型重排', '规则重排']);
    assert.equal(await page.locator('#scores tr.trained td:first-child').textContent(), '模型重排');
    assert.ok(await page.locator('.tablewrap').evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.selectOption('#dataset', 'passages');
    await page.locator('#scores tr:nth-child(4)').waitFor();
    assert.deepEqual(await labels(), ['原规则', '仅模型评分', '规则重排', '模型重排']);
    await page.getByText('逐题核对 ↓', { exact: true }).click();
    await page.locator('#questions button').nth(1).click();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'detail');
    await page.getByText('返回题目列表 ↑').click();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'questions');
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.locator('#scores tr:first-child td:nth-child(7)').waitFor();
    metrics.trained.map = null;
    await page.setInputFiles('#file', {
      name: 'broken.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(report)),
    });
    await page.locator('#meta').filter({ hasText: '无法读取' }).waitFor();
    assert.ok(await page.locator('#overview').isHidden());
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test('Evidence: an unsafe reading_url alone shows the HTTPS notice while the safe source link stays', { timeout: 90000 }, async () => {
  const page = await browser.newPage();
  const errors = pageErrors(page);
  try {
    await page.goto(host + '/#ask');
    const ref = page.locator('#answer .ref').first();
    await ref.waitFor({ timeout: 30000 });
    const id = await ref.getAttribute('data-ref');
    const original = await (await fetch(host + '/api/evidence/' + encodeURIComponent(id))).json();
    const broken = { ...original, url: 'https://example.org/ok', reading_url: 'javascript:alert(1)' };
    const predicate = (url) => url.origin === host && decodeURIComponent(url.pathname) === '/api/evidence/' + id;
    await page.route(predicate, (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(broken) }),
    );
    await ref.click();
    const dialog = page.locator('#details[role=dialog]');
    await dialog.waitFor({ timeout: 30000 });
    await dialog.locator('h2').filter({ hasText: original.title }).waitFor();
    assert.ok((await dialog.innerText()).includes(original.summary));
    assert.equal(await dialog.getByRole('link', { name: '对照教材原段' }).count(), 0);
    assert.equal(await dialog.locator('a[href]').count(), 1);
    assert.deepEqual(await dialog.locator('a[href]').evaluateAll((nodes) => nodes.map((a) => a.href)), [
      'https://example.org/ok',
    ]);
    assert.match(await dialog.innerText(), /来源链接不符合 HTTPS 安全规则，未显示。/);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});
