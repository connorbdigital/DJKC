import { describe, expect, it } from "vitest";
import {
  AI_SOURCES,
  aiSourceFrom,
  aiSourceFromHint,
  dayKey,
  kvCounter,
  memoryCounter,
  referrerHost,
  totalKey,
} from "./referrer";
import { AI_SOURCES as ORDER_SOURCES } from "./referrer";

describe("which assistant a referrer came from", () => {
  it("reads the host and throws the rest away", () => {
    expect(referrerHost("https://chatgpt.com/c/123-abc")).toBe("chatgpt.com");
    expect(referrerHost("HTTPS://WWW.ChatGPT.COM/")).toBe("www.chatgpt.com");
    expect(referrerHost("chat.openai.com")).toBe("chat.openai.com");
    expect(referrerHost("https://gemini.google.com:443/app")).toBe("gemini.google.com");
    expect(referrerHost("android-app://com.google.android.gm")).toBe("com.google.android.gm");
    /* Nothing that is not a hostname is a hostname. */
    expect(referrerHost("")).toBe("");
    expect(referrerHost("   ")).toBe("");
    expect(referrerHost("not a url")).toBe("");
    expect(referrerHost(null)).toBe("");
    expect(referrerHost(42)).toBe("");
  });

  it("knows the assistants, including the hostnames they used before", () => {
    expect(aiSourceFrom("https://chatgpt.com/")).toBe("chatgpt");
    expect(aiSourceFrom("https://chat.openai.com/c/abc")).toBe("chatgpt");
    expect(aiSourceFrom("https://www.perplexity.ai/search/xyz")).toBe("perplexity");
    expect(aiSourceFrom("https://gemini.google.com/app")).toBe("gemini");
    expect(aiSourceFrom("https://bard.google.com/")).toBe("gemini");
    expect(aiSourceFrom("https://copilot.microsoft.com/chats/1")).toBe("copilot");
    expect(aiSourceFrom("https://claude.ai/chat/abc")).toBe("claude");
  });

  it("does not mistake a lookalike domain for the real one", () => {
    /* The whole point of matching on a dotted suffix: `notchatgpt.com` is not
       chatgpt.com, and a shop that counted it would be counting its own spam. */
    expect(aiSourceFrom("https://notchatgpt.com/")).toBeNull();
    expect(aiSourceFrom("https://chatgpt.com.evil.example/")).toBeNull();
    expect(aiSourceFrom("https://google.com/search?q=shelves")).toBeNull();
    expect(aiSourceFrom("https://www.bing.com/")).toBeNull();
    expect(aiSourceFrom("")).toBeNull();
  });

  it("takes an explicit hint only from the fixed list", () => {
    expect(aiSourceFromHint("chatgpt")).toBe("chatgpt");
    expect(aiSourceFromHint(" Perplexity ")).toBe("perplexity");
    expect(aiSourceFromHint("google")).toBeNull();
    expect(aiSourceFromHint("<script>")).toBeNull();
    expect(aiSourceFromHint(undefined)).toBeNull();
  });
});

describe("counting arrivals", () => {
  const noon = Date.UTC(2026, 10, 20, 12);

  it("keys by source and day, so a week is a range read and not a scan", () => {
    expect(dayKey("chatgpt", noon)).toBe("ref:2026-11-20:chatgpt");
    expect(totalKey("perplexity")).toBe("ref:total:perplexity");
  });

  it("counts per source and reports a window", async () => {
    const counter = memoryCounter([
      { source: "chatgpt", at: noon, n: 3 },
      { source: "chatgpt", at: noon - 2 * 86_400_000 },
      /* Outside the default seven-day window. */
      { source: "perplexity", at: noon - 30 * 86_400_000, n: 9 },
    ]);
    await counter.hit("gemini", noon);

    const week = await counter.read(noon);
    expect(week.find((entry) => entry.source === "chatgpt")?.count).toBe(4);
    expect(week.find((entry) => entry.source === "gemini")?.count).toBe(1);
    expect(week.find((entry) => entry.source === "perplexity")?.count).toBe(0);
    expect(week).toHaveLength(AI_SOURCES.length);
  });

  it("writes two counters and reads the week in one round trip", async () => {
    const calls: (string | number)[][] = [];
    const counter = kvCounter(async (args) => {
      calls.push(args);
      if (args[0] === "MGET") return (args.slice(1) as string[]).map(() => 1);
      return 1;
    });

    await counter.hit("copilot", noon);
    expect(calls[0]).toEqual(["INCR", "ref:2026-11-20:copilot"]);
    expect(calls[1]).toEqual(["INCR", "ref:total:copilot"]);

    const week = await counter.read(noon);
    expect(calls[2]![0]).toBe("MGET");
    expect((calls[2]!.length - 1) % 7).toBe(0);
    expect(week.every((entry) => entry.count === 7)).toBe(true);
  });

  it("survives a store that answers with nothing useful", async () => {
    const counter = kvCounter(async () => null);
    const week = await counter.read(noon);
    expect(week).toHaveLength(AI_SOURCES.length);
    expect(week.every((entry) => entry.count === 0)).toBe(true);
  });

  it("keeps one list of assistants, wherever it is used", () => {
    expect(ORDER_SOURCES).toEqual(AI_SOURCES);
    expect(new Set(AI_SOURCES).size).toBe(AI_SOURCES.length);
  });
});
