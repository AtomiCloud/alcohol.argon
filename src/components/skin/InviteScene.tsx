import { Art, Blades, Motes, Scene } from './art';

/** The top of a quest or friend invite: the painting fades into paper, and Wisp waves on the grass. */
export function InviteScene() {
  return (
    <>
      <Scene
        className="fade"
        d={[0.9, -420, -60]}
        p={[0.5, -480, -36]}
        dStyle={{ left: 0, right: 0, top: 0, height: 400 }}
        pStyle={{ left: 0, right: 0, top: 0, height: 400 }}
      />
      <div className="stage" aria-hidden>
        <i className="moon" style={{ left: 140, top: -70, width: 320, height: 320 }} />
        <Blades left={70} top={247} width={250} k={0.95} />
        <Motes n={16} big={0.8} style={{ left: 90, top: 90, width: 290, height: 240 }} />
      </div>
      <Art name="hello" width={186} className="wisp" eager />
    </>
  );
}
