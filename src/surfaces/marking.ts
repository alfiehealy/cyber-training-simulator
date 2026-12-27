import { createContext, useContext } from 'react';

export interface Annotation {
  number: number;
  kind: 'noticed' | 'missed' | 'reassurance' | 'marked';
  noteId: string;
}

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
