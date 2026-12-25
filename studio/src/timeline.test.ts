import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { INCIDENTS } from "./dataBoundary";
import {
  COMMITS,
  TIMELINE,
  activity,
  anchors,
  commitHref,
  dayLabel,
  folderCounts,
  folderSpan,
  inFolder,
  monthLabel,
  months,
  pinnedShas,
  searchCommits,
  timelineLine,
} from "./timeline";

/**
 * The history page is the one page that could quietly become fiction: it shows a
 * snapshot, and a snapshot that is not checked reads exactly like one that is.
 *
 * So the file is held to its own claims — the counts are the counts, the window is
 * ordered newest first, the months are contiguous, and a sha the page prints links
 * to a commit page. Nothing here re-runs git: the point of the checked-in file is
 * that the build reads it rather than asking a server.
 */

const studio = join(import.meta.dirname, "..");

describe("the generated history", () => {
  it("was read into the build at all", () => {
    expect(existsSync(join(studio, "src/generated/timeline.json"))).toBe(true);
    expect(TIMELINE.kept).toBeGreaterThan(0);
    expect(COMMITS).toHaveLength(TIMELINE.kept);
  });

  it("says which ref it read, when, and at what commit", () => {
    expect(TIMELINE.ref.length).toBeGreaterThan(0);
    expect(TIMELINE.readAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(TIMELINE.head).toMatch(/^[0-9a-f]{7,40}$/);
    expect(timelineLine()).toContain(`${TIMELINE.kept} of ${TIMELINE.total}`);
    expect(timelineLine()).toContain(dayLabel(TIMELINE.readAt));
  });

  it("keeps no more than the repository has, and says what it left out", () => {
    expect(TIMELINE.kept).toBeLessThanOrEqual(TIMELINE.total);
    /* When the window is short of the whole history, the window's own edges have to
       match the file: first is the oldest kept, last the newest. */
    const dates = COMMITS.map((commit) => commit.date).sort();
    expect(TIMELINE.first).toBe(dates[0]);
    expect(TIMELINE.last).toBe(dates.at(-1));
  });

  it("is newest first, with a real sha and a subject on every line", () => {
    for (let i = 1; i < COMMITS.length; i += 1) {
      const previous = COMMITS[i - 1]!;
      const current = COMMITS[i]!;
      expect(previous.date >= current.date, `${previous.sha} is older than ${current.sha} but listed first`).toBe(true);
    }
    for (const commit of COMMITS) {
      expect(commit.sha).toMatch(/^[0-9a-f]{7,40}$/);
      expect(commit.subject.trim().length).toBeGreaterThan(2);
      expect(commit.subject.length).toBeLessThanOrEqual(150);
      expect(commit.files).toBeGreaterThanOrEqual(0);
      expect(commit.folders.every((folder) => folder.length > 0)).toBe(true);
    }
  });

  it("links every line to a commit page somebody can open", () => {
    const href = commitHref("3d2fd0f");
    expect(href).toBe("https://github.com/connorbdigital/DJKC/commit/3d2fd0f");
    expect(commitHref(TIMELINE.head)).toContain(TIMELINE.head);
  });
});

describe("the rail", () => {
  it("groups by month without losing or reordering a commit", () => {
    const groups = months();
    expect(groups.flatMap((group) => group.commits.map((commit) => commit.sha))).toEqual(
      COMMITS.map((commit) => commit.sha)
    );
    expect(groups.length).toBeGreaterThan(0);
    expect(new Set(groups.map((group) => group.month)).size).toBe(groups.length);
    for (const group of groups) {
      expect(group.label).toBe(monthLabel(group.month));
      for (const commit of group.commits) expect(commit.date.startsWith(group.month)).toBe(true);
    }
  });

  it("counts the folders it offers to filter by", () => {
    const folders = folderCounts();
    expect(folders.length).toBeGreaterThan(0);
    const measured = new Set<string>();
    for (const commit of COMMITS) for (const folder of commit.folders) measured.add(folder);
    expect(new Set(folders.map((entry) => entry.folder))).toEqual(measured);
    /* A filter that returns everything is not a filter. */
    const star = folders[0]!;
    expect(inFolder(star.folder).length).toBe(star.count);
    expect(inFolder(star.folder).length).toBeLessThanOrEqual(COMMITS.length);
  });

  it("orders the folders by how much they changed, busiest first", () => {
    const counts = folderCounts().map((entry) => entry.count);
    expect([...counts].sort((a, b) => b - a)).toEqual(counts);
  });
});

describe("the incidents on the rail", () => {
  it("joins each incident to the commits this window really holds", () => {
    const pinned = anchors();
    expect(pinned).toHaveLength(INCIDENTS.length);
    for (const anchor of pinned) {
      const named = anchor.incident.commits ?? [];
      expect(anchor.commits.length + anchor.missing.length).toBe(named.length);
      for (const commit of anchor.commits) expect(COMMITS.map((entry) => entry.sha)).toContain(commit.sha);
      for (const sha of anchor.missing) expect(anchor.commits.map((entry) => entry.sha)).not.toContain(sha);
    }
  });

  it("pins the leak to the commit that made it, in this window", () => {
    const leak = anchors().find((anchor) => anchor.incident.commits?.includes("3d2fd0f"));
    expect(leak, "the leak incident is not pinned to 3d2fd0f").toBeTruthy();
    /* 3d2fd0f is recent enough to be inside the window; if a future regeneration
       pushes it out, this fails and the page has to say so rather than silently
       dropping the mark. */
    expect(leak!.commits.map((commit) => commit.sha)).toContain("3d2fd0f");
    expect(leak!.missing).toEqual([]);
  });

  it("never invents an incident", () => {
    const known = new Set(INCIDENTS.map((incident) => incident.iso));
    for (const anchor of anchors()) expect(known.has(anchor.incident.iso)).toBe(true);
  });
});

describe("finding one commit among the many", () => {
  it("searches what a person remembers: a word, a sha, a folder", () => {
    expect(searchCommits("crm").every((commit) => commit.folders.includes("crm") || commit.subject.toLowerCase().includes("crm"))).toBe(true);
    expect(searchCommits("CRM").length).toBe(searchCommits("crm").length);
    const bySha = searchCommits("3d2fd0f");
    expect(bySha.map((commit) => commit.sha)).toContain("3d2fd0f");
    expect(searchCommits("  ").length).toBe(COMMITS.length);
    expect(searchCommits("nothing was ever called this")).toEqual([]);
  });

  it("does not fuzzy-match, because a guess reads like an answer", () => {
    /* A single letter that is not in a subject must not return the whole window. */
    const found = searchCommits("zzzz");
    expect(found).toEqual([]);
  });

  it("keeps the order it was given", () => {
    const found = searchCommits("the");
    const order = found.map((commit) => commit.sha);
    const expected = COMMITS.filter((commit) => order.includes(commit.sha)).map((commit) => commit.sha);
    expect(order).toEqual(expected);
  });

  it("pins the shas the incidents name, and says which are not in the window", () => {
    const pins = pinnedShas();
    /* The one that made the leak is on main, so it is on the rail. */
    expect(pins.has("3d2fd0f")).toBe(true);
    expect(COMMITS.some((commit) => commit.sha === "3d2fd0f")).toBe(true);
    /* A pin that is not in the window is honest — it is work that has not reached
       main yet — but it must never be silently dropped. */
    for (const anchor of anchors()) {
      for (const sha of anchor.incident.commits ?? []) {
        const inWindow = COMMITS.some((commit) => commit.sha === sha);
        const reported = anchor.commits.some((commit) => commit.sha === sha) || anchor.missing.includes(sha);
        expect(reported, `${sha} went missing from the anchor`).toBe(true);
        if (!inWindow) expect(anchor.missing).toContain(sha);
      }
    }
  });
});

describe("the shape of the work", () => {
  it("counts commits per month, oldest first, adding up to the window", () => {
    const monthsWalked = activity();
    expect(monthsWalked.length).toBeGreaterThan(0);
    const order = monthsWalked.map((entry) => entry.month);
    expect([...order].sort()).toEqual(order);
    expect(monthsWalked.reduce((total, entry) => total + entry.commits, 0)).toBe(COMMITS.length);
    expect(monthsWalked.reduce((total, entry) => total + entry.files, 0)).toBe(
      COMMITS.reduce((total, commit) => total + commit.files, 0)
    );
  });

  it("says when a folder was last touched, and how far back it can see", () => {
    const span = folderSpan("crm");
    expect(span.count).toBeGreaterThan(0);
    expect(span.count).toBe(inFolder("crm").length);
    expect(span.latest?.sha).toBe(inFolder("crm")[0]!.sha);
    expect(span.earliest?.sha).toBe(inFolder("crm").at(-1)!.sha);
    expect(span.files).toBe(inFolder("crm").reduce((total, commit) => total + commit.files, 0));
  });

  it("answers about a folder that is not there without inventing one", () => {
    const span = folderSpan("a-folder-that-never-existed");
    expect(span).toMatchObject({ count: 0, files: 0 });
    expect(span.latest).toBeUndefined();
    expect(span.earliest).toBeUndefined();
  });
});
