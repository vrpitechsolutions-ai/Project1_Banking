const SECRET_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  { name: "Generic API Key", regex: /(api[_-]?key|apikey)\s*[:=]\s*['"`]?([A-Za-z0-9_\-]{16,})['"`]?/gi },
  { name: "Gemini / Google Key", regex: /AIza[0-9A-Za-z\-_]{35}/g },
  { name: "JWT Token", regex: /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g },
  { name: "Password / Secret", regex: /(password|passwd|pwd|secret|token)\s*[:=]\s*['"`]([^'"`\s]{6,})['"`]/gi },
  { name: "Private Key Block", regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g },
  { name: "Database URL with creds", regex: /(postgres|mysql|mongodb(\+srv)?):\/\/[^:\s]+:[^@\s]+@[^\s]+/gi },
];

export function redactSecrets(diff: string): { sanitizedDiff: string; redactedCount: number } {
  let sanitizedDiff = diff;
  let redactedCount = 0;

  for (const { regex } of SECRET_PATTERNS) {
    sanitizedDiff = sanitizedDiff.replace(regex, (match) => {
      redactedCount++;
      // Keep key name if it's a key=value assignment, mask the value
      const eqIdx = match.search(/[:=]/);
      if (eqIdx !== -1 && !match.startsWith("http") && !match.startsWith("postgres") && !match.startsWith("mysql") && !match.startsWith("mongodb")) {
        return `${match.slice(0, eqIdx + 1)} ***REDACTED***`;
      }
      return "***REDACTED***";
    });
  }

  return { sanitizedDiff, redactedCount };
}
