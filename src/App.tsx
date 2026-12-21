import { lazy, Suspense } from 'react'
import { createHashRouter, RouterProvider } from 'react-router-dom'
import { LazyMotion, domAnimation } from 'motion/react'
import { Shell } from './components/layout/Shell'
import { Skeleton, Failure } from './components/feedback/States'
import { AppProvider } from './contexts/AppProvider'
import { configuration, mockRepository } from './repositories/mock'
import Home from './pages/Home'

const Explore = lazy(() => import('./pages/Explore'))
const Create = lazy(() => import('./pages/Create'))
const Detail = lazy(() => import('./pages/Detail'))
const Notifications = lazy(() => import('./pages/Notifications'))
const Profile = lazy(() => import('./pages/Profile'))
const Guidelines = lazy(() => import('./pages/Guidelines'))
const Settings = lazy(() => import('./pages/Settings'))
const repo = mockRepository(configuration(window.location.search))
const routes = [
  ['explore', Explore],
  ['create', Create],
  ['post/:id', Detail],
  ['notifications', Notifications],
  ['saved', Profile],
  ['profile', Profile],
  ['guidelines', Guidelines],
  ['settings', Settings],
] as const
const router = createHashRouter([
  {
    path: '/',
    element: <Shell />,
    errorElement: <Failure retry={() => location.reload()} />,
    children: [
      { index: true, element: <Home /> },
      ...routes.map(([path, Page]) => ({
        path,
        element: (
          <Suspense fallback={<Skeleton />}>
            <Page />
          </Suspense>
        ),
      })),
      { path: '*', element: <Home /> },
    ],
  },
])
export function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <AppProvider repo={repo}>
        <RouterProvider router={router} />
      </AppProvider>
    </LazyMotion>
  )
}
