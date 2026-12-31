import { useEffect, useMemo, useState } from 'react';
import { Quote, Star } from 'lucide-react';
import { Card } from '@/components/skin/art';
import { useStakesOn } from '@/lib/features';

const stats = [
  { label: 'on research list', value: '200+' },
  { label: 'user interviews', value: '50+ hrs' },
  { label: 'behavioral science', value: 'Research‑backed' },
];

const testimonials = [
  {
    name: 'Amanda, Product Lead',
    stakes: true,
    quote:
      'LazyTax finally gave me a system that rewards streaks without punishing the occasional miss. The optional stakes keep me honest, and the freezes make it humane.',
  },
  {
    name: 'Jordan, Founder & Solo Operator',
    quote:
      'I tried every habit app out there. LazyTax is the first one where the incentives actually line up with how I think. The monthly recap email is an instant calibration pulse.',
  },
  {
    name: 'Priya, Health Coach',
    stakes: true,
    quote:
      'Clients love that they can set small stakes and see where every dollar goes. I recommend LazyTax in every onboarding session because the accountability is compassionate.',
  },
];

/** Part of the home page's last section: who uses LazyTax, and what they say. */
export default function SocialProof() {
  const stakes = useStakesOn();
  // Quotes about money stakes are left out while they are switched off.
  const items = useMemo(() => testimonials.filter(t => stakes || !t.stakes), [stakes]);
  const [active, setActive] = useState(0);
  const shown = items[active % items.length];

  useEffect(() => {
    if (items.length < 2) return;
    const timer = window.setInterval(() => setActive(prev => (prev + 1) % items.length), 6000);
    return () => window.clearInterval(timer);
  }, [items.length]);

  return (
    <>
      <span className="chip sky">
        <Star size={15} aria-hidden />
        Trusted by habit builders
      </span>
      <div className="join">
        <h2 className="hand h2">Join hundreds of people building better habits</h2>
        <p className="mut">
          Field-tested with founders, coaches, and operators who want accountability that feels human and keeps them
          focused.
        </p>
      </div>
      <div className="g3 stat">
        {stats.map(s => (
          <Card key={s.label}>
            <b className="hand blue">{s.value}</b>
            <p className="mut">{s.label}</p>
          </Card>
        ))}
      </div>
      <Card as="figure" className="quote">
        <Quote size={30} style={{ color: 'var(--amberi)' }} aria-hidden />
        <blockquote>“{shown.quote}”</blockquote>
        <figcaption>
          <b>{shown.name}</b>
        </figcaption>
        {items.length > 1 && (
          <div className="dots">
            {items.map((t, i) => (
              <button
                key={t.name}
                type="button"
                aria-label={`View testimonial ${i + 1}`}
                aria-pressed={i === active % items.length}
                onClick={() => setActive(i)}
              />
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
