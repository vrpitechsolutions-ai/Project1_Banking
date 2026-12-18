export const MAX_DIFF_FILES = 20;

export function checkDiffFileLimit(rawDiff: string): {
  allowed: boolean;
  fileCount: number;
  errorMessage?: string;
} {
  const normalizedDiff = rawDiff.replace(/\r\n/g, "\n");
  const files = normalizedDiff
    .split(/^diff --git /gm)
    .filter((section) => section.trim().length > 0);

  const fileCount = files.length;

  if (fileCount > MAX_DIFF_FILES) {
    return {
      allowed: false,
      fileCount,
      errorMessage: `❌ **PR Blocked:** max diff files limit crossed (${MAX_DIFF_FILES}). This PR modifies **${fileCount}** files. Please split it into smaller PRs.`,
    };
  }

  return { allowed: true, fileCount };
}
