import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeNewAccessUntil,
  formatAccessDate,
  resolveAccessWindow,
  standardAccessUntil,
  VALIDITY_DAYS,
} from "./access-validity.ts";
import { VALIDITY_DAYS as PRICING_VALIDITY_DAYS } from "./pricing.ts";

describe("vigencia de nuevas compras", () => {
  it("cada compra dura 14 días desde la acreditación", () => {
    const now = new Date("2027-01-15T15:00:00.000Z");
    assert.equal(VALIDITY_DAYS, 14);
    assert.equal(PRICING_VALIDITY_DAYS, 14);
    assert.equal(computeNewAccessUntil(now).toISOString(), "2027-01-29T15:00:00.000Z");
    assert.equal(standardAccessUntil(now).toISOString(), "2027-01-29T15:00:00.000Z");
    assert.equal(formatAccessDate(computeNewAccessUntil(now)), "29/1/2027");
  });

  it("ignora la antigua fecha de temporada", () => {
    const previous = process.env.PREVIAS_ACCESS_UNTIL;
    try {
      process.env.PREVIAS_ACCESS_UNTIL = "2027-02-28";
      const now = new Date("2027-01-15T15:00:00.000Z");
      const window = resolveAccessWindow({ now });
      assert.equal(window.validUntil, "2027-01-29T15:00:00.000Z");
      assert.equal(window.keptExisting, false);
      assert.equal(window.accessLabel, "Vigencia: 14 días corridos desde que se acredita el pago de cada compra.");
    } finally {
      if (previous === undefined) delete process.env.PREVIAS_ACCESS_UNTIL;
      else process.env.PREVIAS_ACCESS_UNTIL = previous;
    }
  });
});
