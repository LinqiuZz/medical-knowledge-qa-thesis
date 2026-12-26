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
const testDirectory = mkdtempSync(join(tmpdir(), 'heartqa-request-browser-'));
const password = randomBytes(18).toString('hex');
const env = {
  ...process.env,
  ECG_DB: join(testDirectory, 'knowledge.sqlite3'),
  ECG_SEED_PROFILE: process.env.HEARTQA_TEST_PROFILE || 'full',
  NEO4J_URI: '',
  ECG_GRAPH_SCOPE: 'heartqa-request-browser-' + randomBytes(16).toString('hex'),
  HEARTQA_BROWSER_PASSWORD: password,
};
delete env.NEO4J_PASSWORD;
delete env.TYPESAFE_API_KEY;
delete env.LINGSHU_API_KEY;
delete env.JEV_API_KEY;
delete env.WEMM_API_KEY;

let host;
let browser;
let server;
let exit;
let auth;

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
    server.once('exit', (code) => rejectStart(Error(`Boot exited with ${code}`)));
    stdout.once('line', (line) => {
      assert.match(line, /^\d+$/);
      resolveStart('http://127.0.0.1:' + line);
    });
  });
  for (let attempt = 0; attempt < 400; attempt++) {
    if (await fetch(host + '/health').then((r) => r.ok, () => false)) break;
    await new Promise((done) => setTimeout(done, 50));
  }
  const login = await fetch(host + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'browser-test', password }),
  });
  assert.equal(login.status, 200);
  auth = (await login.json()).access_token;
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

async function ready(page) {
  await page.goto(host + '/#ask');
  await page.locator('#answer .ref').first().waitFor();
  await page.locator('#go').waitFor();
}

async function chooseStream(page) {
  await page.locator('#options summary').click();
  await page.locator('#generator').selectOption('lingshu');
  await page.locator('#question').fill('P 波反映什么？');
}

test('a fragmented SSE stream without a terminal event never renders as a successful answer',
  { timeout: 60000 }, async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    const seen = [];
    page.on('response', (response) => {
      if (response.url().endsWith('/api/qa/stream')) seen.push(response.status());
    });
    try {
      await ready(page);
      const wire = [
        'data: {"type":"stage","stage":"retrieval"}\r\n\r\n',
        ': keepalive\r\n\r\n',
        'data: {"type":"delta",\r\n',
        'data: "section":"answer","text":"合成的部分正文"}\r\n\r\n',
      ].join('');
      await page.route(host + '/api/qa/stream', (route) =>
        route.fulfill({ status: 200, contentType: 'text/event-stream', body: wire }),
      );
      await chooseStream(page);
      await page.locator('#go').click();
      const unfinished = page.locator('#answer .panel', { hasText: '查询未完成' });
      await unfinished.waitFor();
      assert.match(await unfinished.innerText(), /没有收到结束事件|结束事件前中断/);
      assert.equal(await page.locator('#answer .answer-card').count(), 0);
      assert.equal(await page.locator('#answer .answer').count(), 0);
      assert.ok(!(await page.locator('#answer').innerText()).includes('合成的部分正文'));
      assert.equal(await page.locator('#go').isEnabled(), true);
      assert.deepEqual(seen, [200]);
      assert.deepEqual(pageErrors, []);
    } finally {
      await page.close();
    }
  });

test('a 429 stream response shows the Retry-After wait and a retry renders a real answer',
  { timeout: 60000 }, async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    try {
      await ready(page);
      await page.route(host + '/api/qa/stream', (route) =>
        route.fulfill({
          status: 429,
          contentType: 'application/json',
          headers: { 'Retry-After': '7' },
          body: JSON.stringify({ detail: '请求过于频繁，请稍后重试。' }),
        }),
        { times: 1 },
      );
      await chooseStream(page);
      await page.locator('#go').click();
      const failed = page.locator('#answer .panel', { hasText: '查询未完成' });
      await failed.waitFor();
      assert.match(await failed.innerText(), /7 秒后重试/);
      assert.equal(await page.locator('#go').isEnabled(), true);
      // Recovery: leave cloud mode for the local extractor and submit the same question.
      await page.locator('#mode').selectOption('local');
      const retry = failed.getByRole('button', { name: '重新查询' });
      const [response] = await Promise.all([
        page.waitForResponse((r) =>
          r.url().endsWith('/api/qa') && r.request().method() === 'POST'),
        retry.click(),
      ]);
      assert.equal(response.status(), 200);
      await page.locator('#answer .answer-card').first().waitFor();
      assert.equal(await page.locator('#answer .panel', { hasText: '查询未完成' }).count(), 0);
      assert.ok(!(await page.locator('#answer').innerText()).includes('7 秒后重试'));
      assert.ok((await page.locator('#answer').innerText()).includes('P 波'));
    } finally {
      await page.close();
    }
  });
