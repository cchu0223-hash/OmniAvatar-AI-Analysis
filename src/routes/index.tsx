import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import Layout from '@/components/Layout';

const Home = lazy(() => import('@/pages/Home'));
const Drafts = lazy(() => import('@/pages/Drafts'));
const NotFound = lazy(() => import('@/pages/NotFound'));

const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <Layout />,
      children: [
        { index: true, element: <Home /> },
        { path: 'drafts', element: <Drafts /> },
        // TODO: Add your routes here
        // { path: 'about', element: <About /> },
        { path: '*', element: <NotFound /> },
      ],
    },
  ],
  { basename: import.meta.env.VITE_APP_BASEPATH || '/' },
);

export default router;
