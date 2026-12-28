import { describe, expect, it } from 'bun:test';
import { serverRender } from './server-render';

const APP_URL = 'https://lazytax.club';

const { default: FriendInvitePage, friendInviteProps } = await import('@/pages/f/[code]');

const neon = { bundleId: 'cloud.durian.pichu.alcohol.neon.app', appleId: '6837944912' };
const raichu = { landscape: 'raichu', appUrl: APP_URL, neon };
const pichu = { landscape: 'pichu', appUrl: 'https://argon-pichu.test', neon };
const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15';
const pixel = 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile';

const ssr = (code: string | undefined) => friendInviteProps(code, undefined, raichu);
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
  it('on pichu, hands the invite to the app: Play referrer on Android, a copied link on iPhone', () => {
    expect(friendInviteProps('K7m2QD', pixel, pichu)).toEqual({
      props: {
        code: 'k7m2qd',
        store:
          'https://play.google.com/store/apps/details?id=cloud.durian.pichu.alcohol.neon.app&referrer=https%3A%2F%2Fargon-pichu.test%2Ff%2Fk7m2qd',
        copyLink: null,
      },
    });
    expect(friendInviteProps('K7m2QD', iphone, pichu)).toEqual({
      props: {
        code: 'k7m2qd',
        store: 'https://apps.apple.com/app/id6837944912',
        copyLink: 'https://argon-pichu.test/f/k7m2qd',
      },
    });
  });

  it('elsewhere, sends phones to the plain store and copies nothing', () => {
    expect(friendInviteProps('k7m2qd', pixel, raichu)).toEqual({
      props: {
        code: 'k7m2qd',
        store: 'https://play.google.com/store/apps/details?id=cloud.durian.pichu.alcohol.neon.app',
        copyLink: null,
      },
    });
    expect(friendInviteProps('k7m2qd', iphone, raichu)).toEqual({
      props: { code: 'k7m2qd', store: 'https://apps.apple.com/app/id6837944912', copyLink: null },
    });
  });
});

describe('/f/[code] page', () => {
  it('shows the code in the server HTML', () => {
    const { body } = render('k7m2qd');
    expect(body).toContain('>k7m2qd<');
    expect(body).not.toContain('>Loading...<');
  });

  it('says the invite sends a friend request the inviter accepts, and never expires', () => {
    const { body } = render('k7m2qd');
    expect(body).toContain('This sends them a friend request. You become friends once they accept it.');
    expect(body).not.toMatch(/\bdays?\b|expire/i);
  });

  it('serves the invite link-preview tags with an absolute image URL', () => {
    const { head } = render('k7m2qd');
    expect(head).toContain(`<meta property="og:image" content="${APP_URL}/og-invite.png"/>`);
    expect(head).toContain('<meta property="og:title" content="Be my friend on LazyTax"/>');
    expect(head).toContain(
      '<meta property="og:description" content="Keep each other honest on your habits. Open the invite to send me a friend request."/>',
    );
    expect(head).toContain(`<meta property="og:url" content="${APP_URL}/f/k7m2qd/"/>`);
    expect(head).toContain('<meta name="twitter:card" content="summary_large_image"/>');
  });
});
