import { createContext, useContext } from 'react';

export interface Annotation {
  kind: 'noticed' | 'missed' | 'reassurance' | 'marked';
  /** Left out when there is nothing to say about a mark beyond showing where it was. */
  note?: { number: number; id: string };
}

export const annotationNames: Record<Annotation['kind'], string> = {
  noticed: 'You noticed this',
  missed: 'You missed this',
  reassurance: 'Sign that it was genuine',
  marked: 'You marked this',
};

export type Marking =
  | { mode: 'read' }
  | {
      mode: 'examine';
      marks: string[];
      locked: boolean;
      onToggle: (segment: string) => void;
      onLook: (revealed: string | undefined) => void;
    }
  | {
      mode: 'review';
      annotations: Map<string, Annotation>;
      active: string | undefined;
      onActivate: (segment: string | undefined) => void;
    };

export const MarkingContext = createContext<Marking>({ mode: 'read' });

export const useMarking = () => useContext(MarkingContext);
