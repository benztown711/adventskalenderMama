const { test, expect } = require("@playwright/test");
const { openAt, openDoor, solvePuzzle, openLastDoorAndSolve, puzzleSlot, puzzlePiece } = require("./helpers");

// Spec: specs/005-abschluss-puzzlespiel.md
// Ohne Bewegung (reduced motion): Teile springen sofort, Klicks müssen nicht auf Animationen warten.
test.use({ reducedMotion: "reduce" });

const DAY = "2026-12-24T09:00:00";

/** Seite öffnen und das Puzzlespiel direkt starten (den Weg dorthin prüft AK1) */
async function startPuzzleDirect(page, query = "") {
  await openAt(page, DAY, query);
  await page.evaluate(() => { for (let n = 1; n <= 24; n++) opened.add(n); refresh(); startPuzzle(); });
  await expect(page.locator("#puz")).toBeVisible();
}
const slots = page => page.evaluate(() => [...PZ.slot]);
const right = page => page.evaluate(() => PZ.slot.filter((s, p) => s === p).length);

test("AK1: nach dem letzten Türchen erst das Puzzlespiel, vorher keins", async ({ page }) => {
  await openAt(page, DAY);
  await page.evaluate(() => { for (let n = 1; n <= 22; n++) opened.add(n); refresh(); });
  await openDoor(page, 24);                       // Türchen 23 fehlt noch
  await page.locator("#close").click();
  await expect(page.locator("#overlay")).toBeHidden();
  await expect(page.locator("#puz")).toBeHidden();
  await expect(page.locator("#finale")).toBeHidden();

  await openDoor(page, 23);                       // jetzt ist alles offen
  await expect(page.locator("#close")).toHaveText("Zu deiner Überraschung");
  await page.locator("#close").click();
  await expect(page.locator("#puz")).toBeVisible();
  await expect(page.locator("#finale")).toBeHidden();
  expect(await page.evaluate(() => document.querySelector(".wrap").inert)).toBe(true);
});

test("AK2: 24 gemischte Teile mit Foto, keins liegt richtig", async ({ page }) => {
  for (let i = 0; i < 5; i++) {   // Mischen ist zufällig: mehrmals prüfen
    await startPuzzleDirect(page);
    await expect(page.locator("#puzBoard .zp")).toHaveCount(24);
    const s = await slots(page);
    expect([...s].sort((a, b) => a - b)).toEqual(Array.from({ length: 24 }, (_, k) => k));   // jeder Platz genau einmal
    expect(s.every((v, p) => v !== p)).toBe(true);                                              // kein Teil richtig
    await expect(page.locator("#puzBoard .zp.ok")).toHaveCount(0);
    await expect(page.locator("#puzCount")).toHaveText("0 von 24 Teilen sitzen richtig");
  }
  // gleiches Foto und gleiche Teilform wie das Puzzle im Haus
  const same = await page.evaluate(() => {
    const clips = [...document.querySelectorAll("#puzBoard clipPath path")].map(p => p.getAttribute("d"));
    return clips.length === 24 && clips.every((d, p) => d === PIECE_D[p]) && document.querySelector("#puzBoard image.photo").getAttribute("href") === PHOTO;
  });
  expect(same).toBe(true);
});

