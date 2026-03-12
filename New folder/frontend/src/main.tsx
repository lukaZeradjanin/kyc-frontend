import React from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import './style.css';
import { theme } from './theme';
import { AuthProvider } from './auth';
import { KycProvider } from './kycStore';
import { AppShell } from './components';

ReactDOM.createRoot(document.getElementById('app') as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <KycProvider>
          <AppShell />
        </KycProvider>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>,
);

