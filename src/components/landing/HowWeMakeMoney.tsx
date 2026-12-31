import { Card, Sec } from '@/components/skin/art';
import { formatUsdCents, TIER_PRICING } from '@/lib/billing/pricing';
import { useStakesOn } from '@/lib/features';

export default function HowWeMakeMoney() {
  const stakes = useStakesOn();
  return (
    <Sec className="paper">
      <h2 className="hand h2">Our Revenue Model</h2>
      <div className="g2 rev">
        <Card className="c0">
          <h3>Sources of Revenue:</h3>
          <ul className="lst">
            <li>
              Pro and Ultimate Subscriptions: Offered at USD {formatUsdCents(TIER_PRICING.pro.launchCents)}/month and{' '}
              {formatUsdCents(TIER_PRICING.ultimate.launchCents)}/month, respectively.
            </li>
            <li>Transparent Pricing: No hidden fees.</li>
          </ul>
        </Card>
        <Card className="c0">
          <h3>We Do Not Derive Revenue From:</h3>
          <ul className="lst">
            {stakes && <li>Missed Stakes: Entire amount (less fees) donated to charity.</li>}
            <li>Free Users: Always free for basic access.</li>
            <li>Data Sales: We ensure your information is never sold.</li>
          </ul>
        </Card>
      </div>
      <Card className="c0 good">
        <h3>Why It Matters:</h3>
        {stakes ? (
          <>
            <p>Our approach aligns success with your achievements. Unlike others, we do not profit from losses.</p>
            <p>We only earn when you succeed. Your success = our success.</p>
          </>
        ) : (
          <p>We earn when LazyTax helps you keep your habits, so you stay with us. Your success = our success.</p>
        )}
        <p>We occasionally incur costs for our top users, driven by our commitment to fostering lasting habits.</p>
      </Card>
    </Sec>
  );
}
