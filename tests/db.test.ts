import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const originalData = process.env.STUDYVERSE_DATA_DIR;
const originalDb = process.env.STUDYVERSE_DB;
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "studyverse-test-"));
const originalCwd = process.cwd();
process.chdir("/proc");
process.env.STUDYVERSE_DATA_DIR = "/proc/studyverse-read-only";
process.env.STUDYVERSE_DB = path.join(temp, "db", "test.sqlite");
const db = await import("../lib/db.ts");

test("database initializes lazily and falls back to tmpdir for unwritable configured directory", () => {
  assert.equal((globalThis as typeof globalThis & { __svDb?: unknown }).__svDb, undefined);
  assert.equal(db.getDataDir(), path.join(os.tmpdir(), "studyverse-data"));
});

test("one, all, and run provide CRUD through the lazy database", () => {
  db.run("CREATE TABLE IF NOT EXISTS test_rows (id TEXT PRIMARY KEY, value TEXT NOT NULL)");
  db.run("INSERT INTO test_rows (id, value) VALUES (?, ?)", "one", "first");
  db.run("INSERT INTO test_rows (id, value) VALUES (?, ?)", "two", "second");
  assert.equal(db.one<{ value: string }>("SELECT value FROM test_rows WHERE id = ?", "one")?.value, "first");
  assert.deepEqual(db.all<{ value: string }>("SELECT value FROM test_rows ORDER BY id").map((row) => row.value), ["first", "second"]);
  db.run("DELETE FROM test_rows WHERE id = ?", "one");
  assert.equal(db.one("SELECT id FROM test_rows WHERE id = ?", "one"), undefined);
});

test.after(() => {
  if (originalData === undefined) delete process.env.STUDYVERSE_DATA_DIR; else process.env.STUDYVERSE_DATA_DIR = originalData;
  if (originalDb === undefined) delete process.env.STUDYVERSE_DB; else process.env.STUDYVERSE_DB = originalDb;
  process.chdir(originalCwd);
  fs.rmSync(temp, { recursive: true, force: true });
});
