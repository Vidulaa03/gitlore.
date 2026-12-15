import express from "express";
import { randomUUID } from "node:crypto";
import { database } from "./db.js";
import { ApiError } from "./errors.js";
import {
  buildGitHubAuthorizeUrl,
  exchangeOAuthCode,
  fetchViewerProfile,
  fetchYearContributions,
  isOAuthConfigured,
} from "./github.js";
import { generateAnnualRecap } from "./recap.js";
import {
  decryptAccessToken,
  encryptAccessToken,
  issueSessionToken,
  OAUTH_STATE_COOKIE_NAME,
  parseCookies,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  setCookie,
  verifySessionToken,
} from "./security.js";

const app = express();
const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:3000";

app.disable("x-powered-by");
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin === frontendOrigin) {
    res.setHeader("Access-Control-Allow-Origin", frontendOrigin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: "1mb" }));

function getSessionUserId(req) {
  return verifySessionToken(parseCookies(req.headers.cookie)[SESSION_COOKIE_NAME]);
}

function requireSession(req) {
  const userId = getSessionUserId(req);
  if (!userId) {
    throw new ApiError("unauthorized", "Sign in with GitHub first.", 401);
  }
  return userId;
}

function redirectToConnect(res, error) {
  res.redirect(302, `${frontendOrigin}/connect?error=${encodeURIComponent(error)}`);
}

app.get(["/api/health", "/actuator/health"], (_req, res) => {
  res.json({ status: "UP" });
});

app.get("/api/auth/me", async (req, res) => {
  const oauthConfigured = isOAuthConfigured();
  const userId = getSessionUserId(req);
  if (!userId) {
    return res.json({
      authenticated: false,
      username: null,
      avatarUrl: null,
      includePrivateRepos: false,
      backendReachable: true,
      oauthConfigured,
    });
  }

  const result = database.query(
    `SELECT username, avatar_url, include_private_repos
     FROM github_accounts WHERE user_id = $1`,
    [userId],
  );
  const account = result.rows[0];
  if (!account) {
    return res.json({
      authenticated: false,
      username: null,
      avatarUrl: null,
      includePrivateRepos: false,
      backendReachable: true,
      oauthConfigured,
    });
  }
  return res.json({
    authenticated: true,
    username: account.username,
    avatarUrl: account.avatar_url,
    includePrivateRepos: Boolean(account.include_private_repos),
    backendReachable: true,
    oauthConfigured,
  });
});

app.get("/api/auth/github/login", (req, res, next) => {
  try {
    const includePrivate = req.query.scope === "private";
    if (!isOAuthConfigured()) {
      return redirectToConnect(res, "oauth_unconfigured");
    }
    const state = `${randomUUID()}:${includePrivate ? "private" : "public"}`;
    setCookie(res, OAUTH_STATE_COOKIE_NAME, state, { maxAge: 600 });
    return res.redirect(302, buildGitHubAuthorizeUrl(state, includePrivate));
  } catch (error) {
    next(error);
  }
});

