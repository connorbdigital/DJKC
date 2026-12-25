import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  BOUNDARY,
  EXPOSURE_LABEL,
  EXPOSURE_NOTE,
  GUARDS,
  INCIDENTS,
  QUESTIONS,
  SURFACES,
  VERDICT_LABEL,
  VERDICT_NOTE,
  boundaryLine,
  columnCounts,
  matrixLine,
} from "./dataBoundary";
import { dayLabel } from "./timeline";

/**
 * The data room says: here is what is public, here is what holds the line.
 *
 * A page like that is only worth reading if it cannot lie, so the claims are held
 * to the repository:
 *
 *   - every guard names a file, and the file has to be there;
 *   - the guard's own workflow has to mention the thing it says it catches;
 *   - every incident has a real date, and the date has to survive the same parse
 *     the history page uses to put it on the rail;
 *   - no entry may carry the thing this page exists to keep out — a phone number,
 *     an email address, a key.
 */

const studio = join(import.meta.dirname, "..");
const repo = join(studio, "..");

const exists = (path: string) => existsSync(join(repo, path));

describe("the boundary", () => {
  it("sorts every entry into an exposure it has words for", () => {
    for (const entry of BOUNDARY) {
      expect(Object.keys(EXPOSURE_LABEL)).toContain(entry.exposure);
      expect(EXPOSURE_NOTE[entry.exposure].length).toBeGreaterThan(20);
      expect(entry.what.trim().length).toBeGreaterThan(3);
      expect(entry.where.trim().length).toBeGreaterThan(3);
      expect(entry.holds.length).toBeGreaterThan(20);
      expect(entry.why.length).toBeGreaterThan(40);
    }
  });

  it("counts what it says it counts", () => {
    const line = boundaryLine();
    expect(line).toContain(`${BOUNDARY.length} kinds of thing`);
    for (const exposure of ["public", "private", "secret"] as const) {
      const count = BOUNDARY.filter((entry) => entry.exposure === exposure).length;
      expect(line).toContain(`${count} ${exposure}`);
      expect(count).toBeGreaterThan(0);
    }
    expect(line).toContain(`${GUARDS.length} guards`);
  });
});

describe("the guards", () => {
  it("each names a file that is really in the repository", () => {
    for (const guard of GUARDS) {
      expect(exists(guard.where), `${guard.name} points at ${guard.where}, which does not exist`).toBe(true);
    }
  });

  it("the guard that stops the lead list mentions the lead list", () => {
    const workflow = readFileSync(join(repo, ".github/workflows/guard.yml"), "utf8");
    /* The page claims three things; the workflow has to do all three, or the page
       is describing a check that is not the one running. */
    expect(workflow).toContain("__DATA_PART");
    /* Matched by shape, not by the six names that leaked first: the second leak was
       called static/data.js and a name list would have missed it. */
    expect(workflow).toContain("crm/(.+/)?data");
    expect(workflow).toContain("data\\.example");
    expect(workflow).toMatch(/git grep|grep -/);
  });

  it("the rewrite workflow cannot run by accident", () => {
    const workflow = readFileSync(join(repo, ".github/workflows/scrub-history.yml"), "utf8");
    /* A history rewrite that fires on a push is a way to lose the repository. */
    expect(workflow).toContain("workflow_dispatch");
    expect(workflow).not.toMatch(/^\s{2}push:/m);
    expect(workflow).toContain("SCRUB");
    expect(workflow).toContain("filter-branch");
  });

  it("keeps an example file, so the shape is still documented", () => {
    expect(exists("crm/data.example.js")).toBe(true);
    const ignore = readFileSync(join(repo, "crm/.gitignore"), "utf8");
    expect(ignore).toContain("data*.js");
    expect(ignore).toContain("!data.example.js");
  });

  it("no data file is sitting in the tree under any name", () => {
    /* The guard runs in CI; this runs before a commit is even made. Two leaks, both
       under different names, is enough to stop trusting a list of names. */
    const found: string[] = [];
    const walk = (dir: string) => {
      if (!existsSync(dir)) return;
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/^data.*\.js$/.test(entry.name) && entry.name !== "data.example.js") {
          found.push(full.replace(`${repo}/`, ""));
        }
      }
    };
    walk(join(repo, "crm"));
    expect(found).toEqual([]);
  });
});

describe("the incidents", () => {
  it("happened on a date that parses, and reads the same two ways", () => {
    for (const incident of INCIDENTS) {
      expect(incident.iso).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(new Date(`${incident.iso}T00:00:00Z`).getTime())).toBe(false);
      /* The rail uses `dayLabel`; if these two disagree, the incident sits under a
         date it does not have. */
      expect(dayLabel(incident.iso)).toBe(incident.date);
      expect(incident.what.length).toBeGreaterThan(20);
      expect(incident.found.length).toBeGreaterThan(20);
      expect(incident.did.length).toBeGreaterThan(20);
      expect(incident.open.length).toBeGreaterThan(10);
    }
  });

  it("pins to commits that are shaped like shas", () => {
    for (const incident of INCIDENTS) {
      for (const sha of incident.commits ?? []) expect(sha).toMatch(/^[0-9a-f]{7,40}$/);
    }
  });

  it("carries none of the data it is about", () => {
    const text = JSON.stringify({ BOUNDARY, GUARDS, INCIDENTS, QUESTIONS });
    /* The page describes a leak. It must not be one: no phone number, no email, no
       key-shaped string anywhere in its prose. */
    expect(text).not.toMatch(/\b0[17]\d{9}\b/);
    expect(text).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
    expect(text).not.toMatch(/\b(sk|pk|rk)_(live|test)_[A-Za-z0-9]{8,}/);
    expect(text).not.toMatch(/\bBearer\s+[A-Za-z0-9._-]{12,}/);
  });
});

describe("the questions", () => {
  it("answers each one with something usable", () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(4);
    for (const entry of QUESTIONS) {
      expect(entry.question.trim().endsWith("?")).toBe(true);
      expect(entry.answer.length).toBeGreaterThan(60);
    }
    /* The two answers that matter most: compressed is not encrypted, deleted is not
       gone. If either stops being said, the page has lost its point. */
    const all = QUESTIONS.map((entry) => entry.answer).join(" ");
    expect(all).toMatch(/gzip|base64/i);
    expect(all).toMatch(/history|rewrite/i);
  });
});

describe("the matrix", () => {
  it("answers for all four surfaces, every time", () => {
    for (const entry of BOUNDARY) {
      for (const surface of SURFACES) {
        const cell = entry.surfaces[surface.id];
        expect(Object.keys(VERDICT_LABEL), `${entry.what} on ${surface.id}`).toContain(cell.verdict);
        expect(VERDICT_NOTE[cell.verdict].length).toBeGreaterThan(10);
        /* A cell with no reason is a colour, not an answer. */
        expect(cell.note.length, `${entry.what} on ${surface.id}`).toBeGreaterThan(40);
      }
    }
  });

  it("counts each column, and the counts add up", () => {
    for (const surface of SURFACES) {
      const counts = columnCounts(surface.id);
      expect(counts.fine + counts.care + counts.never).toBe(BOUNDARY.length);
    }
  });

  it("says the two things the repository column has to say at once", () => {
    const repo = columnCounts("repo");
    /* The page's argument is that the repository is fine for some things and never
       for others. A column that is all one verdict is a slogan. */
    expect(repo.never).toBeGreaterThan(0);
    expect(repo.fine).toBeGreaterThan(0);
    expect(matrixLine()).toContain(`${repo.never} of them may never touch the repository`);
    expect(matrixLine()).toContain("4 surfaces");
  });
});
