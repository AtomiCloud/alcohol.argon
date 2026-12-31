import { Band, Card, Mark, pads, Perk, Sec } from '@/components/skin/art';
import { useStakesOn } from '@/lib/features';

export default function Differentiation() {
  const stakes = useStakesOn();
  const others = [
    {
      title: 'Free habit trackers',
      body: (
        <>
          <strong>No accountability.</strong> Reminders are easy to ignore. Basic features hidden behind paywalls.
        </>
      ),
    },
    stakes
      ? {
          title: 'Stake‑based apps',
          body: (
            <>
              <strong>Buggy, punitive, and pricey</strong> ($20–99/mo). Photo verification adds friction; incentives
              misaligned.
            </>
          ),
        }
      : {
          title: 'Solo trackers',
          body: (
            <>
              <strong>Nobody notices when you slip.</strong> Without friends or proof, it is easy to quietly stop.
            </>
          ),
        },
    {
      title: 'Gamified apps',
      body: (
        <>
          Fun at first, but <strong>points don’t translate</strong> to lasting behavior change.
        </>
      ),
    },
  ];
  const approach = [
    'Low friction',
    stakes ? 'optional real stakes' : 'friend accountability',
    'earned flexibility',
    'milestone rewards',
    'monthly rhythm',
  ];

  return (
    <Sec
      className="flat"
      style={pads(190, 130, 2)}
      art={<Band d={[1.05, -100, -452]} p={[0.6, -210, -262]} dh={290} ph={190} />}
    >
      <h2 className="hand h2">
        Why we<span className="ap">’</span>re different from other habit apps
      </h2>
      <p className="lead">
        We learned from what <u className="ro">doesn’t work</u> to build what <u>does</u>.
      </p>
      <div className="g3">
        {others.map(o => (
          <Card key={o.title} className="c0">
            <h3>
              <Mark />
              {o.title}
            </h3>
            <p>{o.body}</p>
          </Card>
        ))}
      </div>
      <Card className="c0 good">
        <h3 style={{ fontSize: 22 }}>
          <Mark ok />
          Our approach
        </h3>
        <p className="eq">
          {approach.map((a, i) => (
            <span key={a}>
              {i > 0 && ' + '}
              <mark>{a}</mark>
            </span>
          ))}{' '}
          = lasting change.
        </p>
        <ul style={{ padding: 0, listStyle: 'none' }}>
          <Perk>Monthly skips, plus automatic freezes on paid plans, so accountability never feels punitive.</Perk>
          <Perk>
            {stakes
              ? 'Milestone rewards and transparent donations that celebrate the streaks you earn.'
              : 'Milestone rewards that celebrate the streaks you earn.'}
          </Perk>
          <Perk>
            Built-in 30-day reset prompts help you reflect, review progress, and refocus so your habits evolve with your
            season.
          </Perk>
        </ul>
      </Card>
    </Sec>
  );
}
