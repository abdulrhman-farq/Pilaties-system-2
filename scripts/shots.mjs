import { chromium } from "playwright";

const OUT = process.argv[2] || "/tmp/shots";
const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  headless: true,
  args: ["--headless=new", "--no-sandbox"],
});
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});
const page = await ctx.newPage();

// Seed session so the app shell is unlocked (mirrors "Continue as guest")
await page.addInitScript(() => {
  localStorage.setItem(
    "elan-session",
    JSON.stringify({
      state: {
        authed: true,
        onboarded: true,
        locale: "en",
        branchKey: 530,
        memberName: "Layla",
      },
      version: 0,
    }),
  );
});

const shots = [
  ["onboarding", "/onboarding", 1200],
  ["login", "/login", 1200],
  ["home", "/home", 1800],
  ["classes", "/classes", 1800],
  ["memberships", "/memberships", 1500],
  ["records", "/records", 1200],
  ["sessions", "/records/sessions", 1500],
  ["membership", "/records/membership", 1500],
  ["profile", "/profile", 1500],
  ["notifications", "/notifications", 1400],
];

for (const [name, path, wait] of shots) {
  await page.goto(`http://localhost:3000${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(wait);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log("captured", name);
}

await browser.close();
