import { test } from "node:test";
import assert from "node:assert/strict";
import { locales, base } from "../lib/domain.ts";
import { lessons, lessonFor, lessonTitle } from "../lib/lessons.ts";

test("every class says every line in every language", () => {
  const bases = [...new Set(locales.map(base))];
  for (const lesson of lessons)
    for (const b of bases) {
      assert.ok(lesson.title[b], `${lesson.id} title ${b}`);
      assert.equal(lesson.items.filter((i) => i.ask).length, 3);
      for (const item of lesson.items) {
        assert.ok(item.say[b]?.trim(), `${lesson.id} say ${b}`);
        if (item.ask) assert.ok(item.ask[b]?.trim(), `${lesson.id} ask ${b}`);
      }
    }
});

test("a class is given in the learner's pair, words first, then a scene", () => {
  const found = lessonFor("coffee", "es-MX", "de-DE");
  assert.equal(found?.title, "Pedir un café");
  assert.deepEqual(found?.items[0], {
    text: "Kaffee",
    prompt: "café",
    ask: undefined,
    icon: "☕",
  });
  const scene = found?.items.filter((i) => i.ask) ?? [];
  assert.equal(scene.length, 3);
  assert.equal(scene[0].text, "Einen Kaffee, bitte.");
  assert.equal(lessonTitle("coffee", "en-US"), "Ordering a coffee");
});

test("eight classes, each with three words and three phrases", () => {
  assert.equal(lessons.length, 8);
  assert.equal(new Set(lessons.map((l) => l.id)).size, 8);
  for (const lesson of lessons) assert.equal(lesson.items.length, 6);
});

test("no class for an unknown id or for one's own language", () => {
  assert.equal(lessonFor("nope", "es-MX", "de-DE"), null);
  assert.equal(lessonFor("coffee", "es-MX", "es-MX"), null);
});