test("AK3: antippen, zweites antippen tauscht; erneut antippen hebt auf", async ({ page }) => {
  await startPuzzleDirect(page);
  const before = await slots(page);
  const pa = await page.evaluate(() => PZ.slot.indexOf(0)), pb = await page.evaluate(() => PZ.slot.indexOf(1));   // Teil auf Platz 0 / Platz 1
  await puzzleSlot(page, 0).click();
  await expect(page.locator(`#puzBoard .zp[data-p="${pa}"]`)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#puzBoard .zsel")).toBeVisible();
  await puzzleSlot(page, 0).click();                        // nochmal: Markierung weg, nichts getauscht
  await expect(page.locator("#puzBoard .zsel")).toBeHidden();
  expect(await slots(page)).toEqual(before);

  await puzzleSlot(page, 0).click();
  await puzzleSlot(page, 1).click();
  const after = await slots(page);
  expect(after[pa]).toBe(1);
  expect(after[pb]).toBe(0);
  after.forEach((s, p) => { if (p !== pa && p !== pb) expect(s).toBe(before[p]); });
  await expect(page.locator("#puzBoard .zsel")).toBeHidden();
  // Das Teil liegt sichtbar auf dem neuen Platz
  await expect(page.locator(`#puzBoard .zp[data-p="${pa}"]`)).toHaveAttribute("data-slot", "1");
});

test("AK4: richtiges Teil rastet ein und bleibt liegen", async ({ page }) => {
  await startPuzzleDirect(page);
  await puzzleSlot(page, 0).click();
  await puzzlePiece(page, 0).click();                       // Teil 0 kommt auf Platz 0
  const piece0 = page.locator('#puzBoard .zp[data-p="0"]');
  await expect(piece0).toHaveClass(/ok/);
  await expect(piece0).toHaveAttribute("data-slot", "0");
  await expect(piece0).toHaveAttribute("aria-label", /sitzt richtig/);
  await expect(page.locator("#puzCount")).toHaveText("1 von 24 Teilen sitzen richtig");

  // Antippen des eingerasteten Teils: keine Markierung, nichts bewegt sich
  const before = await slots(page);
  await puzzlePiece(page, 0).click();
  await expect(page.locator("#puzBoard .zsel")).toBeHidden();
  await puzzleSlot(page, 5).click();                        // anderes Teil markieren ...
  await puzzlePiece(page, 0).click();                       // ... und das eingerastete antippen: kein Tausch
  expect(await slots(page)).toEqual(before);
  await expect(piece0).toHaveAttribute("data-slot", "0");
});

test("AK5: Vorschau zeigt das Foto, Hilfe setzt ein Teil richtig", async ({ page }) => {
  await startPuzzleDirect(page);
  const full = page.locator("#puzBoard .zfull");
  await expect(full).toHaveCSS("opacity", "0");
  await page.locator("#puzPreview").click();
  await expect(page.locator("#puzBoard")).toHaveClass(/prev/);
  await expect(page.locator("#puzPreview")).toHaveAttribute("aria-pressed", "true");
  await expect(full).toHaveCSS("opacity", "1");
  await page.locator("#puzPreview").click();               // Knopf nochmal: aus
  await expect(full).toHaveCSS("opacity", "0");
  await page.locator("#puzPreview").click();
  await page.locator("#puzBoard").click({ position: { x: 20, y: 20 } });   // Foto antippen: aus
  await expect(full).toHaveCSS("opacity", "0");
  await expect(page.locator("#puzPreview")).toHaveAttribute("aria-pressed", "false");

  const n0 = await right(page);
  await page.locator("#puzHelp").click();
  expect(await right(page)).toBeGreaterThan(n0);
  await expect(page.locator("#puzBoard .zp.ok").first()).toBeVisible();
  // Mit Hilfe allein lässt sich das ganze Puzzle lösen
  for (let i = 0; i < 24 && !(await page.locator("#finale").isVisible()); i++) await page.locator("#puzHelp").click();
  await expect(page.locator("#finale")).toBeVisible({ timeout: 8000 });
});

test("AK6: gelöst startet das Finale; danach nur noch das Finale per Knopf", async ({ page }) => {
  await openAt(page, DAY);
  await openLastDoorAndSolve(page);
  await expect(page.locator("#puz")).toBeHidden();
  await expect(page.locator("#puzCount")).toHaveText("Geschafft, Mama!");
  const secret = await page.evaluate(() => SECRET.replace(/\s+/g, ""));
  await expect.poll(async () => (await page.locator("#finSecret .ch").allTextContents()).join("")).toBe(secret);
  expect(await page.evaluate(() => flag("finale"))).toBe(true);
  await page.locator("#finClose").click();
  await expect(page.locator("#finale")).toBeHidden();
  await expect(page.locator("#replay")).toHaveText("Überraschung nochmal ansehen");
  await page.locator("#replay").click();
  await expect(page.locator("#finale")).toBeVisible();
  await expect(page.locator("#puz")).toBeHidden();
});

test("AK7: schließen oder neu laden verliert nichts, Finale erst nach gelöstem Spiel", async ({ page }) => {
  await openAt(page, DAY);
  await page.evaluate(() => { for (let n = 1; n <= 23; n++) opened.add(n); refresh(); });
  await openDoor(page, 24);
  await page.locator("#close").click();
  await expect(page.locator("#puz")).toBeVisible();
  await puzzleSlot(page, 0).click();                        // etwas angefangen
  await page.locator("#puzClose").click();
  await expect(page.locator("#puz")).toBeHidden();
  expect(await page.evaluate(() => document.querySelector(".wrap").inert)).toBe(false);
  expect(await page.evaluate(() => flag("finale"))).toBe(false);
  await expect(page.locator("#replay")).toHaveText("Puzzle zusammensetzen");

  await page.reload({ waitUntil: "domcontentloaded" });     // Türchen bleiben offen, Finale gilt nicht als gesehen
  await expect(page.locator("#finale")).toBeHidden();
  await expect(page.locator("#replay")).toBeVisible();
  await expect(page.locator("#replay")).toHaveText("Puzzle zusammensetzen");
  await page.locator("#replay").click();
  await expect(page.locator("#puz")).toBeVisible();
  await expect(page.locator("#finale")).toBeHidden();
  const s = await slots(page);
  expect(s.every((v, p) => v !== p)).toBe(true);            // neu gemischt, nichts übernommen
  await expect(page.locator("#puzCount")).toHaveText("0 von 24 Teilen sitzen richtig");
  await solvePuzzle(page);
  await expect(page.locator("#finale")).toBeVisible({ timeout: 8000 });
});

test("AK8: Handybreite ohne Querscrollen und JS-Fehler, Teile groß genug, auch ohne Foto", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/assets/puzzle.jpg", route => route.abort());   // Foto fehlt
  await page.setViewportSize({ width: 360, height: 640 });
  await startPuzzleDirect(page);
  await expect(page.locator("#puzBoard image.photo").first()).toHaveAttribute("href", /^data:image\/svg\+xml/);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const card = await page.locator("#puzCard").boundingBox();
  expect(card.x).toBeGreaterThanOrEqual(0);
  expect(card.x + card.width).toBeLessThanOrEqual(360);
  for (const p of [0, 7, 23]) {
    const b = await page.locator(`#puzBoard .zp[data-p="${p}"] .edge`).boundingBox();
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
  }
  await solvePuzzle(page);
  await expect(page.locator("#finale")).toBeVisible({ timeout: 8000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("AK9: Puzzle in Haus, Spiel und Finale ist 4:3, Foto ohne Beschnitt", async ({ page }) => {
  await openAt(page, DAY);
  const photo = await page.evaluate(() => new Promise(res => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res(null); i.src = "assets/puzzle.jpg"; }));
  expect(photo).toEqual([1200, 900]);
  await page.evaluate(() => { for (let n = 1; n <= 24; n++) opened.add(n); refresh(); startPuzzle(); });
  await expect(page.locator("#puz")).toBeVisible();
  const ratio = async sel => { const b = await page.locator(sel).boundingBox(); return b.width / b.height; };
  expect(await ratio("#puzBoard")).toBeCloseTo(4 / 3, 1);
  await expect(page.locator("#puzBoard svg")).toHaveAttribute("viewBox", "0 0 600 450");
  // 6 x 4 Teile füllen das Brett genau: rechte untere Ecke von Teil 23 ist die Ecke des Bretts
  const corner = await page.evaluate(() => { const b = document.querySelector("#puzBoard .zp[data-p='23'] .edge").getBBox(); return [Math.round(b.x + b.width), Math.round(b.y + b.height)]; });
  expect(corner).toEqual([600, 450]);
  await page.locator("#puzClose").click();
  expect(await ratio("#board")).toBeCloseTo(4 / 3, 1);
  await page.evaluate(() => finale());
  await expect(page.locator("#finale")).toBeVisible();
  expect(await ratio("#finBoard")).toBeCloseTo(4 / 3, 1);
});
