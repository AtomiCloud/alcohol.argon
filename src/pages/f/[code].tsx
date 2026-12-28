import Image from 'next/image';
import { NextSeo } from 'next-seo';
import type { GetServerSidePropsResult } from 'next';
import { withServerSideAtomi } from '@/adapters/atomi/next';
import { buildTime } from '@/adapters/external/core';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useConfig } from '@/adapters/external/Provider';
import { usePageSEO } from '@/lib/seo';
import { handoffLink, platformOf, StoreLink, storeUrl } from '@/lib/store-link';

// Friend invite links are shared as t.lazytax.club/f/{code} (redirected here), or
// on pichu as this host's /f/{code}. With the neon app installed, the OS opens the
// app (Universal/App Links), which sends the inviter a friend request to accept.
// Everyone else lands here.
// This page has two jobs: the Open Graph card that WhatsApp, Messages and
// others render when the link is shared, and showing the code for someone who
// installs the app later. It calls no API: the code is meaningless without the
// recipient's sign-in.
interface Props {
  code: string;
  /** This phone's store (with the invite for the app to open after install), or the home page. */
  store: string;
  /** iPhone: the invite link the button copies for the app to find after install. */
  copyLink: string | null;
}

export default function FriendInvitePage({ code, store, copyLink }: Props) {
  const { common } = useConfig();
  const appName = common.app.name;
  const seo = usePageSEO({
    title: `Be my friend on ${appName}`,
    description: 'Keep each other honest on your habits. Open the invite to send me a friend request.',
    canonical: `/f/${code}/`,
    image: '/og-invite.png',
    noIndex: true,
  });

  return (
    <>
      <NextSeo {...seo} />
      {/* Layout already renders the page-level <main>; keep this a plain section. */}
      <section className="flex min-h-[60vh] items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardHeader className="items-center">
            <Image src="/mascot.png" alt={`${appName} mascot`} width={96} height={96} className="mx-auto mb-4" />
            <CardTitle>You&apos;re invited to be friends on {appName}</CardTitle>
            <CardDescription>
              Friends on {appName} can be told when one of you misses a habit, so you keep each other honest.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Got the app? Open this link on your phone, or in the app go to Profile → Friends → Enter a code:
            </p>
            <p className="font-mono text-2xl font-semibold tracking-wider">{code}</p>
            <p className="text-xs text-muted-foreground">
              This sends them a friend request. You become friends once they accept it.
            </p>
            <Button asChild className="w-full">
              <StoreLink href={store} copy={copyLink}>
                Discover {appName}
              </StoreLink>
            </Button>
          </CardContent>
        </Card>
      </section>
    </>
  );
}

/** The page's props for a code and a phone; notFound for anything that can't be a code. */
export function friendInviteProps(
  code: unknown,
  userAgent: string | undefined,
  site: { landscape: string; appUrl: string; neon: { bundleId: string; appleId: string } },
): GetServerSidePropsResult<Props> {
  const raw = typeof code === 'string' ? code.toLowerCase() : '';
  if (!/^[a-z0-9]{4,32}$/.test(raw)) return { notFound: true };
  const platform = platformOf(userAgent);
  const invite = handoffLink(site.landscape, site.appUrl, `/f/${raw}`);
  return {
    props: {
      code: raw,
      store: storeUrl(platform, site.neon, invite ?? undefined),
      copyLink: platform === 'ios' ? invite : null,
    },
  };
}

// SSR so any code renders, and so link-preview crawlers (which don't run JS)
// get the Open Graph tags in the HTML.
export const getServerSideProps = withServerSideAtomi({ ...buildTime, guard: 'public' }, async (context, { config }) =>
  friendInviteProps(context.params?.code, context.req.headers['user-agent'], {
    landscape: config.server.landscape,
    appUrl: config.common.app.url,
    neon: config.server.neon,
  }),
);
