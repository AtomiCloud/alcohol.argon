import type { MouseEvent, ReactNode } from 'react';

export type Platform = 'ios' | 'android' | 'other';

export function platformOf(userAgent: string | undefined): Platform {
  if (!userAgent) return 'other';
  if (/iPhone|iPad|iPod/.test(userAgent)) return 'ios';
  if (/Android/.test(userAgent)) return 'android';
  return 'other';
}

/**
 * The store for this phone; elsewhere the home page. [invite] is the invite link to hand to the
 * app after install: on Android it rides in Play's install referrer, which the app reads on its
 * first launch. (iOS has no referrer; [StoreLink] copies the link instead.)
 */
export function storeUrl(platform: Platform, neon: { bundleId: string; appleId: string }, invite?: string): string {
  if (platform === 'ios' && neon.appleId) return `https://apps.apple.com/app/id${neon.appleId}`;
  if (platform === 'android') {
    const play = `https://play.google.com/store/apps/details?id=${neon.bundleId}`;
    return invite ? `${play}&referrer=${encodeURIComponent(invite)}` : play;
  }
  return '/';
}

/**
 * Whether this landscape's zinc has friend quests on (anonymous GET /api/v1.0/Feature). The app
 * reads the install referrer and the clipboard only while they are, so anything else (a zinc
 * without the endpoint, an error, a slow answer) counts as off.
 */
export async function fetchQuestsOn(zincUrl: string, fetchFn: typeof fetch = fetch): Promise<boolean> {
  try {
    const res = await fetchFn(`${zincUrl}/api/v1.0/Feature`, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) return false;
    const body = (await res.json()) as { quests?: unknown };
    return body.quests === true;
  } catch {
    return false;
  }
}

/** The invite link a new install should open, or null while the app doesn't read it ([questsOn] false). */
export function handoffLink(questsOn: boolean, appUrl: string, path: string): string | null {
  return questsOn ? `${appUrl.replace(/\/$/, '')}${path}` : null;
}

/**
 * "Get the app": opens the store. With [copy] (iPhone), it first copies the invite link, which
 * the app finds on its first launch and opens, so the friend lands on the invite after install.
 */
export function StoreLink({
  href,
  copy,
  className,
  children,
}: {
  href: string;
  copy: string | null;
  className?: string;
  children: ReactNode;
}) {
  const onClick = copy
    ? (e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        const go = () => {
          window.location.href = href;
        };
        const write = navigator.clipboard?.writeText(copy);
        if (write) write.then(go, go);
        else go();
      }
    : undefined;
  return (
    <a href={href} onClick={onClick} className={className}>
      {children}
    </a>
  );
}
