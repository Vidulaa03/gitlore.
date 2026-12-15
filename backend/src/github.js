import { ApiError } from "./errors.js";

const GITHUB_API_BASE = process.env.GITHUB_API_BASE_URL || "https://api.github.com";
const GITHUB_GRAPHQL_URL =
  process.env.GITHUB_GRAPHQL_URL || "https://api.github.com/graphql";

async function fetchWithTimeout(url, options, timeoutMs) {
  try {
    return await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (error?.name === "TimeoutError" || error?.name === "AbortError") {
      throw new ApiError(
        "github_timeout",
        "GitHub took too long to respond. Please try again.",
        504,
      );
    }
    throw new ApiError(
      "github_unavailable",
      "Could not reach GitHub. Check your connection and try again.",
      502,
    );
  }
}

export function isOAuthConfigured() {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  return Boolean(
    clientId &&
      clientSecret &&
      !clientId.startsWith("your_") &&
      !clientSecret.startsWith("your_"),
  );
}

export function buildGitHubAuthorizeUrl(state, includePrivateRepos) {
  if (!isOAuthConfigured()) {
    throw new ApiError(
      "oauth_unconfigured",
      "GitHub OAuth credentials are not configured on the server.",
      503,
    );
  }
  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", process.env.GITHUB_CLIENT_ID);
  url.searchParams.set(
    "redirect_uri",
    process.env.GITHUB_REDIRECT_URI ||
      "http://localhost:8080/api/auth/github/callback",
  );
  url.searchParams.set("scope", includePrivateRepos ? "read:user repo" : "read:user");
  url.searchParams.set("state", state);
  return url.toString();
}

async function parseResponse(response) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    throw new ApiError("github_api_error", "GitHub returned an unreadable response.", 502);
  }
}

export async function exchangeOAuthCode(code) {
  const body = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID || "",
    client_secret: process.env.GITHUB_CLIENT_SECRET || "",
    code,
    redirect_uri:
      process.env.GITHUB_REDIRECT_URI ||
      "http://localhost:8080/api/auth/github/callback",
  });
  const response = await fetchWithTimeout("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  }, 15_000);
  const result = await parseResponse(response);
  if (!response.ok || !result?.access_token) {
    const error = result?.error || "oauth_exchange_failed";
    throw new ApiError(
      error,
      `GitHub OAuth token exchange failed: ${error}`,
      502,
    );
  }
  return { accessToken: result.access_token, scope: result.scope || "read:user" };
}

async function githubRequest(url, accessToken, options = {}) {
  const response = await fetchWithTimeout(url, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${accessToken}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...options.headers,
    },
  }, 15_000);
  if (!response.ok) {
    if (response.status === 401) {
      throw new ApiError(
        "token_expired",
        "GitHub OAuth token expired or revoked.",
        401,
      );
    }
    if (response.status === 403 || response.status === 429) {
      throw new ApiError(
        "rate_limited",
        "GitHub API rate limit exceeded. Try again shortly.",
        429,
      );
    }
    throw new ApiError(
      "github_api_error",
      `GitHub API request failed (${response.status}).`,
      502,
    );
  }
  return parseResponse(response);
}

export function fetchViewerProfile(accessToken) {
  return githubRequest(`${GITHUB_API_BASE.replace(/\/$/, "")}/user`, accessToken);
}

const RECAP_QUERY = `
  query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      createdAt
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
        commitContributionsByRepository(maxRepositories: 50) {
          repository {
            name
            nameWithOwner
            description
            isPrivate
            stargazerCount
            url
            primaryLanguage { name color }
          }
          contributions { totalCount }
        }
      }
      repositories(first: 50, ownerAffiliations: [OWNER, COLLABORATOR], orderBy: {field: PUSHED_AT, direction: DESC}) {
        nodes {
          name
          isPrivate
          languages(first: 8, orderBy: {field: SIZE, direction: DESC}) {
            edges {
              size
              node { name color }
            }
          }
        }
      }
    }
  }
`;

export async function fetchYearContributions(accessToken, username, year) {
  const response = await fetchWithTimeout(GITHUB_GRAPHQL_URL, {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: JSON.stringify({
      query: RECAP_QUERY,
      variables: {
        login: username,
        from: `${year}-01-01T00:00:00Z`,
        to: `${year}-12-31T23:59:59Z`,
      },
    }),
  }, 20_000);
  if (!response.ok) {
    if (response.status === 401) {
      throw new ApiError("token_expired", "GitHub OAuth token expired or revoked.", 401);
    }
    if (response.status === 403 || response.status === 429) {
      throw new ApiError(
        "rate_limited",
        "GitHub API rate limit exceeded. Try again shortly.",
        429,
      );
    }
    throw new ApiError(
      "github_api_error",
      `GitHub API request failed (${response.status}).`,
      502,
    );
  }
  const result = await parseResponse(response);
  if (result?.errors?.length) {
    throw new ApiError("github_graphql_error", JSON.stringify(result.errors), 502);
  }
  if (!result?.data?.user) {
    throw new ApiError("github_empty", "Unable to read GitHub user data.", 502);
  }
  return result.data.user;
}
