import { chromium } from "playwright";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const VIEWPORTS = [
  { name: "mobile-small", width: 360, height: 800 },
  { name: "mobile-standard", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop-small", width: 1024, height: 768 },
  { name: "desktop-standard", width: 1280, height: 800 },
  { name: "desktop-wide", width: 1440, height: 900 },
  { name: "desktop-fullhd", width: 1920, height: 1080 },
];

const THEMES = ["light", "dark"];
const ARTIFACTS_DIR = path.resolve(process.cwd(), ".artifacts/layout");
fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Wait for preview server port
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Preview server unavailable at ${url}`);
}

async function runLayoutChecks() {
  let serverProc = null;
  let baseUrl = process.env.TEST_URL || "";

  if (!baseUrl) {
    const port = 4179;
    baseUrl = `http://127.0.0.1:${port}`;
    serverProc = spawn("npx", ["vite", "preview", "--port", String(port), "--host", "127.0.0.1", "--strictPort"], {
      stdio: "ignore",
    });
    await waitForServer(baseUrl);
  }

  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  let failedChecks = 0;

  try {
    console.log(`Starting v2 visual layout audit against: ${baseUrl}`);

    for (const theme of THEMES) {
      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(baseUrl, { waitUntil: "networkidle" });

        await page.evaluate((themeMode) => {
          document.documentElement.classList.toggle("dark", themeMode === "dark");
        }, theme);
        await page.waitForTimeout(100);

        const audit = await page.evaluate(() => {
          const docW = document.documentElement.scrollWidth;
          const winW = window.innerWidth;
          const bodyBg = getComputedStyle(document.body).backgroundColor;
          const targets = Array.from(document.querySelectorAll("header a, header button, main a, main button"));
          const smallTargets = [];
          for (const el of targets) {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            if (rect.height < 44 || rect.width < 44) {
              smallTargets.push({
                label: (el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 32),
                w: Math.round(rect.width),
                h: Math.round(rect.height),
              });
            }
          }
          return {
            hasOverflow: docW > winW,
            docW,
            winW,
            bodyBg,
            smallTargets,
          };
        });

        if (audit.hasOverflow) {
          console.error(`FAIL overflow ${theme} ${vp.width}px: ${audit.docW} > ${audit.winW}`);
          failedChecks++;
        }

        if (audit.smallTargets.length > 0) {
          console.error(`FAIL small touch targets ${theme} ${vp.width}px:`, audit.smallTargets);
          failedChecks++;
        }

        await page.screenshot({
          path: path.join(ARTIFACTS_DIR, `${vp.width}-${theme}.png`),
          fullPage: true,
        });

        console.log(`PASS: ${vp.name} (${vp.width}px) [${theme}] bg=${audit.bodyBg}`);
      }
    }
  } finally {
    await browser.close();
    if (serverProc) serverProc.kill();
  }

  if (failedChecks > 0) {
    console.error(`Layout audit failed with ${failedChecks} errors.`);
    process.exit(1);
  }
  console.log("Layout audit passed cleanly across all viewports and themes.");
}

runLayoutChecks().catch((err) => {
  console.error("Layout check execution failed:", err);
  process.exit(1);
});
