import { afterEach, describe, expect, it, vi } from "vitest";
import { createSessionToken, verifySessionToken } from "../src/session.js";

afterEach(() => {
  vi.useRealTimers();
});

describe("session tokens", () => {
  it("returns the user id for a genuine token", () => {
    expect(verifySessionToken(createSessionToken("user-1"))).toBe("user-1");
  });

  it("rejects a token whose user id was changed", () => {
    const [, signature] = createSessionToken("user-1").split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "admin", exp: Date.now() + 60_000 })).toString("base64url");

    expect(verifySessionToken(`${forged}.${signature}`)).toBeNull();
  });

  it("rejects an expired token", () => {
    vi.useFakeTimers();
    const token = createSessionToken("user-1");
    vi.advanceTimersByTime(8 * 24 * 60 * 60 * 1000);

    expect(verifySessionToken(token)).toBeNull();
  });

  it.each(["", "abc", "a.b.c", "."])("rejects malformed token %j", (token) => {
    expect(verifySessionToken(token)).toBeNull();
  });
});
