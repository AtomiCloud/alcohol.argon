import type { GetServerSidePropsResult } from 'next';
import { withServerSideAtomi } from '@/adapters/atomi/next';
import { buildTime } from '@/adapters/external/core';
import Head from 'next/head';
import Link from 'next/link';
import FeaturesSummary from '@/components/landing/FeaturesSummary';
import WhyStakesSupport from '@/components/landing/WhyStakesSupport';
import { Sec } from '@/components/skin/art';
import { GoButton } from '@/components/skin/GoButton';
import { HeadArt } from '@/components/skin/HeadArt';

export default function WhyLazyTaxPage() {
  return (
    <>
      <Head>
        <title>Why LazyTax Works: Balanced Accountability & Support</title>
        <meta
          name="description"
          content="Discover how LazyTax combines accountability, celebration, and flexible tooling to help your habits stick."
        />
      </Head>
      <Sec className="paper mid head0" style={{ zIndex: 1 }} art={<HeadArt />}>
        <h1 className="hand h1">Everything you need to build lasting habits.</h1>
        <p className="lead">
          <b style={{ color: 'var(--ink)' }}>The science of balanced reinforcement.</b>
        </p>
        <p className="lead">
          Learn how LazyTax blends commitment devices, flexible guardrails, and celebration mechanics so you never have
          to rebuild momentum from scratch.
        </p>
        <div className="cta">
          <GoButton icons>Start your first habit</GoButton>
          <Link href="/research" className="btn two">
            View the research
          </Link>
        </div>
      </Sec>
      <FeaturesSummary />
      <WhyStakesSupport />
    </>
  );
}

// Server rendered so the page knows whether money stakes are on (_stakesOn).
export const getServerSideProps = withServerSideAtomi(
  { ...buildTime, guard: 'public' },
  async (): Promise<GetServerSidePropsResult<Record<string, never>>> => ({ props: {} }),
);
