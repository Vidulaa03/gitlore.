export function normalizeGitHubUsername(input: string): string {
  let cleaned = input.trim();
  cleaned = cleaned.replace(/^https?:\/\/(?:www\.)?github\.com\//i, "");
  cleaned = cleaned.replace(/^(?:www\.)?github\.com\//i, "");
  if (cleaned.includes("/")) {
    cleaned = cleaned.split("/")[0];
  }
  cleaned = cleaned.split("?")[0].split("#")[0].replace(/^@/, "").trim();
  return cleaned;
}

export function isValidGitHubUsername(username: string): boolean {
  return /^[a-zA-Z0-9][a-zA-Z0-9-_]{0,38}$/.test(username);
}
