import {
  BookOpenTextIcon,
  ChartBarHorizontalIcon,
  GearSixIcon,
  HouseIcon,
  ListChecksIcon,
} from '@phosphor-icons/react';
import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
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

function DemoStrip({ className }: { className: string }) {
  const { endDemo } = useTraining();
  const navigate = useNavigate();
  return (
    <div className={className} role="status">
      <p>
        <strong>Sample data.</strong> This is a fictional learner. Your own record is not affected.
      </p>
      <button
        type="button"
        onClick={() => {
          endDemo();
          void navigate('/');
        }}
      >
        Leave the demonstration
      </button>
    </div>
  );
}

const storageMessages = {
  unavailable:
    'This browser is not letting the site save anything, so your progress will be lost when you close it.',
  recovered:
    'Your saved progress could not be read, so this is a fresh start. The original is still stored in this browser.',
};

export function AppShell({ bare = false }: { bare?: boolean }) {
  const { demo, storageStatus } = useTraining();
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);
  const strip = bare ? `${styles.strip} ${styles.stripBare}` : styles.strip!;

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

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
      {!bare && (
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
      {!demo && storageStatus !== 'ok' && (
        <div className={`${strip} ${styles.warning}`} role="status">
          <p>{storageMessages[storageStatus]}</p>
        </div>
      )}
      <main
        ref={main}
        id="main"
        tabIndex={-1}
        className={bare ? styles.main : `${styles.main} ${styles.page}`}
      >
        <Outlet />
      </main>
    </>
  );
}
