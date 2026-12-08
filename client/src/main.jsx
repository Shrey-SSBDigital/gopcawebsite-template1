import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { AuthProvider } from './context/AuthContext';
import { SiteConfigProvider } from './context/SiteConfigContext';
import { routeTree } from './routeTree.gen';
import './index.css';

const router = createRouter({ routeTree });

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <SiteConfigProvider>
        <RouterProvider router={router} />
      </SiteConfigProvider>
    </AuthProvider>
  </React.StrictMode>
);
