import { Bell, Snowflake } from 'lucide-react';
import { Art, at, Card, Daub, Fly, Pic, Tick } from './art';

// The pictures beside each part of the pages: each old sloth drawing keeps its idea, with Wisp in it.
// Sizes and places come from the approved mockup ("New skin, painted").

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

/** Step 1: a small habit, ticked off day after day. */
export function CalendarPic() {
  return (
    <Pic w={420} h={318}>
      <Daub w={420} h={318} z={0.8} sx={900} sy={330} />
      <Art name="crawl" width={250} style={at(118, -17, { zIndex: 3 })} />
      <Card className="cal solid" style={at(50, 110, { width: 320 })}>
        <div className="d">
          {DAYS.map(d => (
            <b key={d}>{d}</b>
          ))}
        </div>
        <div className="g">
          {Array.from({ length: 15 }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed grid of days
            <i key={i} className={i < 8 ? 'on' : ''}>
              {i < 8 && <Tick />}
            </i>
          ))}
        </div>
      </Card>
    </Pic>
  );
}

/** Step 2: one tap, done. */
export function CheckInPic() {
  return (
    <Pic w={420} h={300}>
      <Daub w={420} h={300} z={0.8} sx={480} sy={440} />
      <Art name="wave" width={218} style={at(8, 8)} />
      <Card className="solid" style={at(214, 96, { zIndex: 2, width: 200, padding: 18, textAlign: 'center' })}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left' }}>
          <Art name="walk" width={44} className="" style={{ height: 44, borderRadius: 11 }} />
          <b style={{ fontSize: 16, lineHeight: 1.25 }}>
            Walk
            <br />
            20 min
          </b>
        </div>
        <span className="okc">
          <Tick />
        </span>
        <b className="hand" style={{ fontSize: 27 }}>
          Done!
        </b>
      </Card>
    </Pic>
  );
}

/** Step 3: Wisp says hi, and a friend gets a heads up. */
export function FriendsPic() {
  return (
    <Pic w={420} h={258}>
      <Daub w={420} h={258} z={0.62} sx={830} sy={230} />
      <Art name="hello" width={178} style={at(120, 0)} />
      <Card className="solid" style={at(24, 176, { zIndex: 2, width: 372, padding: '17px 18px' })}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span className="tile" style={{ background: 'var(--sky)', color: 'var(--skyi)' }}>
            <Bell size={24} />
          </span>
          <div>
            <b style={{ display: 'block', fontSize: 17, lineHeight: 1.3 }}>Kay missed a day</b>
            <span className="mut" style={{ fontSize: 15 }}>
              Say hi and help them back
            </span>
          </div>
        </div>
      </Card>
    </Pic>
  );
}

/** Step 4: a scarf and a freeze for the cold days. */
export function FreezePic() {
  return (
    <Pic w={420} h={300}>
      <Daub w={420} h={300} z={0.75} sx={560} sy={130} />
      <Art name="scarf" width={210} style={at(76, 20)} />
      <Card className="snow solid" style={at(292, 40)}>
        <Snowflake size={58} />
      </Card>
      <span className="ab" style={at(48, 62, { color: 'var(--acc)' })}>
        <Snowflake size={28} />
      </span>
      <span className="ab" style={at(330, 206, { color: 'var(--acc)' })}>
        <Snowflake size={36} />
      </span>
    </Pic>
  );
}

/** Step 5: Wisp cheers out of a gift, with the milestone days. */
export function GiftPic() {
  return (
    <Pic w={420} h={320}>
      <Daub w={420} h={320} z={0.8} sx={1130} sy={430} />
      <Art name="cheer" width={224} style={at(98, 0)} />
      <i className="cs" style={at(84, 298, { width: 252, height: 32 })} />
      <Art name="gift" width={228} style={at(96, 180, { zIndex: 2 })} />
      <span className="note hand" style={at(338, 80)}>
        50
      </span>
      <span className="note hand" style={at(34, 112, { transform: 'rotate(-6deg)', fontSize: 26 })}>
        200
      </span>
    </Pic>
  );
}

/** Research: Wisp with a magnifying glass, among charts. */
export function LabPic() {
  return (
    <Pic w={420} h={330}>
      <Daub w={420} h={330} z={0.8} sx={60} sy={420} />
      <Art name="search" width={262} style={at(76, 14)} />
      <Card className="ch solid" style={at(0, 40, { transform: 'rotate(-6deg)' })}>
        <svg width="74" height="56" viewBox="0 0 74 56" fill="none" strokeWidth="10" aria-hidden>
          <path d="M12 52V34" stroke="var(--bk2)" />
          <path d="M30 52V22" stroke="var(--bk4)" />
          <path d="M48 52V12" stroke="var(--acc)" />
          <path d="M66 52V4" stroke="var(--bk3)" />
        </svg>
      </Card>
      <Card className="ch solid" style={at(326, 28, { transform: 'rotate(7deg)' })}>
        <svg
          width="70"
          height="56"
          viewBox="0 0 70 56"
          fill="none"
          stroke="var(--acc)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M4 48l18-16 14 9L64 8" />
          <path d="M50 8h14v14" />
        </svg>
      </Card>
      <Card className="ch solid" style={at(334, 196, { transform: 'rotate(-5deg)' })}>
        <Tick />
      </Card>
    </Pic>
  );
}

/** The launch perks: Ultimate Wisp with his crown, and a butterfly. */
export function UltimatePic() {
  return (
    <Pic w={340} h={300} mx={292}>
      <Art name="ultimate" width={232} style={at(48, 2)} />
      <Fly width={54} style={at(272, 64)} />
    </Pic>
  );
}

/** The home page's hero: Wisp asleep on a pile of books. Placed by .hpic in skin.css. */
export function HeroPic() {
  return (
    <div className="hpic" aria-hidden>
      <div>
        <i className="cs" style={at(0, 366, { width: 470, height: 52 })} />
        <Art name="books" width={412} style={at(28, 198)} eager />
        <Art name="sleep" width={400} style={at(34, 27, { zIndex: 2 })} eager />
        <span className="hand ab" style={at(400, 42, { fontSize: 30 })}>
          z
        </span>
        <span className="hand ab" style={at(422, 14, { fontSize: 38 })}>
          z
        </span>
        <span className="hand ab" style={at(448, -22, { fontSize: 48 })}>
          z
        </span>
      </div>
    </div>
  );
}
