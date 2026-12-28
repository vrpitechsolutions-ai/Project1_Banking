import type { Finding } from "./inline-commenter.ts";

export function dedupeAndVerifyFindings(
  findings: Finding[],
  validDiffLines: Map<string, Set<number>>
): Finding[] {
  const seen = new Set<string>();
  const verified: Finding[] = [];

  for (const f of findings) {
    const fileLines = validDiffLines.get(f.file);
    if (!fileLines || !fileLines.has(f.line)) {
      continue; // Drop hallucinated file or line not in diff
    }

    const key = `${f.file}:${f.line}:${f.severity}:${f.problem.slice(0, 50).toLowerCase()}`;
    if (seen.has(key)) {
      continue; // Drop duplicate across chunks
    }

    seen.add(key);
    verified.push(f);
  }

  return verified;
}
