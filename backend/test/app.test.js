import test from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_PATH = ":memory:";
const { default: app } = await import("../src/app.js");
const { database, initializeDatabase } = await import("../src/db.js");
const { issueSessionToken } = await import("../src/security.js");

test("keeps the existing backend API response and auth contract", async (t) => {
  initializeDatabase();
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    database.end();
  });
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const health = await fetch(`${baseUrl}/api/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "UP" });

  const authStatus = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(authStatus.status, 200);
  assert.deepEqual(await authStatus.json(), {
    authenticated: false,
    username: null,
    avatarUrl: null,
    includePrivateRepos: false,
    backendReachable: true,
    oauthConfigured: false,
  });

  const user = database.query("INSERT INTO users DEFAULT VALUES RETURNING id");
  database.query(
    `INSERT INTO github_accounts
       (user_id, github_user_id, username, include_private_repos, encrypted_access_token)
     VALUES ($1, $2, $3, $4, $5)`,
    [user.rows[0].id, 123, "octocat", true, "encrypted"],
  );
  const authenticatedStatus = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: `gitlore_session=${issueSessionToken(user.rows[0].id)}` },
  });
  assert.deepEqual(await authenticatedStatus.json(), {
    authenticated: true,
    username: "octocat",
    avatarUrl: null,
    includePrivateRepos: true,
    backendReachable: true,
    oauthConfigured: false,
  });

  const protectedAccount = await fetch(`${baseUrl}/api/account`, { method: "DELETE" });
  assert.equal(protectedAccount.status, 401);
  assert.deepEqual(await protectedAccount.json(), {
    code: "unauthorized",
    message: "Sign in with GitHub first.",
  });
});
