export const getDesignTokens = (mode) => ({
  palette: {
    mode,
    ...(mode === 'light'
      ? {
          // Configuración Modo Claro
          primary: { main: '#0C2340' },
          secondary: { main: '#00D1C4' },
          background: {
            default: '#F8F9FA',
            paper: '#FFFFFF',
          },
          success: { main: '#00B074' },
          error: { main: '#E15241' },
          text: {
            primary: '#0C2340',
            secondary: '#5C6B73',
          },
        }
      : {
          // Configuración Modo Oscuro
          primary: { main: '#4F46E5' },
          secondary: { main: '#00D1C4' },
          background: {
            default: '#0B0F19',
            paper: '#151E2E',
          },
          success: { main: '#05CD99' },
          error: { main: '#FF5B5B' },
          text: {
            primary: '#FFFFFF',
            secondary: '#94A3B8',
          },
        }),
  },
  // Personalización de bordes redondeados (muy de billetera virtual)
  shape: {
    borderRadius: 12,
  },
});
