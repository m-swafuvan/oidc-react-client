import { useContext } from 'react';
import { AuthContext } from '../auth/AuthContext';
import { Button, Container, Card, Typography, Stack } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import MicrosoftIcon from '@mui/icons-material/Microsoft';

export default function LoginPage() {
  const { login } = useContext(AuthContext);

  // Trigger OIDC login redirect
  const handleLogin = async () => {
    await login();
  };

  const ssoLogin = (provider) => {
    // Optional: redirect to SSO endpoints if you have provider-specific login
    window.location.href = `https://localhost:5001/signin-${provider}`;
  };

  return (
    <Container maxWidth="xs" sx={{ mt: 10 }}>
      <Card sx={{ p: 4 }}>
        <Typography variant="h5" mb={2}>Login</Typography>
        <Button 
          fullWidth 
          variant="contained" 
          onClick={handleLogin}
          sx={{ mb: 2 }}
        >
          Login
        </Button>
        <Stack direction="row" spacing={2} justifyContent="center">
          <Button variant="outlined" startIcon={<GoogleIcon />} onClick={() => ssoLogin('google')}>
            Google
          </Button>
          <Button variant="outlined" startIcon={<MicrosoftIcon />} onClick={() => ssoLogin('microsoft')}>
            Microsoft
          </Button>
        </Stack>
      </Card>
    </Container>
  );
}