app.get("/api/auth/github/callback", async (req, res, next) => {
  try {
    const { code, state, error } = req.query;
    if (error) {
      setCookie(res, OAUTH_STATE_COOKIE_NAME, "", { maxAge: 0 });
      return redirectToConnect(res, error === "access_denied" ? "access_denied" : "oauth_failed");
    }

    const cookieState = parseCookies(req.headers.cookie)[OAUTH_STATE_COOKIE_NAME];
    if (
      typeof code !== "string" ||
      typeof state !== "string" ||
      !cookieState ||
      cookieState !== state
    ) {
      setCookie(res, OAUTH_STATE_COOKIE_NAME, "", { maxAge: 0 });
      return redirectToConnect(res, "access_denied");
    }

    const includePrivate = state.endsWith(":private");
    const tokenResult = await exchangeOAuthCode(code);
    const viewer = await fetchViewerProfile(tokenResult.accessToken);
    if (!viewer?.id || !viewer?.login) {
      throw new ApiError("github_empty", "Unable to read GitHub user data.", 502);
    }

    const client = await database.connect();
    let userId;
    let transactionStarted = false;
    try {
      client.query("BEGIN IMMEDIATE");
      transactionStarted = true;
      const existing = client.query(
        "SELECT id, user_id FROM github_accounts WHERE github_user_id = $1",
        [viewer.id],
      );
      if (existing.rows[0]) {
        userId = existing.rows[0].user_id;
        client.query(
          `UPDATE github_accounts
           SET username = $1, display_name = $2, avatar_url = $3,
               include_private_repos = $4, encrypted_access_token = $5,
               token_scope = $6, connected_at = CURRENT_TIMESTAMP
           WHERE id = $7`,
          [
            viewer.login,
            viewer.name || viewer.login,
            viewer.avatar_url || null,
            includePrivate,
            encryptAccessToken(tokenResult.accessToken),
            tokenResult.scope,
            existing.rows[0].id,
          ],
        );
      } else {
        const user = client.query("INSERT INTO users DEFAULT VALUES RETURNING id");
        userId = user.rows[0].id;
        client.query(
          `INSERT INTO github_accounts
             (user_id, github_user_id, username, display_name, avatar_url,
              include_private_repos, encrypted_access_token, token_scope)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            userId,
            viewer.id,
            viewer.login,
            viewer.name || viewer.login,
            viewer.avatar_url || null,
            includePrivate,
            encryptAccessToken(tokenResult.accessToken),
            tokenResult.scope,
          ],
        );
      }
      client.query("COMMIT");
      transactionStarted = false;
    } catch (error) {
      if (transactionStarted) client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    setCookie(res, OAUTH_STATE_COOKIE_NAME, "", { maxAge: 0 });
    setCookie(res, SESSION_COOKIE_NAME, issueSessionToken(userId), {
      maxAge: SESSION_TTL_SECONDS,
    });
    return res.redirect(302, `${frontendOrigin}/connect?connected=1`);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/account", async (req, res) => {
  const userId = requireSession(req);
  database.query("DELETE FROM users WHERE id = $1", [userId]);
  setCookie(res, SESSION_COOKIE_NAME, "", { maxAge: 0 });
  return res.json({ status: "deleted" });
});

app.get("/api/recap/:year", async (req, res) => {
  const userId = requireSession(req);
  const year = Number(req.params.year);
  if (!Number.isInteger(year)) {
    throw new ApiError("invalid_year", "Recap year must be an integer.", 400);
  }
  const result = database.query(
    "SELECT payload_json FROM annual_recaps WHERE user_id = $1 AND recap_year = $2",
    [userId, year],
  );
  if (!result.rows[0]) {
    throw new ApiError("recap_not_found", `Recap not generated yet for ${year}`, 404);
  }
  return res.json(JSON.parse(result.rows[0].payload_json));
});

app.post("/api/recap/:year/generate", async (req, res) => {
  const userId = requireSession(req);
  const year = Number(req.params.year);
  if (!Number.isInteger(year) || year < 2008 || year > 2030) {
    throw new ApiError("invalid_year", "Recap year out of valid GitHub range.", 400);
  }

  const accountResult = database.query(
    `SELECT id, username, display_name, avatar_url, include_private_repos,
            encrypted_access_token
     FROM github_accounts WHERE user_id = $1`,
    [userId],
  );
  const account = accountResult.rows[0];
  if (!account) {
    throw new ApiError("not_connected", "No GitHub account linked.", 401);
  }

  const token = decryptAccessToken(account.encrypted_access_token);
  const githubUser = await fetchYearContributions(token, account.username, year);
  const recap = generateAnnualRecap({
    user: githubUser,
    account: {
      ...account,
      include_private_repos: Boolean(account.include_private_repos),
    },
    year,
  });
  database.query(
    `INSERT INTO annual_recaps (user_id, recap_year, payload_json, generated_at)
     VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
     ON CONFLICT (user_id, recap_year)
     DO UPDATE SET payload_json = excluded.payload_json, generated_at = CURRENT_TIMESTAMP`,
    [userId, year, JSON.stringify(recap)],
  );
  return res.json(recap);
});

app.use((req, res) => {
  res.status(404).json({
    code: "not_found",
    message: `Route ${req.method} ${req.path} was not found.`,
  });
});

app.use((error, _req, res, _next) => {
  if (error instanceof ApiError) {
    return res.status(error.status).json({ code: error.code, message: error.message });
  }
  if (error?.type === "entity.parse.failed") {
    return res.status(400).json({ code: "invalid_json", message: "Request body must be valid JSON." });
  }
  console.error("Backend request failed:", error);
  return res.status(500).json({
    code: "internal_error",
    message: "The backend could not complete the request.",
  });
});

export default app;
