import test from "node:test";
import assert from "node:assert/strict";
import { parseDiff, generateCommitMessage, formatCommitMessage } from "../dist/index.js";

const newFeatureDiff = [
  "diff --git a/src/auth/login.ts b/src/auth/login.ts",
  "new file mode 100644",
  "--- /dev/null",
  "+++ b/src/auth/login.ts",
  "@@ -0,0 +1,3 @@",
  "+export function login() {",
  "+  return true;",
  "+}",
  "",
].join("\n");

const docsDiff = [
  "diff --git a/README.md b/README.md",
  "--- a/README.md",
  "+++ b/README.md",
  "@@ -1 +1 @@",
  "-old text",
  "+new text",
  "",
].join("\n");

const testDiff = [
  "diff --git a/src/foo.test.ts b/src/foo.test.ts",
  "--- a/src/foo.test.ts",
  "+++ b/src/foo.test.ts",
  "@@ -1 +1 @@",
  "-old",
  "+new",
  "",
].join("\n");

test("parseDiff conta arquivos e linhas", () => {
  const stats = parseDiff(newFeatureDiff);
  assert.deepEqual(stats.files, ["src/auth/login.ts"]);
  assert.deepEqual(stats.newFiles, ["src/auth/login.ts"]);
  assert.equal(stats.added, 3);
  assert.equal(stats.removed, 0);
});

test("feature nova => feat com escopo auth", () => {
  const s = generateCommitMessage(newFeatureDiff);
  assert.equal(s.type, "feat");
  assert.equal(s.scope, "auth");
  assert.match(s.subject, /add login\.ts/);
  const msg = formatCommitMessage(s);
  assert.match(msg, /^feat\(auth\): add login\.ts/);
});

test("docs => type docs", () => {
  const s = generateCommitMessage(docsDiff);
  assert.equal(s.type, "docs");
  assert.equal(s.scope, undefined);
  assert.match(formatCommitMessage(s), /^docs: /);
});

test("testes => type test", () => {
  const s = generateCommitMessage(testDiff);
  assert.equal(s.type, "test");
});

test("diff vazio não quebra", () => {
  const s = generateCommitMessage("");
  assert.equal(s.files.length, 0);
  assert.equal(s.type, "chore");
});
