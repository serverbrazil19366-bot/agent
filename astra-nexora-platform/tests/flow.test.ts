import test from "node:test";
import assert from "node:assert/strict";
import { canMove, TRANSITIONS } from "../src/lib/project-flow";
import { registerSchema, projectSchema, slugify } from "../src/lib/validators";

test("only listed transitions are allowed", () => {
  assert.ok(canMove("SUBMITTED", "UNDER_REVIEW"));
  assert.ok(!canMove("SUBMITTED", "COMPLETED"));
  assert.ok(!canMove("COMPLETED", "IN_PROGRESS"));
  assert.deepEqual(TRANSITIONS.CANCELLED, []);
});
test("weak passwords are rejected", () => {
  assert.ok(!registerSchema.safeParse({ name: "A B", email: "a@b.com", password: "short" }).success);
  assert.ok(registerSchema.safeParse({ name: "A B", email: "a@b.com", password: "longenough123" }).success);
});
test("project requires consent and a valid category", () => {
  const base = { name: "Ann", email: "a@b.com", title: "Clinic site", category: "Web development", description: "x".repeat(40) };
  assert.ok(!projectSchema.safeParse(base).success);
  assert.ok(!projectSchema.safeParse({ ...base, consent: "on", category: "Nope" }).success);
});
test("slugify", () => assert.equal(slugify("Free Lancer!"), "free-lancer"));
