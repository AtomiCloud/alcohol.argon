import type { GetServerSidePropsResult } from 'next';
import { withServerSideAtomi } from '@/adapters/atomi/next';
import { buildTime } from '@/adapters/external/core';
import Head from 'next/head';
import Link from 'next/link';
import { Art, Card, Sec } from '@/components/skin/art';
import { HeadArt } from '@/components/skin/HeadArt';
import HowWeMakeMoney from '@/components/landing/HowWeMakeMoney';
import StakesExplained from '@/components/landing/StakesExplained';
import Transparency from '@/components/landing/Transparency';
import { useStakesOn } from '@/lib/features';

export default function AboutPage() {
  const stakes = useStakesOn();
  return (
    <>
      <Head>
        <title>About LazyTax: Accountability Built by Habit Nerds</title>
        <meta
          name="description"
          content="Learn how LazyTax helps people build habits that stick, the principles we follow, and the team behind the product."
        />
      </Head>
      <Sec className="paper mid head0" style={{ zIndex: 1 }} art={<HeadArt />}>
        <span className="chip sky">About</span>
        <h1 className="hand h1">We build guardrails that make good habits inevitable</h1>
        <p className="lead">
          LazyTax started as a personal system for staying accountable without shame or overwhelm. Today we help
          thousands of people layer gentle {stakes ? 'stakes' : 'accountability'}, earned flexibility, and celebration
          into the habits that matter.
        </p>
        <div className="cta">
          <Link href="/why-lazytax" className="btn">
            See why it works
          </Link>
          <Link href="/pricing" className="btn two">
            Explore pricing
          </Link>
        </div>
      </Sec>

      <Sec className="flat">
        <div className="g2 top0">
          <div>
            <h2 className="hand h2">Our mission</h2>
            <p>
              Build the most compassionate accountability system on earth. We believe change sticks when you combine
              lightweight habits, {stakes ? 'transparent stakes' : 'real accountability'}, and meaningful celebration.
              LazyTax provides the rails so you can focus on doing the reps.
            </p>
            <p>
              Every product decision is measured against one question: will this help you stay consistent on your best
              days <em>and</em> protect you on the hectic ones? If the answer is no, it doesn&apos;t ship.
            </p>
          </div>
          <div>
            <h2 className="hand h2">How we ship</h2>
            <Card className="sh">
              <b>Evidence-first.</b> We lean on behavioural science, coaching research, and 1:1 interviews to guide the
              roadmap.
            </Card>
            <Card className="sh">
              <b>Small loops.</b> Weekly releases keep the product evolving while protecting your streaks.
            </Card>
            {stakes ? (
              <Card className="sh">
                <b>Transparent impact.</b> When you miss and donate, 100% goes to the charity you choose, and receipts
                are published publicly.
              </Card>
            ) : (
              <Card className="sh">
                <b>Private by default.</b> Only the friends you choose see your misses, and we never sell your data.
              </Card>
            )}
          </div>
        </div>
      </Sec>

      <HowWeMakeMoney />
      <StakesExplained />
      <Transparency />

      <Sec className="flat">
        <div className="g2 team">
          <div>
            <h2 className="hand h2">Meet the Team</h2>
            <p>
              We&apos;re a diverse group of product builders and behavioral design enthusiasts based in Singapore, Kuala
              Lumpur, and San Francisco. With over a decade of experience, we specialize in helping founders create
              lasting habits.
            </p>
            <p>
              Interested in collaboration or insights on behavioral design? We welcome exchanges with others committed
              to long-term success.
            </p>
          </div>
          <div className="touch">
            <Art name="hello" width={150} />
            <Card className="c0">
              <h3>Get in Touch</h3>
              <p>
                Email us at{' '}
                <a className="blue" style={{ fontWeight: 700 }} href="mailto:hello@lazytax.club">
                  hello@lazytax.club
                </a>{' '}
                or join the LazyTax Club community to share feedback, success stories, or ideas.
              </p>
              <div className="cta">
                <a className="btn sm" href="mailto:hello@lazytax.club">
                  Email the Team
                </a>
                <a className="btn two sm" href="https://discord.gg/gaW49rPp" target="_blank" rel="noopener noreferrer">
                  Join the community
                </a>
              </div>
            </Card>
          </div>
        </div>
      </Sec>
    </>
  );
}

// Server rendered so the page knows whether money stakes are on (_stakesOn).
export const getServerSideProps = withServerSideAtomi(
  { ...buildTime, guard: 'public' },
  async (): Promise<GetServerSidePropsResult<Record<string, never>>> => ({ props: {} }),
);
