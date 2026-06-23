import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Box, Button, Typography, Paper, Container, Alert } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';

export default function Login() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginWithGoogle } = useAuth();

  async function handleGoogleLogin() {
    try {
      setError('');
      setLoading(true);
      await loginWithGoogle();
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/popup-closed-by-user') {
        setError('El inicio de sesión fue cancelado.');
      } else {
        setError('Error al iniciar sesión con Google.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container maxWidth="xs">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper elevation={3} sx={{ p: 4, width: '100%', textAlign: 'center', borderRadius: 4 }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom color="primary">
            WayPocket
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Tu dinero, tus reglas. Inicia sesión para administrar tus finanzas personales.
          </Typography>
          
          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

          <Button
            variant="contained"
            fullWidth
            size="large"
            startIcon={<GoogleIcon />}
            onClick={handleGoogleLogin}
            disabled={loading}
            sx={{ 
              py: 1.5, 
              bgcolor: 'background.default', 
              color: 'text.primary',
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': {
                bgcolor: 'action.hover'
              }
            }}
          >
            {loading ? 'Conectando...' : 'Continuar con Google'}
          </Button>
        </Paper>
      </Box>
    </Container>
  );
}
