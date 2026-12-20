import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { APP_VERSION } from "../../frontend/src/version.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("the version number is the same in the page, the app and the server", () => {
  const html = read("../../frontend/index.html").match(/name="app-version" content="(\d+)"/)?.[1];
  const server = read("../../backend/app/main.py").match(/APP_VERSION = "(\d+)"/)?.[1];
  assert.equal(html, APP_VERSION, "frontend/index.html");
  assert.equal(server, APP_VERSION, "backend/app/main.py");
});
