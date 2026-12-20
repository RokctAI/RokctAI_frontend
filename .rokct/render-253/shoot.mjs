// Throwaway render helper (queue item 253, branch only, never merged):
// photographs the real /login page in its two-factor step, dark theme (the
// site's default), phone and desktop.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const req = createRequire(path.join(process.env.SHOTS_TOOLS, "package.json"));
const { chromium } = req("playwright");
const BASE = "http://127.0.0.1:3000";
const OUT = process.env.SHOTS_OUT || "shots";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();

async function toCodeStep(page, email) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle", timeout: 240000 });
  await page.fill("#email", email);
  await page.fill("#password", "a-right-password");
  await page.getByRole("button", { name: "Sign In", exact: true }).click();
  await page.getByText("Enter your code").waitFor({ timeout: 120000 });
  // The dev server's own issues badge is not part of the page.
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await page.waitForTimeout(800);
}

// The page down to the sign-in card, not the footer under it.
async function shot(page, file) {
  const card = await page.locator("form[aria-busy]").locator("xpath=ancestor::div[contains(@class,'rounded-2xl')][1]").boundingBox();
  const vp = page.viewportSize();
  const height = Math.min(Math.ceil(card.y + card.height + 40), 2000);
  await page.screenshot({ path: file, fullPage: true, clip: { x: 0, y: 0, width: vp.width, height } });
}

const sizes = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 },
  desktop: { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 },
};

for (const [key, opts] of Object.entries(sizes)) {
  const ctx = await browser.newContext({ ...opts, colorScheme: "dark" });
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
  // First sign-in: the set-up link and key above the code.
  await toCodeStep(page, "first@example.invalid");
  await shot(page, `${OUT}/first-sign-in-${key}.png`);
  // A wrong code: the red line, same challenge.
  await page.fill("#two_factor_code", "000000");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("alert").waitFor({ timeout: 60000 });
  await page.waitForTimeout(500);
  await shot(page, `${OUT}/wrong-code-${key}.png`);
  await ctx.close();

  // Every later sign-in: just the code.
  const ctx2 = await browser.newContext({ ...opts, colorScheme: "dark" });
  const page2 = await ctx2.newPage();
  await toCodeStep(page2, "admin@example.invalid");
  await page2.fill("#two_factor_code", "48213");
  await page2.waitForTimeout(300);
  await shot(page2, `${OUT}/code-step-${key}.png`);
  await ctx2.close();
}
await browser.close();
console.log(fs.readdirSync(OUT));
