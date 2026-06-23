import React, { Suspense, useMemo } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Navigation from './components/Navigation';
import { Box, Container, useMediaQuery } from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppRouter } from './components/AppRouter';
import { getDesignTokens } from './theme/theme';

// Modular loading: lazy import the sub-views of the dashboard to keep the initial build lightweight
const DashboardOverview = React.lazy(() => import('./pages/DashboardOverview'));
const Profile = React.lazy(() => import('./pages/Profile'));
const TransactionsHistory = React.lazy(() => import('./pages/TransactionsHistory'));

function DashboardLayout() {
  const { logout } = useAuth();

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', flexDirection: 'column' }}>
      <Navigation onLogout={logout} isAuthenticated={true} />
      <Box component="main" sx={{ flexGrow: 1, p: 3, pb: 10 }}>
        <Container maxWidth="lg" sx={{ mt: 4 }}>
          <Routes>
            <Route path="/" element={<DashboardOverview />} />
            <Route path="/movimientos" element={<TransactionsHistory />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Container>
      </Box>
    </Box>
  );
}

function MainApp() {
  const { currentUser } = useAuth();
  
  if (!currentUser) {
    return <Login />;
  }

  return <DashboardLayout />;
}

export default function App() {
  // Detecta la preferencia del sistema (claro u oscuro)
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');

  // Crea el tema dinámicamente basado en la preferencia
  const theme = useMemo(
    () => createTheme(getDesignTokens(prefersDarkMode ? 'dark' : 'light')),
    [prefersDarkMode]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <AppRouter>
          <MainApp />
        </AppRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
