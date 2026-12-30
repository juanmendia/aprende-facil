import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeNewAccessUntil,
  formatAccessDate,
  isPreviasSeasonActive,
  resolveAccessWindow,
  standardAccessUntil,
} from "./access-validity.ts";

const SEASON = "2027-02-28";
const SEASON_END_ISO = "2027-03-01T02:59:59.000Z"; // 28/2/2027 23:59:59 ART (UTC-3)

describe("previas access window", () => {
  it("with a current PREVIAS_ACCESS_UNTIL, a January purchase expires on 28/2/2027 23:59:59 ART", () => {
    const now = new Date("2027-01-15T15:00:00.000Z");
    const until = computeNewAccessUntil(now, SEASON);
    assert.equal(until.toISOString(), SEASON_END_ISO);
    assert.equal(formatAccessDate(until), "28/2/2027");
    assert.equal(isPreviasSeasonActive(now, SEASON), true);
    const window = resolveAccessWindow({ now, envValue: SEASON });
    assert.equal(window.previasSeason, true);
    assert.equal(window.accessLabel, "Acceso hasta el 28/2/2027");
    assert.equal(window.validUntil, SEASON_END_ISO);
  });

  it("without the variable, keeps the current 15-day window", () => {
    const now = new Date("2027-01-15T15:00:00.000Z");
    const until = computeNewAccessUntil(now, undefined);
    assert.equal(until.toISOString(), standardAccessUntil(now).toISOString());
    assert.equal(until.getTime() - now.getTime(), 15 * 24 * 60 * 60 * 1000);
    assert.equal(isPreviasSeasonActive(now, undefined), false);
    assert.equal(isPreviasSeasonActive(now, ""), false);
    assert.equal(isPreviasSeasonActive(now, "   "), false);
    const window = resolveAccessWindow({ now, envValue: "" });
    assert.equal(window.previasSeason, false);
    assert.equal(window.accessLabel, "Vigencia fija: 15 días corridos por materia.");
  });

  it("when the configured date has already passed, keeps the 15-day window", () => {
    const now = new Date("2027-03-01T03:00:00.000Z"); // 1/3/2027 00:00:00 ART
    const until = computeNewAccessUntil(now, SEASON);
    assert.equal(until.toISOString(), standardAccessUntil(now).toISOString());
    assert.equal(isPreviasSeasonActive(now, SEASON), false);
    const window = resolveAccessWindow({ now, envValue: SEASON });
    assert.equal(window.previasSeason, false);
    assert.equal(window.validUntil, standardAccessUntil(now).toISOString());
  });

  it("when purchase + 15 days is later than the season date, uses the longer window", () => {
    const now = new Date("2027-02-20T15:00:00.000Z");
    const standard = standardAccessUntil(now);
    const until = computeNewAccessUntil(now, SEASON);
    assert.ok(standard.getTime() > new Date(SEASON_END_ISO).getTime());
    assert.equal(until.toISOString(), standard.toISOString());
    const window = resolveAccessWindow({ now, envValue: SEASON });
    assert.equal(window.previasSeason, true);
    assert.equal(window.validUntil, standard.toISOString());
    assert.equal(window.accessLabel, `Acceso hasta el ${formatAccessDate(standard)}`);
  });

  it("does not stack days when the subject already has a valid window", () => {
    const now = new Date("2027-01-20T12:00:00.000Z");
    const existing = "2027-03-01T02:59:59.000Z";
    const window = resolveAccessWindow({ now, existingValidUntil: existing, envValue: SEASON });
    assert.equal(window.keptExisting, true);
    assert.equal(window.validUntil, existing);
    assert.equal(window.accessLabel, "Acceso hasta el 28/2/2027");
  });
});
