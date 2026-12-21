// Headless playtest: loads the real game, checks counts + core interactions.
// Needs playwright + a chromium binary: CHROME_PATH=/path/to/chrome node tests/playtest.mjs
// (PLAYWRIGHT_PATH may point at a playwright index.mjs if not installed locally.)
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const gameUrl = pathToFileURL(join(here, "..", "game", "index.html")).href;
let pw;
try { pw = await import(process.env.PLAYWRIGHT_PATH || "playwright"); }
catch { console.error("playwright not available; set PLAYWRIGHT_PATH"); process.exit(2); }
const browser = await pw.chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.goto(gameUrl + "?demo=1");
await page.waitForTimeout(900);
const result = await page.evaluate(() => {
  const g = window.__whiteout, out = { counts: g.counts, checks: {} };
  const trustBefore = g.stations[4].trust;
  g.state.radioIdx = 0; g.answerRadio(0); // Brenn: divert for a stranger
  out.checks.radioTrustMoved = g.stations[4].trust !== trustBefore;
  out.checks.trustPersisted = !!localStorage.getItem("whiteout-post-trust");
  const iceBefore = g.state.plane.icing; g.rescueOp("deice");
  out.checks.deiceWorks = g.state.plane.icing < iceBefore;
  const rescuedBefore = g.state.rescued; g.rescueOp("hoist");
  out.checks.hoistWorks = g.state.rescued === rescuedBefore + 1;
  g.state.plane.fuel = 30; g.bingoDecision();
  out.checks.bingoGoAround = g.state.plane.fuel > 30;
  const creditsBefore = g.state.credits;
  const unowned = g.refits.findIndex((r) => !r.owned && r.cost <= creditsBefore);
  g.buyRefit(unowned);
  out.checks.refitBought = g.refits[unowned].owned && g.state.credits < creditsBefore;
  g.nextSortie();
  out.checks.nextSortie = g.state.sortie === 1 && g.state.scene === "flight";
  out.checks.stagesSum = g.stages.length === 24;
  return out;
});
await page.keyboard.press("v"); await page.waitForTimeout(250); // cockpit
await page.keyboard.press("g"); await page.waitForTimeout(250); // hangar
await browser.close();
const expected = { sorties: 9, stages: 24, stormFronts: 4, refits: 18, feats: 22, stations: 8 };
let fail = 0;
for (const [k, v] of Object.entries(expected))
  if (result.counts[k] !== v) { console.error(`FAIL count ${k}=${result.counts[k]} != ${v}`); fail++; }
for (const [k, v] of Object.entries(result.checks))
  if (!v) { console.error(`FAIL check ${k}`); fail++; }
if (errors.length) { console.error("FAIL page errors:", errors); fail++; }
console.log("counts", JSON.stringify(result.counts));
console.log("checks", JSON.stringify(result.checks));
console.log(fail === 0 ? "PLAYTEST PASS (0 errors)" : `PLAYTEST FAIL (${fail})`);
process.exit(fail === 0 ? 0 : 1);
