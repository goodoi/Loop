const { _electron: electron } = require('playwright-core');
const { mkdtempSync, rmSync } = require('node:fs');
const { join, resolve } = require('node:path');
const { tmpdir } = require('node:os');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');

const dir = mkdtempSync(join(tmpdir(), 'loop-desktop-'));
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
const executablePath = process.argv[2] ? resolve(process.argv[2]) : require('electron');
let app;

async function launch() {
  app = await electron.launch({
    executablePath, env, timeout: 20000,
    args: [...(process.argv[2] ? [] : [resolve('.')]), '--user-data-dir=' + dir]
  });
  const page = await app.firstWindow();
  page.setDefaultTimeout(5000);
  page.on('pageerror', err => console.error(err.message));
  page.on('console', msg => { if (msg.type() === 'error') console.error(msg.text()); });
  await page.waitForSelector('.compact[aria-expanded=false]');
  const state = await app.evaluate(({ BrowserWindow, globalShortcut, screen, app }) => {
    const win = BrowserWindow.getAllWindows()[0];
    return {
      top: win.isAlwaysOnTop(), bounds: win.getBounds(), area: screen.getPrimaryDisplay().workArea,
      shortcut: globalShortcut.isRegistered('Control+Shift+L'), folder: app.getPath('userData'),
      color: win.getBackgroundColor(), frame: win.isResizable()
    };
  });
  assert.equal(state.folder, dir);
  assert.equal(state.top, true);
  assert.equal(state.bounds.y, state.area.y);
  assert.ok(Math.abs(state.bounds.x + state.bounds.width/2 - state.area.x - state.area.width/2) <= 1);
  assert.equal(state.frame, false);
  assert.equal(state.shortcut, true, 'Libere Ctrl+Shift+L antes do teste.');
  assert.equal(await page.evaluate(() => typeof window.require), 'undefined');
  console.log('Janela e atalho OK', state.bounds, state.color);
  return page;
}

async function run() {
  let page = await launch();
  const click = action => page.locator('[data-action=' + action + ']').first().click();
  const host = join(dir, 'SelectionHost.exe');
  const framework = join(process.env.SystemRoot, 'Microsoft.NET/Framework64/v4.0.30319');
  execFileSync(join(framework, 'csc.exe'),
    ['/nologo', '/target:winexe', '/r:System.Windows.Forms.dll', '/r:System.Drawing.dll',
      ...['UIAutomationClient', 'UIAutomationTypes', 'WindowsBase'].map(name => '/r:' + join(framework, 'WPF', name + '.dll')),
      '/main:SelectionHost', '/out:' + host, resolve('tests/SelectionHost.cs'), resolve('native/Selection.cs')],
    { stdio: 'inherit', windowsHide: true });
  const selection = await app.evaluate(async ({ BrowserWindow }, file) => {
    const win = BrowserWindow.getAllWindows()[0];
    const hwnd = win.getNativeWindowHandle().readBigUInt64LE().toString();
    win.show();
    win.focus();
    const { execFile } = process.getBuiltinModule('child_process');
    return new Promise((resolve, reject) => execFile(file, [hwnd], { timeout: 8000 },
      (err, out) => err ? reject(new Error('Janela de seleção: ' + err.code)) : resolve(out)));
  }, host);
  if (selection) {
    assert.equal(selection, 'Revisar proposta 42');
    await app.evaluate(({ BrowserWindow }, text) =>
      BrowserWindow.getAllWindows()[0].webContents.send('loop:open', { view: 'capture', text }), selection);
    console.log('Sem foco externo. Testados separadamente o registro do atalho, a leitura nativa e a abertura por IPC.');
  }
  await page.waitForSelector('#capture textarea');
  assert.equal(await page.locator('#capture textarea').inputValue(), 'Revisar proposta 42');
  console.log('Região nativa e seleção do Windows OK');
  await click('back');
  await page.mouse.move(1, 600);
  await page.locator('.compact').hover();
  await page.waitForSelector('#ilha:not([inert]) .empty');
  await click('new');
  await page.locator('textarea').fill('Revisar proposta <teste>');
  await page.locator('[name=date]').fill('2020-05-01');
  await page.locator('[name=time]').fill('08:00');
  await page.locator('.kind').last().click();
  await page.locator('button[type=submit]').click();
  await page.waitForSelector('.lead-title');
  assert.match(await page.locator('.lead .direction').innerText(), /Aguardo retorno/);
  await page.mouse.move(1, 600);
  await page.waitForSelector('.compact[data-alert]');
  await app.close();

  page = await launch();
  await page.locator('.compact[data-alert]').hover();
  await page.waitForSelector('.alert-body');
  assert.equal(await page.locator('.alert-body h1').innerText(), 'Revisar proposta <teste>');
  await click('snooze');
  await page.waitForSelector('.lead-title');
  await click('finish');
  await page.waitForSelector('.empty');
  await click('history');
  assert.equal(await page.locator('.history strong').innerText(), 'Revisar proposta <teste>');
  await click('restore');
  await page.waitForSelector('.lead-title');
  await click('undo');
  await page.waitForSelector('.empty');
  console.log('Captura, saída do mouse, reinício, aviso, adiamento, conclusão, histórico e desfazer OK');
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => {
  if (app) await app.close().catch(() => {});
  rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
});
