import { createHashRouter, Navigate, Outlet, RouterProvider, useLocation } from 'react-router';
import { DebriefPage } from '../pages/DebriefPage';
import { ErrorPage, NotFoundPage } from '../pages/ErrorPage';
import { ExercisePage } from '../pages/ExercisePage';
import { GuidancePage } from '../pages/GuidancePage';
import { HomePage } from '../pages/HomePage';
import { LibraryPage } from '../pages/LibraryPage';
import { PlayPage } from '../pages/play/PlayPage';
import { ProgressPage } from '../pages/ProgressPage';
import { SettingsPage } from '../pages/SettingsPage';
import { WelcomePage } from '../pages/WelcomePage';
import { TrainingProvider } from '../state/TrainingProvider';
import { useTraining } from '../state/training';
import { AppShell, bare } from './AppShell';
import { StartupError } from './StartupError';

function RequireWelcome() {
  const { state } = useTraining();
  const { pathname, search } = useLocation();
  if (state.profile.welcomed) return <Outlet />;
  return <Navigate to="/welcome" replace state={{ from: pathname + search }} />;
}

const router = createHashRouter([
  {
    element: <AppShell />,
    errorElement: <ErrorPage />,
    children: [
      { path: '/welcome', element: <WelcomePage />, handle: bare },
      {
        element: <RequireWelcome />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/exercises', element: <LibraryPage /> },
          { path: '/exercises/:exerciseId', element: <ExercisePage /> },
          { path: '/exercises/:exerciseId/play', element: <PlayPage />, handle: bare },
          { path: '/results/:attemptId', element: <DebriefPage /> },
          { path: '/progress', element: <ProgressPage /> },
          { path: '/guidance', element: <GuidancePage /> },
          { path: '/settings', element: <SettingsPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);

export function App() {
  return (
    <StartupError>
      <TrainingProvider>
        <RouterProvider router={router} />
      </TrainingProvider>
    </StartupError>
  );
}
