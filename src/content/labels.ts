import type { Focus, Level } from './types';

export const levelNames: Record<Level, string> = {
  foundation: 'Foundation',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const focusOptions: { value: Focus; label: string }[] = [
  { value: 'everyone', label: 'A bit of everything' },
  { value: 'finance', label: 'Payments and suppliers' },
  { value: 'people', label: 'Personal information' },
  { value: 'premises', label: 'Sites and travel' },
];
