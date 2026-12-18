// @ts-ignore - @types/node may not be installed at repo root
import { execSync } from "node:child_process";

export function runStaticChecks(): string {
  const results: string[] = [];

  const runCmd = (label: string, cmd: string) => {
    try {
      execSync(cmd, { encoding: "utf8", stdio: "pipe" });
    } catch (err: unknown) {
      const execErr = err as { stdout?: string; stderr?: string };
      const output = [execErr.stdout, execErr.stderr].filter(Boolean).join("\n").trim();
      if (output) {
        results.push(`### ${label} Output:\n\`\`\`\n${output.slice(0, 4000)}\n\`\`\``);
      }
    }
  };

  runCmd("TypeScript (tsc --noEmit)", "npx --no-install tsc --noEmit");
  runCmd("ESLint", "npx --no-install eslint . --quiet");

  return results.join("\n\n");
}
