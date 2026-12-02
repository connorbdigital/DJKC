import { describe, expect, it } from "vitest";
import { createSharedLimiter, type CommandStore } from "../src/rateLimit.ts";

/** A tiny Redis that speaks the four commands the limiter uses, and fails on cue. */
function fakeStore() {
  const values = new Map<string, { count: number; expiresAt: number | null }>();
  let clock = 0;
  let broken = false;
  let expires = 0;
  const store: CommandStore = {
    async command(args) {
      if (broken) throw new Error("store down");
      const [verb, key, arg] = args as [string, string, number | undefined];
      const entry = values.get(key) ?? { count: 0, expiresAt: null };
      if (entry.expiresAt !== null && entry.expiresAt < clock) {
        values.delete(key);
        return verb === "INCR" ? 1 : -2;
      }
      if (verb === "INCR") {
        entry.count += 1;
        values.set(key, entry);
        return entry.count;
      }
      if (verb === "PEXPIRE") {
        expires += 1;
        entry.expiresAt = clock + (arg ?? 0);
        values.set(key, entry);
        return 1;
      }
      if (verb === "PTTL") return entry.expiresAt === null ? -1 : entry.expiresAt - clock;
      throw new Error(`unexpected command ${verb}`);
    },
  };
  return {
    store,
    expires: () => expires,
    breakIt: () => {
      broken = true;
    },
    advance: (ms: number) => {
      clock += ms;
    },
  };
}

describe("a limit every instance can see", () => {
  it("allows the allowance and refuses the one after it", async () => {
    const fake = fakeStore();
    const limiter = createSharedLimiter({ limit: 20, windowMs: 60_000, prefix: "chat" }, fake.store, () => 1_000_000);
    const decisions = [];
    for (let index = 0; index < 21; index += 1) decisions.push(await limiter.check("1.2.3.4"));
    expect(decisions.filter((one) => one.allowed)).toHaveLength(20);
    const refused = decisions[20]!;
    expect(refused.allowed).toBe(false);
    expect(refused.retryAfterMs).toBeGreaterThan(0);
  });

  it("keeps two visitors apart and two namespaces apart", async () => {
    const fake = fakeStore();
    const chat = createSharedLimiter({ limit: 1, windowMs: 60_000, prefix: "chat" }, fake.store, () => 0);
    const site = createSharedLimiter({ limit: 1, windowMs: 60_000, prefix: "site" }, fake.store, () => 0);
    expect((await chat.check("a")).allowed).toBe(true);
    expect((await chat.check("a")).allowed).toBe(false);
    expect((await chat.check("b")).allowed).toBe(true);
    expect((await site.check("a")).allowed).toBe(true);
  });

  it("sets the expiry once, not on every request", async () => {
    const fake = fakeStore();
    const limiter = createSharedLimiter({ limit: 5, windowMs: 60_000, prefix: "chat" }, fake.store, () => 0);
    for (let index = 0; index < 4; index += 1) await limiter.check("a");
    expect(fake.expires()).toBe(1);
  });

  it("starts a fresh count in the next window", async () => {
    const fake = fakeStore();
    let clock = 0;
    const limiter = createSharedLimiter({ limit: 1, windowMs: 60_000, prefix: "chat" }, fake.store, () => clock);
    expect((await limiter.check("a")).allowed).toBe(true);
    expect((await limiter.check("a")).allowed).toBe(false);
    clock = 60_001;
    fake.advance(60_001);
    expect((await limiter.check("a")).allowed).toBe(true);
  });

  it("fails open, and says that it did, when the store is down", async () => {
    const fake = fakeStore();
    const limiter = createSharedLimiter({ limit: 1, windowMs: 60_000, prefix: "chat" }, fake.store, () => 0);
    fake.breakIt();
    const decision = await limiter.check("a");
    expect(decision.allowed).toBe(true);
    expect(decision.degraded).toBe(true);
  });
});
