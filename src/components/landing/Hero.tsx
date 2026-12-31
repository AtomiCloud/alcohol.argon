import { CircleCheck } from 'lucide-react';
import { Blades, Motes, Scene } from '@/components/skin/art';
import { GoButton } from '@/components/skin/GoButton';
import { HeroPic } from '@/components/skin/pictures';
import { useClaims } from '@/lib/auth/providers';
import { usePlausible } from '@/lib/tracker/usePlausible';
import { TrackingEvents } from '@/lib/events';
import { useStakesOn } from '@/lib/features';

export default function Hero() {
  const [t, v] = useClaims();
  const track = usePlausible();
  const stakes = useStakesOn();
  const isAuthed = t === 'ok' && v[0] && v[1]?.value.isAuthed;

  return (
    <section className="sec paper hero0">
      <Scene className="brush" d={[0.81, -157, 0]} dStyle={{ left: 0, right: 0, top: 0, bottom: -34 }} bottom />
      <Scene className="fade" p={[0.48, -461, 0]} pStyle={{ left: 0, right: 0, top: 0, height: 426 }} />
      <i className="veil only-d" aria-hidden />
      <div className="stage" aria-hidden>
        <i className="moon only-d" style={{ left: 800, top: -190, width: 620, height: 620 }} />
        <i className="moon only-p" style={{ left: 150, top: -60, width: 300, height: 300 }} />
        <HeroPic />
        <Blades className="only-d" left={700} top={545} width={440} k={1.05} />
        <Blades className="only-p" left={40} top={316} width={310} k={0.72} />
        <Motes className="only-d" n={30} style={{ left: 560, top: 230, width: 680, height: 400 }} />
        <Motes className="only-p" n={16} big={0.8} style={{ left: 120, top: 150, width: 260, height: 210 }} />
      </div>
      <div className="box">
        <div>
          <p className="hand tag">Prove it. Share it. Stick to it.</p>
          <h1 className="hand h1">
            Finally, a habit tracker{' '}
            <span className="nb und">
              that works
              <svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden>
                <path d="M2 6C40 1 70 9 108 5S170 3 198 7" />
              </svg>
            </span>
          </h1>
          <p className="lead">
            {stakes
              ? 'Simple daily check-ins. Optional stakes that donate to charity. Rewards when you succeed.'
              : 'Simple daily check-ins. Friends who keep you accountable. Rewards when you succeed.'}
          </p>
          <p className="lead">Get started in under a minute.</p>
          <div className="cta">
            <GoButton
              icons
              onClick={() => {
                track(TrackingEvents.Landing.Hero.CTA.Clicked);
                window.location.assign(isAuthed ? '/app' : '/api/logto/sign-in');
              }}
            >
              {isAuthed ? 'Open your app' : 'Get started'}
            </GoButton>
          </div>
          <div className="cta2">
            {/* biome-ignore lint/a11y/useValidAnchor: Valid hash navigation with tracking */}
            <a href="#how-it-works" onClick={() => track(TrackingEvents.Landing.Hero.HowItWorksLink.Clicked)}>
              See how it works →
            </a>
            <a
              href="/research"
              className="chip sky"
              onClick={() => track(TrackingEvents.Landing.Hero.ResearchLink.Clicked)}
            >
              <CircleCheck size={16} aria-hidden />
              Backed by Research
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
