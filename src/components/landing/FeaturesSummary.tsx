import {
  Zap,
  Shield,
  Heart,
  TrendingUp,
  Gift,
  Pause,
  Calendar,
  Bell,
  DollarSign,
  Link2,
  Lock,
  Users,
} from 'lucide-react';
import { useStakesOn } from '@/lib/features';
import { Art, Card, Sec } from '@/components/skin/art';

type FeatureTier = 'pro' | 'ultimate' | 'both';

interface Feature {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  tier?: FeatureTier;
  tooltipText?: string;
  /** Only about money stakes: left out while they are switched off. */
  stakesOnly?: boolean;
  /** What changes while money stakes are switched off. */
  off?: Partial<Pick<Feature, 'icon' | 'title' | 'description'>>;
}

const features: Feature[] = [
  {
    icon: Zap,
    title: 'Simple Check-Ins',
    description: 'One tap daily. No photos, no verification, no friction.',
  },
  {
    icon: DollarSign,
    title: 'Optional Stakes',
    description: 'Choose your amount (USD $1-2+). 100% goes to your chosen charity if you miss.',
    off: {
      icon: Users,
      title: 'Friend Accountability',
      description: 'Pick friends who get a heads up if you miss a day.',
    },
  },
  {
    icon: Pause,
    title: 'Monthly Skips',
    description: "Voluntary pauses that won't damage your streak or charge you.",
    off: { description: "Voluntary pauses that won't damage your streak." },
  },
  {
    icon: Gift,
    title: 'Milestone Rewards',
    description: 'Free months at 50, 200, 500 days. Charity donation at 100 days.',
    off: { description: 'Free months at 50, 200 and 500 days.' },
  },
  {
    icon: TrendingUp,
    title: 'Clear Analytics',
    description: 'Track streaks, view donation history, and celebrate progress.',
    off: { description: 'Track streaks, see your history, and celebrate progress.' },
  },
  {
    icon: Heart,
    title: 'Transparent Giving',
    description: 'Monthly livestream of all donations. See where every dollar goes.',
    stakesOnly: true,
  },
  {
    icon: Shield,
    title: 'Automatic Freezes',
    description: 'Paid plans include automatic freeze protection; see current plan details.',
    tier: 'both',
    tooltipText: 'Available in Pro and Ultimate plans',
  },
  {
    icon: Calendar,
    title: 'Flexible Habits',
    description: 'Set “X times per week” instead of daily.',
    tier: 'both',
    tooltipText: 'Available in Pro and Ultimate plans',
  },
  {
    icon: Pause,
    title: 'Vacation Mode',
    description: 'Pause everything during holidays or business trips.',
    tier: 'both',
    tooltipText: 'Available in Pro and Ultimate plans',
  },
  {
    icon: Bell,
    title: 'Smart Notifications',
    description: 'Tuned reminders that adapt to your routine.',
    tier: 'both',
    tooltipText: 'Available in Pro and Ultimate plans',
  },
  {
    icon: Link2,
    title: 'External Sync',
    description: 'Connect with Apple Health, Strava, and other fitness apps.',
    tier: 'ultimate',
    tooltipText: 'Available in Ultimate plan only',
  },
  {
    icon: Lock,
    title: 'Debt Cap',
    description: 'Set a maximum monthly limit on potential donations for peace of mind.',
    stakesOnly: true,
    tier: 'ultimate',
    tooltipText: 'Available in Ultimate plan only',
  },
];

// Tile colours, in turn: sky, amber, rose.
const TINT = [
  ['var(--sky)', 'var(--skyi)'],
  ['var(--amber)', 'var(--amberi)'],
  ['var(--rose)', 'var(--rosei)'],
];

export default function FeaturesSummary() {
  const stakes = useStakesOn();
  const shown = stakes ? features : features.filter(f => !f.stakesOnly).map(f => ({ ...f, ...f.off }));
  return (
    <Sec className="flat">
      <h2 className="hand h2">Everything you need to build lasting habits</h2>
      <p className="lead">A complete system designed to help you succeed, from day one to day 500 and beyond.</p>
      <div className="g3 fe">
        {shown.map((feature, idx) => {
          const Icon = feature.icon;
          const [bg, fg] = TINT[idx % 3];
          return (
            <Card key={feature.title} className="c0">
              <span className="tile" style={{ background: bg, color: fg }}>
                <Icon />
              </span>
              <div>
                <h3>{feature.title}</h3>
                <p className="mut">{feature.description}</p>
                {feature.tier && (
                  <p className="bd">
                    {feature.tier !== 'ultimate' && <span className="chip sky">Pro</span>}
                    <span className="chip amb">Ultimate</span>
                  </p>
                )}
              </div>
            </Card>
          );
        })}
        <div className="wz">
          <Art name="sleep" width={330} />
        </div>
      </div>
    </Sec>
  );
}
