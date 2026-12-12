import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import assert from "node:assert/strict";

const root = new URL("../", import.meta.url);
const categories = ["memories","friendship","friendship-break","love","heartbreak","life","motivation","devotional","attitude","self-respect","family","loneliness","indirect-quotes"];
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
assert.match(html, /advanced\.js/, "advanced module must be loaded");
assert.match(html, /emotion-lab\.js/, "emotion and language lab must be loaded");
for (const id of ["emotionInput","voiceStart","lessonReveal","dialectSelect","quoteBookExport","labDailyShare"]) assert.match(html, new RegExp(`id="${id}"`), `missing feature control: ${id}`);
for (const file of ["app.js","advanced.js","emotion-lab.js","styles.css","sw.js","manifest.webmanifest"]) {
  await readFile(new URL("../" + file, import.meta.url), "utf8");
}
let total = 0;
for (const category of categories) {
  const quotes = JSON.parse(await readFile(new URL("../quotes/" + category + ".json", import.meta.url), "utf8"));
  assert.ok(Array.isArray(quotes), category + " must contain an array");
  const ids = new Set();
  for (const quote of quotes) {
    assert.ok(quote.id && quote.telugu && quote.english, category + " quote is missing required fields");
    assert.equal(quote.category, category, category + " quote category mismatch");
    assert.ok(!ids.has(quote.id), category + " contains duplicate quote id " + quote.id);
    ids.add(quote.id);
    total++;
  }
}
console.log("Validated " + categories.length + " categories and " + total + " quotes.");
