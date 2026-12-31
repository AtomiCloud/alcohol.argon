import { type ReactNode, useState } from 'react';
import { ChevronRight, CircleHelp, Minus } from 'lucide-react';
import { Tooltip } from 'react-tooltip';
import 'react-tooltip/dist/react-tooltip.css';
import { Card, Motes, Perk, Scene } from '@/components/skin/art';
import { GoButton } from '@/components/skin/GoButton';
import { UltimatePic } from '@/components/skin/pictures';
import { TIER_LIMITS, type PaidTier, type Tier } from '@/lib/billing/pricing';
import { type CatalogPlan, isV2FreezePolicy, planFreezeCopy } from '@/lib/billing/freeze-copy';
import { useStakesOn } from '@/lib/features';

const skipTooltip = (stakes: boolean) =>
  stakes
    ? "Voluntary skipping of a habit. Won't damage your streak or charge you. Manual use only."
    : "Voluntary skipping of a habit. Won't damage your streak. Manual use only.";

/** The habit limit on a plan card, from the live catalog; with no catalog it names no number. */
function habitsLabel(plans: CatalogPlan[] | null, tier: Tier): string {
  const plan = plans?.find(p => p.key === tier);
  if (plan?.habitsUnlimited) return 'Unlimited habits';
  const max = plan?.habitsMax;
  if (max != null && max > 0) return tier === 'free' ? `${max} habits with streak tracking` : `Up to ${max} habits`;
  if (tier === 'free') return 'Habits with streak tracking';
  return tier === 'pro' ? 'More habits' : 'Unlimited habits';
}

/** A plan line with a ? that opens its explanation. */
function Help({ label, tooltip }: { label: ReactNode; tooltip: string }) {
  return (
    <>
      <span>{label}</span>
      <button
        type="button"
        aria-label={`About ${typeof label === 'string' ? label : 'this'}: ${tooltip}`}
        className="help"
        data-tooltip-id="pricing-tooltip"
        data-tooltip-content={tooltip}
        data-tooltip-place="top"
      >
        <CircleHelp size={15} aria-hidden />
      </button>
    </>
  );
}

function LimitItem({ label, tooltip }: { label: string; tooltip: string }) {
  return (
    <Perk>
      <Help label={label} tooltip={tooltip} />
    </Perk>
  );
}

function SkipsItem({ tier }: { tier: Tier }) {
  const stakes = useStakesOn();
  return <LimitItem label={`${TIER_LIMITS[tier].skipsMonthly} skips a month`} tooltip={skipTooltip(stakes)} />;
}

function VacationsItem({ tier }: { tier: PaidTier }) {
  const stakes = useStakesOn();
  return (
    <LimitItem
      label={`${TIER_LIMITS[tier].vacationWindowsYearly} vacations a year`}
      tooltip={`Pause your entire account when you're on holiday or business trips. No check-ins required, no streaks broken${stakes ? ', no charges accumulated' : ''}. Up to ${TIER_LIMITS[tier].vacationMaxDays} days each.`}
    />
  );
}

function FreezeItem({ plans, tier }: { plans: CatalogPlan[] | null; tier: Tier }) {
  const copy = planFreezeCopy(plans, tier);
  if (!copy) return null;
  // No freezes on Free: a dash, not a tick.
  if (copy.label === 'No freezes') {
    return (
      <li className="perk">
        <Minus size={21} style={{ color: 'var(--dash)', flex: 'none', marginTop: 2 }} aria-hidden />
        <span className="mut">
          <Help label={copy.label} tooltip={copy.tooltip} />
        </span>
      </li>
    );
  }
  return <LimitItem label={copy.label} tooltip={copy.tooltip} />;
}

// The freeze rules behind the option-B card copy. Shown only when zinc says that policy is live.
function FreezeRules({ plans }: { plans: CatalogPlan[] }) {
  const cap = (tier: PaidTier) => plans.find(p => p.key === tier)?.freezeBase ?? 0;
  return (
    <details className="fz">
      <summary>
        <ChevronRight size={19} aria-hidden />
        How do freezes work?
      </summary>
      <ul>
        <li>A freeze is used automatically on a day you miss. One freeze protects all your habits that day.</li>
        <li>
          Pro starts with {cap('pro')} and Ultimate with {cap('ultimate')}. You get them once per account: renewing,
          cancelling or subscribing again does not refill them.
        </li>
        <li>
          Earn 1 freeze for each perfect week, Sunday to Saturday, starting with your first full week. Complete every
          habit that is due. Vacation days are excused. Skips, frozen days and misses do not count, and a week needs at
          least 1 completion.
        </li>
        <li>Unused freezes carry over, up to your plan&apos;s limit.</li>
        <li>If you downgrade, freezes above the new limit are removed for good.</li>
      </ul>
    </details>
  );
}

const PRICE = {
  monthly: { pro: { original: 9.99, launch: 4.99 }, ultimate: { original: 14.99, launch: 7.99 } },
  annual: { pro: { original: 109.99, launch: 54.99 }, ultimate: { original: 159.99, launch: 74.99 } },
} as const;

const fmt = (n: number) => n.toFixed(2);

function PaidPrice({ tier, period }: { tier: PaidTier; period: 'monthly' | 'annual' }) {
  const p = PRICE[period][tier];
  return (
    <>
      <div className="price">
        USD ${fmt(p.launch)}
        <small> /{period === 'monthly' ? 'month' : 'year'}</small>
      </div>
      <p className="was">
        <s>${fmt(p.original)}</s> Launch price, locked in forever
      </p>
      {period === 'annual' && (
        <p className="soon">Annual billing coming soon. Billed monthly at launch prices for now.</p>
      )}
    </>
  );
}

