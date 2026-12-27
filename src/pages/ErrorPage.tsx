import { useNavigate } from 'react-router';
import { Button, ButtonLink } from '../components/Button';
import { usePageTitle } from '../components/usePageTitle';
import styles from './ErrorPage.module.css';

export function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <div className={styles.message}>
      <h1>There is nothing at this address</h1>
      <p>
        The link may be out of date, or it may point to a result saved in a different browser.
        Results stay in the browser they were made in.
      </p>
      <ButtonLink to="/exercises">See all exercises</ButtonLink>
    </div>
  );
}

export function ErrorPage() {
  usePageTitle('Something went wrong');
  const navigate = useNavigate();
  return (
    <main className={`${styles.message} ${styles.standalone}`}>
      <h1>This page stopped working</h1>
      <p>
        Your saved progress has not been touched. Going back to the start usually clears it. If it
        keeps happening, you can download your record from Settings before resetting.
      </p>
      <Button onClick={() => void navigate('/')}>Go to the start</Button>
    </main>
  );
}
