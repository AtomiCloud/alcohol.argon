import { NextSeo } from 'next-seo';
import type { GetServerSidePropsResult } from 'next';
import { useConfig } from '@/adapters/external/Provider';
import { withServerSideAtomi } from '@/adapters/atomi/next';
import { buildTime } from '@/adapters/external/core';
import { usePageSEO } from '@/lib/seo';
import { InviteScene } from '@/components/skin/InviteScene';
import { fetchQuestsOn, handoffLink, platformOf, StoreLink, storeUrl } from '@/lib/store-link';

export { platformOf, storeUrl } from '@/lib/store-link';

// A friend quest link: <this landscape's argon>/c/{code} (zinc Quest:LinkBase), shared
// by any member and live for 7 days. With the neon app installed, the OS opens the
// app's join screen (Universal/App Links, files in app-links/). Everyone else lands here.
// The link is public, so the page names only the friend who shared it, from
// zinc's anonymous preview, and never anyone else in the quest.

export interface QuestPreview {
  inviter: string;
  /** "Walk 20 min a day": the quest's goal, as the app words it. */
  goal: string;
  memberCount: number;
}

/** What zinc says about a code. null: unknown code, or zinc did not answer. */
export type LinkState =
  | { kind: 'live'; preview: QuestPreview }
  /** 20 friends already: the friend can start the same quest with their own friends. */
  | { kind: 'full'; preview: QuestPreview }
  | { kind: 'expired' }
  | { kind: 'ended' }
  | null;

interface Props {
  code: string;
  state: LinkState;
  /** "Get LazyTax, free": this phone's store, or the home page. */
  store: string;
  /** iPhone: the invite link the button copies for the app to find after install. */
  copyLink?: string | null;
  /** "I have the app": the app's own link with the code; null on a computer. */
  appLink: string | null;
}

/** The code as neon reads it from a link; null when it can't be one. */
export function questCode(raw: unknown): string | null {
  return typeof raw === 'string' && /^[A-Za-z0-9]{6,32}$/.test(raw) ? raw : null;
}

/**
 * zinc's anonymous preview of a quest link. 410 means the link expired and
 * 409 that the quest ended; unknown codes (404), rate limits, errors and slow
 * answers all give null, and the page shows its plain invite.
 */
export async function fetchQuestLink(zincUrl: string, code: string, fetchFn: typeof fetch = fetch): Promise<LinkState> {
  try {
    const res = await fetchFn(`${zincUrl}/api/v1.0/Challenge/link/${encodeURIComponent(code)}/preview`, {
      signal: AbortSignal.timeout(2500),
    });
    if (res.status === 410) return { kind: 'expired' };
    if (res.status === 409) return { kind: 'ended' };
    if (!res.ok) return null;
    const body = (await res.json()) as {
      inviterUsername?: unknown;
      name?: unknown;
      task?: unknown;
      daysOfWeek?: unknown;
      memberCount?: unknown;
      full?: unknown;
    };
    if (typeof body.inviterUsername !== 'string' || body.inviterUsername === '') return null;
    const task = typeof body.task === 'string' && body.task !== '' ? body.task : String(body.name ?? '');
    const everyDay = Array.isArray(body.daysOfWeek) && body.daysOfWeek.length === 7;
    return {
      // Older zincs send no `full`: the page then offers Join, as before.
      kind: body.full === true ? 'full' : 'live',
      preview: {
        inviter: body.inviterUsername,
        goal: `${task}${everyDay ? ' a day' : ''}`,
        memberCount: typeof body.memberCount === 'number' ? body.memberCount : 1,
      },
    };
  } catch {
    return null;
  }
}

function words(state: LinkState, appName: string): { title: string; line: string | null } {
  if (state?.kind === 'live') return { title: `${state.preview.inviter} saved you a spot`, line: state.preview.goal };
  if (state?.kind === 'full') return { title: 'This quest is full', line: state.preview.goal };
  if (state?.kind === 'expired') return { title: 'This link has expired', line: 'Ask your friend for a new one' };
  if (state?.kind === 'ended') return { title: 'This quest has ended', line: `Start your own in ${appName}` };
  return { title: 'A friend saved you a spot', line: null };
}

/** A friend's face: their first letter in a ring, as in the app. */
function Face({ children, open }: { children: string; open?: boolean }) {
  return <span className={open ? 'face new' : 'face ok'}>{children}</span>;
}

export default function QuestInvitePage({ code, state, store, copyLink = null, appLink }: Props) {
  const { common } = useConfig();
  const appName = common.app.name;
  const { title, line } = words(state, appName);
  const live = state?.kind === 'live' ? state.preview : null;
  const full = state?.kind === 'full';
  const faces = state?.kind === 'live' || state?.kind === 'full' ? state.preview : null;
  const seo = usePageSEO({
    title: live ? title : `Join my quest on ${appName}`,
    description: live ? (line ?? '') : 'Do a habit together with friends.',
    canonical: `/c/${code}/`,
    image: '/og-quest.png',
    noIndex: true,
  });

  return (
    <>
      <NextSeo {...seo} />
      <section className="paper inv">
        <InviteScene />
        <div className="col">
          <h1 className="hand">{title}</h1>
          {line && <p className="mut">{line}</p>}
          {full && <p style={{ paddingTop: 12, fontSize: 18 }}>Start the same one with your friends.</p>}
          {faces && (
            <div className="faces" style={{ marginTop: 18 }}>
              <Face>{faces.inviter.charAt(0).toUpperCase()}</Face>
              {faces.memberCount > 1 && <Face open>{`+${faces.memberCount - 1}`}</Face>}
            </div>
          )}
          <div className="grow" />
          <StoreLink href={store} copy={copyLink} className="btn">
            {full ? 'Get the app and start your own' : `Get ${appName}, free`}
          </StoreLink>
          {appLink && state?.kind !== 'ended' && (
            <a href={appLink} className="have">
              I have the app
            </a>
          )}
        </div>
      </section>
    </>
  );
}

// SSR so link-preview crawlers (which don't run JS) get the Open Graph tags,
// and so the friend's name is in the HTML.
export const getServerSideProps = withServerSideAtomi(
  { ...buildTime, guard: 'public' },
  async (context, { config }): Promise<GetServerSidePropsResult<Props>> => {
    const code = questCode(context.params?.code);
    if (!code) return { notFound: true };
    const zinc = config.common.clients.alcohol.zinc.url;
    const platform = platformOf(context.req.headers['user-agent']);
    // Only a phone installs the app, so only a phone asks for the switch.
    const [state, questsOn] = await Promise.all([
      fetchQuestLink(zinc, code),
      platform === 'other' ? false : fetchQuestsOn(zinc),
    ]);
    const { neon } = config.server;
    const invite = handoffLink(questsOn, config.common.app.url, `/c/${code}`);
    return {
      props: {
        code,
        state,
        store: storeUrl(platform, neon, invite ?? undefined),
        copyLink: platform === 'ios' ? invite : null,
        appLink: platform === 'other' ? null : `${neon.bundleId}://quest?code=${code}`,
      },
    };
  },
);
