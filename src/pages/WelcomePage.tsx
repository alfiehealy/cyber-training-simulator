import type { FormEvent } from 'react';
import { useCallback, useId, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Button } from '../components/Button';
import { Choice } from '../components/Choice';
import { focusOptions } from '../content/labels';
import { Logo } from '../components/Logo';
import { usePageTitle } from '../components/usePageTitle';
import { config } from '../config';
import { welcomeMessage } from '../content/welcome';
import { useTraining } from '../state/training';
import { ExamineSurface } from '../surfaces/SurfaceView';
import styles from './WelcomePage.module.css';

export function WelcomePage() {
  const { state, dispatch, startDemo } = useTraining();
  const navigate = useNavigate();
  const { from } = (useLocation().state ?? {}) as { from?: string };
  const nameId = useId();
  const [name, setName] = useState(state.profile.name);
  const [focus, setFocus] = useState(state.profile.focus);
  usePageTitle('Welcome');

  const begin = (event: FormEvent) => {
    event.preventDefault();
    dispatch({ type: 'profile', profile: { name: name.trim(), focus, welcomed: true } });
    void navigate(from ?? '/');
  };

  const explore = () => {
    startDemo();
    void navigate('/');
  };

  return (
    <div className={styles.layout}>
      <div className={styles.intro}>
        <p className={styles.brand}>
          <Logo size={26} />
          {config.productName}
        </p>
        <div>
          <h1>Would you have noticed?</h1>
          <p>
            Most security incidents start with an ordinary request on a busy day. These exercises
            put you in front of realistic messages, calls and screens, and ask what you would do.
          </p>
        </div>
        <form className={styles.form} onSubmit={begin}>
          <div className={styles.field}>
            <label htmlFor={nameId}>
              Your name <span>(optional)</span>
            </label>
            <input
              id={nameId}
              type="text"
              autoComplete="name"
              maxLength={60}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <Choice
            legend="What does most of your work involve?"
            options={focusOptions}
            value={focus}
            onChange={setFocus}
          />
          <div className={styles.actions}>
            <Button type="submit">Start training</Button>
            <Button variant="quiet" onClick={explore}>
              Look round with sample data
            </Button>
          </div>
          <p className={styles.privacy}>
            There is no account. Your name and results stay in this browser.
          </p>
        </form>
      </div>
      <TryIt />
    </div>
  );
}

function TryIt() {
  const [marks, setMarks] = useState<string[]>([]);
  const toggle = useCallback(
    (segment: string) =>
      setMarks((current) =>
        current.includes(segment) ? current.filter((id) => id !== segment) : [...current, segment],
      ),
    [],
  );
  const latest = welcomeMessage.signals.find((signal) => signal.segment === marks.at(-1));

  return (
    <section className={styles.try} aria-labelledby="try-it">
      <div className={styles.prompt}>
        <h2 id="try-it">Try it on this one</h2>
        <p>Select any part that makes you suspicious.</p>
      </div>
      <div>
        <ExamineSurface
          surface={welcomeMessage.surface}
          label="Example message"
          marks={marks}
          locked={false}
          onToggle={toggle}
        />
      </div>
      <div className={styles.response} aria-live="polite">
        {latest && (
          <>
            <h3>{latest.title}</h3>
            <p>{latest.why}</p>
          </>
        )}
      </div>
    </section>
  );
}
