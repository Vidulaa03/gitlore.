import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchPublicGitHubRecap } from "@/services/api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchPublicGitHubRecap", () => {
  it("reports a timed-out lookup instead of leaving the UI waiting", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValue(new DOMException("The operation timed out", "TimeoutError"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchPublicGitHubRecap("octocat")).rejects.toThrow(
      "GitHub took too long to respond. Please try again."
    );
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("username=octocat"),
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
  });
});
