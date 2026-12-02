import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { defaultWeek, formatWeek, parseWeek } from "./availability";

describe("availability", () => {
  it("round-trips selected weekdays and times", () => {
    const w = defaultWeek();
    w[0] = { on: true, from: 480, to: 960 };
    w[4] = { on: true, from: 780, to: 1020 };
    assert.equal(formatWeek(w), "Mån 08:00–16:00, Fre 13:00–17:00");
    assert.deepEqual(parseWeek(formatWeek(w)), w);
  });
  it("treats free-text legacy values as no days selected", () => {
    assert.equal(parseWeek("Mån–ons hela dagar").every((d) => !d.on), true);
  });
});
