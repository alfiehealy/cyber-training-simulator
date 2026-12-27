import { createHashRouter, Navigate, Outlet, RouterProvider } from 'react-router';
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
import { AppShell } from './AppShell';

function RequireWelcome() {
  const { state } = useTraining();
  return state.profile.welcomed ? <Outlet /> : <Navigate to="/welcome" replace />;
}

const router = createHashRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      {
        element: <AppShell bare />,
        children: [
          { path: '/welcome', element: <WelcomePage /> },
          {
            element: <RequireWelcome />,
            children: [{ path: '/exercises/:exerciseId/play', element: <PlayPage /> }],
          },
        ],
      },
      {
        element: <RequireWelcome />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: '/', element: <HomePage /> },
              { path: '/exercises', element: <LibraryPage /> },
              { path: '/exercises/:exerciseId', element: <ExercisePage /> },
              { path: '/results/:attemptId', element: <DebriefPage /> },
              { path: '/progress', element: <ProgressPage /> },
              { path: '/guidance', element: <GuidancePage /> },
              { path: '/settings', element: <SettingsPage /> },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]);

export function App() {
  return (
    <TrainingProvider>
      <RouterProvider router={router} />
    </TrainingProvider>
  );
}
