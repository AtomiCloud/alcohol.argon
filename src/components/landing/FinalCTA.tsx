import { Art, Motes, Scene } from '@/components/skin/art';
import { GoButton } from '@/components/skin/GoButton';
import { useClaims } from '@/lib/auth/providers';
import { usePlausible } from '@/lib/tracker/usePlausible';
import { TrackingEvents } from '@/lib/events';

/** The painted panel near the foot of the home page, with Wisp crawling along its top. */
export default function FinalCTA() {
  const [t, v] = useClaims();
  const track = usePlausible();
  const isAuthed = t === 'ok' && v[0] && v[1]?.value.isAuthed;

  return (
    <div className="fin">
      <div className="clip" aria-hidden>
        <Scene d={[0.7, -250, -345]} p={[0.5, -440, -190]} dStyle={{ inset: 0 }} pStyle={{ inset: 0 }} inBox />
        <i className="veil" />
        <Motes className="only-d" n={14} seed={9} style={{ left: 480, top: 10, width: 460, height: 210 }} />
        <Motes className="only-p" n={7} seed={9} style={{ left: '40%', top: 10, width: 190, height: 220 }} />
      </div>
      <Art name="crawl" width={280} />
      <h2 className="hand h2">Ready to build habits that stick?</h2>
      <p className="lead">
        {isAuthed ? 'Jump back in and continue your streak.' : 'Start now. It takes under a minute.'}
      </p>
      <div className="cta">
        <GoButton
          icons
          onClick={() => {
            track(TrackingEvents.Landing.FinalCTA.Clicked);
            window.location.assign(isAuthed ? '/app' : '/api/logto/sign-in');
          }}
        >
          {isAuthed ? 'Open your app' : 'Start your first habit'}
        </GoButton>
      </div>
    </div>
  );
}
