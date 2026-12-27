// Production only: no 404s in local and e2e runs, and own visits stay out of the data.
export function analyticsEnabled(env: string | undefined = process.env.VERCEL_ENV): boolean {
  return env === "production";
}
