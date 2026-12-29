import Image from 'next/image';
import { useState } from 'react';
import { NextSeo } from 'next-seo';
import type { GetServerSidePropsResult } from 'next';
import { withServerSideAtomi } from '@/adapters/atomi/next';
import { buildTime } from '@/adapters/external/core';
import { useConfig } from '@/adapters/external/Provider';
import { usePageSEO } from '@/lib/seo';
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
      className="min-h-11 min-w-[84px] rounded-[13px] bg-[#fffcf4] px-4 text-base font-semibold text-[#513523] shadow-[inset_0_1px_#fff,0_1.5px_#e3dccb,0_2px_6px_rgba(20,48,74,.12)] dark:bg-[#454559] dark:text-[#fff3e2] dark:shadow-[inset_0_1px_rgba(255,255,255,.12),0_1.5px_#1d1d2b,0_2px_6px_rgba(0,0,0,.3)]"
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
      <section className="relative flex min-h-svh flex-col items-center bg-[#fff3de] px-3.5 pb-6 pt-12 text-[#513523] [background-image:radial-gradient(circle_at_4%_72%,#ffe4b1,transparent_62%),radial-gradient(circle_at_98%_20%,#d4efff,transparent_55%)] dark:bg-[#262638] dark:text-[#fff3e2] dark:[background-image:radial-gradient(circle_at_4%_72%,#503125,transparent_62%),radial-gradient(circle_at_98%_20%,#203451,transparent_55%)]">
        <div className="flex w-full max-w-[362px] flex-1 flex-col">
          <Image
            src="/images/wisp-hello.webp"
            alt="Wisp the sloth waves hello"
            width={176}
            height={188}
            priority
            className="mx-auto mt-6"
          />
          <h1 className="pb-1.5 pt-3.5 text-center font-['Gaegu',cursive] text-[34px] font-bold leading-[1.08] [word-spacing:-0.17em]">
            A friend invited you
          </h1>
          <p className="text-center text-[17px] leading-[1.4]">Be friends on {appName}</p>
          <div className="mt-6 rounded-[22px] bg-[#fffcf4] p-4 shadow-[0_1px_3px_rgba(20,48,74,.08),0_5px_16px_-8px_rgba(20,48,74,.3)] dark:bg-[#363647]">
            <p className="text-base font-semibold">Friend code</p>
            <div className="mt-1 flex items-center justify-between gap-3">
              <p className="font-mono text-[32px] font-bold leading-tight tracking-wide">{code}</p>
              <CopyButton code={code} />
            </div>
            <p className="mt-2 text-[17px] leading-[1.4]">In the app, open Friends. Tap “Have a code? Enter it”.</p>
          </div>
          <div className="min-h-10 flex-1" />
          <p className="pb-4 text-center text-[17px] leading-[1.4]">Your friend has to say yes too.</p>
          <StoreLink
            href={store}
            copy={copyLink}
            className="flex min-h-[50px] w-full items-center justify-center rounded-[13px] bg-[#416078] px-3.5 py-2 text-base font-semibold text-white shadow-[inset_0_1px_rgba(255,255,255,.28),0_1.5px_#2b3f4f,0_2px_4px_rgba(20,48,74,.15),0_10px_24px_-10px_rgba(20,48,74,.5)] dark:bg-[#85caff] dark:text-[#132f45] dark:shadow-[inset_0_1px_rgba(255,255,255,.28),0_1.5px_#5885a8,0_2px_4px_rgba(20,48,74,.15),0_10px_24px_-10px_rgba(20,48,74,.5)]"
          >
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
