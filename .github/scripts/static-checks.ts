// @ts-ignore - @types/node may not be installed at repo root
import { execSync } from "node:child_process";
// @ts-ignore - @types/node may not be installed at repo root
import { existsSync } from "node:fs";

export function runStaticChecks(): string {
  const results: string[] = [];

  const runCmd = (label: string, binName: string, cmd: string) => {
    // Only run if locally installed to prevent npx typo-squatting / missing config errors
    if (!existsSync(`node_modules/.bin/${binName}`)) {
      return;
    }
    try {
      execSync(`npx --no-install ${cmd}`, { encoding: "utf8", stdio: "pipe" });
    } catch (err: unknown) {
      const execErr = err as { stdout?: string; stderr?: string };
      const output = [execErr.stdout, execErr.stderr].filter(Boolean).join("\n").trim();
      if (output) {
        results.push(`### ${label} Output:\n\`\`\`\n${output.slice(0, 4000)}\n\`\`\``);
      }
    }
  };

  runCmd("TypeScript (tsc --noEmit)", "tsc", "tsc --noEmit");
  runCmd("ESLint", "eslint", "eslint . --quiet");

  return results.join("\n\n");
}
