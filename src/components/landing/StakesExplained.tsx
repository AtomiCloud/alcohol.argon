import Image from 'next/image';
import { Card, Sec } from '@/components/skin/art';
import { useStakesOn } from '@/lib/features';

// Only about money stakes: hidden while they are switched off.
export default function StakesExplained() {
  if (!useStakesOn()) return null;
  return (
    <Sec className="flat">
      <h2 className="hand h2">Flexible Stakes: Unique and User-Centric</h2>
      <div className="g2 rev">
        <Card className="c0">
          <div className="relative mb-4 aspect-[16/10] w-full">
            <Image src="/images/stakes-control-fs8.png" alt="Stakes control visual" fill className="object-contain" />
          </div>
          <h3>Controlled Options</h3>
          <ul className="lst">
            <li>Customizable Stakes: Choose stakes for habits or opt out.</li>
            <li>Adjustable Amounts: Start small with $1, $2, or $5.</li>
            <li>Charity Selection: Choose from a curated list.</li>
          </ul>
          <h3 style={{ marginTop: 16 }}>Transparent Management</h3>
          <ul className="lst">
            <li>Track Missed Days: Visible at the top of the app.</li>
            <li>Monthly Billing: No surprise charges.</li>
            <li>Charitable Contributions: 100% of funds go to charity post-fees.</li>
          </ul>
        </Card>
        <Card className="c0">
          <div className="relative mb-4 aspect-[16/10] w-full">
            <Image src="/images/stakes-flexibility-fs8.png" alt="Flexibility visual" fill className="object-contain" />
          </div>
          <h3>Enhanced Flexibility</h3>
          <ul className="lst">
            <li>Habit Scheduling: Accommodate 3x per week routines.</li>
            <li>Earning Freezes: Automatic protection mechanisms.</li>
            <li>Strategic Breaks: Monthly skips and vacation mode available.</li>
          </ul>
          <h3 style={{ marginTop: 16 }}>Integrity Focused</h3>
          <ul className="lst">
            <li>Honor-Based System: No photo verification required, fostering genuine self-improvement.</li>
          </ul>
        </Card>
      </div>
    </Sec>
  );
}
