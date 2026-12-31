import type { GetServerSidePropsResult } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import Pricing from '@/components/landing/Pricing';
import { Sec } from '@/components/skin/art';
import { GoButton } from '@/components/skin/GoButton';
import { HeadArt } from '@/components/skin/HeadArt';
import { buildTime } from '@/adapters/external/core';
import { withServerSideAtomi } from '@/adapters/atomi/next';
import type { CatalogPlan } from '@/lib/billing/freeze-copy';
import type { ResultSerial } from '@/lib/monads/result';
import type { Problem } from '@/lib/problem/core';
import { useStakesOn } from '@/lib/features';

type PricingPageProps = { plans: ResultSerial<CatalogPlan[], Problem> };

export default function PricingPage({ plans }: PricingPageProps) {
  const stakes = useStakesOn();
  return (
    <>
      <Head>
        <title>LazyTax Pricing: Plans for Every Habit Builder</title>
        <meta
          name="description"
          content="Compare LazyTax plans and choose the accountability and support level that fits your habit goals."
        />
      </Head>
      <Sec className="paper mid head0" style={{ zIndex: 1 }} art={<HeadArt />}>
        <span className="chip sky">Pricing</span>
        <h1 className="hand h1">Plans that grow with your habits</h1>
        <p className="lead">
          Start for free, add {stakes ? 'optional stakes' : 'friends for accountability'} when you are ready, and scale
          up to unlock freezes, analytics, and deeper guardrails. We keep everything flexible, transparent, and aligned
          with lasting behavior change.
        </p>
        <div className="cta">
          <GoButton icons>Get started</GoButton>
          <Link href="/why-lazytax" className="btn two">
            See why LazyTax works
          </Link>
        </div>
      </Sec>
      <Pricing plans={plans[0] === 'ok' ? plans[1] : null} />
      <Sec className="paper mid">
        <h2 className="hand h2">Still deciding? Talk to the team.</h2>
        <p className="lead">
          We love helping people build systems that stick. Email{' '}
          <a className="u" href="mailto:hello@lazytax.club">
            hello@lazytax.club
          </a>{' '}
          and we&apos;ll help you figure out the right plan for your routines.
        </p>
        <div className="cta">
          <a className="btn two" href="mailto:hello@lazytax.club">
            Contact support
          </a>
        </div>
      </Sec>
    </>
  );
}

// The live plan catalog decides the freeze copy. If it fails, the cards fall back to copy with no freeze numbers.
export const getServerSideProps = withServerSideAtomi(
  { ...buildTime, guard: 'public' },
  async (_, { apiTree }): Promise<GetServerSidePropsResult<PricingPageProps>> => {
    const plans = await apiTree.alcohol.zinc.api.vSubscriptionPlansList({ version: '1.0' });
    return { props: { plans: await plans.serial() } };
  },
);
