import type { ReactNode } from 'react';
import { Component } from 'react';
import { Button } from '../components/Button';
import { datedFilename, download } from '../components/download';
import styles from '../pages/ErrorPage.module.css';
import { clearRecord, readRecord } from '../state/storage';

/** The last resort, for a saved record that stops the app from starting at all. */
export class StartupError extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    const record = readRecord();
    return (
      <main className={`${styles.message} ${styles.standalone}`}>
        <h1>Your training could not be opened</h1>
        <p>
          Something in the progress saved by this browser is stopping it. You can keep a copy, then
          delete it from this browser and start again.
        </p>
        <div className={styles.actions}>
          {record && (
            <Button
              variant="secondary"
              onClick={() =>
                download(datedFilename('second-look-record', 'json'), 'application/json', record)
              }
            >
              Save a copy
            </Button>
          )}
          <Button
            variant="danger"
            onClick={() => {
              clearRecord();
              window.location.reload();
            }}
          >
            Delete and start again
          </Button>
        </div>
      </main>
    );
  }
}
