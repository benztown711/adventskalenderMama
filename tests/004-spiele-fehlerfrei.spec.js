const { test, expect } = require("@playwright/test");
const { openAt, door } = require("./helpers");

// Spec: specs/004-spiele-fehlerfrei.md

/** Sichtbare Rasterposition jedes Pfeils mit seiner Position im Spiel (aus der Beschriftung) vergleichen. */
const misplacedArrows = () => {
  const board = document.querySelector("#gameStage .pf-board");
  if (!board) return [];
  const cs = getComputedStyle(board), N = +cs.getPropertyValue("--n"), gap = parseFloat(cs.gap), pad = parseFloat(cs.paddingLeft);
  const br = board.getBoundingClientRect(), step = (br.width - 2 * pad - (N - 1) * gap) / N + gap;
  const out = [];
  for (const e of document.querySelectorAll("#gameStage .pf-cell[data-arrow]")) {
    const m = e.getAttribute("aria-label").match(/Reihe (\d+), Spalte (\d+)/), er = e.getBoundingClientRect();
    const r = Math.round((er.top - br.top - pad) / step), c = Math.round((er.left - br.left - pad) / step);
    if (r !== +m[1] - 1 || c !== +m[2] - 1) out.push(`${e.getAttribute("aria-label")} steht bei Reihe ${r + 1}, Spalte ${c + 1}`);
  }
  return out;
};

for (const motion of ["no-preference", "reduce"]) {
  test(`AK1: Pfeile bleiben an ihrem Platz, während andere hinausgleiten (${motion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await openAt(page, "2026-12-13T09:00:00");
    await door(page, 13).click();                       // 13.12.: großes Pfeile-Level mit vielen Pfeilen
    await expect(page.locator("#gameTitle")).toHaveText("Pfeile");
    expect(await page.evaluate(misplacedArrows)).toEqual([]);
    for (let k = 0; k < 6; k++) {
      const [sel] = await page.evaluate(() => GAME.cur.nextMove());
      await page.locator(sel).click();
      await page.waitForTimeout(750);                   // Hinausgleiten (0,5 s) und Aufräumen (0,65 s) abwarten
      expect(await page.evaluate(misplacedArrows)).toEqual([]);
    }
    // Ein sichtbar freier Pfeil ist auch im Spiel frei: Antippen kostet kein Herz
    const [sel] = await page.evaluate(() => GAME.cur.nextMove());
    await page.locator(sel).click();
    await expect(page.locator("#gameStage .pf-heart.lost")).toHaveCount(0);
  });
}

test("AK2: Blöcke landen mit dem obersten Plätzchen auf dem angetippten Feld", async ({ page }) => {
  await openAt(page, "2026-12-20T09:00:00");
  await door(page, 20).click();                         // 20.12.: Blöcke mit leerer Ecke oben links
  await expect(page.locator("#gameTitle")).toHaveText("Blöcke");
  // Freien Platz für einen Block mit leerer Ecke oben links unabhängig vom Spiel suchen
  const spot = await page.evaluate(() => {
    const filled = new Set([...document.querySelectorAll("#gameStage .bb-cell[data-filled]")].map(e => e.dataset.bbCell));
    for (const e of document.querySelectorAll("#gameStage .bb-blk")) {
      if (e.dataset.shape.startsWith("0,0")) continue;
      const shape = e.dataset.shape.split(";").map(s => s.split(",").map(Number));
      for (let r0 = 0; r0 < 6; r0++) for (let c0 = 0; c0 < 6; c0++) {
        const cells = shape.map(([r, c]) => [r0 + r, c0 + c]);
        if (cells.every(([r, c]) => r < 6 && c < 6 && !filled.has(r + "," + c))) return { bi: e.dataset.bbBlk, shape, r0, c0, cells: cells.map(([r, c]) => r + "," + c) };
      }
    }
  });
  expect(spot).toBeTruthy();
  const tap = `${spot.r0 + spot.shape[0][0]},${spot.c0 + spot.shape[0][1]}`;   // oberstes Plätzchen
  const before = await page.locator("#gameStage .bb-cell[data-filled]").evaluateAll(l => l.map(e => e.dataset.bbCell));
  await page.locator(`#gameStage [data-bb-blk="${spot.bi}"]`).click();
  await page.locator(`#gameStage [data-bb-cell="${tap}"]`).click();
  await expect(page.locator("#gameMsg")).not.toContainText("passt");
  await expect(page.locator(`#gameStage [data-bb-blk="${spot.bi}"]`)).toBeHidden();
  const after = await page.locator("#gameStage .bb-cell[data-filled]").evaluateAll(l => l.map(e => e.dataset.bbCell));
  const added = after.filter(x => !before.includes(x));
  expect(added.length).toBeGreaterThan(0);
  for (const cell of added) expect(spot.cells).toContain(cell);   // nichts versetzt
});

const GAMES = { pfeile: [1, 4, 7, 10, 13, 16, 19, 22], bloecke: [2, 5, 8, 11, 14, 17, 20, 23], waudoku: [3, 6, 9, 12, 15, 18, 21, 24] };
for (const [name, days] of Object.entries(GAMES)) test(`AK3 ${name}: alle Level mit echten Klicks lösbar, Bild und Spiel passen, keine Fehler`, async ({ page }) => {
  test.setTimeout(180000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await openAt(page, "2026-12-24T09:00:00");
  for (const day of days) {
    expect(await page.evaluate(n => gameOf(n), day)).toBe(name);
    await page.evaluate(() => { localStorage.clear(); });
    await page.reload({ waitUntil: "domcontentloaded" });
    await door(page, day).click();
    await expect(page.locator("#game")).toBeVisible();
    for (let i = 0; i < 300; i++) {
      const mv = await page.evaluate(() => (GAME.done || !GAME.cur ? null : GAME.cur.nextMove()));
      if (!mv) break;
      expect(mv, `Tag ${day}: kein Neustart nötig`).not.toEqual(["#gameRestart"]);
      for (const sel of mv) await page.locator(sel).click();
      if (name === "pfeile") {
        await page.waitForTimeout(700);
        expect(await page.evaluate(misplacedArrows), `Tag ${day}`).toEqual([]);
      }
      // Blöcke: angezeigte Plätzchen = belegte Felder
      const bbMismatch = await page.evaluate(() => [...document.querySelectorAll("#gameStage .bb-cell")]
        .filter(e => !!e.querySelector(":scope > .bb-ck") !== !!e.dataset.filled).length);
      expect(bbMismatch, `Tag ${day}`).toBe(0);
    }
    await expect(page.locator("#overlay"), `Tag ${day} geht auf`).toBeVisible({ timeout: 8000 });
  }
  expect(errors).toEqual([]);
});
