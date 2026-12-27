import { render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { expect, it } from 'vitest';
import { TrainingProvider } from '../../state/TrainingProvider';
import { load } from '../../state/storage';
import { PlayPage } from './PlayPage';

it('begins an exercise that is opened directly, even when effects are run twice', async () => {
  render(
    <StrictMode>
      <TrainingProvider>
        <MemoryRouter initialEntries={['/exercises/payslip-notice/play']}>
          <Routes>
            <Route path="/" element={<p>Home</p>} />
            <Route path="/exercises/:exerciseId/play" element={<PlayPage />} />
          </Routes>
        </MemoryRouter>
      </TrainingProvider>
    </StrictMode>,
  );
  expect(await screen.findByRole('button', { name: 'Confirm decision' })).toBeVisible();
  expect(screen.queryByText('Home')).not.toBeInTheDocument();
  expect(load().state.sessions['payslip-notice']).toBeDefined();
});
