import {
  BookOpenTextIcon,
  ChartBarHorizontalIcon,
  GearSixIcon,
  HouseIcon,
  ListChecksIcon,
} from '@phosphor-icons/react';
import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, useMatches, useNavigate } from 'react-router';
import { Logo } from '../components/Logo';
import { config } from '../config';
import { useTraining } from '../state/training';
import styles from './AppShell.module.css';

const destinations = [
  { to: '/', label: 'Home', icon: HouseIcon },
  { to: '/exercises', label: 'Exercises', icon: ListChecksIcon },
  { to: '/progress', label: 'Progress', icon: ChartBarHorizontalIcon },
  { to: '/guidance', label: 'Guidance', icon: BookOpenTextIcon },
  { to: '/settings', label: 'Settings', icon: GearSixIcon },
];

/** Set as a route's handle for pages that bring their own header. */
export const bare = Symbol('bare');

function DemoStrip({ className }: { className: string }) {
  const { endDemo } = useTraining();
  const navigate = useNavigate();
  return (
    <aside className={className} aria-label="Demonstration">
      <p>
        <strong>Sample data.</strong> This is a fictional learner. Your own record is not affected.
      </p>
      <button
        type="button"
        onClick={() => {
          // An exercise that is open belongs to the sample record, so it is closed first.
          void Promise.resolve(navigate('/')).then(endDemo);
        }}
      >
        Leave the demonstration
      </button>
    </aside>
  );
}

const storageMessages = {
  unavailable:
    'This browser is not letting the site save anything, so your progress will be lost when you close it.',
  recovered:
    'Your saved progress could not be read, so this is a fresh start. The original is still stored in this browser.',
};

export function AppShell() {
  const { demo, storageStatus } = useTraining();
  const { pathname } = useLocation();
  const isBare = useMatches().some(({ handle }) => handle === bare);
  const main = useRef<HTMLElement>(null);
  const strip = isBare ? `${styles.strip} ${styles.stripBare}` : styles.strip!;

  // Swapping the record changes the whole page as surely as moving to another address does.
  const view = `${demo ? 'sample' : 'own'}:${pathname}`;
  const shown = useRef(view);
  useEffect(() => {
    if (shown.current === view) return;
    shown.current = view;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [view]);

  return (
    <>
      <a
        className={styles.skip}
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to content
      </a>
      {!isBare && (
        <header className={styles.header}>
          <div className={styles.inner}>
            <Link to="/" className={styles.brand}>
              <Logo size={24} />
              {config.productName}
            </Link>
            <nav className={styles.nav} aria-label="Main">
              <ul>
                {destinations.map(({ to, label, icon: Glyph }) => (
                  <li key={to}>
                    <NavLink to={to} end={to === '/'} className={styles.link}>
                      <Glyph className={styles.icon} size={22} aria-hidden="true" />
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </header>
      )}
      {demo && <DemoStrip className={strip} />}
      <div role="status">
        {!demo && storageStatus !== 'ok' && (
          <p className={`${strip} ${styles.warning}`}>{storageMessages[storageStatus]}</p>
        )}
      </div>
      <main
        ref={main}
        id="main"
        tabIndex={-1}
        className={isBare ? styles.main : `${styles.main} ${styles.page}`}
      >
        <Outlet />
      </main>
    </>
  );
}
