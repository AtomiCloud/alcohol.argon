import Image from 'next/image';
import { Card, Sec } from '@/components/skin/art';
import { useStakesOn } from '@/lib/features';

// Only about money stakes: hidden while they are switched off.
export default function WhyStakesSupport() {
  if (!useStakesOn()) return null;
  return (
    <Sec className="paper">
      <h2 className="hand h2">The science of balanced reinforcement</h2>
      <div className="g2 rev">
        <Card className="c0">
          <div className="relative mb-4 aspect-[16/10] w-full">
            <Image
              src="/images/balanced-accountability-fs8.png"
              alt="Accountability visual"
              fill
              className="object-contain"
            />
          </div>
          <h3>The Accountability Side</h3>
          <p>
            Financial commitment devices work. Studies show{' '}
            <strong>
              30–40% higher success
              <sup>
                <a href="/research#financial-incentives">[1]</a>
              </sup>
            </strong>{' '}
            when money is on the line. But most stake-based apps are buggy, expensive (USD $20–99/month), or punitive.
          </p>
          <p>
            We're different: stakes are <strong>optional</strong>, start small, and <u>100% goes to charity</u>, never
            to us. No perverse incentives. No gotchas.
          </p>
        </Card>
        <Card className="c0">
          <div className="relative mb-4 aspect-[16/10] w-full">
            <Image
              src="/images/balanced-celebration-fs8.png"
              alt="Celebration visual"
              fill
              className="object-contain"
            />
          </div>
          <h3>The Celebration Side</h3>
          <p>
            Research shows{' '}
            <strong>
              higher positive-to-negative
              <sup>
                <a href="/research#positive-reinforcement">[2]</a>
              </sup>
            </strong>{' '}
            feedback creates lasting behavior change. That's why we celebrate every streak, reward milestones with free
            months, and donate USD $5 (Pro) or USD $7 (Ultimate) to charity when you hit 100 days.
          </p>
          <p>
            <u>Accountability keeps you honest. Celebration keeps you going.</u>
          </p>
        </Card>
      </div>
    </Sec>
  );
}
