import { useContext } from 'react';
import { AuthContext } from '../auth/AuthContext';
import { Box, Typography, Grid, Card, CardActionArea, CardContent } from '@mui/material';
import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const role = user?.role || 'Admin';
  alert(role);

  const quickLinks = [
    { label: 'Users', path: '/users', roles: ['Admin'] },
    { label: 'Roles', path: '/roles', roles: ['Admin'] },
    { label: 'Permissions', path: '/permissions', roles: ['Admin'] },
    { label: 'Role ↔ Permissions', path: '/role-permissions', roles: ['Admin'] },
    { label: 'User ↔ Roles', path: '/user-roles', roles: ['Admin', 'Manager'] },
  ].filter(l => l.roles.includes(role));

  return (
    <Box>
      <Typography variant="h4" mb={3}>Welcome, {user?.username || 'User'} 👋</Typography>
      <Grid container spacing={3}>
        {quickLinks.map(link => (
          <Grid item xs={12} sm={6} md={4} key={link.path}>
            <Card>
              <CardActionArea onClick={() => navigate(link.path)}>
                <CardContent>
                  <Typography variant="h6">{link.label}</Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
