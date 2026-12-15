import test from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_PATH = ":memory:";
const { database, initializeDatabase } = await import("../src/db.js");

test("initializes the SQLite schema and cascades user deletion", (t) => {
  t.after(() => database.end());
  initializeDatabase();

  const user = database.query("INSERT INTO users DEFAULT VALUES RETURNING id");
  database.query(
    `INSERT INTO github_accounts
       (user_id, github_user_id, username, encrypted_access_token)
     VALUES ($1, $2, $3, $4)`,
    [user.rows[0].id, 123, "octocat", "encrypted"],
  );
  assert.equal(
    database.query("SELECT COUNT(*) AS count FROM github_accounts").rows[0].count,
    1,
  );
  assert.equal(database.query("SELECT $1 AS enabled", [true]).rows[0].enabled, 1);

  database.query("DELETE FROM users WHERE id = $1", [user.rows[0].id]);
  assert.equal(
    database.query("SELECT COUNT(*) AS count FROM github_accounts").rows[0].count,
    0,
  );
});
