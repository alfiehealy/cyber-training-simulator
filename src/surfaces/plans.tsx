import type { ReactNode } from 'react';
import type { SceneSurface } from '../content/types';
import styles from './SceneView.module.css';

function Person({ x, y, name, you }: { x: number; y: number; name: string; you?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r="8" className={you ? styles.you : styles.person} />
      <text x={x + 14} y={y + 5} className={styles.personLabel}>
        {name}
      </text>
    </g>
  );
}

function Label({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} className={styles.label}>
      {children}
    </text>
  );
}

function Desk({ x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  return <rect x={x} y={y} width={width} height={height} rx="3" className={styles.solid} />;
}

const reception = (
  <>
    <path d="M60 -4V210H280M360 210H610V-4" className={styles.wall} />
    <path
      d="M280 210A40 40 0 0 1 320 170V210M360 210A40 40 0 0 0 320 170"
      className={styles.thin}
    />
    <path d="M236 56H404V72Q320 102 236 72Z" className={styles.solid} />
    <Desk x={96} y={96} width={30} height={74} />
    <Desk x={134} y={96} width={30} height={74} />
    <Label x={96} y={190}>
      Seating
    </Label>
    <Label x={470} y={60}>
      To the lifts
    </Label>
    <path d="M470 76H588" className={styles.route} />
    <Label x={378} y={196}>
      Front doors
    </Label>
    <Person x={296} y={34} name="Yusuf" />
    <Person x={410} y={140} name="You" you />
  </>
);

/** Simple drawings of where the learner is standing. The observations carry the same facts in text. */
export const plans: Record<SceneSurface['plan'], ReactNode> = {
  entrance: (
    <>
      <path d="M150 -4V84M150 136V166H560V84M560 40V-4" className={styles.wall} />
      <path d="M150 84A52 52 0 0 1 202 136H150" className={styles.thin} />
      <path d="M560 84A44 44 0 0 1 516 40H560" className={styles.thin} />
      <Desk x={420} y={56} width={76} height={26} />
      <Label x={422} y={104}>
        Reception
      </Label>
      <Label x={215} y={60}>
        Staff corridor
      </Label>
      <Label x={296} y={192}>
        Wellington Street
      </Label>
      <path d="M96 128V206H606V64H580" className={styles.route} />
      <Person x={70} y={76} name="You" you />
      <Person x={96} y={112} name="Him" />
    </>
  ),
  reception,
  'reception-with-visitor': (
    <>
      {reception}
      <Person x={296} y={136} name="Visitor" />
    </>
  ),
  kitchen: (
    <>
      <path d="M60 -4V210H440M520 210H610V-4" className={styles.wall} />
      <path d="M440 210A80 80 0 0 1 520 130V210" className={styles.thin} />
      <Desk x={64} y={8} width={250} height={42} />
      <circle cx="120" cy="29" r="13" className={styles.thin} />
      <circle cx="152" cy="29" r="13" className={styles.thin} />
      <Label x={196} y={34}>
        Worktop
      </Label>
      <Desk x={330} y={8} width={48} height={48} />
      <Label x={336} y={76}>
        Fridge
      </Label>
      <circle cx="230" cy="136" r="34" className={styles.solid} />
      <Label x={210} y={140}>
        Table
      </Label>
      <Desk x={92} y={150} width={28} height={34} />
      <Label x={94} y={144}>
        Bin
      </Label>
      <rect x="136" y="186" width="16" height="7" rx="1" className={styles.person} />
      <text x="158" y="195" className={styles.personLabel}>
        USB stick
      </text>
      <Label x={530} y={196}>
        Office
      </Label>
      <Person x={400} y={140} name="You" you />
    </>
  ),
  lounge: (
    <>
      <path d="M40 -4V210H620M620 60V-4" className={styles.wall} />
      <Desk x={64} y={14} width={150} height={26} />
      <Label x={70} y={58}>
        Bar and coffee machine
      </Label>
      <circle cx="250" cy="130" r="30" className={styles.solid} />
      <rect x="236" y="120" width="28" height="19" rx="2" className={styles.thin} />
      <circle cx="430" cy="130" r="30" className={styles.solid} />
      <circle cx="110" cy="140" r="30" className={styles.solid} />
      <path d="M560 60H620M560 60V110M560 150V210" className={styles.wall} />
      <Label x={572} y={38}>
        Lifts
      </Label>
      <Label x={572} y={136}>
        Corridor
      </Label>
      <path d="M300 88Q430 60 548 128" className={styles.route} />
      <Person x={250} y={84} name="You" you />
      <Person x={384} y={112} name="" />
      <Person x={384} y={152} name="" />
      <text x="372" y="190" className={styles.personLabel}>
        Two people
      </text>
    </>
  ),
  train: (
    <>
      <rect x="36" y="42" width="588" height="126" rx="22" className={styles.wall} />
      {[70, 128, 186, 296, 354, 412, 470].map((x) => (
        <g key={x}>
          <Desk x={x} y={52} width={38} height={34} />
          <Desk x={x} y={124} width={38} height={34} />
        </g>
      ))}
      <Label x={246} y={80}>
        Door
      </Label>
      <path d="M254 42V52M254 158V168" className={styles.wall} />
      <rect x="418" y="58" width="24" height="20" rx="3" className={styles.you} />
      <text x="400" y="110" className={styles.personLabel}>
        Your bag
      </text>
      <Label x={536} y={110}>
        Coach C
      </Label>
      <path d="M560 200H624L612 192M624 200L612 208" className={styles.thin} />
      <Label x={490} y={205}>
        To Hull
      </Label>
    </>
  ),
  'car-park': (
    <>
      <path
        d="M40 12H560M40 12V96M126 12V96M212 12V96M298 12V96M384 12V96M470 12V96M560 12V96"
        className={styles.thin}
      />
      {[56, 228, 314].map((x) => (
        <rect key={x} x={x} y="24" width="54" height="66" rx="10" className={styles.solid} />
      ))}
      <path d="M30 206H470M560 206H624" className={styles.wall} />
      <Label x={480} y={200}>
        Entrance
      </Label>
      <Desk x={404} y={176} width={44} height={14} />
      <Label x={360} y={190}>
        Sign
      </Label>
      <path d="M216 110Q300 148 406 152" className={styles.route} />
      <Person x={166} y={104} name="You" you />
      <Person x={426} y={152} name="Driver" />
    </>
  ),
};
