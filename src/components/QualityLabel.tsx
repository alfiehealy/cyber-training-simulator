import { CheckCircleIcon, WarningDiamondIcon, WarningIcon } from '@phosphor-icons/react';
import type { Quality } from '../content/types';
import { overallNames } from '../engine/grading';
import styles from './QualityLabel.module.css';

const icons = { sound: CheckCircleIcon, partial: WarningDiamondIcon, unsafe: WarningIcon };

const decisionText: Record<Quality, string> = {
  sound: 'Sound decision',
  partial: 'Partly right',
  unsafe: 'Unsafe decision',
};

interface Props {
  quality: Quality;
  scope?: 'decision' | 'exercise';
}

export function QualityLabel({ quality, scope = 'decision' }: Props) {
  const Icon = icons[quality];
  return (
    <span className={`${styles.label} ${styles[quality]}`}>
      <Icon size={18} weight="fill" aria-hidden="true" />
      {(scope === 'decision' ? decisionText : overallNames)[quality]}
    </span>
  );
}
