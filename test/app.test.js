const assert = require("node:assert/strict");
const test = require("node:test");
const app = require("../src/app");

test("admin authentication routes are not exposed", () => {
  const hasAdminRouter = app._router.stack.some((layer) => (
    layer.name === "router" && String(layer.regexp).includes("admin")
  ));

  assert.equal(hasAdminRouter, false);
});
