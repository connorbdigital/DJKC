/**
 * The library as a tree.
 *
 * The space is good at "where is that?", and bad at "what is all of this?". A
 * tree answers the second question: the shelves, what is on each one, and the page
 * for every process, indented the way a folder is indented.
 *
 * Two renderings of the same data: `libraryTree()` for the panel (clickable, opens
 * the page in the reader) and `libraryTreeText()` for anywhere a plain list is
 * what you want — a text file, a terminal, an argument in a pull request.
 */
import { CAPABILITIES, CATEGORIES } from "./features";

export interface TreeLeaf {
  label: string;
  /** The page that describes it, if the build writes one. */
  url?: string;
  line: string;
}

export interface TreeBranch {
  label: string;
  blurb: string;
  leaves: TreeLeaf[];
}

export interface LibraryTree {
  label: string;
  branches: TreeBranch[];
  /** Every leaf, so a caller can count or search without walking the tree. */
  total: number;
}

export function libraryTree(): LibraryTree {
  const branches: TreeBranch[] = CATEGORIES.map((info) => {
    const category = info.id;
    const leaves: TreeLeaf[] = CAPABILITIES.filter((capability) => capability.category === category).map(
      (capability) => ({
        label: capability.name,
        url: `/process/${capability.id}.html`,
        line: capability.summary,
      })
    );
    return { label: info.label, blurb: info.blurb, leaves };
  }).filter((branch) => branch.leaves.length > 0);

  return {
    label: "The library",
    branches,
    total: branches.reduce((total, branch) => total + branch.leaves.length, 0),
  };
}

/** The same tree as plain text, indented with two spaces per level. */
export function libraryTreeText(tree = libraryTree()): string {
  const lines = [`${tree.label} — ${tree.total} processes on ${tree.branches.length} shelves`, ""];
  tree.branches.forEach((branch, index) => {
    const last = index === tree.branches.length - 1;
    lines.push(`${last ? "└─" : "├─"} ${branch.label} — ${branch.leaves.length}`);
    branch.leaves.forEach((leaf, leafIndex) => {
      const leafLast = leafIndex === branch.leaves.length - 1;
      const indent = last ? "   " : "│  ";
      lines.push(`${indent}${leafLast ? "└─" : "├─"} ${leaf.label}${leaf.url ? `  ${leaf.url}` : ""}`);
    });
  });
  return `${lines.join("\n")}\n`;
}
