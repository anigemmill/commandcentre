/*
  Browser check of the team preview (npm run test:preview) against a running app at BASE_URL
  (default http://localhost:3000) started with PREVIEW_PASSCODE=$PASSCODE and no Anthropic key.
  Checks the passcode gate, the API refusing requests without it, accessibility (axe, WCAG 2.2 AA)
  in light and dark mode at phone width, and the assistant's honest "not connected" state.
  It does not call Claude. Set SCREENSHOTS=dir to save screenshots.
*/
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
// Playwright is pre-installed globally in this environment, so it is loaded with require (NODE_PATH).
const { chromium } = require("playwright");
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const PASSCODE = process.env.PASSCODE ?? "";
const failures = [];
const expect = (ok, what) => { if (!ok) failures.push(what); console.log(`${ok ? "✓" : "✗"} ${what}`); };

const api = await fetch(`${BASE}/api/assistant`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: [{ role: "user", content: "hi" }] }) });
expect(api.status === 401, `assistant API refuses requests without the passcode (got ${api.status})`);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
await page.goto(BASE + "/assistant");
expect(new URL(page.url()).pathname === "/unlock" && new URL(page.url()).searchParams.get("next") === "/assistant", "signed-out visitors are sent to /unlock?next=/assistant");
await page.getByLabel("Passcode").fill("wrong-passcode");
await page.getByRole("button", { name: "Open demo" }).click();
expect(/isn't right/.test(await page.locator("main [role=alert]").innerText({ timeout: 8000 }).catch(() => "")), "a wrong passcode is refused");
await page.getByLabel("Passcode").fill(PASSCODE);
await page.getByRole("button", { name: "Open demo" }).click();
await page.waitForURL("**/assistant", { timeout: 8000 }).catch(() => {});
expect(new URL(page.url()).pathname === "/assistant", "the right passcode opens the page you were going to");
expect(/Not connected yet/.test(await page.locator("main [role=status]").first().innerText().catch(() => "")), "the assistant says it isn't connected when no key is set");
await page.getByRole("button", { name: "What should I focus on this week, and why?" }).click();
expect(/isn't connected yet/.test(await page.locator("main [role=alert]").innerText({ timeout: 8000 }).catch(() => "")), "sending a message without a key explains why there's no reply");
// Import a small PDF on the Findable page, then check the assistant shows it as attached (client-side only).
const { writeFileSync, mkdtempSync } = await import("node:fs");
const { tmpdir } = await import("node:os");
const pdfPath = `${mkdtempSync(`${tmpdir()}/cc-pdf-`)}/test-findable-report.pdf`;
writeFileSync(pdfPath, "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");
await page.getByRole("link", { name: "Import a report" }).click();
await page.waitForURL("**/discoverability?tab=reports");
await page.locator('input[type="file"]').setInputFiles(pdfPath);
expect(/test-findable-report\.pdf imported/.test(await page.locator("main [role=status]").first().innerText({ timeout: 8000 }).catch(() => "")), "a Findable PDF can be imported");
await page.locator('input[type="file"]').setInputFiles({ name: "not-a-report.txt", mimeType: "text/plain", buffer: Buffer.from("hello") });
expect(/isn't a PDF/.test(await page.locator("main [role=alert]").first().innerText({ timeout: 8000 }).catch(() => "")), "a non-PDF file is refused");
await page.getByRole("link", { name: "Ask the assistant" }).first().click();
await page.waitForURL("**/assistant");
expect(/Findable reports attached: test-findable-report\.pdf/.test(await page.locator("main").innerText()), "the imported report stays attached when moving to the assistant");
const cookies = await ctx.cookies();
const res = await page.request.post(`${BASE}/api/assistant`, { data: { messages: [{ role: "system", content: "x" }] } });
expect(res.status() === 503, `with the passcode but no key, the API answers 503 not_connected (got ${res.status()})`);
expect(cookies.some((c) => c.name === "cc_preview" && c.httpOnly), "the preview cookie is httpOnly");

// Brands: the tabs across the top switch to one brand, then back to the Group (all brands).
{
  const cb = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await cb.addCookies(cookies);
  const pb = await cb.newPage();
  const tab = (name) => pb.getByRole("group", { name: "Show brand" }).getByRole("button", { name, exact: true });
  await pb.goto(BASE + "/tasks");
  expect((await tab("Group").getAttribute("aria-pressed")) === "true", "the demo shows the Group (all brands) by default");
  await tab("Waimangu").click();
  await pb.getByText("Work for Waimangu Volcanic Valley", { exact: false }).waitFor({ timeout: 8000 }).catch(() => {});
  const tasksText = await pb.locator("main").innerText();
  expect(/Work for Waimangu Volcanic Valley/.test(tasksText) && /Update Waimangu's summer opening hours/.test(tasksText) && !/Confirm cruise-ship/.test(tasksText), "choosing Waimangu shows only its tasks");
  expect((await tab("Waimangu").getAttribute("aria-pressed")) === "true", "the chosen brand's tab is marked as selected");
  await pb.goto(BASE + "/strategy");
  expect(!/Āhua Gallery/.test(await pb.locator("main").innerText()), "the brand choice carries to other pages");
  await pb.goto(BASE + "/");
  await tab("Group").click();
  await pb.getByRole("button", { name: "View Āhua Gallery only" }).waitFor({ timeout: 8000 }).catch(() => {});
  expect(/Across all Te Puia Group brands/.test(await pb.locator("main").innerText()), "the Group tab returns to the combined view");
  await pb.getByRole("button", { name: "View Āhua Gallery only" }).click();
  await tab("Āhua Gallery").and(pb.locator('[aria-pressed="true"]')).waitFor({ timeout: 8000 }).catch(() => {});
  expect((await tab("Āhua Gallery").getAttribute("aria-pressed")) === "true" && !/Confirm cruise-ship/.test(await pb.locator("main").innerText()), "a brand's View button switches to that brand");
  // Filters on Tasks: one person's work only.
  await tab("Group").click();
  await tab("Group").and(pb.locator('[aria-pressed="true"]')).waitFor({ timeout: 8000 }).catch(() => {});
  await pb.goto(BASE + "/tasks");
  await pb.getByLabel("Owner").selectOption("gm");
  await pb.getByRole("button", { name: "Apply" }).click();
  await pb.waitForURL(/owner=gm/, { timeout: 8000 }).catch(() => {});
  const gmText = await pb.locator("main").innerText();
  expect(/Confirm cruise-ship/.test(gmText) && !/Update January tour times/.test(gmText), "the Owner filter shows one person's tasks");
  // Search.
  await pb.goto(BASE + "/search?q=waimangu");
  expect(/Update Waimangu's summer opening hours/.test(await pb.locator("main").innerText()), "search finds matching tasks");
  // Create → New task: the task is added (kept in this browser), then Reset demo data removes it.
  await pb.goto(BASE + "/");
  await pb.locator("summary", { hasText: "Create" }).first().click();
  await pb.getByRole("link", { name: /New task/ }).first().click();
  await pb.waitForURL("**/tasks/new");
  await pb.locator('main input[name="title"]').fill("Check-preview test task");
  await pb.locator('main select[name="brand"]').selectOption("ahua");
  await pb.getByRole("button", { name: "Add task" }).click();
  await pb.waitForURL(/\/tasks\?added=1/, { timeout: 8000 }).catch(() => {});
  const addedText = await pb.locator("main").innerText();
  expect(/Task added/.test(addedText) && /Check-preview test task/.test(addedText) && /Added by you/.test(addedText), "Create → New task adds a task to the list");
  await pb.getByRole("button", { name: "Reset demo data" }).first().click();
  await pb.waitForTimeout(1500);
  await pb.goto(BASE + "/tasks");
  expect(!/Check-preview test task/.test(await pb.locator("main").innerText()), "Reset demo data removes added tasks");
  // Every page in the navigation is built: none says "coming soon".
  for (const path of ["/plan", "/campaigns", "/discoverability", "/website", "/intelligence", "/performance", "/agents", "/agents/chief-of-staff"]) {
    const r = await pb.goto(BASE + path);
    expect(r?.status() === 200 && !/coming soon/i.test(await pb.locator("main").innerText()), `${path} is built (HTTP ${r?.status()})`);
  }
  const missing = await pb.goto(BASE + "/no-such-page");
  expect(missing?.status() === 404, `an unknown page is a 404 (got ${missing?.status()})`);
  await cb.close();
}

for (const scheme of ["light", "dark"]) {
  const c2 = await browser.newContext({ colorScheme: scheme, viewport: { width: 390, height: 844 } });
  await c2.addCookies(cookies);
  const p2 = await c2.newPage();
  for (const path of ["/", "/?brand=one", "/assistant", "/tasks", "/tasks?owner=growth", "/tasks/new", "/strategy", "/search?q=summer", "/plan", "/campaigns", "/campaigns?tab=bank", "/discoverability", "/discoverability?tab=reports", "/website", "/intelligence", "/performance", "/performance?tab=channels", "/agents", "/agents/performance", "/unlock"]) {
    if (path === "/?brand=one") await c2.addCookies([{ name: "cc_brand", value: "waimangu", url: BASE }]); // one brand's view too
    const r = await p2.goto(BASE + path);
    await p2.addScriptTag({ content: axeSource });
    const result = await p2.evaluate(async () => await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] } }));
    const overflow = await p2.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(r?.status() === 200 && result.violations.length === 0 && !overflow, `${scheme} ${path}: HTTP ${r?.status()}, ${result.violations.length} axe violation(s)${result.violations.map((v) => ` [${v.id}]`).join("")}${overflow ? ", horizontal scroll" : ""}`);
    if (path === "/?brand=one") await c2.clearCookies({ name: "cc_brand" });
  }
  await c2.close();
}
if (process.env.SCREENSHOTS) {
  for (const [name, path, w, h] of [["home", "/", 1440, 1100], ["assistant", "/assistant", 1440, 900], ["home-phone", "/", 390, 844]]) {
    const c3 = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await c3.addCookies(cookies);
    const p3 = await c3.newPage();
    await p3.goto(BASE + path);
    await p3.screenshot({ path: `${process.env.SCREENSHOTS}/cc-${name}.png`, fullPage: name === "home" });
    await c3.close();
  }
}
await browser.close();
if (failures.length) { console.error(`✗ ${failures.length} problem(s)`); process.exit(1); }
console.log("✓ team preview passes the gate, accessibility and connection checks");
