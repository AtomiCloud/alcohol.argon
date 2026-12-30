import { createContext, useContext } from 'react';

/** What this landscape's zinc has switched on (anonymous GET /api/v1.0/Feature). */
export type Features = { quests: boolean; stakes: boolean };

/**
 * Reads the switches. Anything else (a zinc without the endpoint or a field, an error, a slow
 * answer) counts as off, so a failed read never shows money stakes.
 */
export async function fetchFeatures(zincUrl: string, fetchFn: typeof fetch = fetch): Promise<Features> {
  try {
    const res = await fetchFn(`${zincUrl}/api/v1.0/Feature`, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) return { quests: false, stakes: false };
    const body = (await res.json()) as { quests?: unknown; stakes?: unknown };
    return { quests: body.quests === true, stakes: body.stakes === true };
  } catch {
    return { quests: false, stakes: false };
  }
}

const TTL_MS = 60_000;
const cache = new Map<string, { at: number; on: Promise<boolean> }>();

/**
 * Whether money stakes (charge on a miss, pay the charity) are on. Every server render asks, so
 * the answer is kept for a minute: flipping the switch shows on the site within a minute.
 */
export function stakesOn(zincUrl: string, now: number = Date.now()): Promise<boolean> {
  const hit = cache.get(zincUrl);
  if (hit && now - hit.at < TTL_MS) return hit.on;
  const on = fetchFeatures(zincUrl).then(f => f.stakes);
  cache.set(zincUrl, { at: now, on });
  return on;
}

const StakesContext = createContext(false);

/** Set in _app from the page's _stakesOn prop. Pages without it (static ones) count as off. */
export const StakesProvider = StakesContext.Provider;

/** Whether to show money stakes, charities and charging anywhere on the page. */
export function useStakesOn(): boolean {
  return useContext(StakesContext);
}
