import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { scenario } from '../test/fixtures';
import type { Marking } from './marking';
import { ExamineSurface, ReviewSurface } from './SurfaceView';

const { surface } = scenario.steps.first!;

function Examine({ locked = false }: { locked?: boolean }) {
  const [marks, setMarks] = useState<string[]>([]);
  return (
    <ExamineSurface
      surface={surface}
      label="Screen"
      marks={marks}
      locked={locked}
      onToggle={(id) =>
        setMarks((current) =>
          current.includes(id) ? current.filter((mark) => mark !== id) : [...current, id],
        )
      }
    />
  );
}

describe('examining a screen', () => {
  it('marks and unmarks with a click', async () => {
    render(<Examine />);
    const sender = screen.getByRole('button', { name: 'Sender' });
    await userEvent.click(sender);
    expect(sender).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(sender);
    expect(sender).toHaveAttribute('aria-pressed', 'false');
  });

  it('works from the keyboard and shows what is behind a link on focus', async () => {
    render(<Examine />);
    const target = screen.getByRole('button', { name: 'Open' });
    act(() => target.focus());
    expect(target).toHaveAccessibleDescription('https://a.example');
    expect(screen.getAllByText('https://a.example').some((node) => !node.hidden)).toBe(true);
    await userEvent.keyboard('{Enter}');
    expect(target).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard(' ');
    expect(target).toHaveAttribute('aria-pressed', 'false');
  });

  it('never turns a simulated link into a real one', () => {
    render(<Examine />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('ignores marks once the decision has been made', async () => {
    render(<Examine locked />);
    const sender = screen.getByRole('button', { name: 'Sender' });
    await userEvent.click(sender);
    expect(sender).toHaveAttribute('aria-pressed', 'false');
    expect(sender).toHaveAttribute('aria-disabled', 'true');
  });

  it('lets a touchscreen user press and hold to look without marking', () => {
    render(<Examine />);
    const target = screen.getByRole('button', { name: 'Open' });
    const press = (heldFor: number) => {
      const down = new Event('pointerdown', { bubbles: true });
      Object.assign(down, { pointerType: 'touch' });
      Object.defineProperty(down, 'timeStamp', { value: 1000 });
      fireEvent(target, down);
      const click = new MouseEvent('click', { bubbles: true });
      Object.defineProperty(click, 'timeStamp', { value: 1000 + heldFor });
      fireEvent(target, click);
    };
    press(900);
    expect(target).toHaveAttribute('aria-pressed', 'false');
    press(80);
    expect(target).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('reviewing a screen', () => {
  it('numbers the evidence that has something to say, and leads to its note', async () => {
    const marking: Marking = {
      mode: 'review',
      active: undefined,
      onActivate: vi.fn(),
      annotations: new Map([
        ['one-link', { kind: 'missed', note: { number: 1, id: 'note' } }],
        ['one-line', { kind: 'marked' }],
      ]),
    };
    render(
      <>
        <ReviewSurface surface={surface} label="Screen" marking={marking} />
        <p id="note" tabIndex={-1}>
          The note
        </p>
      </>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Note 1: You missed this' }));
    expect(screen.getByText('The note')).toHaveFocus();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });
});
