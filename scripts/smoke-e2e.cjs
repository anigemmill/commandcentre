/*
  Browser smoke test of the MVP (npm run test:e2e). Needs: npm run setup, then npm run dev with
  DEV_IDENTITY=enabled in .env.local, and Playwright available (pre-installed in cloud sessions).
  Covers sign-in, workspace and task workflows, persistence, sign-out, cross-org isolation, member
  permissions and a forged-token cookie.
*/
// eslint-disable-next-line @typescript-eslint/no-require-imports -- plain Node script; Playwright is provided by the environment
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1200, height: 900 } });
  const p = await ctx.newPage();
  const ok = (m) => console.log('✓ ' + m);
  await p.goto('http://localhost:3000/online/');
  await p.waitForURL('**/sign-in'); ok('signed-out visitor sent to sign-in');
  await p.getByRole('button', { name: /Continue as Aroha Test/ }).click();
  await p.waitForURL(/\/orgs\/[0-9a-f-]{36}$/); ok('signed in as Aroha (owner), straight to Today');
  await p.getByRole('heading', { level: 1, name: /Good (morning|afternoon|evening), Aroha/ }).waitFor(); ok('dashboard greets by name');
  const main = p.getByRole('navigation', { name: 'Main' }).first();
  await main.getByRole('link', { name: 'Workspaces' }).click();
  const wsName = 'Smoke test ' + Date.now().toString().slice(-5);
  await p.getByLabel('Workspace name').fill(wsName);
  await p.getByRole('button', { name: 'Create workspace' }).click();
  await p.waitForURL(/\/w\//); ok('workspace created and opened');
  const wsUrl = p.url();
  await p.getByText('New objective', { exact: true }).click();
  await p.getByLabel('Objective', { exact: true }).fill('Smoke objective');
  await p.getByRole('button', { name: 'Add objective' }).click();
  await p.locator('p', { hasText: /^Smoke objective$/ }).waitFor(); ok('objective created');
  await p.getByText('New task', { exact: true }).click();
  await p.getByLabel('Title').fill('Draft brief for summer video');
  await p.getByLabel('Priority').selectOption('high');
  await p.getByLabel(/Due date/).fill('2026-11-01');
  await p.locator('select[name=objective_id]').selectOption({ label: 'Smoke objective' });
  await p.getByLabel('Assign to me').check();
  await p.getByRole('button', { name: 'Add task' }).click();
  await p.getByText('Draft brief for summer video', { exact: true }).waitFor(); ok('task created and linked to the objective');
  await p.getByLabel('Title').fill('Book photographer');
  await p.getByRole('button', { name: 'Add task' }).click();
  await p.getByText('Book photographer', { exact: true }).waitFor();
  await p.getByLabel('Status of Draft brief for summer video').selectOption('done');
  await p.locator('tr', { hasText: 'Draft brief for summer video' }).getByRole('button', { name: 'Save' }).click();
  await p.getByRole('progressbar', { name: 'Progress on Smoke objective' }).and(p.locator('[aria-valuenow="1"]')).waitFor();
  ok('status saved; objective progress follows linked tasks (1 of 2)');
  await p.reload(); await p.getByText('Book photographer', { exact: true }).waitFor(); ok('data persisted across reload');
  await p.getByRole('button', { name: 'Delete Book photographer' }).click();
  await p.getByText('Book photographer', { exact: true }).waitFor({ state: 'detached' }); ok('task deleted');
  await main.getByRole('link', { name: 'Today' }).click();
  await p.getByText('Smoke objective').first().waitFor(); ok('Today shows the new objective');
  // Logo: upload (dark logo → shown on a light tile), served only to members, refused formats, remove
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const sharp = require('sharp');
  const os = require('node:os'); // eslint-disable-line @typescript-eslint/no-require-imports
  const path = require('node:path'); // eslint-disable-line @typescript-eslint/no-require-imports
  const fs = require('node:fs'); // eslint-disable-line @typescript-eslint/no-require-imports
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-'));
  const logoPng = path.join(tmp, 'logo.png');
  await sharp({ create: { width: 600, height: 200, channels: 4, background: { r: 10, g: 20, b: 15, alpha: 1 } } }).png().toFile(logoPng);
  const svgFile = path.join(tmp, 'logo.svg');
  fs.writeFileSync(svgFile, '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
  const orgBase = p.url().replace(/\/(tasks|objectives|workspaces|w\/.*)$/, '').replace(/\/$/, '');
  await p.locator('aside').getByRole('link', { name: 'Brand', exact: true }).click();
  await p.waitForURL(/settings\/brand/);
  await p.getByLabel(/Logo file/).setInputFiles(svgFile);
  await p.getByRole('button', { name: /(Upload|Replace) logo/ }).click();
  await p.getByText(/SVG logos aren.t supported/).waitFor(); ok('SVG refused with a clear message');
  await p.getByLabel(/Logo file/).setInputFiles(logoPng);
  await p.getByRole('button', { name: /(Upload|Replace) logo/ }).click();
  await p.getByText(/Saved\. Everyone in the organisation now sees this logo/).waitFor();
  const sideLogo = p.locator('aside img[alt$=" logo"]');
  await sideLogo.waitFor();
  if (!(await sideLogo.evaluate((i) => i.complete && i.naturalWidth > 0))) throw new Error('logo did not load');
  if (await sideLogo.evaluate((i) => /bg-(brand|surface)/.test(i.parentElement.className))) throw new Error('a dark logo needs no tile on the light sidebar');
  ok('logo uploaded, shown in the sidebar (dark logo, light sidebar: no tile needed)');
  const logoUrl = await sideLogo.getAttribute('src');
  const res = await p.request.get('http://localhost:3000' + logoUrl);
  if (res.status() !== 200 || res.headers()['content-type'] !== 'image/webp' || res.headers()['x-content-type-options'] !== 'nosniff' || !res.headers()['content-security-policy'].includes('sandbox')) throw new Error('logo headers ' + res.status() + ' ' + JSON.stringify(res.headers()));
  ok('logo served as re-encoded WebP with nosniff and a sandboxing CSP');
  const anonBrowser = await chromium.launch();
  const anonRes = await (await anonBrowser.newContext()).request.get('http://localhost:3000' + logoUrl);
  await anonBrowser.close();
  if (anonRes.status() !== 401) throw new Error('signed-out logo request: ' + anonRes.status());
  ok('signed-out request for the logo refused (401)');
  globalThis.__logoUrl = logoUrl;
  await main.getByRole('link', { name: 'Tasks' }).click();
  await p.getByRole('link', { name: /Overdue/ }).click();
  await p.waitForURL(/view=overdue/); ok('task views filter (overdue)');
  await p.getByRole('button', { name: 'Sign out' }).first().click();
  await p.waitForURL('**/sign-in'); ok('signed out');
  // isolation through the UI: Casey (other org) opens Aroha's workspace URL
  await p.getByRole('button', { name: /Continue as Casey Test/ }).click();
  await p.waitForURL(/\/orgs\/[0-9a-f-]{36}$/);
  if (await p.getByText('Coastal Tours').count()) throw new Error('Casey sees Coastal Tours');
  const r = await p.goto(wsUrl);
  if (r.status() !== 404) throw new Error('expected 404, got ' + r.status());
  ok("other organisation's workspace URL returns 404 for Casey");
  if ((await p.request.get('http://localhost:3000' + globalThis.__logoUrl)).status() !== 404) throw new Error('Casey could fetch another organisation\'s logo');
  ok("Casey can't fetch another organisation's logo (404)");
  await ctx.clearCookies();
  // member cannot create workspaces
  await p.goto('http://localhost:3000/online/sign-in');
  await p.getByRole('button', { name: /Continue as Ben Test/ }).click();
  await p.waitForURL(/\/orgs\/[0-9a-f-]{36}$/);
  await p.goto(p.url() + '/workspaces');
  if (await p.getByRole('button', { name: 'Create workspace' }).count()) throw new Error('member sees create workspace');
  await p.goto(wsUrl); await p.getByText('Draft brief for summer video', { exact: true }).waitFor({ state: 'attached' });
  ok('member sees the shared workspace but cannot create workspaces');
  await p.goto(p.url().replace(/\/w\/.*$/, '/settings/brand'));
  await p.locator('aside img[alt$=" logo"]').waitFor();
  if (await p.getByLabel(/Logo file/).count()) throw new Error('member can see the logo upload control');
  await p.getByText(/Only owners and admins of .* can change the logo/).waitFor();
  ok('member sees the logo but cannot change it');
  // forged cookie
  await ctx.clearCookies();
  await ctx.addCookies([{ name: 'cc_session', value: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIwZTVlMDAwMC0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwMGEifQ.x', url: 'http://localhost:3000/online/' }]);
  await p.goto('http://localhost:3000/online/orgs'); await p.waitForURL('**/sign-in'); ok('forged HS256 cookie refused');
  await b.close();
})().catch((e) => { console.error('✗', e.message); process.exit(1); });
