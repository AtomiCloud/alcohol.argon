import { describe, expect, it } from 'bun:test';
import { fetchQuestsOn } from '@/lib/store-link';
import { serverRender } from './server-render';

const { default: QuestInvitePage, questCode, fetchQuestLink, platformOf, storeUrl } = await import('@/pages/c/[code]');
type Props = Parameters<typeof QuestInvitePage>[0];

const render = (props: Props) => serverRender('/c/[code]', QuestInvitePage, props);

const answer = (status: number, body: unknown) =>
  (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

// zinc's LinkPreviewRes for a quest Mia shared, with Sam already in it.
const mia = {
  inviterUsername: 'Mia',
  name: 'Sunday crew',
  cover: null,
  task: 'Walk 20 min',
  habit: 'Walk',
  goalAmount: 20,
  goalUnit: 'min',
  daysOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  lengthDays: 30,
  memberCount: 2,
  expiresAt: '2027-01-03T10:00:00Z',
};

describe('questCode', () => {
  it('keeps the code as neon reads it, case and all', () => {
    expect(questCode('k7Pq2XwT9a')).toBe('k7Pq2XwT9a');
  });

  it.each([
    ['too short', 'abc12'],
    ['too long', 'a'.repeat(33)],
    ['a path', '../etc'],
    ['punctuation', 'ab_cd-ef'],
    ['missing', undefined],
  ])('rejects a code that is %s', (_, raw) => {
    expect(questCode(raw)).toBeNull();
  });
});

describe('fetchQuestLink', () => {
  it('reads the inviter and the goal from zinc’s anonymous preview', async () => {
    let url = '';
    const fetchFn = (async (u: string) => {
      url = u;
      return new Response(JSON.stringify(mia));
    }) as unknown as typeof fetch;
    expect(await fetchQuestLink('https://zinc', 'k7Pq2XwT9a', fetchFn)).toEqual({
      kind: 'live',
      preview: { inviter: 'Mia', goal: 'Walk 20 min a day', memberCount: 2 },
    });
    expect(url).toBe('https://zinc/api/v1.0/Challenge/link/k7Pq2XwT9a/preview');
  });

  it('says "a day" only when the quest is every day', async () => {
    const weekdays = { ...mia, daysOfWeek: ['Monday', 'Wednesday', 'Friday'] };
    const state = await fetchQuestLink('https://zinc', 'k7Pq2XwT9a', answer(200, weekdays));
    expect(state?.kind === 'live' && state.preview.goal).toBe('Walk 20 min');
  });

  it('says a quest is full only when zinc says full: true', async () => {
    const full = await fetchQuestLink(
      'https://zinc',
      'k7Pq2XwT9a',
      answer(200, { ...mia, memberCount: 20, full: true }),
    );
    expect(full).toEqual({ kind: 'full', preview: { inviter: 'Mia', goal: 'Walk 20 min a day', memberCount: 20 } });
    // An older zinc sends no flag: still a live invite.
    expect((await fetchQuestLink('https://zinc', 'k7Pq2XwT9a', answer(200, mia)))?.kind).toBe('live');
    const open = await fetchQuestLink('https://zinc', 'k7Pq2XwT9a', answer(200, { ...mia, full: false }));
    expect(open?.kind).toBe('live');
  });

  it('tells an expired link (410) from an ended quest (409)', async () => {
    expect(await fetchQuestLink('https://zinc', 'OLD0000', answer(410, {}))).toEqual({ kind: 'expired' });
    expect(await fetchQuestLink('https://zinc', 'END0000', answer(409, {}))).toEqual({ kind: 'ended' });
  });

  it('falls back to the plain invite on 404, 429, bad bodies and network errors', async () => {
    expect(await fetchQuestLink('https://zinc', 'GONE000', answer(404, {}))).toBeNull();
    expect(await fetchQuestLink('https://zinc', 'BUSY000', answer(429, {}))).toBeNull();
    expect(await fetchQuestLink('https://zinc', 'ODD0000', answer(200, { name: 'x' }))).toBeNull();
    const down = (async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;
    expect(await fetchQuestLink('https://zinc', 'DOWN000', down)).toBeNull();
  });
});

describe('fetchQuestsOn', () => {
  it('is on only when zinc says quests: true', async () => {
    expect(await fetchQuestsOn('https://zinc', answer(200, { quests: true }))).toBe(true);
    expect(await fetchQuestsOn('https://zinc', answer(200, { quests: false }))).toBe(false);
    expect(await fetchQuestsOn('https://zinc', answer(200, { quests: 'true' }))).toBe(false);
  });

  it('is off for a zinc without the endpoint (404), errors and network failures', async () => {
    expect(await fetchQuestsOn('https://zinc', answer(404, { quests: true }))).toBe(false);
    expect(await fetchQuestsOn('https://zinc', answer(500, {}))).toBe(false);
    const down = (async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;
    expect(await fetchQuestsOn('https://zinc', down)).toBe(false);
  });
});

describe('store links', () => {
  const neon = { bundleId: 'cloud.durian.raichu.alcohol.neon.app', appleId: '6838175857' };

  it('sends each phone to its own store, and computers home', () => {
    const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15';
    const pixel = 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile';
    expect(storeUrl(platformOf(iphone), neon)).toBe('https://apps.apple.com/app/id6838175857');
    expect(storeUrl(platformOf(pixel), neon)).toBe(
      'https://play.google.com/store/apps/details?id=cloud.durian.raichu.alcohol.neon.app',
    );
    expect(storeUrl(platformOf('Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)'), neon)).toBe('/');
    expect(storeUrl('ios', { ...neon, appleId: '' })).toBe('/');
  });
});

describe('/c/[code] page', () => {
  const live = { kind: 'live' as const, preview: { inviter: 'Mia', goal: 'Walk 20 min a day', memberCount: 2 } };
  const phone = {
    store: 'https://apps.apple.com/app/id6838175857',
    appLink: 'cloud.durian.raichu.alcohol.neon.app://quest?code=k7Pq2XwT9a',
  };

  it('names only the friend who shared it, and opens the app with the code', () => {
    const { body, head } = render({ code: 'k7Pq2XwT9a', state: live, ...phone });
    expect(body).toContain('Mia saved you a spot');
    expect(body).toContain('Walk 20 min a day');
    expect(body).toContain('+1');
    expect(body).toContain('Get LazyTax, free');
    expect(body).toContain('href="https://apps.apple.com/app/id6838175857"');
    expect(body).toContain('href="cloud.durian.raichu.alcohol.neon.app://quest?code=k7Pq2XwT9a"');
    expect(head).toContain('<meta property="og:title" content="Mia saved you a spot"/>');
    expect(head).toMatch(/<meta property="og:image" content="[^"]*\/og-quest\.png"\/>/);
    // The page is the whole screen: no site navbar or footer.
    expect(body).not.toContain('<nav');
    expect(body).not.toContain('<footer');
  });

  it('shows one face and no "+" when the inviter is alone', () => {
    const alone = { ...live, preview: { ...live.preview, memberCount: 1 } };
    const { body } = render({ code: 'k7Pq2XwT9a', state: alone, ...phone });
    expect(body).not.toContain('+0');
    expect(body).not.toContain('+1');
  });

  it('says it expired only when zinc says so', () => {
    expect(render({ code: 'OLD0000', state: { kind: 'expired' }, ...phone }).body).toContain('This link has expired');
    const unknown = render({ code: 'GONE000', state: null, ...phone }).body;
    expect(unknown).toContain('A friend saved you a spot');
    expect(unknown).not.toContain('expired');
  });

  it('offers to start your own when the quest is full, with no spot saved', () => {
    const full = { kind: 'full' as const, preview: { ...live.preview, memberCount: 20 } };
    const { body } = render({ code: 'k7Pq2XwT9a', state: full, ...phone });
    expect(body).toContain('This quest is full');
    expect(body).toContain('Start the same one with your friends.');
    expect(body).toContain('Get the app and start your own');
    expect(body).toContain('Walk 20 min a day');
    expect(body).not.toContain('saved you a spot');
    expect(body).not.toContain('Get LazyTax, free');
    // The app's own page offers Start my own too.
    expect(body).toContain('I have the app');
  });

  it('hides "I have the app" on a computer', () => {
    const { body } = render({ code: 'k7Pq2XwT9a', state: live, store: '/', appLink: null });
    expect(body).not.toContain('I have the app');
    expect(body).toContain('href="/"');
  });
});
