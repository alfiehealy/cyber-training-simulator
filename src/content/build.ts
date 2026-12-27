import type { Segment } from './types';

export function text(id: string, value: string, reveals?: string): Segment {
  return reveals ? { id, text: value, reveals } : { id, text: value };
}

export function link(id: string, value: string, reveals: string): Segment {
  return { id, text: value, reveals, style: 'link' };
}
