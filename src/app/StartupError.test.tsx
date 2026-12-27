import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { initialState } from '../state/schema';
import { save } from '../state/storage';
import { StartupError } from './StartupError';

function Broken(): never {
  throw new Error('This record cannot be read');
}

it('offers a copy of the record and a fresh start when the app cannot open', () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  save(initialState);
  render(
    <StartupError>
      <Broken />
    </StartupError>,
  );
  expect(screen.getByRole('heading', { name: 'Your training could not be opened' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Save a copy' })).toBeEnabled();
  expect(screen.getByRole('button', { name: 'Delete and start again' })).toBeEnabled();
});
