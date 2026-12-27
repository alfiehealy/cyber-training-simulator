import { Fragment } from 'react';
import type { Line } from '../content/types';
import { Markable } from './Markable';

export function Paragraphs({ body }: { body: Line[] }) {
  return body.map((line) => (
    <p key={line[0]?.id}>
      {line.map((segment, index) => (
        <Fragment key={segment.id}>
          {index > 0 && ' '}
          <Markable segment={segment} />
        </Fragment>
      ))}
    </p>
  ));
}