const PLAN_INK = { free: 11, pro: 23, ultimate: 37 };

export default function Pricing({ plans = null }: { plans?: CatalogPlan[] | null }) {
  const [period, setPeriod] = useState<'monthly' | 'annual'>('monthly');
  const stakes = useStakesOn();

  return (
    <section id="pricing" className="sec flat pr0">
      <div className="wide">
        <div className="ph">
          <div>
            <h2 className="hand h2">Pricing plans for every habit builder</h2>
            <p className="lead">Launch discount: Lock in these prices forever when you subscribe now.</p>
          </div>
          <div className="seg">
            <button type="button" onClick={() => setPeriod('monthly')} aria-pressed={period === 'monthly'}>
              Monthly
            </button>
            <button type="button" onClick={() => setPeriod('annual')} aria-pressed={period === 'annual'}>
              Annual
            </button>
          </div>
        </div>
        <div className="g3 pls">
          <Card className="pl free" seed={PLAN_INK.free}>
            <div className="pltop">
              <div className="price">Free Forever</div>
              <p className="mut sb">Perfect for getting started</p>
            </div>
            <ul>
              <Perk>{habitsLabel(plans, 'free')}</Perk>
              <Perk>{stakes ? 'Optional stakes (you control amount)' : 'Friend accountability'}</Perk>
              <SkipsItem tier="free" />
              <FreezeItem plans={plans} tier="free" />
            </ul>
          </Card>
          <Card className="pl pro" seed={PLAN_INK.pro}>
            <div className="tags">
              <span>Most Popular</span>
              <span>Launch Exclusive</span>
            </div>
            <PaidPrice tier="pro" period={period} />
            <p className="mut sb">
              <b>Pro.</b> Everything in Free, plus:
            </p>
            <ul>
              <Perk>{habitsLabel(plans, 'pro')}</Perk>
              <SkipsItem tier="pro" />
              <VacationsItem tier="pro" />
              <FreezeItem plans={plans} tier="pro" />
              <LimitItem
                label="Flexible habits"
                tooltip="Set goals like '3 times per week' instead of daily. Perfect for gym, meditation, or any habit that doesn't need to be daily."
              />
              <Perk>Tuned notifications</Perk>
              <Perk>Milestone rewards (free months)</Perk>
              {stakes && <Perk>We donate USD $5 at 100 days</Perk>}
            </ul>
            <GoButton href="/billing/checkout?tier=pro">Get Pro</GoButton>
          </Card>
          <Card className="pl ult" seed={PLAN_INK.ultimate}>
            <div className="tags">
              <span>Best Value</span>
              <span>Launch Exclusive</span>
            </div>
            <PaidPrice tier="ultimate" period={period} />
            <p className="mut sb">
              <b>Ultimate.</b> Everything in Pro, plus:
            </p>
            <ul>
              <Perk>{habitsLabel(plans, 'ultimate')}</Perk>
              <SkipsItem tier="ultimate" />
              <VacationsItem tier="ultimate" />
              <FreezeItem plans={plans} tier="ultimate" />
              {stakes && (
                <LimitItem
                  label="Debt cap"
                  tooltip="Set a maximum amount you can donate per month. This prevents overspending and gives you full control over your budget."
                />
              )}
              <LimitItem
                label="Future device sync"
                tooltip="Sync with Garmin, Apple Watch, todo lists, and other productivity tools. Coming soon."
              />
              {stakes && <Perk>We donate USD $15 at 100 days</Perk>}
              <Perk>Priority support</Perk>
            </ul>
            <GoButton two href="/billing/checkout?tier=ultimate">
              Get Ultimate
            </GoButton>
          </Card>
        </div>

        {isV2FreezePolicy(plans) && <FreezeRules plans={plans} />}

        <div className="lau">
          <div className="clip" aria-hidden>
            <Scene
              d={[0.735, -190, -275]}
              p={[0.62, -690, -60]}
              dStyle={{ inset: 0 }}
              pStyle={{
                left: 0,
                right: 0,
                bottom: 0,
                height: 490,
                WebkitMask: 'linear-gradient(transparent 12%,#000 55%)',
                mask: 'linear-gradient(transparent 12%,#000 55%)',
              }}
              inBox
            />
            <i className="veil" />
            <Motes className="only-d" n={16} seed={13} style={{ left: 560, top: 30, width: 470, height: 280 }} />
            <Motes className="only-p" n={9} seed={13} style={{ left: 40, bottom: 10, width: 270, height: 190 }} />
          </div>
          <div>
            <h3 className="hand">Launch Discount: Lock It In</h3>
            <p className="mut">Join now to lock in the launch price forever and unlock limited, high-touch perks:</p>
            {[
              ['Founders Badge:', 'A profile tag that celebrates founding members'],
              ['Priority support:', 'Direct line to the team with fast-track responses'],
              ['Feature influence:', 'Vote on upcoming features and join private betas'],
            ].map(([t, d]) => (
              <p key={t} className="al">
                <span className="chip sky">All</span>
                <span>
                  <b>{t}</b> {d}
                </span>
              </p>
            ))}
          </div>
          <UltimatePic />
        </div>
      </div>
      <Tooltip
        id="pricing-tooltip"
        className="max-w-[220px] !bg-slate-900 dark:!bg-slate-100 !text-white dark:!text-slate-900 !opacity-100 z-50"
        clickable
        openOnClick
        closeOnEsc
        closeOnScroll={false}
        events={['click']}
      />
    </section>
  );
}
