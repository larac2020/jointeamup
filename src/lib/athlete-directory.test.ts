import { test } from "node:test";
import assert from "node:assert/strict";
import { ANY_DIVISION, DIRECTORY_LEVELS, STRENGTHS, AVAILABLE_FOR_MAX, athleteCount, divisionOptions, matchesDivision, normalizeStrengths, pinOwnAthlete, profileDivisionGroups } from "./athlete-directory";

test("HYROX offers Open and Pro divisions", () => assert.deepEqual(divisionOptions("HYROX Doubles").options, ["Open", "Pro"]));
test("Turf Games offers Everyday, Intermediate and Elite", () => assert.deepEqual(divisionOptions("Turf Games").options, ["Everyday", "Intermediate", "Elite"]));
test("general level has the four choices for every competition", () => assert.deepEqual(DIRECTORY_LEVELS, ["Beginner", "Intermediate", "Advanced", "Elite"]));
test("CrossFit has Scaled and RX divisions", () => assert.deepEqual(divisionOptions("CrossFit").options, ["Scaled", "RX"]));
test("profile divisions only include selected competitions", () => {
  assert.deepEqual(profileDivisionGroups(["Running"]), []);
  assert.deepEqual(profileDivisionGroups(["HYROX Doubles", "CrossFit"]).map((g) => g.options), [["Open", "Pro"], ["Scaled", "RX"]]);
});
test("open to any division matches every specific division", () => {
  for (const d of ["Everyday", "Intermediate", "Elite", "Open", "Pro", "Scaled", "RX"]) assert.equal(matchesDivision([ANY_DIVISION], d), true);
  assert.equal(matchesDivision(["Open"], "RX"), false);
});
test("strength migration preserves existing strengths", () => assert.deepEqual(normalizeStrengths(["Running", "Engine", "Strength"]), ["Running", "Engine / endurance", "Strength"]));
test("expanded strengths include all requested options", () => assert.deepEqual(STRENGTHS, ["Running", "Swimming", "Rowing", "SkiErg", "Bike / Assault bike", "Strength", "Weightlifting (Olympic lifts)", "Gymnastics", "Sled work", "Engine / endurance", "Wall balls & burpees"]));
test("team notes are limited to 80 characters", () => assert.equal(AVAILABLE_FOR_MAX, 80));
test("own visible card is pinned without duplication", () => {
  assert.deepEqual(pinOwnAthlete([{ id: "other" }, { id: "me" }], { id: "me" }), [{ id: "me" }, { id: "other" }]);
  assert.deepEqual(pinOwnAthlete([{ id: "other" }], null), [{ id: "other" }]);
});
