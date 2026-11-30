const path = require("path");
const { pathToFileURL } = require("url");
const { expect } = require("@playwright/test");

const APP = pathToFileURL(path.join(__dirname, "..", "index.html")).href;

/** Öffnet den Kalender mit festem Datum (Ortszeit). query z. B. "?demo" */
async function openAt(page, isoDate, query = "") {
  await page.clock.setFixedTime(new Date(isoDate));
  await page.goto(APP + query, { waitUntil: "domcontentloaded" });
}

// Alle Türchen (Fenster, Haustür, Giebel) haben die Klasse .win
const door = (page, n) => page.locator(`.win[data-n="${n}"]`);

/** Löst das offene Spiel mit echten Klicks: das Spiel nennt den nächsten richtigen Zug, der Test klickt ihn. */
async function solveGame(page) {
  for (let i = 0; i < 300; i++) {
    const moves = await page.evaluate(() => (GAME.done || !GAME.cur ? null : GAME.cur.nextMove()));
    if (!moves) return;
    for (const sel of moves) await page.locator(sel).click();
  }
  throw new Error("Spiel nach 300 Zügen nicht gelöst");
}

/** Erstes Öffnen eines Türchens: Spiel des Tages lösen, dann ist das Pop-up da (Spec 003). */
async function openDoor(page, n) {
  await door(page, n).click();
  await expect(page.locator("#game")).toBeVisible();
  await solveGame(page);
  await expect(page.locator("#overlay")).toBeVisible({ timeout: 8000 });
}

/** Klickbare Kontur des Puzzleteils, das gerade auf Platz k liegt (Spec 005) */
const puzzleSlot = (page, k) => page.locator(`#puzBoard .zp[data-slot="${k}"] .edge`);
const puzzlePiece = (page, p) => page.locator(`#puzBoard .zp[data-p="${p}"] .edge`);

/** Löst das Abschluss-Puzzle (Spec 005) mit echten Klicks: Platz für Platz das richtige Teil herantauschen. */
async function solvePuzzle(page) {
  for (let k = 0; k < 24; k++) {
    const piece = await page.evaluate(() => PZ.slot.map((s, p) => [s, p]).sort((a, b) => a[0] - b[0]).map(x => x[1]));
    if (piece[k] === k) continue;
    await puzzleSlot(page, k).click();
    await puzzlePiece(page, k).click();
  }
}

/** Letztes Türchen öffnen, schließen und das Puzzle lösen, bis das Finale da ist. */
async function openLastDoorAndSolve(page) {
  await page.evaluate(() => { for (let n = 1; n <= 23; n++) opened.add(n); refresh(); });
  await openDoor(page, 24);
  await page.locator("#close").click();
  await expect(page.locator("#puz")).toBeVisible();
  await solvePuzzle(page);
  await expect(page.locator("#finale")).toBeVisible({ timeout: 8000 });
}

module.exports = { APP, openAt, door, solveGame, openDoor, solvePuzzle, openLastDoorAndSolve, puzzleSlot, puzzlePiece };
