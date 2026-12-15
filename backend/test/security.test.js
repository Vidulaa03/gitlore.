import test from "node:test";
import assert from "node:assert/strict";
import {
  decryptAccessToken,
  encryptAccessToken,
  issueSessionToken,
  verifySessionToken,
} from "../src/security.js";

test("round-trips encrypted GitHub tokens", () => {
  const encrypted = encryptAccessToken("test-github-token");
  assert.notEqual(encrypted, "test-github-token");
  assert.equal(decryptAccessToken(encrypted), "test-github-token");
});

test("verifies signed sessions and rejects modified tokens", () => {
  const token = issueSessionToken(42, 60);
  assert.equal(verifySessionToken(token), 42);
  assert.equal(verifySessionToken(`${token}x`), null);
  assert.equal(verifySessionToken("not-a-session"), null);
});
