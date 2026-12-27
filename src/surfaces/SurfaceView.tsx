import { useMemo, useState } from 'react';
import { segments } from '../content/segments';
import type { Surface } from '../content/types';
import { AssistantView } from './AssistantView';
import { BrowserView } from './BrowserView';
import { CallView } from './CallView';
import { ChatView } from './ChatView';
import { EmailView } from './EmailView';
import type { Marking } from './marking';
import { MarkingContext } from './marking';
import { NoticeView } from './NoticeView';
import { PhoneView } from './PhoneView';
import { SceneView } from './SceneView';
import { SheetView } from './SheetView';
import windowStyles from './Window.module.css';

function renderSurface(surface: Surface) {
  switch (surface.type) {
    case 'email':
      return <EmailView surface={surface} />;
    case 'chat':
      return <ChatView surface={surface} />;
    case 'call':
      return <CallView surface={surface} />;
    case 'browser':
      return <BrowserView surface={surface} />;
    case 'phone':
      return <PhoneView surface={surface} />;
    case 'scene':
      return <SceneView surface={surface} />;
    case 'sheet':
      return <SheetView surface={surface} />;
    case 'assistant':
      return <AssistantView surface={surface} />;
    case 'notice':
      return <NoticeView surface={surface} />;
  }
}

interface ExamineProps {
  surface: Surface;
  label: string;
  marks: string[];
  locked: boolean;
  onToggle: (segment: string) => void;
}

/** A simulated screen the learner can look closely at and mark. */
export function ExamineSurface({ surface, label, marks, locked, onToggle }: ExamineProps) {
  const [revealed, setRevealed] = useState<string>();
  const hasDetail = segments(surface).some((segment) => segment.reveals);
  const marking = useMemo<Marking>(
    () => ({ mode: 'examine', marks, locked, onToggle, onLook: setRevealed }),
    [marks, locked, onToggle],
  );

  return (
    <MarkingContext value={marking}>
      <section className={windowStyles.window} aria-label={label}>
        {renderSurface(surface)}
        {hasDetail && (
          <div className={windowStyles.status}>
            {revealed ? (
              <span className={windowStyles.revealed}>{revealed}</span>
            ) : (
              <>
                <span className={windowStyles.pointerHint}>
                  Rest on a name, link or file to see what is behind it
                </span>
                <span className={windowStyles.touchHint}>
                  Press and hold a name or link to look behind it
                </span>
              </>
            )}
          </div>
        )}
      </section>
    </MarkingContext>
  );
}

interface ReviewProps {
  surface: Surface;
  label: string;
  marking: Marking;
}

export function ReviewSurface({ surface, label, marking }: ReviewProps) {
  return (
    <MarkingContext value={marking}>
      <section className={windowStyles.window} aria-label={label}>
        {renderSurface(surface)}
      </section>
    </MarkingContext>
  );
}
