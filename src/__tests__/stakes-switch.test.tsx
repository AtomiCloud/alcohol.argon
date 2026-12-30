import { describe, expect, it } from 'bun:test';
import type { AppProps } from 'next/app';
import { fetchFeatures } from '@/lib/features';
import { serverRender } from './server-render';

const pages: [string, AppProps['Component'], object][] = [
  ['/', (await import('@/pages/index')).default, {}],
  ['/pricing', (await import('@/pages/pricing')).default, { plans: ['err', {}] }],
  ['/about', (await import('@/pages/about')).default, {}],
  ['/why-lazytax', (await import('@/pages/why-lazytax')).default, {}],
  ['/research', (await import('@/pages/research')).default, {}],
  ['/blog', (await import('@/pages/blog')).default, {}],
  ['/t/[id]', (await import('@/pages/t/[id]')).default, {}],
];

// Legal pages still talk about plan charges and refunds, so only the stake words are checked.
const legalPages: [string, AppProps['Component']][] = [
  ['/legal', (await import('@/pages/legal')).default],
  ['/legal/terms', (await import('@/pages/legal/terms')).default],
  ['/legal/privacy', (await import('@/pages/legal/privacy')).default],
  ['/legal/refund', (await import('@/pages/legal/refund')).default],
];
const LEGAL_STAKES = /stake|charit|donat|donor|on the line|penalt|debt|forfeit|pledge/i;

// What a payment reviewer must not find on the public site while money stakes are switched off.
const MONEY_STAKES = /stake|charit|donat|on the line|charg|penalt|debt|forfeit/i;

function html(path: string, Page: AppProps['Component'], props: object, stakesOn: boolean): string {
  const { head, body } = serverRender(path, Page, { ...props, _stakesOn: stakesOn });
  // Text only: tags, attributes and image paths are not what a reader sees.
  return `${head} ${body}`
    .replace(/<!-- -->/g, '')
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ');
}

describe('public pages while money stakes are switched off', () => {
  for (const [path, Page, props] of pages) {
    it(`${path} says nothing about stakes, charities or charging`, () => {
      expect(html(path, Page, props, false).match(MONEY_STAKES)?.[0]).toBeUndefined();
    });
  }

  for (const [path, Page] of legalPages) {
    it(`${path} says nothing about stakes, penalties or donations`, () => {
      expect(html(path, Page, {}, false).match(LEGAL_STAKES)?.[0]).toBeUndefined();
    });
  }

  it('shows them again when switched on', () => {
    const [path, Page, props] = pages[0];
    expect(html(path, Page, props, true)).toMatch(/stakes/i);
    const [legalPath, Terms] = legalPages[1];
    expect(html(legalPath, Terms, {}, true)).toMatch(/Habit Staking/);
  });
});

describe('fetchFeatures', () => {
  const answer = (status: number, body: unknown) =>
    (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

  it('has stakes on only when zinc says stakes: true', async () => {
    expect((await fetchFeatures('https://zinc', answer(200, { quests: true, stakes: true }))).stakes).toBe(true);
    expect((await fetchFeatures('https://zinc', answer(200, { quests: true }))).stakes).toBe(false);
    expect((await fetchFeatures('https://zinc', answer(200, { stakes: 'true' }))).stakes).toBe(false);
    expect((await fetchFeatures('https://zinc', answer(500, { stakes: true }))).stakes).toBe(false);
  });
});
