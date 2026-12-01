/**
 * The client build's stand-in for background/migrate.ts (scripts/client.mjs): it was never bid's
 * tool before 1.0, so it has no old setup to bring along, and carries none of bid's ClickUp ids.
 */
export const olderThan = (_a: string, _b: string): boolean => false;

export async function keepBidSetup(): Promise<void> {}
