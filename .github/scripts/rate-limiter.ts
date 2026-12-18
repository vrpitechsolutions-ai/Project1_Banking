export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelayMs = 2000
): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      const errMsg = String(error);
      const status = (error as { status?: number })?.status;
      const isRateLimit = status === 429 || errMsg.includes("429");
      const isServerErr = (status !== undefined && status >= 500) || errMsg.includes("503");

      if ((!isRateLimit && !isServerErr) || attempt === maxRetries) {
        throw error;
      }

      const jitter = Math.random() * 1000;
      const delay = baseDelayMs * Math.pow(2, attempt) + jitter;
      console.warn(`Rate limit / transient error. Retrying in ${delay}ms...`);
      await new Promise((res) => setTimeout(res, delay));
    }
  }
  throw new Error("Max retries reached");
}
