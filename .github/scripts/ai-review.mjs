import { buildReviewPrompt } from "./prompt.ts";
import { withRetry } from "./rate-limiter.ts";
import { filterAndChunkDiff } from "./diff-filter.ts";
import { redactSecrets } from "./secret-redactor.ts";
import { runStaticChecks } from "./static-checks.ts";
import { checkDiffFileLimit } from "./cost-guard.ts";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const PR_NUMBER = process.env.PR_NUMBER;
const REPO = process.env.REPO;
const COMMENT_HEADER = "## 🤖 AI Code Review";

function validateEnv() {
  const missing = [];
  if (!GITHUB_TOKEN) missing.push("GITHUB_TOKEN");
  if (!GEMINI_API_KEY) missing.push("GEMINI_API_KEY");
  if (!PR_NUMBER) missing.push("PR_NUMBER");
  if (!REPO) missing.push("REPO");

  if (missing.length > 0) {
    console.error(`❌ Missing required environment variables: ${missing.join(", ")}`);
    process.exit(1);
  }
}

async function getPRDiff() {
  const url = `https://api.github.com/repos/${REPO}/pulls/${PR_NUMBER}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github.v3.diff",
    },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch PR diff: ${res.status} ${res.statusText}`);
  }
  return await res.text();
}

async function generateReviewForChunk(diffChunk, staticErrors) {
  const basePrompt = buildReviewPrompt(diffChunk);
  const prompt = staticErrors
    ? `${basePrompt}\n\n### Static Analysis Errors (tsc / eslint):\n${staticErrors}`
    : basePrompt;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`;

  return withRetry(async () => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      const err = new Error(`Gemini API error: ${res.status} ${errText}`);
      err.status = res.status;
      throw err;
    }

    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "AI could not generate a review.";
  });
}

async function upsertPRComment(body) {
  const listUrl = `https://api.github.com/repos/${REPO}/issues/${PR_NUMBER}/comments`;
  const headers = {
    Authorization: `Bearer ${GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
  };

  const listRes = await fetch(listUrl, { headers });
  let existingCommentId = null;

  if (listRes.ok) {
    const comments = await listRes.json();
    const existing = comments.find((c) => c.body?.startsWith(COMMENT_HEADER));
    if (existing) existingCommentId = existing.id;
  }

  const targetUrl = existingCommentId
    ? `https://api.github.com/repos/${REPO}/issues/comments/${existingCommentId}`
    : listUrl;
  const method = existingCommentId ? "PATCH" : "POST";

  const res = await fetch(targetUrl, {
    method,
    headers,
    body: JSON.stringify({
      body: `${COMMENT_HEADER}\n\n${body}`,
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to post/update comment: ${res.status} ${res.statusText}`);
  }
}

async function main() {
  validateEnv();
  try {
    console.log(`Fetching diff for PR #${PR_NUMBER}...`);
    const rawDiff = await getPRDiff();

    // 1. Cost Guard: block PR if > 20 files changed
    const guard = checkDiffFileLimit(rawDiff);
    if (!guard.allowed) {
      console.error(guard.errorMessage);
      await upsertPRComment(guard.errorMessage);
      process.exit(1);
    }

    // 2. Redact secrets before sending to Gemini
    const { sanitizedDiff, redactedCount } = redactSecrets(rawDiff);
    if (redactedCount > 0) {
      console.log(`Redacted ${redactedCount} potential secret(s) from diff.`);
    }

    // 3. Run static checks (tsc + eslint)
    const staticErrors = runStaticChecks();

    // 4. Filter & chunk diff
    const chunks = filterAndChunkDiff(sanitizedDiff);
    if (chunks.length === 0) {
      await upsertPRComment("No reviewable code changes detected in this PR.");
      return;
    }

    const reviews = [];
    for (let i = 0; i < chunks.length; i++) {
      console.log(`Reviewing chunk ${i + 1} of ${chunks.length}...`);
      const review = await generateReviewForChunk(chunks[i], staticErrors);
      reviews.push(chunks.length > 1 ? `### Part ${i + 1}\n\n${review}` : review);
    }

    // 5. Post summary comment
    console.log("Posting review comment to GitHub...");
    const fullReview = reviews.join("\n\n---\n\n");
    await upsertPRComment(fullReview);

    // 6. Block PR if CRITICAL or MAJOR issues are found (allow only MINOR or clean PRs)
    const hasBlockingIssues = /🔴\s*CRITICAL|🟠\s*MAJOR/i.test(fullReview);
    if (hasBlockingIssues) {
      console.error("❌ PR Blocked: CRITICAL or MAJOR issues were found. Fix them before merging.");
      process.exit(1);
    }

    console.log("Done!");
  } catch (error) {
    console.error("AI Review failed:", error);
    process.exit(1);
  }
}

main();
