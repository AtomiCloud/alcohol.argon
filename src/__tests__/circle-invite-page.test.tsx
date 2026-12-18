import { describe, expect, it } from 'bun:test';
import { serverRender } from './server-render';

const { default: CircleInvitePage, circleCode, fetchCirclePreview } = await import('@/pages/c/[code]');

const render = (code: string, preview: { circleName: string; expiresAt: string | null } | null) =>
  serverRender('/c/[code]', CircleInvitePage, { code, preview });

const answer = (status: number, body: unknown) =>
  (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe('circleCode', () => {
  it('keeps the code as neon reads it, case and all', () => {
    expect(circleCode('LUNCH7')).toBe('LUNCH7');
    expect(circleCode('ab_c-D')).toBe('ab_c-D');
    expect(circleCode('a'.repeat(64))).toBe('a'.repeat(64));
  });

  it.each([
    ['too short', 'abc'],
    ['too long', 'a'.repeat(65)],
    ['a path', '../etc'],
    ['punctuation', 'ab.cd'],
    ['missing', undefined],
  ])('rejects a code that is %s', (_, raw) => {
    expect(circleCode(raw)).toBeNull();
  });
});

describe('fetchCirclePreview', () => {
  it('reads the circle name from zinc’s anonymous preview', async () => {
    let url = '';
    const fetchFn = (async (u: string) => {
      url = u;
      return new Response(JSON.stringify({ circleName: 'Lunch crew', expiresAt: '2027-03-15T04:00:00Z' }));
    }) as unknown as typeof fetch;
    expect(await fetchCirclePreview('https://zinc', 'LUNCH7', fetchFn)).toEqual({
      circleName: 'Lunch crew',
      expiresAt: '2027-03-15T04:00:00Z',
    });
    expect(url).toBe('https://zinc/api/v1.0/Circle/link/LUNCH7/preview');
  });

  it('falls back to the generic invite on 404, 429, bad bodies and network errors', async () => {
    expect(await fetchCirclePreview('https://zinc', 'GONE00', answer(404, {}))).toBeNull();
    expect(await fetchCirclePreview('https://zinc', 'BUSY00', answer(429, {}))).toBeNull();
    expect(await fetchCirclePreview('https://zinc', 'ODD000', answer(200, { circleName: '' }))).toBeNull();
    const down = (async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;
    expect(await fetchCirclePreview('https://zinc', 'DOWN00', down)).toBeNull();
  });
});

describe('/c/[code] page', () => {
  it('names the circle and links back into the app', () => {
    const { body, head } = render('LUNCH7', { circleName: 'Lunch crew', expiresAt: '2027-03-15T04:00:00Z' });
    expect(body).toContain('Join Lunch crew');
    expect(body).toContain('This link works until 15 Mar.');
    expect(body).toContain('href="https://t.lazytax.club/c/LUNCH7"');
    expect(head).toContain('<meta property="og:title" content="Join Lunch crew on LazyTax"/>');
  });

  it('shows the generic invite when zinc has no live link', () => {
    const { body } = render('GONE00', null);
    expect(body).toContain('You’re invited to join a circle');
    expect(body).not.toContain('works until');
  });
});
