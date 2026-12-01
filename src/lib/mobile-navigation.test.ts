import { test } from "node:test";
import assert from "node:assert/strict";
import { isSearchPage, showMobileNavigation } from "./mobile-navigation";

test("mobile navigation is hidden on login, onboarding and password reset", () => {
  for (const path of ["/login", "/onboarding", "/reset-password"]) {
    assert.equal(showMobileNavigation(path), false);
    assert.equal(showMobileNavigation(`${path}/`), false);
  }
  assert.equal(showMobileNavigation("/feed"), true);
  assert.equal(showMobileNavigation("/messages"), true);
});

test("both search tabs activate Search", () => {
  assert.equal(isSearchPage("/feed"), true);
  assert.equal(isSearchPage("/athletes"), true);
  assert.equal(isSearchPage("/listings/new"), false);
});
test("home page shows mobile navigation only when signed in", () => {
  assert.equal(showMobileNavigation("/", false), false);
  assert.equal(showMobileNavigation("/", true), true);
  assert.equal(showMobileNavigation("/feed", false), true);
});
