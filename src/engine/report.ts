import { levelNames } from '../content/labels';
import { topics } from '../content/topics';
import { overallNames } from './grading';
import type { GradedAttempt } from './insights';

const headings = [
  'Learner',
  'Completed (UTC)',
  'Exercise',
  'Topic',
  'Level',
  'Result',
  'Sound decisions',
  'Decisions',
  'Warning signs noticed',
  'Warning signs',
];

function cell(value: string | number): string {
  const text = String(value);
  // A leading formula character would run as a formula when the file is opened in a spreadsheet.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export function trainingRecordCsv(learner: string, graded: GradedAttempt[]): string {
  const rows = graded.map(({ attempt, exercise, result }) => [
    learner || 'Not given',
    attempt.completedAt.slice(0, 16).replace('T', ' '),
    exercise.title,
    topics[exercise.topic].name,
    levelNames[exercise.level],
    overallNames[result.overall],
    result.sound,
    result.moments.length,
    result.noticed,
    result.warnings,
  ]);
  return [headings, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
}
