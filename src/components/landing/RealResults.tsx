import { CircleCheck } from 'lucide-react';
import { Sec } from '@/components/skin/art';
import { LabPic } from '@/components/skin/pictures';

const bullets = [
  { text: 'The average habit takes 66 days to become automatic', ref: 1, href: '/research#habit-formation' },
  { text: 'Adding accountability doubles goal achievement rates', ref: 2, href: '/research#goal-setting' },
  {
    text: 'Starting with ONE habit = 80% higher success than multiple changes',
    ref: 3,
    href: '/research#strategic-habits',
  },
  {
    text: 'Higher positive-to-negative feedback ratios optimize discipline and achievement',
    ref: 4,
    href: '/research#positive-reinforcement',
  },
];

export default function RealResults() {
  return (
    <Sec className="cool">
      <h2 className="hand h2">Validated by research</h2>
      <p className="lead">
        LazyTax isn’t just another app. <u>It’s built on proven behavioral science.</u>
      </p>
      <div className="g2">
        <ul style={{ padding: 0, listStyle: 'none' }}>
          {bullets.map(b => (
            <li key={b.text} className="rs">
              <CircleCheck size={23} style={{ color: 'var(--acc)', marginTop: 2, flex: 'none' }} aria-hidden />
              <span>
                {b.text}
                <sup>
                  <a href={b.href}>[{b.ref}]</a>
                </sup>
              </span>
            </li>
          ))}
        </ul>
        <LabPic />
      </div>
    </Sec>
  );
}
