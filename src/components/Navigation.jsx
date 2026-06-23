import React, { useState } from 'react';
import { Paper, BottomNavigation, BottomNavigationAction, Fab, Box } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import PersonIcon from '@mui/icons-material/Person';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import AddIcon from '@mui/icons-material/Add';
import ListIcon from '@mui/icons-material/List';
import { useNavigate, useLocation } from 'react-router-dom';
import AddTransactionModal from './AddTransactionModal';

export default function Navigation({ onLogout, isAuthenticated }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const getIndexFromPath = (path) => {
    if (path === '/') return 0;
    if (path === '/movimientos') return 1;
    if (path === '/profile') return 3;
    return 0; // default home
  };

  const value = getIndexFromPath(location.pathname);

  return (
    <>
      <Paper sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 1100 }} elevation={3}>
        <BottomNavigation
          showLabels={false}
          value={value}
          onChange={(event, newValue) => {
            if (newValue === 0) {
              navigate('/');
            } else if (newValue === 1) {
              navigate('/movimientos');
            } else if (newValue === 3) {
              navigate('/profile');
            } else if (newValue === 4 && isAuthenticated) {
              onLogout();
            }
          }}
          sx={{ height: 65 }}
        >
          <BottomNavigationAction label="Inicio" icon={<HomeIcon />} />
          <BottomNavigationAction label="Movimientos" icon={<ListIcon />} />
          
          {/* Spacer for the FAB */}
          <BottomNavigationAction 
            disabled 
            sx={{ pointerEvents: 'none' }} 
            icon={<Box sx={{ width: 40 }} />} 
          />

          <BottomNavigationAction label="Perfil" icon={<PersonIcon />} />
          {isAuthenticated && <BottomNavigationAction label="Salir" icon={<ExitToAppIcon />} />}
        </BottomNavigation>
        
        {/* Floating Action Button Centered */}
        {isAuthenticated && (
          <Box sx={{ 
            position: 'absolute', 
            top: -24, 
            left: '50%', 
            transform: 'translateX(-50%)',
            zIndex: 1200 
          }}>
            <Fab 
              color="primary" 
              aria-label="add" 
              onClick={() => setIsModalOpen(true)}
              sx={{ 
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                width: 64, height: 64 
              }}
            >
              <AddIcon fontSize="large" />
            </Fab>
          </Box>
        )}
      </Paper>

      {/* Add Transaction Modal */}
      {isAuthenticated && (
        <AddTransactionModal open={isModalOpen} onClose={() => setIsModalOpen(false)} />
      )}
    </>
  );
}