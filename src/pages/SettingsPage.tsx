import type { ChangeEvent } from 'react';
import { useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/Button';
import { Choice } from '../components/Choice';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { datedFilename, download } from '../components/download';
import { focusOptions } from '../content/labels';
import { plural } from '../components/format';
import { usePageTitle } from '../components/usePageTitle';
import type { TrainingState } from '../state/schema';
import { parseTrainingState } from '../state/storage';
import { useTraining } from '../state/training';
import styles from './SettingsPage.module.css';

const MAX_IMPORT_BYTES = 2_000_000;

export function SettingsPage() {
  const { state, dispatch, demo } = useTraining();
  const nameId = useId();
  usePageTitle('Settings');

  return (
    <>
      <h1>Settings</h1>

      <section className={styles.section}>
        <h2>About you</h2>
        <div className={styles.fields}>
          <div className={styles.field}>
            <label htmlFor={nameId}>Name</label>
            <span id={`${nameId}-hint`}>Optional. Appears on your training record.</span>
            <input
              id={nameId}
              type="text"
              autoComplete="name"
              maxLength={60}
              aria-describedby={`${nameId}-hint`}
              value={state.profile.name}
              onChange={(event) =>
                dispatch({ type: 'profile', profile: { name: event.target.value } })
              }
            />
          </div>
          <Choice
            legend="What does most of your work involve?"
            hint="Used only to suggest which exercises to try first."
            options={focusOptions}
            value={state.profile.focus}
            onChange={(focus) => dispatch({ type: 'profile', profile: { focus } })}
          />
        </div>
      </section>

      <section className={styles.section}>
        <h2>Display</h2>
        <div className={styles.fields}>
          <Choice
            legend="Appearance"
            options={[
              { value: 'system', label: 'Match my device' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
            value={state.preferences.theme}
            onChange={(theme) => dispatch({ type: 'preferences', preferences: { theme } })}
          />
          <Choice
            legend="Text size"
            options={[
              { value: 'standard', label: 'Standard' },
              { value: 'large', label: 'Large' },
              { value: 'larger', label: 'Larger' },
            ]}
            value={state.preferences.textSize}
            onChange={(textSize) => dispatch({ type: 'preferences', preferences: { textSize } })}
          />
        </div>
      </section>

      {demo ? (
        <section className={styles.section}>
          <h2>Your data</h2>
          <p className={styles.unavailable}>
            Backups and resetting belong to your own record. Leave the demonstration to use them.
          </p>
        </section>
      ) : (
        <DataSection />
      )}
    </>
  );
}

function DataSection() {
  const { state, dispatch, startDemo } = useTraining();
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ text: string; problem?: boolean }>();
  const [incoming, setIncoming] = useState<TrainingState>();
  const [resetting, setResetting] = useState(false);

  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const imported =
      file.size <= MAX_IMPORT_BYTES ? parseTrainingState(await file.text()) : undefined;
    if (imported) {
      setMessage(undefined);
      setIncoming(imported);
    } else {
      setMessage({
        text: `“${file.name}” is not a backup made by this site, so nothing has been changed.`,
        problem: true,
      });
    }
  };

  return (
    <section className={styles.section}>
      <h2>Your data</h2>
      <div className={styles.fields}>
        <div className={styles.block}>
          <h3>Back up or move your progress</h3>
          <p>
            Everything is stored in this browser and nowhere else. Save a backup if you want to
            carry on using a different browser or device.
          </p>
          <div className={styles.buttons}>
            <Button
              variant="secondary"
              onClick={() =>
                download(
                  datedFilename('second-look-backup', 'json'),
                  'application/json',
                  JSON.stringify(state, null, 2),
                )
              }
            >
              Save a backup
            </Button>
            <Button variant="secondary" onClick={() => fileInput.current?.click()}>
              Restore from a backup
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              aria-label="Backup file"
              hidden
              onChange={(event) => void readFile(event)}
            />
          </div>
        </div>
        <p role="status" className={`${styles.message} ${message?.problem ? styles.problem : ''}`}>
          {message?.text}
        </p>
        <div className={styles.block}>
          <h3>Demonstration</h3>
          <p>
            Look round with the record of a fictional learner. Your own progress is kept separate
            and comes back when you leave.
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              startDemo();
              void navigate('/');
            }}
          >
            Show sample data
          </Button>
        </div>
        <div className={styles.block}>
          <h3>Reset progress</h3>
          <p>Deletes your results and unfinished exercises. Your name and display settings stay.</p>
          <Button variant="danger" onClick={() => setResetting(true)}>
            Reset progress
          </Button>
        </div>
      </div>

      {resetting && (
        <ConfirmDialog
          title="Delete all of your results?"
          confirmLabel="Delete my results"
          onCancel={() => setResetting(false)}
          onConfirm={() => {
            dispatch({ type: 'reset-progress' });
            setResetting(false);
            setMessage({ text: 'Your progress has been reset.' });
          }}
        >
          <p>
            This removes {plural(state.attempts.length, 'completed attempt')} from this browser. It
            cannot be undone unless you have saved a backup.
          </p>
        </ConfirmDialog>
      )}
      {incoming && (
        <ConfirmDialog
          title="Replace your progress with this backup?"
          confirmLabel="Replace my progress"
          onCancel={() => setIncoming(undefined)}
          onConfirm={() => {
            dispatch({ type: 'replace', state: incoming });
            setIncoming(undefined);
            setMessage({ text: 'Your backup has been restored.' });
          }}
        >
          <p>
            The backup contains {plural(incoming.attempts.length, 'completed attempt')}. It will
            replace the {plural(state.attempts.length, 'attempt')} stored in this browser.
          </p>
        </ConfirmDialog>
      )}
    </section>
  );
}
