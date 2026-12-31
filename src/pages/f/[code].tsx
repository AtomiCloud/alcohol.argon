import { useState } from 'react';
import { NextSeo } from 'next-seo';
import type { GetServerSidePropsResult } from 'next';
import { withServerSideAtomi } from '@/adapters/atomi/next';
import { buildTime } from '@/adapters/external/core';
import { useConfig } from '@/adapters/external/Provider';
import { usePageSEO } from '@/lib/seo';
import { Card } from '@/components/skin/art';
import { InviteScene } from '@/components/skin/InviteScene';
import { fetchQuestsOn, handoffLink, platformOf, StoreLink, storeUrl } from '@/lib/store-link';

// Friend invite links are shared as t.lazytax.club/f/{code} (redirected here), or
// on pichu as this host's /f/{code}. With the neon app installed, the OS opens the
// app (Universal/App Links), which sends the inviter a friend request to accept.
// Everyone else lands here.
// This page has two jobs: the Open Graph card that WhatsApp, Messages and
// others render when the link is shared, and showing the code for someone who
// installs the app later. It reads only zinc's public feature flags (whether the app
// takes the invite after install): the code is meaningless without the recipient's sign-in.
interface Props {
  code: string;
  /** This phone's store (with the invite for the app to open after install), or the home page. */
  store: string;
  /** iPhone: the invite link the button copies for the app to find after install. */
  copyLink: string | null;
}

/** "Copy": puts the code on the clipboard and says so for a moment. */
function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // No clipboard (an old browser or a webview): the code stays on screen.
        }
      }}
      className="btn two sm"
    >
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

export default function FriendInvitePage({ code, store, copyLink }: Props) {
  const { common } = useConfig();
  const appName = common.app.name;
  const seo = usePageSEO({
    title: `Be my friend on ${appName}`,
    description: 'Keep each other honest on your habits. Open the invite to send me a friend request.',
    canonical: `/f/${code}/`,
    image: '/og-friend.png',
    noIndex: true,
  });

  return (
    <>
      <NextSeo {...seo} />
      {/* Layout already renders the page-level <main>; keep this a plain section. */}
      <section className="paper inv">
        <InviteScene />
        <div className="col">
          <h1 className="hand">A friend invited you</h1>
          <p>Be friends on {appName}</p>
          <Card className="code solid">
            <b>Friend code</b>
            <div>
              <span>{code}</span>
              <CopyButton code={code} />
            </div>
            <p>In the app, open Friends. Tap “Have a code? Enter it”.</p>
          </Card>
          <div className="grow" />
          <p style={{ marginBottom: 16 }}>Your friend has to say yes too.</p>
          <StoreLink href={store} copy={copyLink} className="btn">
            {`Get ${appName}, free`}
          </StoreLink>
        </div>
      </section>
    </>
  );
}

/** The page's props for a code and a phone; notFound for anything that can't be a code. */
export async function friendInviteProps(
  code: unknown,
  userAgent: string | undefined,
  site: { questsOn: () => Promise<boolean>; appUrl: string; neon: { bundleId: string; appleId: string } },
): Promise<GetServerSidePropsResult<Props>> {
  const raw = typeof code === 'string' ? code.toLowerCase() : '';
  if (!/^[a-z0-9]{4,32}$/.test(raw)) return { notFound: true };
  const platform = platformOf(userAgent);
  // Only a phone installs the app, so only a phone asks zinc: crawlers and
  // computers get the page without waiting on it.
  const questsOn = platform !== 'other' && (await site.questsOn());
  const invite = handoffLink(questsOn, site.appUrl, `/f/${raw}`);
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
    questsOn: () => fetchQuestsOn(config.common.clients.alcohol.zinc.url),
    appUrl: config.common.app.url,
    neon: config.server.neon,
  }),
);
