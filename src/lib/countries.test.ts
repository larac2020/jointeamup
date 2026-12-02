import { test } from "node:test";
import assert from "node:assert/strict";
import { COUNTRIES, countryName, formatLocation, isCountryCode } from "./countries";

test("UK is first, ISO GB is stored, and the remainder is alphabetical", () => {
  assert.equal(COUNTRIES[0].value, "GB");
  const rest = COUNTRIES.slice(1).map(c => c.label);
  assert.deepEqual(rest, [...rest].sort());
  assert.equal(isCountryCode("UK"), false);
  assert.equal(countryName("GB"), "United Kingdom");
});
test("displays structured city and country without losing legacy-only locations", () => {
  assert.equal(formatLocation({ city: "London", country_code: "GB" }), "London, United Kingdom");
  assert.equal(formatLocation({ city: "Berlin", country_code: "DE" }), "Berlin, Germany");
  assert.equal(formatLocation({ lives_in: "Unparsed location" }), "Unparsed location");
});