export interface Finding {
  file: string;
  line: number;
  severity: "CRITICAL" | "MAJOR" | "MINOR";
  problem: string;
  solution: string;
}

export function extractValidDiffLines(rawDiff: string): Map<string, Set<number>> {
  const validLines = new Map<string, Set<number>>();
  const sections = rawDiff.split("diff --git ");

  for (const section of sections) {
    if (!section.trim()) continue;
    const lines = section.split("\n");
    const headerMatch = lines[0]?.match(/b\/(.+)$/);
    if (!headerMatch) continue;

    const filePath = headerMatch[1].trim();
    const fileLines = new Set<number>();
    let currentLine = 0;

    for (const line of lines) {
      const hunkMatch = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
      if (hunkMatch) {
        currentLine = parseInt(hunkMatch[1], 10);
        continue;
      }
      if (currentLine > 0) {
        if (line.startsWith("+") && !line.startsWith("+++")) {
          fileLines.add(currentLine);
          currentLine++;
        } else if (!line.startsWith("-")) {
          fileLines.add(currentLine);
          currentLine++;
        }
      }
    }
    validLines.set(filePath, fileLines);
  }

  return validLines;
}

export async function postInlineComments(
  repo: string,
  prNumber: string,
  token: string,
  commitId: string,
  findings: Finding[]
): Promise<void> {
  const url = `https://api.github.com/repos/${repo}/pulls/${prNumber}/comments`;

  for (const f of findings) {
    const body = `**[${f.severity}]** ${f.problem}\n\n**Solution:**\n${f.solution}`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        body,
        commit_id: commitId,
        path: f.file,
        line: f.line,
        side: "RIGHT",
      }),
    });

    if (!res.ok) {
      console.warn(`Could not post inline comment on ${f.file}:${f.line} (${res.status})`);
    }
  }
}
