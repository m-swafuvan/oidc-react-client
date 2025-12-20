import { useEffect, useState } from 'react';
import api from '../api/axios';
import {
  Box, Typography, FormControl, InputLabel, Select, MenuItem,
  Button, Stack, List, ListItem, ListItemText
} from '@mui/material';

export default function UserRolesPage() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [userId, setUserId] = useState('');
  const [userRoles, setUserRoles] = useState([]);

  useEffect(() => {
    (async () => {
      const u = await api.get('/users');
      const r = await api.get('/roles');
      setUsers(u.data);
      setRoles(r.data);
    })();
  }, []);

  const loadUserRoles = async (uid) => {
    const res = await api.get(`/userroles/user/${uid}`);
    setUserRoles(res.data);
  };

  const addRole = async (rid) => {
    await api.post('/userroles', { userId, roleId: rid });
    loadUserRoles(userId);
  };

  const removeRole = async (rid) => {
    await api.delete(`/userroles/${userId}/${rid}`);
    loadUserRoles(userId);
  };

  return (
    <Box>
      <Typography variant="h5" mb={2}>User ↔ Roles</Typography>
      <Stack direction="row" spacing={2} mb={2}>
        <FormControl sx={{ minWidth: 220 }}>
          <InputLabel>User</InputLabel>
          <Select
            value={userId}
            label="User"
            onChange={e => { setUserId(e.target.value); loadUserRoles(e.target.value); }}
          >
            {users.map(u => (
              <MenuItem key={u.id} value={u.id}>{u.userName}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      {userId && (
        <Stack direction="row" spacing={4}>
          {/* Available Roles */}
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle1">Available Roles</Typography>
            <List>
              {roles.filter(r => !userRoles.some(ur => ur.roleId === r.id))
                .map(r => (
                  <ListItem key={r.id}
                    secondaryAction={
                      <Button onClick={() => addRole(r.id)}>Add</Button>
                    }>
                    <ListItemText primary={r.name} />
                  </ListItem>
                ))}
            </List>
          </Box>

          {/* Assigned Roles */}
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle1">Assigned Roles</Typography>
            <List>
              {userRoles.map(r => (
                <ListItem key={r.roleId}
                  secondaryAction={
                    <Button color="error" onClick={() => removeRole(r.roleId)}>Remove</Button>
                  }>
                  <ListItemText primary={r.role?.name || 'Unknown Role'} />
                </ListItem>
              ))}
            </List>
          </Box>
        </Stack>
      )}
    </Box>
  );
}
