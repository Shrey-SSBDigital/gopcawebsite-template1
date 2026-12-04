import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { SiteConfigProvider } from './context/SiteConfigContext';
import { CMSProvider } from './context/CMSContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <CMSProvider>
        <SiteConfigProvider>
          <App />
        </SiteConfigProvider>
      </CMSProvider>
    </BrowserRouter>
  </React.StrictMode>
);
