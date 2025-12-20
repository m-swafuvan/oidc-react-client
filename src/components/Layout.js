import { useContext } from 'react';
import { AuthContext } from '../auth/AuthContext';
import { AppBar, Toolbar, Drawer, List, ListItemButton, ListItemText, Typography, Box, Button } from '@mui/material';
import { Link, Outlet } from 'react-router-dom';

const menuItems = [
  { path: '/users', label: 'Users', roles: ['Admin'] },
  { path: '/roles', label: 'Roles', roles: ['Admin'] },
  { path: '/permissions', label: 'Permissions', roles: ['Admin'] },
  { path: '/role-permissions', label: 'Role ↔ Permissions', roles: ['Admin'] },
  { path: '/user-roles', label: 'User ↔ Roles', roles: ['Admin', 'Manager'] },
];

export default function Layout() {
  const { user, logout } = useContext(AuthContext);
  const role = user?.role || 'User'; // token must include role claim

  const filteredMenu = menuItems.filter(m => m.roles.includes(role));

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed">
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6">Rawdah ERP Admin</Typography>
          <Button color="inherit" onClick={logout}>Logout</Button>
        </Toolbar>
      </AppBar>
      <Drawer variant="permanent" sx={{ width: 220, [`& .MuiDrawer-paper`]: { width: 220, top: 64 } }}>
        <List>
          {filteredMenu.map(item => (
            <ListItemButton component={Link} to={item.path} key={item.path}>
              <ListItemText primary={item.label}/>
            </ListItemButton>
          ))}
        </List>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8, ml: 28 }}>
        <Outlet />
      </Box>
    </Box>
  );
}
