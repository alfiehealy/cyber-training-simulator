import { usePageTitle } from '../components/usePageTitle';
import { config } from '../config';
import { firstSteps, guidance } from '../content/guidance';
import { topicIds, topics } from '../content/topics';
import styles from './GuidancePage.module.css';

export function GuidancePage() {
  usePageTitle('Guidance');
  return (
    <>
      <h1>Guidance</h1>
      <p className={styles.lede}>
        The short version, for when you need it at your desk. Your own organisation’s policies come
        first wherever they differ.
      </p>

      <section className={styles.urgent}>
        <h2>If something has already happened</h2>
        <dl>
          {firstSteps.map(({ when, then }) => (
            <div key={when}>
              <dt>{when}</dt>
              <dd>{then}</dd>
            </div>
          ))}
        </dl>
        <p>For anything else, contact {config.reportingContact}. Sooner is better than certain.</p>
      </section>

      <section className={styles.topics}>
        <h2>Everyday habits</h2>
        {topicIds.map((topic) => (
          <section key={topic} className={styles.topic}>
            <h3>{topics[topic].name}</h3>
            <ul className={styles.habits}>
              {guidance[topic].habits.map((habit) => (
                <li key={habit}>{habit}</li>
              ))}
            </ul>
            <ul className={styles.references} aria-label="Official guidance">
              {guidance[topic].references.map(({ title, publisher, url }) => (
                <li key={url}>
                  <a href={url} rel="noreferrer">
                    {title}
                  </a>
                  <span>{publisher}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>
    </>
  );
}
