import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircularProgress, Typography, Box } from '@mui/material';

export default function SplashScreen() {
  const navigate = useNavigate();
  useEffect(() => {
    setTimeout(() => {
      const token = localStorage.getItem('access_token');
      navigate(token ? '/home' : '/login');
    }, 1500);
  }, [navigate]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <Typography variant="h4" mb={2}>Rawdah ERP Auth</Typography>
      <CircularProgress />
    </Box>
  );
}
