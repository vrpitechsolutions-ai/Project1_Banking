const IGNORED_PATTERNS = [
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  ".svg",
  ".png",
  ".jpg",
  "dist/",
  "build/",
  ".min.js",
];

export function filterAndChunkDiff(rawDiff: string, maxChunkChars = 25000): string[] {
  const sections = rawDiff
    .split("diff --git ")
    .filter((section) => {
      if (!section.trim()) return false;
      const firstLine = section.split("\n")[0];
      return !IGNORED_PATTERNS.some((pattern) => firstLine.includes(pattern));
    })
    .map((section) => "diff --git " + section);

  const chunks: string[] = [];
  let currentChunk = "";

  for (const section of sections) {
    if (currentChunk.length + section.length > maxChunkChars && currentChunk) {
      chunks.push(currentChunk);
      currentChunk = section;
    } else {
      currentChunk += "\n" + section;
    }
  }
  if (currentChunk.trim()) {
    chunks.push(currentChunk);
  }

  return chunks;
}
