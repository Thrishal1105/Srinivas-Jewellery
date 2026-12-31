import test from "node:test";
import assert from "node:assert/strict";
import { related, kind, currentRates, mapAllowed, assets } from "../model.ts";
import seed from "../seed.json" with { type: "json" };
test("related designs prioritize type, then category, then material without duplicates", () => {
  const item = seed.products[0];
  assert.equal(kind(item), "Pendants");
  const sample = [
    { ...item, id: "a", kind: "Other", m: "Gold", c: "Wrist" },
    { ...item, id: "b", m: "Silver", kind: "Other" },
    { ...item, id: "c", c: "Ears", m: "Silver" },
  ];
  assert.deepEqual(
    related([item, ...sample, ...sample], item).map((x) => x.id),
    ["c", "b", "a"],
  );
  for (const x of seed.products) {
    const r = related(seed.products, x);
    assert(!r.includes(x) && r.length <= 4 && r.length > 0);
  }
});
test("existing seeded shop needs no new columns", () => {
  assert.deepEqual(assets(seed), []);
  assert.deepEqual(currentRates(seed), ["", "", ""]);
  const d = {
    ...seed,
    rates: ["1", "2", "3"],
    updated: "2025-06-01T18:29:00Z",
  };
  assert.deepEqual(currentRates(d, new Date("2025-06-01T18:29:59Z")), d.rates);
  assert.deepEqual(currentRates(d, new Date("2025-06-01T18:30:00Z")), [
    "",
    "",
    "",
  ]);
});
test("directions allow only HTTPS map links", () => {
  for (const s of [
    "https://www.google.com/maps/search/?q=Test",
    "https://maps.app.goo.gl/example",
    "",
  ])
    assert(mapAllowed(s));
  for (const s of [
    "http://maps.google.com",
    "https://maps.google.com.example.org",
    "javascript:alert(1)",
    "invalid",
  ])
    assert(!mapAllowed(s));
});
