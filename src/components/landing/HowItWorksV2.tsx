import type { ReactNode } from 'react';
import Link from 'next/link';
import { Band, Card, Mark, Motes, pads, Sec } from '@/components/skin/art';
import { CalendarPic, CheckInPic, FreezePic, FriendsPic, GiftPic } from '@/components/skin/pictures';
import { useStakesOn } from '@/lib/features';

function Line({ ok, children }: { ok?: boolean; children: ReactNode }) {
  return (
    <p className="ln">
      <Mark ok={ok} />
      {ok ? <b>{children}</b> : <span className="mut">{children}</span>}
    </p>
  );
}

export default function HowItWorksV2() {
  const stakes = useStakesOn();
  const steps: { title: string; body: ReactNode; pic: ReactNode }[] = [
    {
      title: 'Start with one small habit',
      body: (
        <>
          <Line>Go to the gym</Line>
          <Line ok>Put on gym clothes</Line>
          <Line>Write 1000 words</Line>
          <Line ok>Open the document for 5 minutes</Line>
          <p style={{ marginTop: 14 }}>
            <u>Research shows: tiny habits stick</u>
            <sup>
              <a href="/research#strategic-habits">[1]</a>
            </sup>{' '}
            Overpromising kills momentum before you start
          </p>
        </>
      ),
      pic: <CalendarPic />,
    },
    {
      title: 'Check in daily',
      body: (
        <>
          <p>
            Simply tap the check-in button. <strong>No photos, no verification, no friction.</strong>
          </p>
          <p>
            Built on <u>trust and self-accountability</u>.
          </p>
        </>
      ),
      pic: <CheckInPic />,
    },
    stakes
      ? {
          title: 'Optional stakes for accountability',
          body: (
            <>
              <p>
                Stake <strong>small amounts</strong> you choose (start with USD 1–2).
              </p>
              <p>
                Miss a day without freezes or skips? That money goes <u>100% to your chosen charity</u>.
              </p>
              <p>This creates real commitment without punishment.</p>
            </>
          ),
          pic: <FriendsPic />,
        }
      : {
          title: 'Friends keep you accountable',
          body: (
            <>
              <p>
                Pick <strong>friends</strong> to keep you honest.
              </p>
              <p>
                Miss a day without a freeze or skip? They <u>get a heads up</u>.
              </p>
              <p>Real accountability, without the pressure.</p>
            </>
          ),
          pic: <FriendsPic />,
        },
    {
      title: 'Earn protection',
      body: (
        <>
          <p>
            Paid plans include freezes that <strong>auto-protect</strong> your streaks when life happens. See{' '}
            <Link href="/pricing" className="u">
              current plan details
            </Link>
            .
          </p>
          <p>Get monthly skips. Pause habits during vacation.</p>
          <p>
            We <u>reward consistency with flexibility</u>.
          </p>
        </>
      ),
      pic: <FreezePic />,
    },
    {
      title: 'Celebrate your success',
      body: (
        <>
          <p>
            <span className="chip amb">Your first 50-day streak</span>
          </p>
          <p>Free month on us.</p>
          {stakes && (
            <>
              <p>
                <span className="chip sky">Your first 100-day streak</span>
              </p>
              <p>We donate USD $5 to charity in your honor (Pro) or USD $7 (Ultimate).</p>
            </>
          )}
          <p>
            <span className="chip sky">Your first 200 &amp; 500-day streaks</span>
          </p>
          <p>More free months.</p>
          <p>
            When you succeed, we <u>{stakes ? 'invest in the causes you care about' : 'celebrate with you'}</u>.
          </p>
        </>
      ),
      pic: <GiftPic />,
    },
  ];

  return (
    <Sec
      id="how-it-works"
      className="paper"
      style={pads(230, 150, 1)}
      art={
        <>
          <Band d={[0.75, -50, -385]} p={[0.5, -440, -250]} dh={280} ph={190} />
          <Motes
            className="only-d"
            n={16}
            seed={7}
            style={{ left: 'calc(50% - 80px)', bottom: 20, width: 660, height: 190 }}
          />
          <Motes className="only-p" n={9} seed={7} style={{ left: 90, bottom: 20, width: 290, height: 120 }} />
        </>
      }
    >
      <h2 className="hand h2">Two sides of the same commitment</h2>
      <div className="steps0">
        {steps.map((s, i) => (
          <div key={s.title} className={`st${i % 2 ? ' flip' : ''}`}>
            <Card className="c0">
              <h3>
                <span className="num hand">{i + 1}</span>
                {s.title}
              </h3>
              {s.body}
            </Card>
            {s.pic}
          </div>
        ))}
      </div>
    </Sec>
  );
}
