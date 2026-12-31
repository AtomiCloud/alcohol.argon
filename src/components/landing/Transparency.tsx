import Image from 'next/image';
import { Card, Sec } from '@/components/skin/art';
import { useStakesOn } from '@/lib/features';

// Only about money stakes: hidden while they are switched off.
export default function Transparency() {
  if (!useStakesOn()) return null;
  return (
    <Sec className="paper">
      <h2 className="hand h2">Complete transparency on where your money goes</h2>
      <p className="cta2" style={{ gap: 8, flexWrap: 'wrap' }}>
        <span className="chip amb">Payments via Airwallex</span>
        <span className="chip sky">Pledge‑powered giving</span>
      </p>
      <div className="g2 rev">
        <Card className="c0">
          <div className="relative mb-4 aspect-[16/10] w-full">
            <Image
              src="/images/transparency-stakes2-fs8.png"
              alt="Stakes transparency"
              fill
              className="object-contain"
            />
          </div>
          <h3>Your missed stakes</h3>
          <p>You → Airwallex (payment) → Us → Pledge.to → Your charity</p>
          <h3 style={{ marginTop: 16 }}>What gets deducted</h3>
          <ul className="lst">
            <li>Airwallex processing fees (~2–3%)</li>
            <li>Pledge.to platform fees (varies by charity)</li>
          </ul>
          <p style={{ marginTop: 8 }}>
            Everything else = <u>100% to charity</u>
          </p>
        </Card>
        <Card className="c0">
          <div className="relative mb-4 aspect-[16/10] w-full">
            <Image src="/images/100day-fs8.png" alt="Milestone donations" fill className="object-contain" />
          </div>
          <h3>100‑day donation (paid plans)</h3>
          <p>
            Comes from our revenue, not your stakes. We donate USD $5 (Pro) or USD $7 (Ultimate) to your chosen charity
            when you hit 100 days.
          </p>
          <h3 style={{ marginTop: 16 }}>Proof</h3>
          <p>
            <u>Monthly livestream of all donations.</u> Full transparency.
          </p>
          <h3 style={{ marginTop: 16 }}>Tax receipts</h3>
          <p>
            Currently unavailable (donations are made in our name). We're working with Pledge.to to enable direct
            tax‑deductible donations in the future.
          </p>
        </Card>
      </div>
    </Sec>
  );
}
