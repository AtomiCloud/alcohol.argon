import { describe, expect, it } from 'bun:test';
import { serverRender } from './server-render';

const APP_URL = 'https://lazytax.club';

const { default: FriendInvitePage, friendInviteProps } = await import('@/pages/f/[code]');

const neon = { bundleId: 'cloud.durian.pichu.alcohol.neon.app', appleId: '6837944912' };
const off = { questsOn: async () => false, appUrl: APP_URL, neon };
const on = { questsOn: async () => true, appUrl: 'https://argon-pichu.test', neon };
const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15';
const pixel = 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile';

const ssr = (code: string | undefined) => friendInviteProps(code, undefined, off);
const home = { store: '/', copyLink: null };

// What a link previewer gets for /f/{code}: the page rendered through _app on the server.
const render = (code: string) => serverRender('/f/[code]', FriendInvitePage, { code, ...home });

describe('/f/[code] getServerSideProps', () => {
  it('lower-cases a valid code and passes it to the page', async () => {
    expect(await ssr('K7m2QD')).toEqual({ props: { code: 'k7m2qd', ...home } });
  });

  it('accepts codes of 4 and 32 characters', async () => {
    expect(await ssr('abcd')).toEqual({ props: { code: 'abcd', ...home } });
    expect(await ssr('a'.repeat(32))).toEqual({ props: { code: 'a'.repeat(32), ...home } });
  });

  it.each([
    ['a code that is too short', 'abc'],
    ['a code that is too long', 'a'.repeat(33)],
    ['a code with punctuation', 'abc-def'],
    ['a path', '../etc'],
    ['an empty code', ''],
    ['a missing code', undefined],
  ])('returns notFound for %s', async (_, code) => {
    expect(await ssr(code)).toEqual({ notFound: true });
  });
});

describe('/f/[code] store link', () => {
  it('with quests on, hands the invite to the app: Play referrer on Android, a copied link on iPhone', async () => {
    expect(await friendInviteProps('K7m2QD', pixel, on)).toEqual({
      props: {
        code: 'k7m2qd',
        store:
          'https://play.google.com/store/apps/details?id=cloud.durian.pichu.alcohol.neon.app&referrer=https%3A%2F%2Fargon-pichu.test%2Ff%2Fk7m2qd',
        copyLink: null,
      },
    });
    expect(await friendInviteProps('K7m2QD', iphone, on)).toEqual({
      props: {
        code: 'k7m2qd',
        store: 'https://apps.apple.com/app/id6837944912',
        copyLink: 'https://argon-pichu.test/f/k7m2qd',
      },
    });
  });

  it('with quests off, sends phones to the plain store and copies nothing', async () => {
    expect(await friendInviteProps('k7m2qd', pixel, off)).toEqual({
      props: {
        code: 'k7m2qd',
        store: 'https://play.google.com/store/apps/details?id=cloud.durian.pichu.alcohol.neon.app',
        copyLink: null,
      },
    });
    expect(await friendInviteProps('k7m2qd', iphone, off)).toEqual({
      props: { code: 'k7m2qd', store: 'https://apps.apple.com/app/id6837944912', copyLink: null },
    });
  });
});

describe('/f/[code] zinc', () => {
  it('asks zinc for the switch only for a phone with a valid code', async () => {
    let asks = 0;
    const counting = {
      ...on,
      questsOn: async () => {
        asks++;
        return true;
      },
    };
    const desktop = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15';
    await friendInviteProps('k7m2qd', desktop, counting);
    await friendInviteProps('k7m2qd', undefined, counting); // a link-preview crawler
    await friendInviteProps('bad-code', pixel, counting);
    expect(asks).toBe(0);
    await friendInviteProps('k7m2qd', pixel, counting);
    expect(asks).toBe(1);
  });
});

describe('/f/[code] page', () => {
  it('shows the code in the server HTML', () => {
    const { body } = render('k7m2qd');
    expect(body).toContain('>k7m2qd<');
    expect(body).not.toContain('>Loading...<');
  });

  it('tells how to use the code, that the inviter says yes too, and never that it expires', () => {
    const { body } = render('k7m2qd');
    expect(body).toContain('A friend invited you');
    expect(body).toContain('In the app, open Friends. Tap “Have a code? Enter it”.');
    expect(body).toContain('Your friend has to say yes too.');
    expect(body).toContain('>Copy<');
    expect(body).not.toContain('I have the app');
    // The page is the whole screen: no site navbar or footer.
    expect(body).not.toContain('<nav');
    expect(body).not.toMatch(/\bdays?\b|expire/i);
  });

  it('serves the invite link-preview tags with an absolute image URL', () => {
    const { head } = render('k7m2qd');
    expect(head).toContain(`<meta property="og:image" content="${APP_URL}/og-friend.png"/>`);
    expect(head).toContain('<meta property="og:title" content="Be my friend on LazyTax"/>');
    expect(head).toContain(
      '<meta property="og:description" content="Keep each other honest on your habits. Open the invite to send me a friend request."/>',
    );
    expect(head).toContain(`<meta property="og:url" content="${APP_URL}/f/k7m2qd/"/>`);
    expect(head).toContain('<meta name="twitter:card" content="summary_large_image"/>');
  });
});
