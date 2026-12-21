import Link from 'next/link';
import Image from 'next/image';
import { NextSeo } from 'next-seo';
import type { GetServerSidePropsResult } from 'next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useConfig } from '@/adapters/external/Provider';
import { withServerSideAtomi } from '@/adapters/atomi/next';
import { buildTime } from '@/adapters/external/core';
import { usePageSEO } from '@/lib/seo';

// A circle owner's link is shared as t.lazytax.club/c/{code} and works for 7
// days. With the neon app installed, the OS opens the app's join screen
// (Universal/App Links, served by alcohol.helium). Everyone else is redirected
// here. The link is public, so the page shows only the circle's name, from
// zinc's anonymous preview, and never who is in it.

/// The permanent link domain; the app claims /c/* there.
const LINK_HOST = 'https://t.lazytax.club';

export interface CirclePreview {
  circleName: string;
  expiresAt: string | null;
}

interface Props {
  code: string;
  preview: CirclePreview | null;
}

/** The code as neon reads it from a link; null when it can't be one. */
export function circleCode(raw: unknown): string | null {
  return typeof raw === 'string' && /^[A-Za-z0-9_-]{4,64}$/.test(raw) ? raw : null;
}

/**
 * zinc's anonymous preview of a live link. Unknown, expired or reset codes
 * (404), rate limits (429), errors and slow answers all give null, and the
 * page shows its generic invite.
 */
export async function fetchCirclePreview(
  zincUrl: string,
  code: string,
  fetchFn: typeof fetch = fetch,
): Promise<CirclePreview | null> {
  try {
    const res = await fetchFn(`${zincUrl}/api/v1.0/Circle/link/${encodeURIComponent(code)}/preview`, {
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { circleName?: unknown; expiresAt?: unknown };
    if (typeof body.circleName !== 'string' || body.circleName === '') return null;
    return {
      circleName: body.circleName,
      expiresAt: typeof body.expiresAt === 'string' ? body.expiresAt : null,
    };
  } catch {
    return null;
  }
}

/** "15 Mar", the last day the link works (UTC, so every server renders the same). */
function shortDate(iso: string): string | null {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

export default function CircleInvitePage({ code, preview }: Props) {
  const { common } = useConfig();
  const appName = common.app.name;
  const seo = usePageSEO({
    title: preview ? `Join ${preview.circleName} on ${appName}` : `Join my circle on ${appName}`,
    description: 'Do a habit together with friends. Open the link to join the circle.',
    canonical: `/c/${code}/`,
    image: '/og-invite.png',
    noIndex: true,
  });
  const until = preview?.expiresAt ? shortDate(preview.expiresAt) : null;

  return (
    <>
      <NextSeo {...seo} />
      {/* Layout already renders the page-level <main>; keep this a plain section. */}
      <section className="flex min-h-[60vh] items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardHeader className="items-center">
            <Image src="/mascot.png" alt={`${appName} mascot`} width={96} height={96} className="mx-auto mb-4" />
            <CardTitle>{preview ? `Join ${preview.circleName}` : 'You’re invited to join a circle'}</CardTitle>
            <CardDescription>
              A circle is up to 10 friends who do a habit together. Nobody wins or loses: the team streak grows when
              everyone finishes.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Got the app? Open this link on your phone to see the circle and join.
            </p>
            {until && <p className="text-sm text-muted-foreground">{`This link works until ${until}.`}</p>}
            <Button asChild className="w-full">
              <a href={`${LINK_HOST}/c/${code}`}>Open in {appName}</a>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/">Discover {appName}</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </>
  );
}

// SSR so link-preview crawlers (which don't run JS) get the Open Graph tags,
// and so the circle name is in the HTML.
export const getServerSideProps = withServerSideAtomi(
  { ...buildTime, guard: 'public' },
  async (context, { config }): Promise<GetServerSidePropsResult<Props>> => {
    const code = circleCode(context.params?.code);
    if (!code) return { notFound: true };
    const preview = await fetchCirclePreview(config.common.clients.alcohol.zinc.url, code);
    return { props: { code, preview } };
  },
);
