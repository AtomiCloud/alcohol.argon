import { Band, Motes } from './art';

/** The painted band and drifting lights at the foot of the pricing, why and about page heads. */
export function HeadArt() {
  return (
    <>
      <Band d={[0.7667, -80, -345]} p={[0.5, -330, -240]} dh={300} ph={200} />
      <Motes
        className="only-d"
        n={18}
        seed={17}
        style={{ left: 'calc(50% - 140px)', bottom: 10, width: 740, height: 200 }}
      />
      <Motes className="only-p" n={8} seed={17} style={{ left: 60, bottom: 10, width: 310, height: 130 }} />
    </>
  );
}
