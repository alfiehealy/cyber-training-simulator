import { ChatCircleTextIcon, MicrophoneIcon } from '@phosphor-icons/react';
import type { ChatMessage, ChatSurface } from '../content/types';
import { Avatar } from './Avatar';
import styles from './ChatView.module.css';
import { Markable } from './Markable';
import { Paragraphs } from './Paragraphs';
import { Window } from './Window';

const bars = [
  6, 11, 17, 9, 21, 25, 14, 8, 19, 26, 22, 12, 7, 15, 23, 18, 10, 20, 13, 6, 16, 24, 11, 7,
];

function VoiceNote({ note }: { note: NonNullable<ChatMessage['voiceNote']> }) {
  return (
    <>
      <div className={styles.voice}>
        <MicrophoneIcon size={18} aria-hidden="true" />
        <svg className={styles.wave} viewBox="0 0 192 28" aria-hidden="true">
          {bars.map((height, index) => (
            <rect
              key={index}
              x={index * 8 + 2}
              y={(28 - height) / 2}
              width="3"
              height={height}
              rx="1.5"
              fill="currentColor"
            />
          ))}
        </svg>
        <Markable segment={note.length} />
      </div>
      <p className={styles.transcript}>
        <span>Transcript</span>
        <Markable segment={note.transcript} />
      </p>
    </>
  );
}

export function ChatView({ surface }: { surface: ChatSurface }) {
  return (
    <Window icon={ChatCircleTextIcon} app={surface.app}>
      <div className={styles.contact}>
        <Avatar name={surface.contact.text} />
        <div>
          <p className={styles.name}>
            <Markable segment={surface.contact} />
          </p>
          {surface.presence && (
            <p className={styles.presence}>
              <Markable segment={surface.presence} />
            </p>
          )}
        </div>
      </div>
      <ol className={styles.messages}>
        {surface.messages.map((message, index) => (
          <li
            key={index}
            className={`${styles.message} ${message.from === 'me' ? styles.mine : ''}`}
          >
            <p className={styles.meta}>
              {message.author}, {message.at}
            </p>
            <div className={styles.bubble}>
              {message.body && <Paragraphs body={message.body} />}
              {message.voiceNote && <VoiceNote note={message.voiceNote} />}
            </div>
          </li>
        ))}
      </ol>
    </Window>
  );
}
