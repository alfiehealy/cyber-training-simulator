import { expect, it } from 'vitest';
import { attempt, scenario } from '../test/fixtures';
import { gradeAll } from './insights';
import { trainingRecordCsv } from './report';

const graded = gradeAll([scenario], [attempt({ marks: { first: ['one-from'] } })]);

it('writes one line for each attempt', () => {
  const [headings, row, ...rest] = trainingRecordCsv('Sam Reed', graded).split('\r\n');
  expect(headings).toMatch(/^Learner,Completed \(UTC\),Exercise/);
  expect(row).toBe(
    'Sam Reed,2026-03-01 09:05,A fixture,Suspicious messages,Foundation,Sound throughout,1,1,1,2',
  );
  expect(rest).toEqual([]);
});

it('quotes separators and stops a name being run as a spreadsheet formula', () => {
  const learner = (name: string) => trainingRecordCsv(name, graded).split('\r\n')[1]!;
  expect(learner('Reed, "Sam"')).toMatch(/^"Reed, ""Sam""",/);
  expect(learner('=HYPERLINK("https://a.example")')).toMatch(/^"'=HYPERLINK/);
  expect(learner('')).toMatch(/^Not given,/);
});
